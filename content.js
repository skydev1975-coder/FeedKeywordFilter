(() => {
  'use strict';

  // Containers that represent ONE item in a feed, per site.
  const SITES = {
    'youtube.com': [
      'ytd-rich-item-renderer', 'ytd-video-renderer', 'ytd-compact-video-renderer',
      'ytd-grid-video-renderer', 'yt-lockup-view-model', 'ytd-reel-item-renderer',
      'ytm-shorts-lockup-view-model', 'ytd-playlist-renderer'
    ],
    'reddit.com': [
      'shreddit-post', '[data-testid="post-container"]', '.thing.link',
      'post-consume-tracker', '[data-testid="search-post-with-content-preview"]',
      '[data-testid="sdui-post-unit"]', 'search-telemetry-tracker',
      'faceplate-tracker[source="search"]'
    ]
  };
  // Pro: extra sites. Only used when Pro is unlocked and "Also filter X and LinkedIn" is on.
  const PRO_SITES = {
    'x.com': ['article[data-testid="tweet"]'],
    'twitter.com': ['article[data-testid="tweet"]'],
    'linkedin.com': ['div[data-urn^="urn:li:activity"]', '.feed-shared-update-v2']
  };
  // Pro: comments, checked for AI slop only (each comment on its own).
  const COMMENTS = {
    'reddit.com': 'shreddit-comment div[slot="comment"]',
    'youtube.com': 'ytd-comment-view-model #content-text, ytd-comment-renderer #content-text'
  };
  const GENERIC = ['article', '[role="article"]'];

  const host = location.hostname.replace(/^www\./, '');
  const onHost = k => host === k || host.endsWith('.' + k);
  const siteKey = Object.keys(SITES).find(onHost);
  const proSiteKey = Object.keys(PRO_SITES).find(onHost);
  const isProSite = !siteKey && !!proSiteKey;
  const selector = (SITES[siteKey] || PRO_SITES[proSiteKey] || []).concat(GENERIC).join(',');

  const DEFAULTS = { keywords: [], enabled: true, mode: 'hide', wholeWord: true,
    proPaid: false, slopOn: true, slopLevel: 'balanced', slopComments: true, moreSites: true };
  const SLOP_LIMIT = { relaxed: 10, balanced: 7, strict: 5 };
  let settings = { ...DEFAULTS };
  let regex = null;
  let cache = new WeakMap();
  let revealed = new WeakSet();
  let timer = null;
  let settled = false;

  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // "taylor swift" also matches "taylorswift", "taylor-swift", "taylor_swift"; matching is case-insensitive.
  // In whole-word mode the keyword may still be followed by a number or a roman
  // numeral (e.g. keyword2, keywordV) and may start a subreddit name or hashtag
  // (r/keywordfans, #keyword), which a strict word boundary would wrongly reject.
  function buildRegex() {
    const kws = [];
    settings.keywords.map(k => k.trim()).filter(Boolean).forEach(k => {
      kws.push(k);
    });
    const parts = [];
    kws.forEach(k => {
      const body = k.split(/\s+/).map(escapeRe).join('[\\s\\-_.]*');
      if (settings.wholeWord) {
        parts.push(`(?<![\\p{L}\\p{N}])${body}(?:\\d+|vi|iv|v)?(?![\\p{L}\\p{N}])`);
        parts.push(`(?<=(?:^|[^\\p{L}\\p{N}])r\\/|#)${body}`);
      } else {
        parts.push(body);
      }
    });
    regex = parts.length ? new RegExp(parts.join('|'), 'iu') : null;
  }

  const TEXT_ATTRS = ['post-title', 'subreddit-prefixed-name', 'subreddit-name',
    'permalink', 'content-href', 'aria-label'];

  function textOf(el) {
    let t = (el.textContent || '');
    TEXT_ATTRS.forEach(a => { t += ' ' + (el.getAttribute(a) || ''); });
    el.querySelectorAll('img[alt], a[title], a[href*="/comments/"], [aria-label]').forEach(n => {
      t += ' ' + (n.getAttribute('alt') || n.getAttribute('title') || n.getAttribute('aria-label') || '');
      if (n.tagName === 'A') t += ' ' + decodeURIComponent((n.getAttribute('href') || '').replace(/[?#].*$/, ''));
    });
    return t;
  }

  function clearAll() {
    document.querySelectorAll('[data-fkf]').forEach(el => {
      el.removeAttribute('data-fkf');
      el.removeAttribute('data-fkf-kw');
      el.removeAttribute('data-fkf-why');
    });
    cache = new WeakMap();
    revealed = new WeakSet();
  }

  // Site chrome (top bar, left navigation) is never a feed item; leave it alone.
  const CHROME_UI = 'nav, header, footer, reddit-sidebar-nav, left-nav-top-section, ' +
    '[id*="left-sidebar"], [slot="left-sidebar"]';

  function targetFor(el) {
    if (siteKey === 'reddit.com') {
      return el.closest('article, post-consume-tracker, [data-testid="search-sdui-post"]') || el;
    }
    return el;
  }

  // Reddit shows post links in places with no known container (e.g. the
  // "Recent posts" sidebar). Find each such link, climb to the smallest element
  // that holds only that one post, and treat it as a feed item.
  const STOP = new Set(['BODY', 'HTML', 'MAIN', 'ASIDE', 'NAV', 'HEADER', 'SHREDDIT-APP']);
  function redditLooseItems() {
    const items = new Set();
    document.querySelectorAll('a[href*="/comments/"]').forEach(a => {
      if (a.closest(selector) || a.closest('[data-fkf]')) return;
      const key = l => (l.getAttribute('href') || '').split(/[?#]/)[0].split('/').slice(0, 6).join('/');
      let item = a;
      for (let i = 0; i < 8; i++) {
        const p = item.parentElement;
        if (!p || STOP.has(p.tagName)) break;
        const keys = new Set([...p.querySelectorAll('a[href*="/comments/"]')].map(key));
        if (keys.size > 1) break;
        item = p;
      }
      if (item === a || item.querySelector('input, nav, header')) return;
      if ((item.textContent || '').length > 1500) return;
      items.add(item);
    });
    return [...items];
  }

  const slopActive = () => settings.proPaid && settings.slopOn && typeof FKFSlop !== 'undefined';

  // Decide what to do with one item: returns the reason to filter it, or null.
  function verdict(text) {
    const m = regex ? regex.exec(text) : null;
    if (m) return { why: 'kw', label: m[0].slice(0, 40) };
    if (slopActive() && FKFSlop.score(text) >= (SLOP_LIMIT[settings.slopLevel] || 7)) {
      return { why: 'slop', label: 'AI slop' };
    }
    return null;
  }

  function mark(target, v) {
    let changed = target.getAttribute('data-fkf') !== settings.mode;
    target.setAttribute('data-fkf', settings.mode);
    target.setAttribute('data-fkf-kw', v.label);
    target.setAttribute('data-fkf-why', v.why);
    return changed;
  }
  function unmark(el) {
    const had = el.hasAttribute('data-fkf');
    el.removeAttribute('data-fkf');
    el.removeAttribute('data-fkf-kw');
    el.removeAttribute('data-fkf-why');
    return had;
  }

  function scanComments() {
    const sel = COMMENTS[siteKey];
    if (!sel || !slopActive() || !settings.slopComments) return false;
    let changed = false;
    document.querySelectorAll(sel).forEach(body => {
      const target = body.closest('ytd-comment-view-model, ytd-comment-renderer') || body;
      if (revealed.has(target)) return;
      const text = body.textContent || '';
      if (cache.get(body) === text.length) return;
      cache.set(body, text.length);
      if (FKFSlop.score(text) >= (SLOP_LIMIT[settings.slopLevel] || 7)) {
        changed = mark(target, { why: 'slop', label: 'AI slop' }) || changed;
      } else if (target.getAttribute('data-fkf-why') === 'slop') {
        changed = unmark(target) || changed;
      }
    });
    return changed;
  }

  function scan() {
    if (!settings.enabled) return;
    if (isProSite && !(settings.proPaid && settings.moreSites)) return;
    if (!regex && !slopActive()) return;
    const els = [...document.querySelectorAll(selector)];
    if (siteKey === 'reddit.com') els.push(...redditLooseItems());
    let changed = false;
    els.forEach(el => {
      if (el.closest(CHROME_UI)) return;
      const target = targetFor(el);
      if (revealed.has(el) || revealed.has(target)) return;
      const text = textOf(el);
      if (cache.get(el) === text.length) return; // unchanged since last check
      cache.set(el, text.length);
      const v = verdict(text);
      if (v) {
        if (target.parentElement && target.parentElement.closest('[data-fkf]')) return;
        changed = mark(target, v) || changed;
      } else if (target === el) {
        changed = unmark(el) || changed;
      }
    });
    changed = scanComments() || changed;
    // Hiding posts changes page height. Tell the site once, after the batch, so
    // sticky/viewport-sized parts (like the left nav) re-measure themselves.
    if (changed) requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  }

  function schedule() {
    if (!settled) return;
    clearTimeout(timer);
    timer = setTimeout(scan, 400);
  }

  function load() {
    chrome.storage.local.get(DEFAULTS, s => {
      settings = { ...DEFAULTS, ...s };
      buildRegex();
      clearAll();
      whenSettled(scan);
    });
  }

  // On reload the site is still building its layout. Hiding posts in the middle
  // of that makes it measure wrong, so wait for the load event plus a short pause.
  function whenSettled(fn) {
    const run = delay => setTimeout(() => { settled = true; fn(); }, delay);
    if (settled) return fn();
    if (document.readyState === 'complete') return run(1200);
    window.addEventListener('load', () => run(1200), { once: true });
  }

  // Blur mode: click a blurred item to reveal it.
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-fkf="blur"]');
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    revealed.add(el);
    el.removeAttribute('data-fkf');
  }, true);

  chrome.storage.onChanged.addListener(load);

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg && msg.type === 'getCount') {
      sendResponse({
        count: document.querySelectorAll('[data-fkf]').length,
        slop: document.querySelectorAll('[data-fkf-why="slop"]').length
      });
    }
  });

  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  load();
})();

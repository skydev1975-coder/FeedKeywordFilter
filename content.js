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
  const GENERIC = ['article', '[role="article"]'];

  const host = location.hostname.replace(/^www\./, '');
  const siteKey = Object.keys(SITES).find(k => host === k || host.endsWith('.' + k));
  const selector = (SITES[siteKey] || []).concat(GENERIC).join(',');

  const DEFAULTS = { keywords: [], enabled: true, mode: 'hide', wholeWord: true };
  let settings = { ...DEFAULTS };
  let regex = null;
  let cache = new WeakMap();
  let revealed = new WeakSet();
  let timer = null;
  let settled = false;

  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // Extra phrases that always travel with a keyword.
  const ALIASES = { gta: ['grand theft auto'] };

  // "gta 6" also matches "GTA6", "GTA-6", "gta_6"; matching is case-insensitive.
  // In whole-word mode the keyword may still be followed by a number or a roman
  // numeral (GTA6, GTA5, GTAV, GTAVI) and may start a subreddit name or hashtag
  // (r/gtaonline, #gta6), which a strict word boundary would wrongly reject.
  function buildRegex() {
    const kws = [];
    settings.keywords.map(k => k.trim()).filter(Boolean).forEach(k => {
      kws.push(k);
      (ALIASES[k.toLowerCase()] || []).forEach(a => kws.push(a));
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

  function scan() {
    if (!settings.enabled || !regex) return;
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
      const m = regex.exec(text);
      if (m) {
        if (target.parentElement && target.parentElement.closest('[data-fkf]')) return;
        if (target.getAttribute('data-fkf') !== settings.mode) changed = true;
        target.setAttribute('data-fkf', settings.mode);
        target.setAttribute('data-fkf-kw', m[0].slice(0, 40));
      } else if (target === el) {
        if (el.hasAttribute('data-fkf')) changed = true;
        el.removeAttribute('data-fkf');
        el.removeAttribute('data-fkf-kw');
      }
    });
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
      sendResponse({ count: document.querySelectorAll('[data-fkf]').length });
    }
  });

  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  load();
})();

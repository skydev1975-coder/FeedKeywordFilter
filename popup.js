// Full-screen layout on Firefox for Android (see popup.css).
try {
  chrome.runtime.getPlatformInfo(info => {
    if (info && info.os === 'android') document.documentElement.classList.add('android');
  });
} catch (e) { /* not available: keep the desktop layout */ }

// ---- Developer links (edit here before publishing) -------------------------
const CONFIG = {
  feedbackUrl: 'https://github.com/skydev1975-coder/FeedKeywordFilter/issues/new',   // where suggestions go (GitHub Issues)
  githubUrl: 'https://github.com/skydev1975-coder',
  repo: 'skydev1975-coder/FeedKeywordFilter',             // used by Check for updates
  releasesUrl: 'https://github.com/skydev1975-coder/FeedKeywordFilter/releases',
  squareUrl: 'https://square.link/u/V0XEInQx',
  coffeeUrl: 'https://buymeacoffee.com/skydev1975n',
  btcAddress: '3KTYCLkBbWiJEiszsNtQheNNH8Gmxtk2LE'
};
// ----------------------------------------------------------------------------

const $ = id => document.getElementById(id);
const DEFAULTS = { keywords: [], enabled: true, mode: 'hide', wholeWord: true,
  slopOn: true, slopLevel: 'balanced', slopComments: true, moreSites: true };
const EXTPAY_ID = 'feed-keyword-filter';   // must match background.js
let state = { ...DEFAULTS };

const save = () => chrome.storage.local.set(state);

function render() {
  $('enabled').checked = state.enabled;
  $('mode').value = state.mode;
  $('wholeWord').checked = state.wholeWord;
  $('slopOn').checked = state.slopOn;
  $('slopLevel').value = state.slopLevel;
  $('slopComments').checked = state.slopComments;
  $('moreSites').checked = state.moreSites;
  const list = $('list');
  list.textContent = '';
  state.keywords.forEach((k, i) => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = k;
    const btn = document.createElement('button');
    btn.textContent = '×';
    btn.title = 'Remove';
    btn.onclick = () => { state.keywords.splice(i, 1); save(); render(); };
    li.append(span, btn);
    list.append(li);
  });
  $('empty').hidden = state.keywords.length > 0;
}

function addKeywords(raw) {
  raw.split(',').map(s => s.trim()).filter(Boolean).forEach(k => {
    if (!state.keywords.some(x => x.toLowerCase() === k.toLowerCase())) state.keywords.push(k);
  });
  save();
  render();
}

function updateCount() {
  chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
    if (!tabs[0]) return;
    chrome.tabs.sendMessage(tabs[0].id, { type: 'getCount' }, resp => {
      void chrome.runtime.lastError;
      $('count').textContent = resp
        ? `Filtered on this page: ${resp.count}` + (resp.slop ? ` (${resp.slop} AI slop)` : '')
        : 'Open YouTube or Reddit to see results.';
    });
  });
}

$('addBtn').onclick = () => { addKeywords($('kw').value); $('kw').value = ''; $('kw').focus(); };
$('kw').addEventListener('keydown', e => { if (e.key === 'Enter') $('addBtn').click(); });
$('enabled').onchange = e => { state.enabled = e.target.checked; save(); setTimeout(updateCount, 500); };
$('mode').onchange = e => { state.mode = e.target.value; save(); setTimeout(updateCount, 500); };
$('wholeWord').onchange = e => { state.wholeWord = e.target.checked; save(); setTimeout(updateCount, 500); };

['slopOn', 'slopComments', 'moreSites'].forEach(id => {
  $(id).onchange = e => { state[id] = e.target.checked; save(); setTimeout(updateCount, 500); };
});
$('slopLevel').onchange = e => { state.slopLevel = e.target.value; save(); setTimeout(updateCount, 500); };

chrome.storage.local.get(DEFAULTS, s => {
  state = {};
  Object.keys(DEFAULTS).forEach(k => { state[k] = s[k]; });
  render(); updateCount();
});

// ---- Pro (one-time unlock through ExtensionPay) ----------------------------
(function initPro() {
  const showPro = paid => {
    $('proLocked').hidden = paid;
    $('proOn').hidden = !paid;
    $('proBadge').hidden = !paid;
  };
  chrome.storage.local.get({ proPaid: false }, s => showPro(!!s.proPaid));
  chrome.storage.onChanged.addListener(ch => { if (ch.proPaid) showPro(!!ch.proPaid.newValue); });

  // Developer unlock: Pro is on when this copy is loaded unpacked (Chrome "Load unpacked",
  // Firefox about:debugging "Load Temporary Add-on"). Store installs always report
  // installType "normal", so this never unlocks a published copy.
  const isDevInstall = () => new Promise(res => {
    try { chrome.management.getSelf(i => res(!!i && i.installType === 'development')); } catch (e) { res(false); }
  });
  let extpay = null;
  try { extpay = ExtPay(EXTPAY_ID); } catch (e) { /* payments unavailable */ }
  if (extpay) {
    extpay.getUser()
      .then(async user => chrome.storage.local.set({ proPaid: !!user.paid || await isDevInstall() }))
      .catch(() => { /* offline: keep the saved status */ });
  }

// Open ExtensionPay. If it can't be reached, say so on the button instead of doing nothing.
async function payAction(btn, fn) {
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = "Opening…";
  try {
    if (!extpay) throw new Error("payments unavailable");
    await fn();
    btn.textContent = label;
  } catch (e) {
    console.error("Pro unlock:", e);
    btn.textContent = "Couldn't open it. Try again later";
    setTimeout(() => { btn.textContent = label; }, 4000);
  } finally { btn.disabled = false; }
}
  $('buyPro').onclick = e => payAction(e.currentTarget, () => extpay.openPaymentPage());
  $('restorePro').onclick = e => payAction(e.currentTarget, () => extpay.openLoginPage());

  // Back up / move the keyword list (clipboard works the same in every browser).
  $('copyList').onclick = async () => {
    const btn = $('copyList');
    try { await navigator.clipboard.writeText(state.keywords.join(', ')); btn.textContent = 'Copied!'; }
    catch (e) { btn.textContent = 'Copy failed'; }
    setTimeout(() => { btn.textContent = 'Copy my list'; }, 1500);
  };
  $('pasteList').onclick = () => { $('pasteBox').hidden = !$('pasteBox').hidden; $('pasteText').focus(); };
  $('pasteAdd').onclick = () => {
    addKeywords($('pasteText').value.replace(/\n+/g, ','));
    $('pasteText').value = '';
    $('pasteBox').hidden = true;
  };
})();

// Support section: each row appears only when its value is filled in.
(function initSupport() {
  const set = v => v && !/YOUR_/.test(v);
  const show = (id, on) => { $(id).hidden = !on; return on; };
  const copy = (btnId, text) => {
    $(btnId).onclick = async () => {
      const btn = $(btnId);
      try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied!'; }
      catch (e) { btn.textContent = 'Copy failed'; }
      setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
    };
  };
  let any = false;
  if (set(CONFIG.squareUrl)) {
    $('squareLink').href = CONFIG.squareUrl;
    any = show('squareLink', true) | any;
  }
  if (set(CONFIG.coffeeUrl)) { $('coffeeLink').href = CONFIG.coffeeUrl; any = show('coffeeLink', true) | any; }
  if (set(CONFIG.githubUrl)) { $('githubLink').href = CONFIG.githubUrl; any = show('githubLink', true) | any; }
  if (set(CONFIG.feedbackUrl)) {
    $('feedback').href = CONFIG.feedbackUrl;
    any = show('feedback', true) | any;
  }
  if (set(CONFIG.btcAddress)) {
    $('btcAddr').textContent = CONFIG.btcAddress; $('btcAddr').title = CONFIG.btcAddress;
    copy('copyBtc', CONFIG.btcAddress);
    any = show('btcRow', true) | any;
  }
  $('support').hidden = !any;
})();

// Check for updates: asks GitHub for the latest release, only when the button is clicked.
(function initUpdateCheck() {
  const current = chrome.runtime.getManifest().version;
  $('ver').textContent = `Version ${current}`;
  const parts = v => String(v).replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const newer = (a, b) => {               // true when a is newer than b
    const x = parts(a), y = parts(b);
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    }
    return false;
  };
  const msg = $('updMsg');
  const say = (text, link) => {
    msg.textContent = text;
    if (link) {
      const a = document.createElement('a');
      a.href = link.href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = link.text;
      msg.append(' ', a);
    }
    msg.hidden = false;
  };
  $('updBtn').onclick = async () => {
    const btn = $('updBtn');
    btn.disabled = true; btn.textContent = 'Checking…'; msg.hidden = true;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(`https://api.github.com/repos/${CONFIG.repo}/releases/latest`,
        { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store', signal: ctrl.signal });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const rel = await r.json();
      const latest = String(rel.tag_name || '').replace(/^v/i, '');
      if (!latest) throw new Error('no version');
      if (newer(latest, current)) {
        say(`Version ${latest} is available.`, { href: rel.html_url || CONFIG.releasesUrl, text: 'Get it' });
      } else {
        say(`You have the latest version (${current}).`);
      }
    } catch (e) {
      say("Couldn't check right now.", { href: CONFIG.releasesUrl, text: 'Open releases page' });
    } finally {
      clearTimeout(timer);
      btn.disabled = false; btn.textContent = 'Check for updates';
    }
  };
})();

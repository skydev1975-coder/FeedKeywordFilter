// ---- Developer links (edit here before publishing) -------------------------
const CONFIG = {
  devEmail: 'skyDev (see antiripple.github.io)',     // where suggestions are sent
  githubUrl: 'https://github.com/skydev1975-coder',
  squareUrl: 'https://square.link/u/V0XEInQx',
  coffeeUrl: 'https://buymeacoffee.com/skydev1975n',
  btcAddress: '3KTYCLkBbWiJEiszsNtQheNNH8Gmxtk2LE'
};
// ----------------------------------------------------------------------------

const $ = id => document.getElementById(id);
const DEFAULTS = { keywords: [], enabled: true, mode: 'hide', wholeWord: true };
let state = { ...DEFAULTS };

const save = () => chrome.storage.local.set(state);

function render() {
  $('enabled').checked = state.enabled;
  $('mode').value = state.mode;
  $('wholeWord').checked = state.wholeWord;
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
        ? `Filtered on this page: ${resp.count}`
        : 'Open YouTube or Reddit to see results.';
    });
  });
}

$('addBtn').onclick = () => { addKeywords($('kw').value); $('kw').value = ''; $('kw').focus(); };
$('kw').addEventListener('keydown', e => { if (e.key === 'Enter') $('addBtn').click(); });
$('enabled').onchange = e => { state.enabled = e.target.checked; save(); setTimeout(updateCount, 500); };
$('mode').onchange = e => { state.mode = e.target.value; save(); setTimeout(updateCount, 500); };
$('wholeWord').onchange = e => { state.wholeWord = e.target.checked; save(); setTimeout(updateCount, 500); };

chrome.storage.local.get(DEFAULTS, s => { state = { ...DEFAULTS, ...s }; render(); updateCount(); });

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
  if (set(CONFIG.devEmail)) {
    $('feedback').href = `mailto:${CONFIG.devEmail}?subject=${encodeURIComponent('Feed Keyword Filter - suggestion')}`;
    any = show('feedback', true) | any;
  }
  if (set(CONFIG.btcAddress)) {
    $('btcAddr').textContent = CONFIG.btcAddress; $('btcAddr').title = CONFIG.btcAddress;
    copy('copyBtc', CONFIG.btcAddress);
    any = show('btcRow', true) | any;
  }
  $('support').hidden = !any;
})();

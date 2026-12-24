// Feed Keyword Filter - background: handles the one-time Pro unlock (ExtensionPay).
// Chrome loads this file alone as a service worker; Firefox loads ExtPay.js first (see manifest).
if (typeof ExtPay === 'undefined' && typeof importScripts === 'function') importScripts('ExtPay.js');

const EXTPAY_ID = 'feed-keyword-filter';   // must match the extension id on extensionpay.com
const extpay = ExtPay(EXTPAY_ID);
extpay.startBackground();
// Developer unlock: Pro is on when this copy is loaded unpacked (Chrome "Load unpacked",
// Firefox about:debugging "Load Temporary Add-on"). Store installs always report
// installType "normal", so this never unlocks a published copy.
const isDevInstall = () => new Promise(res => {
  try { chrome.management.getSelf(i => res(!!i && i.installType === 'development')); } catch (e) { res(false); }
});

// Paid status is saved in storage so filtering keeps working offline.
extpay.onPaid.addListener(() => chrome.storage.local.set({ proPaid: true }));

async function refreshPro() {
  if (await isDevInstall()) { await chrome.storage.local.set({ proPaid: true }); return; }
  try {
    const user = await ExtPay(EXTPAY_ID).getUser();
    await chrome.storage.local.set({ proPaid: !!user.paid });
  } catch (e) { /* offline: keep the saved status */ }
}
chrome.runtime.onInstalled.addListener(refreshPro);
chrome.runtime.onStartup.addListener(refreshPro);

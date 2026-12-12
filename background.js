// Feed Keyword Filter - background: handles the one-time Pro unlock (ExtensionPay).
// Chrome loads this file alone as a service worker; Firefox loads ExtPay.js first (see manifest).
if (typeof ExtPay === 'undefined' && typeof importScripts === 'function') importScripts('ExtPay.js');

const EXTPAY_ID = 'feed-keyword-filter';   // must match the extension id on extensionpay.com
const extpay = ExtPay(EXTPAY_ID);
extpay.startBackground();

// Paid status is saved in storage so filtering keeps working offline.
extpay.onPaid.addListener(() => chrome.storage.local.set({ proPaid: true }));

async function refreshPro() {
  try {
    const user = await ExtPay(EXTPAY_ID).getUser();
    await chrome.storage.local.set({ proPaid: !!user.paid });
  } catch (e) { /* offline: keep the saved status */ }
}
chrome.runtime.onInstalled.addListener(refreshPro);
chrome.runtime.onStartup.addListener(refreshPro);

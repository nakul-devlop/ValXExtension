// Background service worker (Manifest V3)

chrome.runtime.onInstalled.addListener(({ reason }) => {
  console.log("Extension installed/updated:", reason);
  chrome.storage.local.set({ enabled: true });
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "PING") {
    sendResponse({ ok: true, timestamp: Date.now() });
  }
  return false;
});

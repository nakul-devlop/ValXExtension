// Content script injected into matching web pages

console.log("[Nexus Technology] Content script loaded on:", window.location.href);

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "GET_PAGE_INFO") {
    sendResponse({
      title: document.title,
      url: window.location.href
    });
  }
  return false;
});

// Allows users to open the side panel by clicking on the action toolbar icon
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error(error));

// Listen for tab updates so the side panel knows when the URL changes
chrome.tabs.onUpdated.addListener((tabId, info, tab) => {
  if (info.status === 'complete' && tab.url && tab.url.includes("youtube.com/watch")) {
    chrome.runtime.sendMessage({ type: "TAB_UPDATED", tabId: tabId }).catch(() => {});
  }
});

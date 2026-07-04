// Listen for messages from the side panel
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "GET_VIDEO_CONTEXT") {
    // YouTube's DOM for video title
    const titleElement = document.querySelector('h1.ytd-watch-metadata yt-formatted-string, h1.title yt-formatted-string');
    // YouTube's DOM for channel name
    const channelElement = document.querySelector('#owner-name a');
    
    if (titleElement) {
      const context = {
        title: titleElement.innerText,
        channel: channelElement ? channelElement.innerText : "Unknown Channel",
        url: window.location.href
      };
      sendResponse(context);
    } else {
      sendResponse({ error: "Could not detect video information. Ensure you are on a YouTube video page." });
    }
  }
  return true;
});

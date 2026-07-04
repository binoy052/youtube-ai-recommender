# YouTube AI Recommender Extension

A modern, dark-mode Chrome Extension that integrates with the Gemini API to recommend highly curated videos/topics based on what you are currently watching on YouTube.

## Features
- **Chrome Side Panel**: Seamlessly displays recommendations alongside the video.
- **Context Awareness**: Automatically extracts the title and channel of the video you are watching.
- **Gemini Powered**: Uses `gemini-flash-latest` via the Google Generative Language API.
- **JSON Mode**: Robust parsing using the Gemini API's JSON mode for reliable output.

## Installation
1. Go to `chrome://extensions/`
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this directory.
4. Open the Extension Options and paste your Gemini API key.
5. Open any YouTube video and click the extension icon to see your recommendations!

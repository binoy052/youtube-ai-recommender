document.addEventListener('DOMContentLoaded', () => {
  const setupView = document.getElementById('setup');
  const mainView = document.getElementById('mainView');
  const optionsBtn = document.getElementById('optionsBtn');
  const generateBtn = document.getElementById('generateBtn');
  const loading = document.getElementById('loading');
  const recommendationsDiv = document.getElementById('recommendations');
  const errorDiv = document.getElementById('error');
  
  const videoTitleEl = document.getElementById('videoTitle');
  const videoChannelEl = document.getElementById('videoChannel');
  
  let currentContext = null;

  // Check for API key
  function checkSetup() {
    chrome.storage.local.get(['geminiApiKey'], (result) => {
      if (!result.geminiApiKey) {
        setupView.classList.remove('hidden');
        mainView.classList.add('hidden');
      } else {
        setupView.classList.add('hidden');
        mainView.classList.remove('hidden');
        fetchVideoContext();
      }
    });
  }

  // Open options page
  optionsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  // Re-check when storage changes
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local' && changes.geminiApiKey) {
      checkSetup();
    }
  });

  // Get current tab and ask content script for details
  async function fetchVideoContext() {
    videoTitleEl.textContent = "Loading...";
    videoChannelEl.textContent = "...";
    currentContext = null;
    generateBtn.disabled = true;
    errorDiv.classList.add('hidden');

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.url || !tab.url.includes("youtube.com/watch")) {
        videoTitleEl.textContent = "Not a YouTube video";
        videoChannelEl.textContent = "Navigate to a video to get started.";
        return;
      }

      chrome.tabs.sendMessage(tab.id, { action: "GET_VIDEO_CONTEXT" }, async (response) => {
        if (chrome.runtime.lastError) {
          // Content script might not be injected yet (e.g., page was opened before extension install)
          try {
            await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              files: ['content.js']
            });
            // Try again after injecting
            chrome.tabs.sendMessage(tab.id, { action: "GET_VIDEO_CONTEXT" }, (retryResponse) => {
              if (chrome.runtime.lastError || !retryResponse || retryResponse.error) {
                showErrorState();
              } else {
                setContext(retryResponse);
              }
            });
          } catch (e) {
            showErrorState();
          }
          return;
        }
        
        if (!response || response.error) {
          showErrorState();
          return;
        }
        
        setContext(response);
      });
    } catch (e) {
      console.error(e);
      showErrorState();
    }
  }

  function showErrorState() {
    videoTitleEl.textContent = "Error reading page";
    videoChannelEl.textContent = "Try refreshing the YouTube page.";
  }

  function setContext(response) {
    currentContext = response;
    videoTitleEl.textContent = response.title;
    videoChannelEl.textContent = response.channel;
    generateBtn.disabled = false;
  }

  // Listen for tab changes from background script
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === "TAB_UPDATED") {
      checkSetup(); // re-fetches context
    }
  });

  // Generate Recommendations via Gemini API
  generateBtn.addEventListener('click', async () => {
    if (!currentContext) return;
    
    recommendationsDiv.innerHTML = '';
    errorDiv.classList.add('hidden');
    loading.classList.remove('hidden');
    generateBtn.disabled = true;
    
    try {
      const result = await chrome.storage.local.get(['geminiApiKey']);
      const apiKey = result.geminiApiKey;
      
      const prompt = `You are a YouTube video recommender. The user is currently watching a video titled "${currentContext.title}" by channel "${currentContext.channel}". 
      Recommend 3 highly related and interesting videos or topics they should watch or listen to next.
      Return the result as a JSON array of objects with the exact keys "title" and "reason".`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: "application/json"
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      const textResponse = data.candidates[0].content.parts[0].text;
      
      const recommendations = JSON.parse(textResponse);
      
      loading.classList.add('hidden');
      renderRecommendations(recommendations);
      
    } catch (err) {
      console.error(err);
      loading.classList.add('hidden');
      // Show exactly what failed to the user
      errorDiv.textContent = `Failed to generate: ${err.message}`;
      errorDiv.classList.remove('hidden');
    } finally {
      generateBtn.disabled = false;
    }
  });

  function renderRecommendations(recs) {
    recommendationsDiv.innerHTML = '';
    recs.forEach(rec => {
      const card = document.createElement('div');
      card.className = 'rec-card';
      
      const title = document.createElement('h3');
      title.className = 'rec-title';
      title.textContent = rec.title;
      
      const reason = document.createElement('p');
      reason.className = 'rec-reason';
      reason.textContent = rec.reason;
      
      const link = document.createElement('a');
      link.className = 'search-link';
      link.textContent = 'Search on YouTube';
      link.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(rec.title)}`;
      link.target = '_blank';
      
      card.appendChild(title);
      card.appendChild(reason);
      card.appendChild(link);
      recommendationsDiv.appendChild(card);
    });
  }

  // Initial check
  checkSetup();
});

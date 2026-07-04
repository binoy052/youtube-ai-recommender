const saveBtn = document.getElementById('saveBtn');
const apiKeyInput = document.getElementById('apiKey');
const statusDiv = document.getElementById('status');

// Load existing key
chrome.storage.local.get(['geminiApiKey'], (result) => {
  if (result.geminiApiKey) {
    apiKeyInput.value = result.geminiApiKey;
  }
});

saveBtn.addEventListener('click', () => {
  const key = apiKeyInput.value.trim();
  chrome.storage.local.set({ geminiApiKey: key }, () => {
    statusDiv.textContent = 'Settings saved!';
    setTimeout(() => {
      statusDiv.textContent = '';
    }, 2000);
  });
});

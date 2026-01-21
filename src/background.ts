// Background service worker (runs in the background)
console.log('Extension background service worker loaded!');

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Extension installed!');
    // You can set default values here
    chrome.storage.local.set({ count: 0 });
  } else if (details.reason === 'update') {
    console.log('Extension updated!');
  }
});

// Example: Listen for tab updates
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    console.log(`Page loaded: ${tab.url}`);
  }
});

// Example: Handle messages from content scripts or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getData') {
    // Handle data requests
    sendResponse({ success: true, data: 'Some data' });
  }
  return true; // Keep the message channel open for async response
});

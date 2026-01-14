// Background service worker - kept minimal for this simple extension

// Listen for extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('College LAN Auto-Login extension installed');
});

// Optional: You can add periodic checks here if needed
// For now, keeping it simple as content script handles the logic
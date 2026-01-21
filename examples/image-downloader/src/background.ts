// Background service worker for image downloader
console.log('Image Downloader background service worker loaded!');

const BACKEND_URL = 'http://localhost:3000/api/images';
const MAX_IMAGES = 10;

// Load saved images count
async function getSavedImagesCount(): Promise<number> {
  return new Promise((resolve) => {
    chrome.storage.local.get(['savedImages'], (result) => {
      resolve(result.savedImages?.length || 0);
    });
  });
}

// Save image to backend
async function saveImageToBackend(
  url: string,
  data: string,
  type: string,
  extension: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if we've reached the limit
    const currentCount = await getSavedImagesCount();
    if (currentCount >= MAX_IMAGES) {
      return { success: false, error: 'Maximum of 10 images already saved' };
    }

    // Send to backend
    const response = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url,
        data,
        type,
        extension,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return { success: false, error: `Backend error: ${error}` };
    }

    const result = await response.json();

    // Update saved images list
    chrome.storage.local.get(['savedImages'], (storageResult) => {
      const savedImages = storageResult.savedImages || [];
      savedImages.push({
        url,
        timestamp: Date.now(),
        id: result.id,
      });
      // Keep only the last 10
      const trimmed = savedImages.slice(-MAX_IMAGES);
      chrome.storage.local.set({ savedImages: trimmed });
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'saveImage') {
    saveImageToBackend(message.url, message.data, message.type, message.extension)
      .then((result) => {
        sendResponse(result);
      })
      .catch((error) => {
        sendResponse({ success: false, error: error.message });
      });
    return true; // Keep channel open for async response
  }
  return true;
});

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Image Downloader extension installed!');
    chrome.storage.local.set({ savedImages: [] });
  }
});

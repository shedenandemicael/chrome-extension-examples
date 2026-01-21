// Content script for image downloader
console.log('Image Downloader extension loaded!');

// Find all images on the page (including those in <source> tags and <img> tags)
function findAllImages(): Array<{ url: string; element: HTMLElement }> {
  const images: Array<{ url: string; element: HTMLElement }> = [];

  // Find all <img> tags
  document.querySelectorAll('img').forEach((img) => {
    if (img.src) {
      images.push({ url: img.src, element: img });
    }
    // Also check srcset
    if (img.srcset) {
      img.srcset.split(',').forEach((src) => {
        const url = src.trim().split(' ')[0];
        if (url) images.push({ url, element: img });
      });
    }
  });

  // Find all <source> tags (used in <picture> elements)
  document.querySelectorAll('source').forEach((source) => {
    if (source.srcset) {
      source.srcset.split(',').forEach((src) => {
        const url = src.trim().split(' ')[0];
        if (url) images.push({ url, element: source });
      });
    }
    if ((source as HTMLSourceElement).src) {
      images.push({ url: (source as HTMLSourceElement).src, element: source });
    }
  });

  // Remove duplicates
  const uniqueImages = new Map<string, { url: string; element: HTMLElement }>();
  images.forEach((img) => {
    if (!uniqueImages.has(img.url)) {
      uniqueImages.set(img.url, img);
    }
  });

  return Array.from(uniqueImages.values());
}

// Download and send image to backend
async function downloadImage(url: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Fetch the image as a blob
    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.statusText}`);
    }

    const blob = await response.blob();
    
    // Convert blob to base64
    const reader = new FileReader();
    const base64Promise = new Promise<string>((resolve, reject) => {
      reader.onloadend = () => {
        const base64 = reader.result as string;
        resolve(base64.split(',')[1]); // Remove data:image/...;base64, prefix
      };
      reader.onerror = reject;
    });
    reader.readAsDataURL(blob);
    const base64Data = await base64Promise;

    // Get image type from blob
    const imageType = blob.type || 'image/jpeg';
    const extension = imageType.split('/')[1] || 'jpg';

    // Send to background script which will forward to backend
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(
        {
          action: 'saveImage',
          url,
          data: base64Data,
          type: imageType,
          extension,
        },
        (response) => {
          if (chrome.runtime.lastError) {
            resolve({ success: false, error: chrome.runtime.lastError.message });
          } else {
            resolve(response || { success: false, error: 'No response from backend' });
          }
        }
      );
    });
  } catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'downloadImages') {
    const images = findAllImages();
    
    // Limit to 10 images
    const imagesToDownload = images.slice(0, 10);
    
    // Download all images
    Promise.all(imagesToDownload.map((img) => downloadImage(img.url)))
      .then((results) => {
        const successCount = results.filter((r) => r.success).length;
        sendResponse({ 
          success: true, 
          total: imagesToDownload.length,
          downloaded: successCount,
          images: imagesToDownload.map((img) => img.url)
        });
      })
      .catch((error) => {
        sendResponse({ success: false, error: error.message });
      });
    
    return true; // Keep channel open for async response
  } else if (message.action === 'getImageCount') {
    const images = findAllImages();
    sendResponse({ count: images.length });
  }
  return true;
});

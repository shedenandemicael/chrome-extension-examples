// Content script that runs on web pages
console.log('Extension content script loaded!');

let mediaBlockingEnabled = false;
const blockedMedia = new WeakMap<HTMLElement, { originalDisplay: string }>();

// Generic function to replace any media element with a black screen
function replaceMediaWithBlack(element: HTMLElement) {
  if (blockedMedia.has(element)) {
    return; // Already blocked
  }

  // Store original properties
  const originalDisplay = element.style.display || '';
  blockedMedia.set(element, { originalDisplay });

  // Get the element's dimensions - try multiple methods
  let width = element.offsetWidth || element.clientWidth || 
              parseInt(element.getAttribute('width') || '0') || 100;
  let height = element.offsetHeight || element.clientHeight || 
               parseInt(element.getAttribute('height') || '0') || 100;

  // For images, try natural dimensions
  if (element instanceof HTMLImageElement) {
    width = width || (element as HTMLImageElement).naturalWidth || 100;
    height = height || (element as HTMLImageElement).naturalHeight || 100;
  }

  // For videos, try videoWidth/videoHeight
  if (element instanceof HTMLVideoElement) {
    width = width || (element as HTMLVideoElement).videoWidth || 640;
    height = height || (element as HTMLVideoElement).videoHeight || 360;
  }

  // If dimensions are still 0, use defaults
  if (width === 0 || height === 0) {
    if (element instanceof HTMLVideoElement) {
      width = 640;
      height = 360;
    } else if (element instanceof HTMLAudioElement) {
      width = 300;
      height = 50;
    } else {
      width = 100;
      height = 100;
    }
  }

  // Create a black div to replace the media element
  const blackScreen = document.createElement('div');
  blackScreen.className = 'media-blocker-black-screen';
  blackScreen.style.cssText = `
    display: inline-block;
    width: ${width}px;
    height: ${height}px;
    min-width: ${width}px;
    min-height: ${height}px;
    background-color: #000000;
    vertical-align: middle;
    box-sizing: border-box;
  `;

  // Copy any margin/padding from the original element
  const elementStyle = window.getComputedStyle(element);
  blackScreen.style.margin = elementStyle.margin;
  blackScreen.style.padding = elementStyle.padding;

  // Replace the element with the black screen
  if (element.parentNode) {
    element.parentNode.insertBefore(blackScreen, element);
    element.style.display = 'none';
    
    // Also pause media if it's playing
    if (element instanceof HTMLVideoElement || element instanceof HTMLAudioElement) {
      (element as HTMLVideoElement | HTMLAudioElement).pause();
    }
  }

  // Store reference to black screen for later removal
  (element as any).__blackScreen = blackScreen;

  // Update dimensions when element loads (for images and videos)
  if (element instanceof HTMLImageElement && !(element as HTMLImageElement).complete) {
    element.addEventListener('load', () => {
      if (blockedMedia.has(element) && blackScreen.parentNode) {
        const newWidth = element.offsetWidth || (element as HTMLImageElement).naturalWidth || width;
        const newHeight = element.offsetHeight || (element as HTMLImageElement).naturalHeight || height;
        blackScreen.style.width = newWidth + 'px';
        blackScreen.style.height = newHeight + 'px';
        blackScreen.style.minWidth = newWidth + 'px';
        blackScreen.style.minHeight = newHeight + 'px';
      }
    }, { once: true });
  } else if (element instanceof HTMLVideoElement) {
    element.addEventListener('loadedmetadata', () => {
      if (blockedMedia.has(element) && blackScreen.parentNode) {
        const newWidth = element.offsetWidth || (element as HTMLVideoElement).videoWidth || width;
        const newHeight = element.offsetHeight || (element as HTMLVideoElement).videoHeight || height;
        blackScreen.style.width = newWidth + 'px';
        blackScreen.style.height = newHeight + 'px';
        blackScreen.style.minWidth = newWidth + 'px';
        blackScreen.style.minHeight = newHeight + 'px';
      }
    }, { once: true });
  }
}

// Function to restore a media element
function restoreMedia(element: HTMLElement) {
  const stored = blockedMedia.get(element);
  if (!stored) {
    return; // Wasn't blocked
  }

  // Remove black screen
  const blackScreen = (element as any).__blackScreen;
  if (blackScreen && blackScreen.parentNode) {
    blackScreen.parentNode.removeChild(blackScreen);
  }
  delete (element as any).__blackScreen;

  // Restore element
  element.style.display = stored.originalDisplay || '';

  blockedMedia.delete(element);
}

// Function to block all media on the page
function blockAllMedia() {
  // Block images
  const images = document.querySelectorAll('img');
  images.forEach((img) => {
    replaceMediaWithBlack(img);
  });

  // Block videos
  const videos = document.querySelectorAll('video');
  videos.forEach((video) => {
    replaceMediaWithBlack(video);
  });

  // Block audio
  const audios = document.querySelectorAll('audio');
  audios.forEach((audio) => {
    replaceMediaWithBlack(audio);
  });
}

// Function to restore all media
function restoreAllMedia() {
  // Restore images
  const images = document.querySelectorAll('img');
  images.forEach((img) => {
    restoreMedia(img);
  });

  // Restore videos
  const videos = document.querySelectorAll('video');
  videos.forEach((video) => {
    restoreMedia(video);
  });

  // Restore audio
  const audios = document.querySelectorAll('audio');
  audios.forEach((audio) => {
    restoreMedia(audio);
  });
}

// MutationObserver to handle dynamically added images
let observer: MutationObserver | null = null;

function startObserving() {
  if (observer) {
    observer.disconnect();
  }

  observer = new MutationObserver((mutations) => {
    if (!mediaBlockingEnabled) {
      return;
    }

    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as HTMLElement;
          
          // Check if the added node is a media element
          if (element.tagName === 'IMG' || element.tagName === 'VIDEO' || element.tagName === 'AUDIO') {
            replaceMediaWithBlack(element);
          }
          
          // Check for media elements within the added node
          const mediaElements = element.querySelectorAll?.('img, video, audio');
          if (mediaElements) {
            mediaElements.forEach((media) => {
              replaceMediaWithBlack(media as HTMLElement);
            });
          }
        }
      });
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'toggleMediaBlocking') {
    mediaBlockingEnabled = message.enabled;
    
    if (mediaBlockingEnabled) {
      blockAllMedia();
      startObserving();
    } else {
      restoreAllMedia();
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    }
    
    sendResponse({ success: true, enabled: mediaBlockingEnabled });
  } else if (message.action === 'getMediaBlockingStatus') {
    sendResponse({ enabled: mediaBlockingEnabled });
  }
  return true;
});

// Load initial state from storage
chrome.storage.local.get(['mediaBlockingEnabled'], (result) => {
  if (result.mediaBlockingEnabled) {
    mediaBlockingEnabled = true;
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        blockAllMedia();
        startObserving();
      });
    } else {
      blockAllMedia();
      startObserving();
    }
  }
});

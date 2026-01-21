import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './popup.css';

const Popup: React.FC = () => {
  const [imageCount, setImageCount] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<{
    success: boolean;
    total?: number;
    downloaded?: number;
    error?: string;
  } | null>(null);
  const [savedImages, setSavedImages] = useState<Array<{ url: string; timestamp: number }>>([]);

  useEffect(() => {
    // Get image count on current page
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'getImageCount' }, (response) => {
          if (response && response.count !== undefined) {
            setImageCount(response.count);
          }
        });
      }
    });

    // Load saved images list
    chrome.storage.local.get(['savedImages'], (result) => {
      if (result.savedImages) {
        setSavedImages(result.savedImages);
      }
    });
  }, []);

  const handleDownload = () => {
    setDownloading(true);
    setDownloadStatus(null);

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'downloadImages' }, (response) => {
          setDownloading(false);
          if (response && response.success) {
            setDownloadStatus({
              success: true,
              total: response.total,
              downloaded: response.downloaded,
            });
            // Reload saved images
            chrome.storage.local.get(['savedImages'], (result) => {
              if (result.savedImages) {
                setSavedImages(result.savedImages);
              }
            });
          } else {
            setDownloadStatus({
              success: false,
              error: response?.error || 'Failed to download images',
            });
          }
        });
      }
    });
  };

  return (
    <div className="popup-container">
      <div className="header">
        <h1>Image Downloader</h1>
      </div>
      <div className="content">
        <div className="info-section">
          <p className="label">Images Found:</p>
          <p className="count">{imageCount} (max 10 will be saved)</p>
        </div>

        <div className="button-section">
          <button
            onClick={handleDownload}
            disabled={downloading || imageCount === 0}
            className="btn btn-primary"
          >
            {downloading ? 'Downloading...' : 'Download Images'}
          </button>
        </div>

        {downloadStatus && (
          <div className={`status-section ${downloadStatus.success ? 'success' : 'error'}`}>
            {downloadStatus.success ? (
              <p>✓ Downloaded {downloadStatus.downloaded} of {downloadStatus.total} images</p>
            ) : (
              <p>✗ Error: {downloadStatus.error}</p>
            )}
          </div>
        )}

        {savedImages.length > 0 && (
          <div className="saved-section">
            <p className="label">Total Saved: {savedImages.length}</p>
            <p className="note">(Limited to 10 total images)</p>
          </div>
        )}
      </div>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<Popup />);
}

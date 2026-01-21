import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './popup.css';

const Popup: React.FC = () => {
  const [mediaBlockingEnabled, setMediaBlockingEnabled] = useState(false);
  const [currentUrl, setCurrentUrl] = useState<string>('');

  useEffect(() => {
    // Get the current tab URL
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.url) {
        setCurrentUrl(tabs[0].url);
      }
    });

    // Load saved media blocking state from storage
    chrome.storage.local.get(['mediaBlockingEnabled'], (result) => {
      if (result.mediaBlockingEnabled !== undefined) {
        setMediaBlockingEnabled(result.mediaBlockingEnabled);
      }
    });

    // Get current status from content script
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'getMediaBlockingStatus' }, (response) => {
          if (response && response.enabled !== undefined) {
            setMediaBlockingEnabled(response.enabled);
          }
        });
      }
    });
  }, []);

  const handleToggleMediaBlocking = () => {
    const newState = !mediaBlockingEnabled;
    setMediaBlockingEnabled(newState);
    
    // Save to storage
    chrome.storage.local.set({ mediaBlockingEnabled: newState });
    
    // Send message to content script
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { 
          action: 'toggleMediaBlocking', 
          enabled: newState 
        });
      }
    });
  };

  return (
    <div className="popup-container">
      <div className="header">
        <h1>Media Blocker</h1>
      </div>
      <div className="content">
        <div className="toggle-section">
          <div className="toggle-header">
            <p className="label">Block All Media</p>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={mediaBlockingEnabled}
                onChange={handleToggleMediaBlocking}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
          <p className="toggle-description">
            {mediaBlockingEnabled 
              ? 'Images, videos, and audio are blocked' 
              : 'Click to block all media content'}
          </p>
        </div>
      </div>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<Popup />);
}

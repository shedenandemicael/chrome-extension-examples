# Media Blocker Example

This example demonstrates how to block all media content (images, videos, audio) on web pages.

## Quick Start

1. Switch to this example:
```bash
npm run switch:media-blocker
```

2. Build:
```bash
npm run build
```

3. Load in Chrome:
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

## How It Works

- Uses a content script to find all `<img>`, `<video>`, and `<audio>` elements
- Replaces them with black `<div>` elements
- Uses MutationObserver to handle dynamically loaded content
- Stores preference in Chrome storage

## Features

- Single toggle to enable/disable blocking
- Works on all websites
- Handles lazy-loaded images
- Preserves page layout

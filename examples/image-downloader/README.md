# Image Downloader Example

This example demonstrates how to download images from web pages and save them to a backend server.

## Quick Start

1. **Start the backend server** (in a separate terminal):
```bash
npm run backend:start
```

2. **Switch to this example**:
```bash
npm run switch:image-downloader
```

3. **Build the extension**:
```bash
npm run build
```

4. **Load in Chrome**:
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

## How It Works

- Content script finds all images (including `<source>` tags in `<picture>` elements)
- Downloads images as base64 data
- Sends to background script
- Background script forwards to backend server
- Backend saves images to disk (limited to 10 images)

## Backend Server

The backend server runs on `http://localhost:3000` and provides:
- Image storage (saves to `backend/images/`)
- API endpoints for saving/retrieving images
- Automatic cleanup (keeps only 10 most recent images)

## Features

- Finds images in `<img>` tags and `<source>` tags
- Handles `srcset` attributes
- Limits to 10 total saved images
- Shows download progress
- Displays saved image count

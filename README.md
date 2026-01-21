# Chrome Extension Examples

This repository contains two example Chrome extensions built with React and TypeScript. Perfect for learning how to build browser extensions!

## Examples

1. **Media Blocker** - Blocks all images, videos, and audio on web pages
2. **Image Downloader** - Downloads images from web pages and saves them to a backend server

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Google Chrome browser

### Installation

1. Clone or download this repository
2. Install dependencies:
```bash
npm install
```

## Example 1: Media Blocker

This extension replaces all media content (images, videos, audio) on web pages with black screens.

### Setup

1. Switch to the media-blocker example:
```bash
npm run switch:media-blocker
```

2. Build the extension:
```bash
npm run build
```

3. Load in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

### Usage

- Click the extension icon
- Toggle "Block All Media" ON/OFF
- All images, videos, and audio will be replaced with black screens when enabled

## Example 2: Image Downloader

This extension finds all images on a webpage (including those in `<source>` tags) and saves them to a backend server (limited to 10 images).

### Setup

1. **Start the backend server** (required for this example):
```bash
npm run backend:start
```
   This will:
   - Install backend dependencies
   - Start the server on `http://localhost:3000`
   - Create an `images/` directory to store downloaded images

2. **Switch to the image-downloader example**:
```bash
npm run switch:image-downloader
```

3. **Build the extension**:
```bash
npm run build
```

4. **Load in Chrome**:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

### Usage

1. Navigate to any webpage with images
2. Click the extension icon
3. Click "Download Images" button
4. The extension will:
   - Find all images on the page (including `<source>` tags)
   - Download up to 10 images
   - Save them to the backend server
   - Store them in `examples/image-downloader/backend/images/`

### Backend API

The backend server provides these endpoints:

- `POST /api/images` - Save an image
- `GET /api/images` - Get list of all saved images
- `GET /api/images/:id` - Get a specific image
- `DELETE /api/images/:id` - Delete an image

Images are stored in `examples/image-downloader/backend/images/` and limited to 10 total images (oldest are deleted when limit is reached).

## Switching Between Examples

To switch between examples, use these commands:

```bash
# Switch to Media Blocker
npm run switch:media-blocker

# Switch to Image Downloader
npm run switch:image-downloader
```

After switching, always rebuild:
```bash
npm run build
```

And reload the extension in Chrome (`chrome://extensions/` → click reload icon).

## Project Structure

```
extension-ex/
├── examples/
│   ├── media-blocker/          # Example 1: Media blocking
│   │   ├── src/
│   │   ├── popup.html
│   │   ├── manifest.json
│   │   └── icons/
│   └── image-downloader/       # Example 2: Image downloading
│       ├── src/
│       ├── popup.html
│       ├── manifest.json
│       ├── icons/
│       └── backend/             # Backend server
│           ├── server.js
│           ├── package.json
│           └── images/         # Saved images (created on first run)
├── src/                         # Active example (copied from examples/)
├── dist/                        # Built extension (load this in Chrome)
├── switch-example.js            # Script to switch between examples
└── package.json
```

## Development

### Watch Mode

To automatically rebuild when files change:
```bash
npm run dev
```

Then reload the extension in Chrome after each change.

### Generating Icons

If you need to regenerate icons:
```bash
npm run icons
```

This creates SVG icons that you can convert to PNG files.

## Notes

- **Media Blocker**: Works immediately, no backend required
- **Image Downloader**: Requires the backend server to be running
- Both examples use the same build system (Vite + React + TypeScript)
- The extension is built to the `dist/` folder
- Always reload the extension in Chrome after rebuilding

## Troubleshooting

**Extension not loading?**
- Make sure you're loading the `dist/` folder, not the root directory
- Check that `npm run build` completed successfully
- Try removing and re-adding the extension

**Image Downloader not working?**
- Make sure the backend server is running (`npm run backend:start`)
- Check that the server is on `http://localhost:3000`
- Open browser console to see any error messages

**Can't switch examples?**
- Make sure you ran the switch command: `npm run switch:example-name`
- Rebuild after switching: `npm run build`
- Reload the extension in Chrome

## Contributing

This is an educational example project. Feel free to use it as a starting point for your own Chrome extensions!

## License

MIT License - see [LICENSE](LICENSE) file for details.

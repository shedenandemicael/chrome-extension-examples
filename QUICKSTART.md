# Quick Start Guide

This guide is for people with limited React knowledge. Just follow these simple steps!

## First Time Setup

1. **Install dependencies:**
```bash
npm install
```

That's it! You're ready to try the examples.

---

## Example 1: Media Blocker (Easiest - No Backend Needed)

**3 simple commands:**

```bash
npm run switch:media-blocker
npm run build
```

Then:
- Open Chrome → `chrome://extensions/`
- Enable "Developer mode" (top right)
- Click "Load unpacked"
- Select the `dist` folder

**Done!** Click the extension icon and toggle it on/off.

---

## Example 2: Image Downloader (Needs Backend)

**Step 1: Start the backend** (keep this terminal open):
```bash
npm run backend:start
```

**Step 2: In a NEW terminal, switch and build:**
```bash
npm run switch:image-downloader
npm run build
```

**Step 3: Load in Chrome** (same as above):
- Open Chrome → `chrome://extensions/`
- Enable "Developer mode"
- Click "Load unpacked"
- Select the `dist` folder

**Done!** Visit any website with images and click "Download Images".

---

## Switching Between Examples

Just run:
```bash
npm run switch:media-blocker
# or
npm run switch:image-downloader
```

Then always rebuild:
```bash
npm run build
```

And reload the extension in Chrome (click the reload icon on the extension card).

---

## What Each Command Does

- `npm install` - Downloads all required code libraries
- `npm run switch:example-name` - Copies the example files to the main folder
- `npm run build` - Compiles the code into files Chrome can use
- `npm run backend:start` - Starts the server for the image downloader (only needed for that example)

That's it! No need to understand React or TypeScript - just run the commands.

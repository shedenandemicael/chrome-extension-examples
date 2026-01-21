// Simple Express server for storing images
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const IMAGES_DIR = path.join(__dirname, 'images');
const MAX_IMAGES = 10;

// Create images directory if it doesn't exist
if (!fs.existsSync(IMAGES_DIR)) {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Large limit for base64 images

// Store to track saved images
let savedImages = [];

// Load saved images list
const imagesFile = path.join(__dirname, 'images.json');
if (fs.existsSync(imagesFile)) {
  try {
    savedImages = JSON.parse(fs.readFileSync(imagesFile, 'utf8'));
  } catch (e) {
    console.log('Could not load images.json, starting fresh');
  }
}

// Save images list to file
function saveImagesList() {
  fs.writeFileSync(imagesFile, JSON.stringify(savedImages, null, 2));
}

// API endpoint to save image
app.post('/api/images', (req, res) => {
  try {
    const { url, data, type, extension } = req.body;

    if (!data) {
      return res.status(400).json({ error: 'No image data provided' });
    }

    // Check if we've reached the limit
    if (savedImages.length >= MAX_IMAGES) {
      // Remove oldest image
      const oldest = savedImages.shift();
      if (oldest && oldest.filename) {
        const oldPath = path.join(IMAGES_DIR, oldest.filename);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
    }

    // Generate filename
    const timestamp = Date.now();
    const filename = `image_${timestamp}.${extension || 'jpg'}`;
    const filepath = path.join(IMAGES_DIR, filename);

    // Convert base64 to buffer and save
    const buffer = Buffer.from(data, 'base64');
    fs.writeFileSync(filepath, buffer);

    // Add to saved images list
    const imageInfo = {
      id: timestamp,
      url,
      filename,
      type,
      timestamp,
    };
    savedImages.push(imageInfo);
    saveImagesList();

    console.log(`Saved image: ${filename} (${savedImages.length}/${MAX_IMAGES})`);

    res.json({ success: true, id: timestamp, filename });
  } catch (error) {
    console.error('Error saving image:', error);
    res.status(500).json({ error: error.message });
  }
});

// API endpoint to get all saved images
app.get('/api/images', (req, res) => {
  res.json({ images: savedImages, count: savedImages.length });
});

// API endpoint to get a specific image
app.get('/api/images/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const image = savedImages.find((img) => img.id === id);

  if (!image) {
    return res.status(404).json({ error: 'Image not found' });
  }

  const filepath = path.join(IMAGES_DIR, image.filename);
  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ error: 'Image file not found' });
  }

  res.sendFile(filepath);
});

// API endpoint to delete an image
app.delete('/api/images/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = savedImages.findIndex((img) => img.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Image not found' });
  }

  const image = savedImages[index];
  const filepath = path.join(IMAGES_DIR, image.filename);
  if (fs.existsSync(filepath)) {
    fs.unlinkSync(filepath);
  }

  savedImages.splice(index, 1);
  saveImagesList();

  res.json({ success: true });
});

// Start server
app.listen(PORT, () => {
  console.log(`Image Downloader backend server running on http://localhost:${PORT}`);
  console.log(`Images directory: ${IMAGES_DIR}`);
  console.log(`Current images: ${savedImages.length}/${MAX_IMAGES}`);
});

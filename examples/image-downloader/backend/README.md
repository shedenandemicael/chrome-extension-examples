# Image Downloader Backend Server

Simple Express.js server for storing downloaded images from the Chrome extension.

## Setup

Install dependencies:
```bash
npm install
```

## Usage

Start the server:
```bash
npm start
```

The server will:
- Run on `http://localhost:3000`
- Create an `images/` directory to store downloaded images
- Limit storage to 10 images (oldest are deleted when limit is reached)

## API Endpoints

- `POST /api/images` - Save an image (requires `url`, `data`, `type`, `extension` in JSON body)
- `GET /api/images` - Get list of all saved images
- `GET /api/images/:id` - Get a specific image file
- `DELETE /api/images/:id` - Delete an image

## Storage

- Images are saved to the `images/` directory
- Image metadata is stored in `images.json`
- Maximum of 10 images (oldest are automatically deleted)

// Script to generate extension icons
// Run with: npm run icons

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create a simple SVG icon
const svgIcon = `<svg width="128" height="128" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="128" height="128" fill="url(#grad)" rx="20"/>
  <text x="64" y="80" font-family="Arial, sans-serif" font-size="72" font-weight="bold" fill="white" text-anchor="middle">E</text>
</svg>`;

const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Save SVG
const svgPath = path.join(iconsDir, 'icon.svg');
fs.writeFileSync(svgPath, svgIcon);

// Generate PNG files at required sizes
const sizes = [16, 48, 128];

console.log('Generating PNG icons...');

for (const size of sizes) {
  const outputPath = path.join(iconsDir, `icon${size}.png`);
  await sharp(Buffer.from(svgIcon))
    .resize(size, size)
    .png()
    .toFile(outputPath);
  console.log(`✓ Created icon${size}.png (${size}x${size})`);
}

console.log('\nAll icons generated successfully!');

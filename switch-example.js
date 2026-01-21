// Script to switch between extension examples
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const example = process.argv[2];

if (!example) {
  console.log('Usage: node switch-example.js <example-name>');
  console.log('Available examples:');
  console.log('  - media-blocker');
  console.log('  - image-downloader');
  process.exit(1);
}

const examplePath = path.join(__dirname, 'examples', example);

if (!fs.existsSync(examplePath)) {
  console.error(`Example "${example}" not found!`);
  console.log('Available examples: media-blocker, image-downloader');
  process.exit(1);
}

// Copy example files to root
const filesToCopy = ['src', 'popup.html', 'manifest.json'];

console.log(`Switching to example: ${example}`);

filesToCopy.forEach((file) => {
  const src = path.join(examplePath, file);
  const dest = path.join(__dirname, file);

  if (fs.existsSync(src)) {
    // Remove existing file/directory
    if (fs.existsSync(dest)) {
      if (fs.statSync(dest).isDirectory()) {
        fs.rmSync(dest, { recursive: true, force: true });
      } else {
        fs.unlinkSync(dest);
      }
    }

    // Copy new file/directory
    if (fs.statSync(src).isDirectory()) {
      fs.cpSync(src, dest, { recursive: true });
    } else {
      fs.copyFileSync(src, dest);
    }
    console.log(`  ✓ Copied ${file}`);
  }
});

// Copy icons if they exist
const iconsSrc = path.join(examplePath, 'icons');
const iconsDest = path.join(__dirname, 'icons');
if (fs.existsSync(iconsSrc)) {
  if (fs.existsSync(iconsDest)) {
    fs.rmSync(iconsDest, { recursive: true, force: true });
  }
  fs.cpSync(iconsSrc, iconsDest, { recursive: true });
  console.log('  ✓ Copied icons');
} else {
  // Use root icons if example doesn't have its own
  console.log('  ℹ Using root icons');
}

console.log(`\n✓ Switched to "${example}" example!`);
console.log('Run "npm run build" to build the extension.');

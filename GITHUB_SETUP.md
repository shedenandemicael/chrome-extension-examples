# GitHub Setup Instructions

## Option 1: Using GitHub Web Interface (Recommended for Beginners)

### Step 1: Create Repository on GitHub
1. Go to https://github.com and sign in
2. Click the "+" icon (top right) → "New repository"
3. Fill in:
   - **Repository name**: `chrome-extension-examples`
   - **Description**: "Two example Chrome extensions: Media Blocker and Image Downloader"
   - Choose **Public** or **Private**
   - **DO NOT** check "Initialize with README" (we already have one)
   - **DO NOT** add .gitignore or license (we already have these)
4. Click "Create repository"

### Step 2: Push Your Code
Run these commands in your terminal (from the project directory):

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial commit: Chrome extension examples"

# Add the remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/chrome-extension-examples.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Option 2: Using GitHub CLI (if you have it installed)

```bash
# Initialize git
git init
git add .
git commit -m "Initial commit: Chrome extension examples"

# Create and push to GitHub in one command
gh repo create chrome-extension-examples --public --source=. --remote=origin --push
```

## Option 3: Using GitHub Desktop

1. Download GitHub Desktop from https://desktop.github.com
2. Open GitHub Desktop
3. File → Add Local Repository → Select this folder
4. Click "Publish repository" button
5. Fill in the repository details and click "Publish"

## After Uploading

Your repository will be available at:
`https://github.com/YOUR_USERNAME/chrome-extension-examples`

You can share this URL with others!

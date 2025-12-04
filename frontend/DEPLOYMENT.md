# GitHub Pages Deployment Guide

## Step 1: Update package.json

1. Open `package.json`
2. Replace `YOUR_USERNAME` and `YOUR_REPO_NAME` in the homepage field with your actual GitHub username and repository name.

For example, if your GitHub username is `johndoe` and your repo is `sudoku-game`, change:
```json
"homepage": "https://YOUR_USERNAME.github.io/YOUR_REPO_NAME"
```
to:
```json
"homepage": "https://johndoe.github.io/sudoku-game"
```

## Step 2: Install gh-pages

Run this command in your terminal:
```bash
npm install --save-dev gh-pages
```

## Step 3: Initialize Git (if not already done)

```bash
git init
git add .
git commit -m "Initial commit"
```

## Step 4: Create GitHub Repository

1. Go to GitHub and create a new repository
2. Don't initialize it with a README (if you already have files)
3. Copy the repository URL

## Step 5: Connect Local Repository to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

## Step 6: Deploy to GitHub Pages

Run this command:
```bash
npm run deploy
```

This will:
- Build your React app
- Create a `gh-pages` branch
- Deploy the build folder to GitHub Pages

## Step 7: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click on **Settings**
3. Scroll down to **Pages** section
4. Under **Source**, select `gh-pages` branch
5. Click **Save**

## Step 8: Access Your Site

Your site will be available at:
```
https://YOUR_USERNAME.github.io/YOUR_REPO_NAME
```

## Important Notes for React Router

Since we're using React Router, you need to handle client-side routing. The `homepage` field in package.json helps with this, but you may also need to:

1. Create a `404.html` file in the `public` folder (optional, but recommended)
2. Or configure your hosting to redirect all routes to `index.html`

## Updating Your Deployment

Every time you make changes and want to update the live site:

```bash
git add .
git commit -m "Your commit message"
git push
npm run deploy
```

## Troubleshooting

- If the site shows a blank page, check the browser console for errors
- Make sure the `homepage` field in package.json matches your GitHub Pages URL exactly
- Clear your browser cache if you see old content
- Wait a few minutes after deployment - GitHub Pages can take a few minutes to update


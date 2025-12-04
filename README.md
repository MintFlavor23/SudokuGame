# Sudoku Game Monorepo

This repository hosts the Project 3 full-stack Sudoku application. The codebase is split into two sections, each with its own `package.json`, plus this root-level package for managing the workspace.

## Directory Structure

- `frontend/` – React (Create React App) client that users interact with
- `backend/` – Node/Express API connected to MongoDB via Mongoose
- `package.json` (root) – helper scripts for installing dependencies and running each section

## Prerequisites

- Node.js 18+
- npm 9+
- MongoDB (local or Atlas connection string)

## Installation

From the repository root:

```bash
npm run install:frontend   # installs React dependencies
npm run install:backend    # installs Express/Mongo dependencies
# or run both at once
npm install
```

## Running Locally

Open two terminals from the project root:

```bash
npm run start:backend   # starts Express server on http://localhost:3001
npm run start:frontend  # starts CRA dev server on http://localhost:3000
```

You can also run the production React build with:

```bash
npm run build           # runs `npm run build` inside frontend/
```

The frontend automatically proxies API requests to `http://localhost:3001` in development. Update `frontend/.env` (or `REACT_APP_API_URL`) if you deploy the backend elsewhere.

## Deployment Notes

- Do **not** commit `node_modules`; the existing `.gitignore` handles this.
- Refer to `frontend/DEPLOYMENT.md` for the CRA GitHub Pages workflow.
- Backend deployment (Render/Heroku/Railway) requires the same environment variables described in `backend/.env.example`.

For feature-level documentation (pages, APIs, etc.), see `frontend/README.md`.

# Sudoku Game - Project 3

A full-stack Sudoku game application built with React frontend and Express backend, featuring user authentication, game creation, and high score tracking.

## Features

- **User Authentication**: Register and login with JWT authentication
- **Game Creation**: Create Easy (6x6) or Normal (9x9) Sudoku games
- **Game Management**: View list of all created games with creator information
- **Game Play**: Play Sudoku games with real-time validation
- **High Scores**: Track and view high scores for completed games
- **Responsive Design**: Works on both mobile and desktop devices

## Project Structure

```
├── backend/              # Express server
│   ├── api/             # API routes
│   │   ├── db/         # MongoDB models
│   │   ├── sudoku.api.js
│   │   ├── highscore.api.js
│   │   └── user.api.js
│   ├── utils/          # Utility functions
│   ├── server.js       # Main server file
│   └── package.json
├── src/                 # React frontend
│   ├── components/     # React components
│   ├── context/        # React contexts (Auth)
│   ├── pages/          # Page components
│   └── App.js
└── package.json        # Frontend dependencies
```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance like MongoDB Atlas)
- npm or yarn

## Installation

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```bash
cp .env.example .env
```

4. Update `.env` with your MongoDB connection string:
```
MONGODB_URI=mongodb://localhost:27017/sudoku
JWT_SECRET=your-secret-key-change-in-production
PORT=3001
```

### Frontend Setup

1. Navigate to the project root:
```bash
cd ..
```

2. Install dependencies:
```bash
npm install
```

## Running the Application

### Development Mode

1. Start the backend server (in `backend/` directory):
```bash
cd backend
npm start
```
The backend will run on `http://localhost:3001`

2. Start the frontend (in project root):
```bash
npm start
```
The frontend will run on `http://localhost:3000`

### Production Build

1. Build the frontend:
```bash
npm run build
```

2. The backend can be deployed to services like Render, Heroku, or Railway
3. The frontend can be deployed to GitHub Pages or any static hosting service

## API Endpoints

### Authentication
- `POST /api/user/register` - Register a new user
- `POST /api/user/login` - Login user
- `GET /api/user/me` - Get current user (protected)

### Sudoku Games
- `GET /api/sudoku` - Get all games
- `POST /api/sudoku` - Create a new game (protected)
- `GET /api/sudoku/:id` - Get a specific game
- `PUT /api/sudoku/:id` - Update a game (protected)
- `DELETE /api/sudoku/:id` - Delete a game (protected)

### High Scores
- `GET /api/highscore` - Get all high scores
- `POST /api/highscore` - Submit a high score (protected)
- `GET /api/highscore/:gameId` - Get high score for a specific game

## Environment Variables

### Backend (.env)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `PORT` - Server port (default: 3001)

### Frontend
- `REACT_APP_API_URL` - Backend API URL (default: http://localhost:3001)

## Technologies Used

- **Frontend**: React, React Router, CSS3
- **Backend**: Node.js, Express, MongoDB, Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Password Security**: bcrypt

## Notes

- The frontend uses a proxy in development mode to connect to the backend
- For production deployment, update `REACT_APP_API_URL` to point to your deployed backend
- Make sure MongoDB is running before starting the backend server
- Game names are automatically generated using a word list (1000+ words)

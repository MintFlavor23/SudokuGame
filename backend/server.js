const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const sudokuRoutes = require('./api/sudoku.api');
const highscoreRoutes = require('./api/highscore.api');
const userRoutes = require('./api/user.api');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sudoku';
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
})
.catch((err) => {
  console.error('MongoDB connection error:', err);
});

// API Routes
app.use('/api/sudoku', sudokuRoutes);
app.use('/api/highscore', highscoreRoutes);
app.use('/api/user', userRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;


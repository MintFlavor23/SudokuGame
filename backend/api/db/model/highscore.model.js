const mongoose = require('mongoose');

const highscoreSchema = new mongoose.Schema({
  game: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Game',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  time: {
    type: Number,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['EASY', 'NORMAL'],
    required: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
highscoreSchema.index({ game: 1, user: 1 }, { unique: true });
highscoreSchema.index({ time: 1 });

module.exports = mongoose.model('HighScore', highscoreSchema);


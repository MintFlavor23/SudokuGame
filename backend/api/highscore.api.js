const express = require('express');
const router = express.Router();
const HighScore = require('./db/model/highscore.model');
const Game = require('./db/model/game.model');
const { authenticateToken } = require('../utils/auth');

// GET /api/highscore - Get all high scores sorted by time
router.get('/', async (req, res) => {
  try {
    const highScores = await HighScore.find()
      .populate('user', 'username')
      .populate('game', 'name difficulty')
      .sort({ time: 1 }) // Sort by time ascending (lower is better)
      .limit(100); // Limit to top 100

    const scoresList = highScores.map(score => ({
      id: score._id,
      username: score.user ? score.user.username : 'Unknown',
      gameName: score.game ? score.game.name : 'Unknown',
      gameId: score.game ? score.game._id : null,
      difficulty: score.difficulty,
      time: score.time,
      createdAt: score.createdAt
    }));

    res.json(scoresList);
  } catch (error) {
    console.error('Get high scores error:', error);
    res.status(500).json({ error: 'Server error fetching high scores' });
  }
});

// POST /api/highscore - Create or update high score
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { gameId, time } = req.body;

    if (!gameId || time === undefined) {
      return res.status(400).json({ error: 'Game ID and time are required' });
    }

    if (typeof time !== 'number' || time < 0) {
      return res.status(400).json({ error: 'Time must be a non-negative number' });
    }

    // Verify game exists
    const game = await Game.findById(gameId);
    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    // Check if user has completed the game
    const isCompleted = game.completedBy.some(
      completion => completion.user.toString() === req.userId.toString()
    );

    if (!isCompleted) {
      return res.status(400).json({ error: 'Game must be completed before submitting score' });
    }

    // Check if high score already exists for this user and game
    let highScore = await HighScore.findOne({
      game: gameId,
      user: req.userId
    });

    if (highScore) {
      // Update if new time is better (lower)
      if (time < highScore.time) {
        highScore.time = time;
        await highScore.save();
        return res.json({
          id: highScore._id,
          message: 'High score updated',
          time: highScore.time
        });
      } else {
        return res.json({
          id: highScore._id,
          message: 'Existing score is better',
          time: highScore.time
        });
      }
    } else {
      // Create new high score
      highScore = new HighScore({
        game: gameId,
        user: req.userId,
        time,
        difficulty: game.difficulty
      });

      await highScore.save();

      res.status(201).json({
        id: highScore._id,
        message: 'High score created',
        time: highScore.time
      });
    }
  } catch (error) {
    console.error('Create high score error:', error);
    res.status(500).json({ error: 'Server error creating high score' });
  }
});

// GET /api/highscore/:gameId - Get high score for specific game
router.get('/:gameId', async (req, res) => {
  try {
    const highScore = await HighScore.findOne({ game: req.params.gameId })
      .populate('user', 'username')
      .populate('game', 'name difficulty')
      .sort({ time: 1 }); // Get best score

    if (!highScore) {
      return res.status(404).json({ error: 'No high score found for this game' });
    }

    res.json({
      id: highScore._id,
      username: highScore.user ? highScore.user.username : 'Unknown',
      gameName: highScore.game ? highScore.game.name : 'Unknown',
      gameId: highScore.game ? highScore.game._id : null,
      difficulty: highScore.difficulty,
      time: highScore.time,
      createdAt: highScore.createdAt
    });
  } catch (error) {
    console.error('Get game high score error:', error);
    res.status(500).json({ error: 'Server error fetching game high score' });
  }
});

module.exports = router;


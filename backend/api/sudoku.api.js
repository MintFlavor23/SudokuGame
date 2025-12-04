const express = require('express');
const router = express.Router();
const Game = require('./db/model/game.model');
const HighScore = require('./db/model/highscore.model');
const { generateSudoku, hasUniqueSolution, isValid, solve } = require('../utils/sudoku');
const { generateGameName } = require('../utils/words');
const { authenticateToken, optionalAuth } = require('../utils/auth');

// GET /api/sudoku - Get all games
router.get('/', async (req, res) => {
  try {
    const games = await Game.find()
      .populate('createdBy', 'username')
      .select('name _id difficulty createdAt createdBy completedBy');

    const gamesList = games
      .map(game => ({
        id: game._id,
        name: game.name,
        difficulty: game.difficulty,
        createdAt: game.createdAt,
        createdBy: game.createdBy ? game.createdBy.username : 'Unknown',
        completionCount: game.completedBy ? game.completedBy.length : 0
      }))
      .filter(game => game.completionCount > 0) // Filter out games with 0 completions
      .sort((a, b) => b.completionCount - a.completionCount); // Sort by completion count descending

    res.json(gamesList);
  } catch (error) {
    console.error('Get games error:', error);
    res.status(500).json({ error: 'Server error fetching games' });
  }
});

// POST /api/sudoku - Create new game
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { difficulty } = req.body;

    if (!difficulty || (difficulty !== 'EASY' && difficulty !== 'NORMAL')) {
      return res.status(400).json({ error: 'Difficulty must be EASY or NORMAL' });
    }

    const size = difficulty === 'EASY' ? 6 : 9;
    const { initialBoard, solution, fixedCells } = generateSudoku(size);

    // Generate unique game name
    let gameName;
    let isUnique = false;
    let attempts = 0;
    while (!isUnique && attempts < 100) {
      gameName = generateGameName();
      const existing = await Game.findOne({ name: gameName });
      if (!existing) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      return res.status(500).json({ error: 'Failed to generate unique game name' });
    }

    const game = new Game({
      name: gameName,
      difficulty,
      createdBy: req.userId,
      initialBoard,
      solution,
      fixedCells,
      size
    });

    await game.save();

    res.status(201).json({
      id: game._id,
      name: game.name
    });
  } catch (error) {
    console.error('Create game error:', error);
    res.status(500).json({ error: 'Server error creating game' });
  }
});

// POST /api/sudoku/custom - Create a custom 9x9 game
router.post('/custom', authenticateToken, async (req, res) => {
  try {
    const { board } = req.body;

    if (!Array.isArray(board) || board.length !== 9 || !board.every(row => Array.isArray(row) && row.length === 9)) {
      return res.status(400).json({ error: 'Board must be a 9x9 array' });
    }

    let normalizedBoard;
    try {
      normalizedBoard = board.map(row =>
        row.map(cell => {
          const value = Number(cell);
          if (Number.isNaN(value) || value < 0 || value > 9) {
            throw new Error('Board values must be integers between 0 and 9');
          }
          return value;
        })
      );
    } catch (e) {
      return res.status(400).json({ error: e.message || 'Invalid board values' });
    }

    // Ensure there is at least one given number
    const hasAnyGiven = normalizedBoard.some(row => row.some(cell => cell !== 0));
    if (!hasAnyGiven) {
      return res.status(400).json({ error: 'Custom puzzle must contain at least one given number' });
    }

    const size = 9;

    // Check current configuration doesn't violate Sudoku rules
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const value = normalizedBoard[row][col];
        if (value !== 0) {
          normalizedBoard[row][col] = 0;
          const valid = isValid(normalizedBoard, row, col, value, size);
          normalizedBoard[row][col] = value;
          if (!valid) {
            return res.status(400).json({ error: 'Custom puzzle has conflicting numbers' });
          }
        }
      }
    }

    // Check uniqueness of solution
    if (!hasUniqueSolution(normalizedBoard)) {
      return res.status(400).json({ error: 'Custom puzzle must have exactly one solution' });
    }

    // Solve to get full solution
    const solutionBoard = normalizedBoard.map(row => [...row]);
    const solved = solve(solutionBoard, size);
    if (!solved) {
      return res.status(400).json({ error: 'Custom puzzle is not solvable' });
    }

    // Generate unique game name
    let gameName;
    let isUnique = false;
    let attempts = 0;
    while (!isUnique && attempts < 100) {
      gameName = generateGameName();
      const existing = await Game.findOne({ name: gameName });
      if (!existing) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      return res.status(500).json({ error: 'Failed to generate unique game name' });
    }

    const fixedCells = normalizedBoard.map(row => row.map(cell => cell !== 0));

    const game = new Game({
      name: gameName,
      difficulty: 'CUSTOM',
      createdBy: req.userId,
      initialBoard: normalizedBoard,
      solution: solutionBoard,
      fixedCells,
      size
    });

    await game.save();

    res.status(201).json({
      id: game._id,
      name: game.name
    });
  } catch (error) {
    console.error('Create custom game error:', error);
    res.status(500).json({ error: 'Server error creating custom game' });
  }
});

// GET /api/sudoku/:id - Get specific game
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const game = await Game.findById(req.params.id)
      .populate('createdBy', 'username');

    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    // Check if user has completed this game
    let isCompleted = false;
    if (req.userId) {
      isCompleted = game.completedBy.some(
        completion => completion.user.toString() === req.userId.toString()
      );
    }

    res.json({
      id: game._id,
      name: game.name,
      difficulty: game.difficulty,
      createdAt: game.createdAt,
      createdBy: game.createdBy ? game.createdBy.username : 'Unknown',
      createdById: game.createdBy ? game.createdBy._id : null,
      initialBoard: game.initialBoard,
      solution: game.solution,
      fixedCells: game.fixedCells,
      size: game.size,
      isCompleted
    });
  } catch (error) {
    console.error('Get game error:', error);
    res.status(500).json({ error: 'Server error fetching game' });
  }
});

// PUT /api/sudoku/:id - Update game (for grading)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const game = await Game.findById(req.params.id);

    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    // Handle game completion
    if (req.body.completed === true) {
      const alreadyCompleted = game.completedBy.some(
        completion => completion.user.toString() === req.userId.toString()
      );
      if (!alreadyCompleted) {
        game.completedBy.push({
          user: req.userId,
          completedAt: new Date()
        });
      }
    }

    // Update game fields if provided
    if (req.body.initialBoard) game.initialBoard = req.body.initialBoard;
    if (req.body.solution) game.solution = req.body.solution;
    if (req.body.fixedCells) game.fixedCells = req.body.fixedCells;

    await game.save();

    res.json({
      id: game._id,
      message: 'Game updated successfully'
    });
  } catch (error) {
    console.error('Update game error:', error);
    res.status(500).json({ error: 'Server error updating game' });
  }
});

// DELETE /api/sudoku/:id - Delete game (for grading and DELETE extra credit)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const game = await Game.findById(req.params.id);

    if (!game) {
      return res.status(404).json({ error: 'Game not found' });
    }

    // Check if user created the game or allow deletion for grading purposes
    if (game.createdBy.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Not authorized to delete this game' });
    }

    // Delete related high scores so wins are removed for all users
    await HighScore.deleteMany({ game: req.params.id });

    await Game.findByIdAndDelete(req.params.id);

    res.json({ message: 'Game deleted successfully' });
  } catch (error) {
    console.error('Delete game error:', error);
    res.status(500).json({ error: 'Server error deleting game' });
  }
});

module.exports = router;


import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SudokuBoard from '../components/SudokuBoard';
import './GamePage.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const CustomGame = () => {
  const navigate = useNavigate();
  const { isAuthenticated, getAuthHeaders } = useAuth();

  const [board, setBoard] = useState(
    Array(9).fill(null).map(() => Array(9).fill(0))
  );
  const [selectedCell, setSelectedCell] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const gameState = {
    board,
    fixedCells: Array(9).fill(null).map(() => Array(9).fill(false)),
    size: 9
  };

  const updateCell = (row, col, value) => {
    const numValue = value === '' ? 0 : parseInt(value, 10);
    if (numValue !== 0 && (numValue < 1 || numValue > 9)) {
      return;
    }

    setBoard(prev => {
      const newBoard = prev.map(r => [...r]);
      newBoard[row][col] = numValue;
      return newBoard;
    });
  };

  const isCellValid = () => true; // No live validation on custom page

  const handleSubmit = async () => {
    setError(null);

    if (!isAuthenticated) {
      alert('Please log in to create a custom game');
      navigate('/login');
      return;
    }

    try {
      setSubmitting(true);
      const headers = getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/api/sudoku/custom`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ board })
      });

      const data = await response.json();

      if (response.ok) {
        navigate(`/game/${data.id}`);
      } else {
        setError(data.error || 'Failed to create custom game');
      }
    } catch (err) {
      console.error('Error creating custom game:', err);
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="game-page-container">
      <div className="game-page-content">
        <div className="game-header">
          <h1 className="game-title">Create Custom Game</h1>
          <div className="game-info">
            <span className="game-difficulty">CUSTOM 9x9</span>
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        <p style={{ marginBottom: '1rem', textAlign: 'center', maxWidth: '600px' }}>
          Enter a 9x9 Sudoku puzzle. Leave cells empty where you want blanks.
          The puzzle must be valid and have exactly one solution.
        </p>

        <SudokuBoard
          gameState={gameState}
          selectedCell={selectedCell}
          setSelectedCell={setSelectedCell}
          updateCell={updateCell}
          isCellValid={isCellValid}
          hintCell={null}
          readonly={false}
        />

        <div className="game-controls">
          <button
            className="game-button"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomGame;



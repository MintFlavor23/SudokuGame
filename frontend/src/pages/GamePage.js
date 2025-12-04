import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SudokuBoard from '../components/SudokuBoard';
import Timer from '../components/Timer';
import './GamePage.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const GamePage = () => {
  const { gameid } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, getAuthHeaders, user } = useAuth();
  
  const [gameData, setGameData] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [selectedCell, setSelectedCell] = useState(null);
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hintCell, setHintCell] = useState(null);
  const [alreadyCompleted, setAlreadyCompleted] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchGame();
  }, [gameid]);

  useEffect(() => {
    let interval = null;
    if (isRunning && !isComplete && !alreadyCompleted) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    } else if (!isRunning) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning, isComplete, alreadyCompleted]);

  const fetchGame = async () => {
    try {
      setLoading(true);
      const headers = getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/api/sudoku/${gameid}`, {
        headers
      });

      if (response.ok) {
        const data = await response.json();
        setGameData(data);
        
        if (data.isCompleted) {
          setAlreadyCompleted(true);
          setGameState({
            board: data.solution.map(row => [...row]),
            initialBoard: data.initialBoard,
            solution: data.solution,
            fixedCells: data.fixedCells,
            size: data.size,
            mode: data.difficulty.toLowerCase()
          });
        } else {
          setGameState({
            board: data.initialBoard.map(row => [...row]),
            initialBoard: data.initialBoard,
            solution: data.solution,
            fixedCells: data.fixedCells,
            size: data.size,
            mode: data.difficulty.toLowerCase()
          });
          setIsRunning(true);
        }
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to load game');
      }
    } catch (err) {
      console.error('Error fetching game:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateCell = (row, col, value) => {
    if (!gameState || gameState.fixedCells[row][col] || isComplete || alreadyCompleted) {
      return;
    }

    const numValue = value === '' ? 0 : parseInt(value);
    if (numValue !== 0 && (numValue < 1 || numValue > gameState.size)) {
      return;
    }

    setGameState(prev => {
      const newBoard = prev.board.map(r => [...r]);
      newBoard[row][col] = numValue;
      
      const allFilled = newBoard.every((row, r) => 
        row.every((cell, c) => cell !== 0)
      );
      
      if (allFilled) {
        const isValid = newBoard.every((row, r) => 
          row.every((cell, c) => {
            if (cell === 0) return false;
            return cell === prev.solution[r][c];
          })
        );
        
        if (isValid) {
          handleGameComplete();
        }
      }
      
      return {
        ...prev,
        board: newBoard
      };
    });
  };

  const handleGameComplete = async () => {
    setIsComplete(true);
    setIsRunning(false);

    if (isAuthenticated) {
      try {
        const headers = getAuthHeaders();
        
        // Mark game as completed
        await fetch(`${API_BASE_URL}/api/sudoku/${gameid}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            completed: true
          })
        });

        // Submit high score
        const scoreResponse = await fetch(`${API_BASE_URL}/api/highscore`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            gameId: gameid,
            time: timer
          })
        });

        if (!scoreResponse.ok) {
          console.error('Failed to submit high score');
        }
      } catch (err) {
        console.error('Error submitting completion:', err);
      }
    }
  };

  const resetGame = () => {
    if (gameState) {
      setGameState({
        ...gameState,
        board: gameState.initialBoard.map(row => [...row])
      });
      setSelectedCell(null);
      setTimer(0);
      setIsRunning(true);
      setIsComplete(false);
      setHintCell(null);
      // Allow the user to play again even if they have completed this game before
      setAlreadyCompleted(false);
    }
  };

  const isCellValid = (row, col) => {
    if (!gameState || gameState.board[row][col] === 0) {
      return true;
    }

    const value = gameState.board[row][col];
    const board = gameState.board;

    for (let i = 0; i < gameState.size; i++) {
      if (i !== col && board[row][i] === value) {
        return false;
      }
      if (i !== row && board[i][col] === value) {
        return false;
      }
    }

    let boxHeight, boxWidth;
    if (gameState.size === 6) {
      boxHeight = 2;
      boxWidth = 3;
    } else {
      boxHeight = Math.sqrt(gameState.size);
      boxWidth = Math.sqrt(gameState.size);
    }
    
    const boxRow = Math.floor(row / boxHeight) * boxHeight;
    const boxCol = Math.floor(col / boxWidth) * boxWidth;
    
    for (let i = boxRow; i < boxRow + boxHeight; i++) {
      for (let j = boxCol; j < boxCol + boxWidth; j++) {
        if (i !== row && j !== col && board[i][j] === value) {
          return false;
        }
      }
    }

    return true;
  };

  const getHint = () => {
    if (!gameState || isComplete || alreadyCompleted) {
      return null;
    }

    for (let row = 0; row < gameState.size; row++) {
      for (let col = 0; col < gameState.size; col++) {
        if (gameState.board[row][col] === 0 && !gameState.fixedCells[row][col]) {
          const validNumbers = [];
          
          for (let num = 1; num <= gameState.size; num++) {
            if (isValid(gameState.board, row, col, num, gameState.size)) {
              validNumbers.push(num);
            }
          }
          
          if (validNumbers.length === 1) {
            setHintCell({ row, col });
            updateCell(row, col, validNumbers[0]);
            setTimeout(() => {
              setHintCell(null);
            }, 2000);
            return { row, col, value: validNumbers[0] };
          }
        }
      }
    }
    
    setHintCell(null);
    return null;
  };

  const isValid = (board, row, col, num, size) => {
    const getBoxDimensions = (size) => {
      if (size === 6) {
        return { boxHeight: 2, boxWidth: 3 };
      } else {
        const sqrt = Math.sqrt(size);
        return { boxHeight: sqrt, boxWidth: sqrt };
      }
    };

    const { boxHeight, boxWidth } = getBoxDimensions(size);
    
    for (let i = 0; i < size; i++) {
      if (board[row][i] === num || board[i][col] === num) {
        return false;
      }
    }
    
    const boxRow = Math.floor(row / boxHeight) * boxHeight;
    const boxCol = Math.floor(col / boxWidth) * boxWidth;
    for (let i = boxRow; i < boxRow + boxHeight; i++) {
      for (let j = boxCol; j < boxCol + boxWidth; j++) {
        if (board[i][j] === num) {
          return false;
        }
      }
    }
    return true;
  };

  if (loading) {
    return (
      <div className="game-page-container">
        <div className="loading">Loading game...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="game-page-container">
        <div className="error">{error}</div>
        <button onClick={() => navigate('/games')} className="game-button">
          Back to Games
        </button>
      </div>
    );
  }

  if (!gameState) {
    return null;
  }

  // A user is considered the creator if either IDs match or usernames match.
  const isCreator = !!(
    user &&
    gameData &&
    (
      (gameData.createdById && user.id === gameData.createdById) ||
      (gameData.createdBy && user.username === gameData.createdBy)
    )
  );

  const handleDelete = async () => {
    if (!isCreator || !isAuthenticated) {
      return;
    }

    const confirmed = window.confirm('Are you sure you want to DELETE this game? This cannot be undone.');
    if (!confirmed) {
      return;
    }

    try {
      setIsDeleting(true);
      const headers = getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/api/sudoku/${gameid}`, {
        method: 'DELETE',
        headers
      });

      if (response.ok) {
        navigate('/games');
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete game');
      }
    } catch (err) {
      console.error('Error deleting game:', err);
      alert('Network error. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="game-page-container">
      <div className="game-page-content">
        <div className="game-header">
          <h1 className="game-title">{gameData?.name || 'Sudoku'}</h1>
          <div className="game-info">
            <span className="game-difficulty">{gameData?.difficulty}</span>
            {!alreadyCompleted && <Timer timer={timer} />}
          </div>
        </div>
        
        {alreadyCompleted && (
          <div className="completed-message">
            <h2>Game Completed</h2>
            <p>This game has already been completed. Here is the solution:</p>
          </div>
        )}
        
        {(isComplete || alreadyCompleted) && (
          <div className="congratulations">
            <h2>Congratulations!</h2>
            <p>You've completed the puzzle!</p>
            {timer > 0 && <p>Time: {Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}</p>}
          </div>
        )}
        
        <SudokuBoard 
          gameState={gameState}
          selectedCell={selectedCell}
          setSelectedCell={setSelectedCell}
          updateCell={updateCell}
          isCellValid={isCellValid}
          hintCell={hintCell}
          readonly={alreadyCompleted}
        />
        
        <div className="game-controls">
          <button className="game-button" onClick={resetGame}>
            Reset
          </button>
          {!alreadyCompleted && (
            <button className="game-button hint-button" onClick={getHint}>
              Hint
            </button>
          )}
          {isCreator && (
            <button
              className="game-button delete-button"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'DELETE'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default GamePage;


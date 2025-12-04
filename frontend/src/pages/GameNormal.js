import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';
import SudokuBoard from '../components/SudokuBoard';
import Timer from '../components/Timer';
import './GamePage.css';

const GameNormal = () => {
  const { startNewGame, resetGame, isComplete, gameState, getHint, loadedFromStorage, hasLoadedFromStorage, gameMode } = useGame();

  useEffect(() => {
    if (hasLoadedFromStorage) {
      if (!gameState || gameMode !== 'normal') {
        startNewGame('normal');
      }
    }
  }, [hasLoadedFromStorage, gameState, gameMode, startNewGame]);

  return (
    <div className="game-page-container">
      <div className="game-page-content">
        <div className="game-header">
          <h1 className="game-title">Normal Sudoku</h1>
          <Timer />
        </div>
        
        {loadedFromStorage && (
          <div className="storage-message">
            Game loaded from local storage
          </div>
        )}
        
        {isComplete && (
          <div className="congratulations">
            <h2>Congratulations!</h2>
            <p>You've completed the puzzle!</p>
          </div>
        )}
        
        {gameState && <SudokuBoard />}
        
        <div className="game-controls">
          <button className="game-button" onClick={() => startNewGame('normal')}>
            New Game
          </button>
          <button className="game-button" onClick={resetGame}>
            Reset
          </button>
          <button className="game-button hint-button" onClick={getHint}>
            Hint
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameNormal;


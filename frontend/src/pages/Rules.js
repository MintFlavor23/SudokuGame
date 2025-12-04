import React from 'react';
import './Rules.css';

const Rules = () => {
  return (
    <div className="rules-container">
      <div className="rules-content">
        <h1 className="rules-title">Rules of Sudoku</h1>
        
        <div className="rules-section">
          <h2>Objective</h2>
          <p>
            Fill the grid so that every row, every column, and every sub-grid 
            contains the numbers 1 through X (where X is the size of the grid) 
            exactly once.
          </p>
        </div>
        
        <div className="rules-section">
          <h2>Game Modes</h2>
          <ul>
            <li><strong>Easy Mode:</strong> 6x6 grid with half the board pre-filled</li>
            <li><strong>Normal Mode:</strong> 9x9 grid with 28-30 cells pre-filled</li>
          </ul>
        </div>
        
        <div className="rules-section">
          <h2>How to Play</h2>
          <ul>
            <li>Click on an empty cell to select it</li>
            <li>Type a number from 1 to X (where X is the grid size) to fill the cell</li>
            <li>Cells that violate the rules will be highlighted in red</li>
            <li>Pre-filled cells cannot be edited</li>
            <li>Complete the puzzle by filling all cells correctly</li>
          </ul>
        </div>
        
        <div className="rules-section">
          <h2>Controls</h2>
          <ul>
            <li><strong>New Game:</strong> Start a fresh puzzle</li>
            <li><strong>Reset:</strong> Return the puzzle to its original state</li>
            <li><strong>Timer:</strong> Track your solving time</li>
          </ul>
        </div>
        
        <div className="credits-section">
          <h2>Credits</h2>
          <p>Made by Sudoku Game Team</p>
          <div className="credits-links">
            <a href="mailto:example@email.com" className="credit-link">Email</a>
            <a href="https://github.com" className="credit-link" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://linkedin.com" className="credit-link" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rules;


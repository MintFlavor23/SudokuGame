import React from 'react';
import SudokuCell from './SudokuCell';
import './SudokuBoard.css';

const SudokuBoard = ({ 
  gameState, 
  selectedCell, 
  setSelectedCell, 
  isCellValid, 
  hintCell,
  updateCell,
  readonly = false
}) => {
  if (!gameState) {
    return <div className="board-container">Loading...</div>;
  }

  let boxHeight, boxWidth;
  if (gameState.size === 6) {
    boxHeight = 2;
    boxWidth = 3;
  } else {
    boxHeight = Math.sqrt(gameState.size);
    boxWidth = Math.sqrt(gameState.size);
  }

  return (
    <div className="board-container">
      <div 
        className="sudoku-board"
        style={{
          gridTemplateColumns: `repeat(${gameState.size}, 1fr)`,
          gridTemplateRows: `repeat(${gameState.size}, 1fr)`
        }}
      >
        {gameState.board.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <SudokuCell
              key={`${rowIndex}-${colIndex}`}
              row={rowIndex}
              col={colIndex}
              value={cell}
              isFixed={gameState.fixedCells[rowIndex][colIndex]}
              isSelected={selectedCell?.row === rowIndex && selectedCell?.col === colIndex}
              isValid={isCellValid(rowIndex, colIndex)}
              isHint={hintCell?.row === rowIndex && hintCell?.col === colIndex}
              boxRow={Math.floor(rowIndex / boxHeight)}
              boxCol={Math.floor(colIndex / boxWidth)}
              size={gameState.size}
              updateCell={updateCell}
              readonly={readonly}
              onClick={() => {
                if (!gameState.fixedCells[rowIndex][colIndex] && !readonly) {
                  setSelectedCell({ row: rowIndex, col: colIndex });
                }
              }}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default SudokuBoard;

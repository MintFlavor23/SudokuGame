import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const GameContext = createContext();

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};

const getBoxDimensions = (size) => {
  if (size === 6) {
    return { boxHeight: 2, boxWidth: 3 };
  } else {
    const sqrt = Math.sqrt(size);
    return { boxHeight: sqrt, boxWidth: sqrt };
  }
};

const isValid = (board, row, col, num, size) => {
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

const solve = (board, size) => {
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (board[row][col] === 0) {
        const nums = Array.from({ length: size }, (_, i) => i + 1);
        for (let i = nums.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [nums[i], nums[j]] = [nums[j], nums[i]];
        }
        
        for (const num of nums) {
          if (isValid(board, row, col, num, size)) {
            board[row][col] = num;
            if (solve(board, size)) {
              return true;
            }
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
};

const countSolutions = (board, size, limit = 2) => {
  let count = 0;
  
  const solveCount = (board) => {
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (board[row][col] === 0) {
          for (let num = 1; num <= size; num++) {
            if (isValid(board, row, col, num, size)) {
              board[row][col] = num;
              solveCount(board);
              board[row][col] = 0;
              if (count >= limit) return;
            }
          }
          return;
        }
      }
    }
    count++;
  };
  
  solveCount(board);
  return count;
};

const generateSudoku = (size) => {
  const board = Array(size).fill(null).map(() => Array(size).fill(0));
  
  solve(board, size);
  
  const solution = board.map(row => [...row]);
  
  let cellsToRemove;
  if (size === 6) {
    const totalCells = size * size;
    const cellsToKeep = totalCells / 2;
    cellsToRemove = totalCells - cellsToKeep;
  } else {
    const totalCells = size * size;
    const cellsToKeep = 28 + Math.floor(Math.random() * 3);
    cellsToRemove = totalCells - cellsToKeep;
  }
  
  const positions = [];
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      positions.push([i, j]);
    }
  }
  
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }
  
  let attempts = 0;
  const maxAttempts = 100;
  
  for (let i = 0; i < cellsToRemove && attempts < maxAttempts; i++) {
    const [row, col] = positions[i];
    const temp = board[row][col];
    board[row][col] = 0;
    
    const testBoard = board.map(r => [...r]);
    const solutions = countSolutions(testBoard, size, 2);
    
    if (solutions === 1) {
      continue;
    } else {
      board[row][col] = temp;
      attempts++;
      i--;
    }
  }
  
  const initialBoard = board.map(row => [...row]);
  const fixedCells = board.map(row => row.map(cell => cell !== 0));
  
  return { initialBoard, solution, fixedCells };
};

const STORAGE_KEY = 'sudokuGameState';

const loadFromStorage = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error);
  }
  return null;
};

const saveToStorage = (state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

const clearStorage = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing localStorage:', error);
  }
};

export const GameProvider = ({ children }) => {
  const [gameState, setGameState] = useState(null);
  const [selectedCell, setSelectedCell] = useState(null);
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [gameMode, setGameMode] = useState(null);
  const [hintCell, setHintCell] = useState(null);
  const [loadedFromStorage, setLoadedFromStorage] = useState(false);
  const [hasLoadedFromStorage, setHasLoadedFromStorage] = useState(false);

  useEffect(() => {
    const stored = loadFromStorage();
    if (stored && stored.gameState) {
      setGameState(stored.gameState);
      setSelectedCell(stored.selectedCell);
      setTimer(stored.timer);
      setIsRunning(stored.isRunning);
      setIsComplete(stored.isComplete);
      setGameMode(stored.gameMode);
      setLoadedFromStorage(true);
      setHasLoadedFromStorage(true);
      setTimeout(() => setLoadedFromStorage(false), 3000);
    } else {
      setHasLoadedFromStorage(true);
    }
  }, []);

  useEffect(() => {
    let interval = null;
    if (isRunning && !isComplete) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    } else if (!isRunning) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning, isComplete]);

  useEffect(() => {
    if (gameState) {
      saveToStorage({
        gameState,
        selectedCell,
        timer,
        isRunning,
        isComplete,
        gameMode
      });
    }
  }, [gameState, selectedCell, timer, isRunning, isComplete, gameMode]);

  const startNewGame = useCallback((mode) => {
    clearStorage();
    const size = mode === 'easy' ? 6 : 9;
    const { initialBoard, solution, fixedCells } = generateSudoku(size);
    
    setGameState({
      board: initialBoard.map(row => [...row]),
      initialBoard: initialBoard.map(row => [...row]),
      solution,
      fixedCells,
      size,
      mode
    });
    setSelectedCell(null);
    setTimer(0);
    setIsRunning(true);
    setIsComplete(false);
    setGameMode(mode);
    setHintCell(null);
  }, []);

  const resetGame = useCallback(() => {
    clearStorage();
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
    }
  }, [gameState]);

  const updateCell = useCallback((row, col, value) => {
    if (!gameState || gameState.fixedCells[row][col] || isComplete) {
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
          setIsComplete(true);
          setIsRunning(false);
          clearStorage();
        }
      }
      
      return {
        ...prev,
        board: newBoard
      };
    });
  }, [gameState, isComplete]);

  const isCellValid = useCallback((row, col) => {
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
  }, [gameState]);

  const getHint = useCallback(() => {
    if (!gameState || isComplete) {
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
  }, [gameState, isComplete, updateCell]);

  const value = {
    gameState,
    selectedCell,
    setSelectedCell,
    timer,
    isRunning,
    isComplete,
    gameMode,
    hintCell,
    loadedFromStorage,
    hasLoadedFromStorage,
    startNewGame,
    resetGame,
    updateCell,
    isCellValid,
    getHint
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};


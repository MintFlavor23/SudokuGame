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

// Validate that a given board is a valid Sudoku configuration and has exactly one solution
// Board should be a size x size grid with 0 representing empty cells.
const hasUniqueSolution = (initialBoard) => {
  const size = initialBoard.length;
  const boardCopy = initialBoard.map(row => [...row]);
  const solutions = countSolutions(boardCopy, size, 2);
  return solutions === 1;
};

module.exports = { generateSudoku, getBoxDimensions, isValid, hasUniqueSolution, solve };


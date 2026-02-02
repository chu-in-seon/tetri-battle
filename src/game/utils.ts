// src/game/utils.ts

import { GRID_HEIGHT, GRID_WIDTH, TETROMINO_SHAPES, TetrominoType, Cell } from './constants';

/**
 * Creates an empty game grid filled with 0s.
 */
export function createEmptyGrid(): Cell[][] {
  return Array.from({ length: GRID_HEIGHT }, () => Array(GRID_WIDTH).fill(0));
}

/**
 * Rotates a 2D matrix (tetromino shape).
 * @param matrix The tetromino shape as a 2D array.
 * @param direction 'left' for counter-clockwise, 'right' for clockwise.
 */
export function rotateTetromino(matrix: (0 | 1)[][], direction: 'left' | 'right'): (0 | 1)[][] {
  const numRows = matrix.length;
  const numCols = matrix[0].length;
  const rotated: (0 | 1)[][] = Array.from({ length: numCols }, () => Array(numRows).fill(0));

  for (let r = 0; r < numRows; r++) {
    for (let c = 0; c < numCols; c++) {
      if (direction === 'right') {
        rotated[c][numRows - 1 - r] = matrix[r][c];
      } else { // 'left'
        rotated[numCols - 1 - c][r] = matrix[r][c];
      }
    }
  }
  return rotated;
}

/**
 * Checks if a tetromino collides with the game grid boundaries or other placed blocks.
 * @param tetromino The tetromino shape.
 * @param grid The current game grid.
 * @param position The top-left position of the tetromino on the grid.
 * @returns True if a collision occurs, false otherwise.
 */
export function checkCollision(
  tetromino: (0 | 1)[][],
  grid: Cell[][],
  position: { x: number; y: number }
): boolean {
  for (let r = 0; r < tetromino.length; r++) {
    for (let c = 0; c < tetromino[r].length; c++) {
      if (tetromino[r][c] !== 0) { // If it's a block of the tetromino
        const gridX = position.x + c;
        const gridY = position.y + r;

        // Check for collision with grid boundaries
        if (
          gridX < 0 ||
          gridX >= GRID_WIDTH ||
          gridY >= GRID_HEIGHT ||
          gridY < 0 // Should not happen if spawn position is correct, but good for safety
        ) {
          return true;
        }

        // Check for collision with already placed blocks on the grid
        if (grid[gridY] && grid[gridY][gridX] !== 0) {
          return true;
        }
      }
    }
  }
  return false;
}

// 7-bag system for random tetromino generation
let bag: TetrominoType[] = [];
const TETROMINO_TYPES_LIST: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

function shuffleArray<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Generates a random tetromino type using the 7-bag system.
 * Ensures an even distribution of tetrominoes.
 */
export function generateRandomTetrominoType(): TetrominoType {
  if (bag.length === 0) {
    bag = shuffleArray([...TETROMINO_TYPES_LIST]);
  }
  const nextType = bag.pop();
  if (nextType === undefined) {
    // This case should ideally not happen if bag is always refilled when empty
    // but as a fallback, return a random type.
    return TETROMINO_TYPES_LIST[Math.floor(Math.random() * TETROMINO_TYPES_LIST.length)];
  }
  return nextType;
}


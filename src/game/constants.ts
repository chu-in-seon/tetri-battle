// src/game/constants.ts

export const GRID_WIDTH = 10;
export const GRID_HEIGHT = 20;

export type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L' | 'G'; // G for Garbage/Ghost
export type Cell = TetrominoType | 0; // 0 for empty cell

export type Grid = Cell[][];

export const TETROMINO_COLORS: Record<TetrominoType, string> = {
  I: '#00FFFF', // Cyan
  O: '#FFFF00', // Yellow
  T: '#800080', // Purple
  S: '#00FF00', // Green
  Z: '#FF0000', // Red
  J: '#0000FF', // Blue
  L: '#FFA500', // Orange
  G: '#808080', // Grey for Ghost/Garbage
};

// Tetromino shapes as 4x4 matrices
export const TETROMINO_SHAPES: Record<TetrominoType, (0 | 1)[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
  G: [ // Placeholder for Garbage/Ghost, not a real playable tetromino
    [1, 1, 1, 1],
    [1, 1, 1, 1],
    [1, 1, 1, 1],
    [1, 1, 1, 1],
  ]
};

// Initial position for new tetrominos
export const SPAWN_POSITION = { x: Math.floor(GRID_WIDTH / 2) - 2, y: 0 }; // Adjusted for 4x4 tetrominos

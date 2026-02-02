// src/game/hooks/useTetrisGame.ts

import { create } from 'zustand';
import {
  GRID_WIDTH,
  GRID_HEIGHT,
  SPAWN_POSITION,
  TETROMINO_SHAPES,
  TetrominoType,
  Cell,
} from '../constants';
import {
  createEmptyGrid,
  rotateTetromino,
  checkCollision,
  generateRandomTetrominoType,
} from '../utils';
import { useCallback, useEffect, useRef } from 'react';

interface Piece {
  shape: (0 | 1)[][];
  type: TetrominoType;
  position: { x: number; y: number };
  rotation: number; // 0, 1, 2, 3 for 0, 90, 180, 270 degrees
}

interface GameState {
  grid: Cell[][];
  ghostPiece: Piece | null;
  nextPieceType: TetrominoType;
  heldPieceType: TetrominoType | null;
  canHold: boolean;
  score: number;
  level: number;
  linesCleared: number;
  gameOver: boolean;
  gameStarted: boolean;
  dropTime: number; // Milliseconds per grid cell drop
  resetGame: () => void;
  startGame: () => void;
  movePiece: (direction: 'left' | 'right' | 'down') => void;
  rotatePiece: () => void;
  hardDrop: () => void;
  holdPiece: () => void;
  // Internal actions, not exposed directly to components for calls, but part of state management
  _setCurrentPiece: (piece: Piece | null) => void;
  _setGrid: (grid: Cell[][]) => void;
  _spawnNewPiece: () => void;
  _mergePiece: (piece: Piece, currentGrid: Cell[][]) => Cell[][];
  _clearLines: (currentGrid: Cell[][]) => { newGrid: Cell[][]; lines: number };
  _checkGameOver: () => void;
  _calculateGhostPiecePosition: (piece: Piece, grid: Cell[][]) => Piece;
  _updateScore: (lines: number, level: number) => void;
}

const useTetrisStore = create<GameState>((set, get) => ({
  grid: createEmptyGrid(),
  currentPiece: null,
  ghostPiece: null,
  nextPieceType: generateRandomTetrominoType(),
  heldPieceType: null,
  canHold: true,
  score: 0,
  level: 1,
  linesCleared: 0,
  gameOver: false,
  gameStarted: false,
  dropTime: 1000, // Initial drop time

  resetGame: () => {
    set({
      grid: createEmptyGrid(),
      currentPiece: null,
      ghostPiece: null,
      nextPieceType: generateRandomTetrominoType(),
      heldPieceType: null,
      canHold: true,
      score: 0,
      level: 1,
      linesCleared: 0,
      gameOver: false,
      gameStarted: false,
      dropTime: 1000,
    });
  },

  startGame: () => {
    get().resetGame();
    set({ gameStarted: true });
    get()._spawnNewPiece();
  },

  _spawnNewPiece: () => {
    const { nextPieceType, grid } = get();
    const type = nextPieceType;
    const shape = TETROMINO_SHAPES[type];
    const newPiece: Piece = {
      shape: shape,
      type: type,
      position: SPAWN_POSITION,
      rotation: 0,
    };

    if (checkCollision(newPiece.shape, grid, newPiece.position)) {
      set({ gameOver: true, gameStarted: false });
      return;
    }

    const ghost = _calculateGhostPiecePosition(newPiece, grid);

    set({
      currentPiece: newPiece,
      ghostPiece: ghost,
      nextPieceType: generateRandomTetrominoType(),
      canHold: true,
    });
  },

  _mergePiece: (piece, currentGrid) => {
    const newGrid = currentGrid.map(row => [...row]);
    piece.shape.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (cell !== 0) {
          const gridX = piece.position.x + c;
          const gridY = piece.position.y + r;
          if (gridY >= 0 && gridY < GRID_HEIGHT && gridX >= 0 && gridX < GRID_WIDTH) {
            newGrid[gridY][gridX] = piece.type;
          }
        }
      });
    });
    return newGrid;
  },

  _clearLines: (currentGrid) => {
    let lines = 0;
    const newGrid = currentGrid.filter(row => {
      if (row.every(cell => cell !== 0)) {
        lines++;
        return false;
      }
      return true;
    });

    // Add new empty rows to the top
    while (newGrid.length < GRID_HEIGHT) {
      newGrid.unshift(Array(GRID_WIDTH).fill(0));
    }

    return { newGrid, lines };
  },

  _updateScore: (lines, level) => {
    if (lines === 0) return;

    const lineClearScores = [0, 100, 300, 500, 800]; // Single, Double, Triple, Tetris
    const scoreToAdd = lineClearScores[lines] * level;

    set(state => {
      const newLinesCleared = state.linesCleared + lines;
      const newLevel = Math.floor(newLinesCleared / 10) + 1; // Level up every 10 lines
      return {
        score: state.score + scoreToAdd,
        linesCleared: newLinesCleared,
        level: newLevel,
        dropTime: Math.max(100, 1000 - (newLevel - 1) * 100), // Faster drop per level
      };
    });
  },

  _checkGameOver: () => {
    const { currentPiece, grid } = get();
    if (currentPiece && checkCollision(currentPiece.shape, grid, SPAWN_POSITION)) {
      set({ gameOver: true, gameStarted: false });
    }
  },

  _calculateGhostPiecePosition: (piece, currentGrid) => {
    let ghostY = piece.position.y;
    while (!checkCollision(piece.shape, currentGrid, { x: piece.position.x, y: ghostY + 1 })) {
      ghostY++;
    }
    return { ...piece, position: { x: piece.position.x, y: ghostY } };
  },

  movePiece: (direction) => {
    set(state => {
      if (state.gameOver || !state.currentPiece) return state;

      const newPosition = { ...state.currentPiece.position };
      if (direction === 'left') newPosition.x--;
      else if (direction === 'right') newPosition.x++;
      else if (direction === 'down') newPosition.y++;

      if (!checkCollision(currentPiece.shape, grid, newPosition)) {
        const newCurrentPiece = { ...currentPiece, position: newPosition };
        const ghost = _calculateGhostPiecePosition(newCurrentPiece, grid);
        return {
          currentPiece: newCurrentPiece,
          ghostPiece: ghost,
        };
      } else if (direction === 'down') {
        // Collision when moving down, so merge piece
        const mergedGrid = _mergePiece(currentPiece, grid);
        const { newGrid, lines } = _clearLines(mergedGrid);
        _updateScore(lines, level);
        return {
          grid: newGrid,
          currentPiece: null, // Piece merged, spawn new one next tick
          ghostPiece: null,
        };
      }
      return state;
    });
  },

  rotatePiece: () => {
    set(state => {
      if (state.gameOver || !state.currentPiece) return state;

      const rotatedShape = rotateTetromino(state.currentPiece.shape, 'right');
      // Basic wall kick: try to shift if collision
      let newX = state.currentPiece.position.x;
      let newY = state.currentPiece.position.y;

      const kicks = [
        [0, 0],   // No kick
        [-1, 0],  // Kick left
        [1, 0],   // Kick right
        [0, -1],  // Kick down (rare for rotation, but possible)
        [-2, 0],  // Double kick left (for I-piece)
        [2, 0],   // Double kick right (for I-piece)
      ];

                for (const [offsetX, offsetY] of kicks) {
                  if (!checkCollision(rotatedShape, state.grid, { x: newX + offsetX, y: newY + offsetY })) {
                    const newCurrentPiece = {
                      ...state.currentPiece,
                      shape: rotatedShape,
                      position: { x: newX + offsetX, y: newY + offsetY },
                      rotation: (state.currentPiece.rotation + 1) % 4,
                    };
                    const ghost = _calculateGhostPiecePosition(newCurrentPiece, state.grid);
                    return {
                      currentPiece: newCurrentPiece,
                      ghostPiece: ghost,
                    };
                  }
                }
                return state; // No valid rotation position found
              });  },

  hardDrop: () => {
    set(state => {
      if (state.gameOver || !state.currentPiece) return state;

      let droppedPiece = { ...state.currentPiece };
      let newY = droppedPiece.position.y;

      // Find the lowest possible position
      while (!checkCollision(droppedPiece.shape, state.grid, { x: droppedPiece.position.x, y: newY + 1 })) {
        newY++;
      }
      droppedPiece.position.y = newY;

      // Merge piece
      const mergedGrid = get()._mergePiece(droppedPiece, state.grid);
      const { newGrid, lines } = get()._clearLines(mergedGrid);
      get()._updateScore(lines, state.level);

      return {
        grid: newGrid,
        currentPiece: null, // Piece merged, spawn new one next tick
        ghostPiece: null,
      };
    });
  },

  holdPiece: () => {
    set(state => {
      if (state.gameOver || !state.currentPiece || !state.canHold) return state;

      const { currentPiece, heldPieceType, nextPieceType } = state;
      let newHeldType: TetrominoType = currentPiece.type;
      let newCurrentPiece: Piece;
      let newNextPieceType = nextPieceType;

      if (heldPieceType) {
        // Swap with held piece
        newCurrentPiece = {
          shape: TETROMINO_SHAPES[heldPieceType],
          type: heldPieceType,
          position: SPAWN_POSITION,
          rotation: 0,
        };
      } else {
        // No piece held, spawn next piece
        newCurrentPiece = {
          shape: TETROMINO_SHAPES[nextPieceType],
          type: nextPieceType,
          position: SPAWN_POSITION,
          rotation: 0,
        };
        newNextPieceType = generateRandomTetrominoType();
      }

      if (checkCollision(newCurrentPiece.shape, state.grid, newCurrentPiece.position)) {
        // If the swapped piece immediately collides, it's game over.
        // This is a simple handling; a more robust system might disallow the hold.
        set({ gameOver: true, gameStarted: false });
        return state;
      }

      const ghost = _calculateGhostPiecePosition(newCurrentPiece, grid);

      return {
        currentPiece: newCurrentPiece,
        ghostPiece: ghost,
        heldPieceType: newHeldType,
        nextPieceType: newNextPieceType,
        canHold: false, // Can only hold once per piece
      };
    });
  },
}));

export const useTetrisGame = () => {
  const {
    grid,
    currentPiece,
    nextPieceType,
    heldPieceType,
    ghostPiece,
    score,
    level,
    linesCleared,
    gameOver,
    gameStarted,
    dropTime,
    startGame,
    resetGame,
    movePiece,
    rotatePiece,
    hardDrop,
    holdPiece,
    _spawnNewPiece,
    _mergePiece,
    _clearLines,
    _updateScore,
    _checkGameOver,
  } = useTetrisStore();

  // Game Loop - Gravity
  useEffect(() => {
    let dropInterval: number | undefined;

    if (gameStarted && !gameOver) {
      dropInterval = setInterval(() => {
        // If currentPiece is null, it means the previous one merged, so spawn a new one
        if (!useTetrisStore.getState().currentPiece) {
          _spawnNewPiece();
          return;
        }
        useTetrisStore.getState().movePiece('down');
      }, dropTime);
    } else if (dropInterval) {
      clearInterval(dropInterval);
    }

    return () => {
      if (dropInterval) {
        clearInterval(dropInterval);
      }
    };
  }, [gameStarted, gameOver, dropTime, _spawnNewPiece, movePiece]);

  // Keyboard Input Handling
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (gameOver || !gameStarted) return;

      switch (event.key) {
        case 'ArrowLeft':
          movePiece('left');
          break;
        case 'ArrowRight':
          movePiece('right');
          break;
        case 'ArrowDown':
          movePiece('down');
          break;
        case 'ArrowUp':
          rotatePiece();
          break;
        case ' ': // Spacebar for hard drop
          hardDrop();
          break;
        case 'c': // 'c' for hold
        case 'C':
          holdPiece();
          break;
        default:
          break;
      }
    },
    [gameOver, gameStarted, movePiece, rotatePiece, hardDrop, holdPiece]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // This returns the state and actions that components can use
  return {
    grid,
    currentPiece,
    nextPieceType,
    heldPieceType,
    score,
    level,
    linesCleared,
    gameOver,
    gameStarted,
    startGame,
    resetGame,
    movePiece,
    rotatePiece,
    hardDrop,
    holdPiece,
    ghostPiece,
  };
};

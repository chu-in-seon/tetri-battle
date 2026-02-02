// src/components/Board/Board.tsx

import React from 'react';
import styles from './Board.module.css';
import Cell from '../Cell/Cell';
import { Cell as GridCell, GRID_HEIGHT, GRID_WIDTH, TetrominoType } from '../../game/constants';
import { Piece } from '../../game/hooks/useTetrisGame'; // Assuming Piece type is exported

interface BoardProps {
  grid: GridCell[][];
  currentPiece: Piece | null;
  ghostPiece: Piece | null;
}

const Board: React.FC<BoardProps> = ({ grid, currentPiece, ghostPiece }) => {
  // Create a grid to render, combining fixed blocks, current piece, and ghost piece
  const boardToRender = grid.map(row => [...row]);

  // Add ghost piece to the boardToRender
  if (ghostPiece) {
    ghostPiece.shape.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell !== 0) {
          const gridX = ghostPiece.position.x + x;
          const gridY = ghostPiece.position.y + y;
          if (
            gridY >= 0 &&
            gridY < GRID_HEIGHT &&
            gridX >= 0 &&
            gridX < GRID_WIDTH &&
            boardToRender[gridY][gridX] === 0 // Only render ghost where empty
          ) {
            boardToRender[gridY][gridX] = 'G'; // Use 'G' for ghost
          }
        }
      });
    });
  }

  // Add current piece to the boardToRender
  if (currentPiece) {
    currentPiece.shape.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell !== 0) {
          const gridX = currentPiece.position.x + x;
          const gridY = currentPiece.position.y + y;
          if (
            gridY >= 0 &&
            gridY < GRID_HEIGHT &&
            gridX >= 0 &&
            gridX < GRID_WIDTH
          ) {
            boardToRender[gridY][gridX] = currentPiece.type;
          }
        }
      });
    });
  }

  return (
    <div
      className={styles.board}
      style={{
        gridTemplateRows: `repeat(${GRID_HEIGHT}, var(--cell-size))`,
        gridTemplateColumns: `repeat(${GRID_WIDTH}, var(--cell-size))`,
      }}
    >
      {boardToRender.map((row, rowIndex) =>
        row.map((cell, colIndex) => (
          <Cell key={`${rowIndex}-${colIndex}`} type={cell as TetrominoType | 0} />
        ))
      )}
    </div>
  );
};

export default Board;

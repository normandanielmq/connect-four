import { COLUMNS, ROWS } from "../constants";
import type { Board, Player } from "../types";

export const createBoard = (): Board =>
  Array.from({ length: ROWS }, () => Array(COLUMNS).fill(0));

/** Lowest empty row in a column, or -1 when the column is full. */
export const findDropRow = (board: Board, column: number): number => {
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][column] === 0) return row;
  }
  return -1;
};

export const isColumnFull = (board: Board, column: number): boolean =>
  board[0][column] !== 0;

export const placeChip = (
  board: Board,
  row: number,
  column: number,
  player: Player,
): Board => {
  const next = board.map((r) => [...r]);
  next[row][column] = player;
  return next;
};

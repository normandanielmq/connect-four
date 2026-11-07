import { expect, test } from "vitest";
import { createBoard, findDropRow, isColumnFull, placeChip } from "./board";
import { getStatusMessage, isGameOver } from "./status";

test("createBoard is 6x7 and empty", () => {
  const board = createBoard();
  expect(board).toHaveLength(6);
  expect(board.every((r) => r.length === 7 && r.every((c) => c === 0))).toBe(true);
});

test("chips land in the lowest empty row", () => {
  let board = createBoard();
  expect(findDropRow(board, 2)).toBe(5);
  board = placeChip(board, 5, 2, 1);
  expect(findDropRow(board, 2)).toBe(4);
});

test("a full column has no drop row", () => {
  let board = createBoard();
  for (let r = 0; r < 6; r++) board = placeChip(board, r, 0, 1);
  expect(findDropRow(board, 0)).toBe(-1);
  expect(isColumnFull(board, 0)).toBe(true);
});

test("placeChip does not mutate the input", () => {
  const board = createBoard();
  placeChip(board, 5, 0, 2);
  expect(board[5][0]).toBe(0);
});

test("status messages", () => {
  expect(getStatusMessage(null, false, 1)).toBe("Blue's turn");
  expect(getStatusMessage(null, true, 1)).toBe("Checking board...");
  expect(getStatusMessage({ status: "draw" }, false, 1)).toBe("It's a draw");
  expect(isGameOver({ status: "in_progress", next_player: 2 })).toBe(false);
  expect(isGameOver({ status: "draw" })).toBe(true);
});

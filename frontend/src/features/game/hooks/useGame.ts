import { useState } from "react";
import type { Board, Player } from "../types";
import { createBoard, findDropRow, placeChip } from "../utils/board";
import { getStatusMessage, isGameOver } from "../utils/status";
import { useEvaluateBoardState } from "./useEvaluateBoardState";

/** Game flow: the backend decides turn, win, draw and impossible states. */
export const useGame = () => {
  const [board, setBoard] = useState<Board>(createBoard);
  const [currentPlayer, setCurrentPlayer] = useState<Player>(1);
  const { evaluateBoard, loading, result, error } = useEvaluateBoardState();

  const gameOver = isGameOver(result);
  const message = getStatusMessage(result, loading, currentPlayer);
  const winningCells = result?.status === "won" ? result.winning_cells : [];

  const dropChip = async (column: number) => {
    if (loading || gameOver) return;
    const row = findDropRow(board, column);
    if (row === -1) return;

    const nextBoard = placeChip(board, row, column, currentPlayer);
    const evaluation = await evaluateBoard(nextBoard);
    if (!evaluation) return;

    setBoard(nextBoard);
    if (evaluation.status === "in_progress") {
      setCurrentPlayer(evaluation.next_player);
    }
  };

  const resetGame = async () => {
    const emptyBoard = createBoard();
    const evaluation = await evaluateBoard(emptyBoard);
    if (!evaluation) return;
    setBoard(emptyBoard);
    setCurrentPlayer(1);
  };

  return {
    board,
    message,
    error,
    loading,
    gameOver,
    winningCells,
    dropChip,
    resetGame,
  };
};

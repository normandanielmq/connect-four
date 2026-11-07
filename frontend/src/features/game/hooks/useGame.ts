import { useEffect, useRef, useState } from "react";
import type { Board, Player } from "../types";
import { createBoard, findDropRow, placeChip } from "../utils/board";
import { dropDurationMs, prefersReducedMotion } from "../utils/animation";
import { getStatusMessage, isGameOver } from "../utils/status";
import { useEvaluateBoardState } from "./useEvaluateBoardState";

/** Game flow: the backend decides turn, win, draw and impossible states. */
export const useGame = () => {
  const [board, setBoard] = useState<Board>(createBoard);
  const [currentPlayer, setCurrentPlayer] = useState<Player>(1);
  const [lastMove, setLastMove] = useState<{ row: number; column: number } | null>(null);
  // Status text held back until the chip-drop animation finishes.
  const [heldMessage, setHeldMessage] = useState<string | null>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { evaluateBoard, loading, result, error } = useEvaluateBoardState();

  useEffect(() => () => clearTimeout(holdTimer.current), []);

  const gameOver = isGameOver(result);
  const liveMessage = getStatusMessage(result, currentPlayer);
  const message = heldMessage ?? liveMessage;
  const winningCells = result?.status === "won" ? result.winning_cells : [];

  const dropChip = async (column: number) => {
    if (loading || gameOver) return;
    const row = findDropRow(board, column);
    if (row === -1) return;

    const nextBoard = placeChip(board, row, column, currentPlayer);
    const evaluation = await evaluateBoard(nextBoard);
    if (!evaluation) return;

    if (!prefersReducedMotion()) {
      setHeldMessage(message);
      clearTimeout(holdTimer.current);
      holdTimer.current = setTimeout(() => setHeldMessage(null), dropDurationMs(row));
    }
    setBoard(nextBoard);
    setLastMove({ row, column });
    if (evaluation.status === "in_progress") {
      setCurrentPlayer(evaluation.next_player);
    }
  };

  const resetGame = async () => {
    const emptyBoard = createBoard();
    const evaluation = await evaluateBoard(emptyBoard);
    if (!evaluation) return;
    clearTimeout(holdTimer.current);
    setHeldMessage(null);
    setBoard(emptyBoard);
    setLastMove(null);
    setCurrentPlayer(1);
  };

  return {
    board,
    message,
    error,
    loading,
    gameOver,
    winningCells,
    lastMove,
    dropChip,
    resetGame,
  };
};

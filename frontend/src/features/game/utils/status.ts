import type { Evaluation, Player } from "../types";

export const playerName = (player: Player) => (player === 1 ? "Blue" : "Red");

export const isGameOver = (result: Evaluation | null) =>
  result !== null && result.status !== "in_progress";

export const getStatusMessage = (
  result: Evaluation | null,
  loading: boolean,
  currentPlayer: Player,
): string => {
  if (loading) return "Checking board...";
  switch (result?.status) {
    case "won":
      return `${playerName(result.winner)} wins!`;
    case "draw":
      return "It's a draw";
    case "impossible":
      return result.reason;
    default:
      return `${playerName(currentPlayer)}'s turn`;
  }
};

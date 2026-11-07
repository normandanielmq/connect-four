import { Button } from "../../components/common/Button";
import { Board, StatusBar, useGame } from "../../features/game";
import "./GamePage.css";

export default function GamePage() {
  const { board, message, error, loading, gameOver, winningCells, lastMove, dropChip, resetGame } =
    useGame();

  return (
    <main className="game">
      <h1>Connect Four</h1>
      <StatusBar message={message} error={error} loading={loading} />
      <Board
        board={board}
        winningCells={winningCells}
        disabled={loading || gameOver}
        busy={loading}
        lastMove={lastMove}
        onSelectColumn={(column) => void dropChip(column)}
      />
      <Button className="reset" onClick={() => void resetGame()} disabled={loading}>
        Reset game
      </Button>
    </main>
  );
}

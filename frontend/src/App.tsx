import { useState } from 'react'
import { useEvaluateBoardState } from './hooks/useEvaluateBoardState';
import './App.css'


const createBoard = () => Array.from({ length: 6 }, () => Array(7).fill(0));

export default function App() {
  const [board, setBoard] = useState(createBoard)
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const { evaluateBoard, loading, result, error } = useEvaluateBoardState();

  const gameOver = result !== null && result.status !== "in_progress"
  const winningCells = result?.status === "won" ? result.winning_cells : []
  const playerName = (player: number) => player === 1 ? "Blue" : "Red"


  let message = `${playerName(currentPlayer)}'s turn`
  if (loading) {
    message = "Checking board..."
  } else if (result?.status === "won") {
    message = `${playerName(result.winner)} wins!`
  } else if (result?.status === 'draw') {
    message = "It's a draw"
  } else if (result?.status === "impossible") {
    message = result.reason
  }

  const dropChip = async (columnIndex: number) => {
    if (loading || gameOver) return;

    let targetRow = -1
    for (let rowIndex = 5; rowIndex >= 0; rowIndex--) {
      if (board[rowIndex][columnIndex] === 0) {
        targetRow = rowIndex;
        break;
      }
    }

    if (targetRow === -1) return;

    const nextBoard = board.map(row => [...row])
    nextBoard[targetRow][columnIndex] = currentPlayer;

    const evaluation = await evaluateBoard(nextBoard)
    if (!evaluation) return;

    setBoard(nextBoard)

    if (evaluation.status === "in_progress") {
      setCurrentPlayer(evaluation.next_player)
    }
  }

  const resetGame = async () => {
    const emptyBoard = createBoard()
    const evaluation = await evaluateBoard(emptyBoard)
    if (!evaluation) return;

    setBoard(emptyBoard)
    setCurrentPlayer(1)
  }

  return (
    <main className="game">
      <h1>Connect Four</h1>
      <p aria-live="polite">{message}</p>
      {error && <p className="error" role="alert">{error}</p>}
    
      <div className="board">
        {board.map((row, rowIndex) =>
          row.map((cell, columnIndex) => {
            const winningCell = winningCells.some(
              ([winningRow, winningColumn]) => 
                winningRow === rowIndex &&
                winningColumn === columnIndex
            )


            const className = [
              'cell', 
              cell === 1 ? 'blue' : (cell === 2 ? 'red' : ""),
              winningCell ? "winning" : ""
            ]
              .filter(Boolean)
              .join(" ")

            return (
              <button
                key={`${rowIndex}-${columnIndex}`}
                className={className}
                aria-label={`Column ${columnIndex + 1}, row ${rowIndex + 1}, ${
                  cell === 1 ? "blue" : cell === 2 ? "red" : "empty"
                }${winningCell ? ", winning" : ""}`}
                disabled={
                  loading ||
                  gameOver ||
                  board[0][columnIndex] !== 0
                }
                onClick={() => void dropChip(columnIndex)}
              />
            )
          })
        )}
      </div>

      <button
        onClick={() => void resetGame()}
        disabled={loading}
        className="reset"
      >
        Reset game
      </button>
    </main>
  );
}

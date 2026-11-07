import type { Board as BoardState, WinningCell } from "../../types";
import { isColumnFull } from "../../utils/board";
import { Cell } from "../Cell";
import "./Board.css";

type Props = {
  board: BoardState;
  winningCells: WinningCell[];
  disabled: boolean;
  busy?: boolean;
  lastMove?: { row: number; column: number } | null;
  onSelectColumn: (column: number) => void;
};

export function Board({
  board,
  winningCells,
  disabled,
  busy = false,
  lastMove = null,
  onSelectColumn,
}: Props) {
  return (
    <div
      className="board"
      role="group"
      aria-label="Game board, 6 rows by 7 columns"
      aria-busy={busy}
    >
      {board.map((row, rowIndex) =>
        row.map((value, columnIndex) => (
          <Cell
            key={`${rowIndex}-${columnIndex}`}
            value={value}
            row={rowIndex}
            column={columnIndex}
            dropping={lastMove?.row === rowIndex && lastMove.column === columnIndex}
            winning={winningCells.some(
              ([r, c]) => r === rowIndex && c === columnIndex,
            )}
            disabled={disabled || isColumnFull(board, columnIndex)}
            onSelect={onSelectColumn}
          />
        )),
      )}
    </div>
  );
}

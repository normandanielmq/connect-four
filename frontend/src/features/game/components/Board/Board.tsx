import type { Board as BoardState, WinningCell } from "../../types";
import { isColumnFull } from "../../utils/board";
import { Cell } from "../Cell";
import "./Board.css";

type Props = {
  board: BoardState;
  winningCells: WinningCell[];
  disabled: boolean;
  onSelectColumn: (column: number) => void;
};

export function Board({ board, winningCells, disabled, onSelectColumn }: Props) {
  return (
    <div className="board">
      {board.map((row, rowIndex) =>
        row.map((value, columnIndex) => (
          <Cell
            key={`${rowIndex}-${columnIndex}`}
            value={value}
            row={rowIndex}
            column={columnIndex}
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

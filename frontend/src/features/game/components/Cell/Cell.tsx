import { Button } from "../../../../components/common/Button";
import type { Cell as CellValue } from "../../types";
import "./Cell.css";

type Props = {
  value: CellValue | number;
  row: number;
  column: number;
  winning: boolean;
  disabled: boolean;
  onSelect: (column: number) => void;
};

const colorName = (value: number) =>
  value === 1 ? "blue" : value === 2 ? "red" : "empty";

export function Cell({ value, row, column, winning, disabled, onSelect }: Props) {
  const color = colorName(value);
  const className = ["cell", color !== "empty" && color, winning && "winning"]
    .filter(Boolean)
    .join(" ");

  return (
    <Button
      className={className}
      aria-label={`Column ${column + 1}, row ${row + 1}, ${color}${winning ? ", winning" : ""}`}
      disabled={disabled}
      onClick={() => onSelect(column)}
    />
  );
}

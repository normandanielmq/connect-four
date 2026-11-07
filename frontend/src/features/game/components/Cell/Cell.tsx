import type { CSSProperties } from "react";
import { Button } from "../../../../components/common/Button";
import { dropDurationMs } from "../../utils/animation";
import type { Cell as CellValue } from "../../types";
import "./Cell.css";

type Props = {
  value: CellValue | number;
  row: number;
  column: number;
  winning: boolean;
  dropping?: boolean;
  disabled: boolean;
  onSelect: (column: number) => void;
};

const colorName = (value: number) =>
  value === 1 ? "blue" : value === 2 ? "red" : "empty";

export function Cell({
  value,
  row,
  column,
  winning,
  dropping = false,
  disabled,
  onSelect,
}: Props) {
  const color = colorName(value);
  const className = ["cell", color !== "empty" && color, winning && "winning"]
    .filter(Boolean)
    .join(" ");

  return (
    <Button
      className={className}
      data-dropping={dropping || undefined}
      style={dropping ? ({
            "--drop-rows": row + 1,
            "--drop-duration": `${dropDurationMs(row)}ms`,
          } as CSSProperties) : undefined}
      aria-label={`Column ${column + 1}, row ${row + 1}, ${color}${winning ? ", winning" : ""}`}
      disabled={disabled}
      onClick={() => onSelect(column)}
    />
  );
}

export type Player = 1 | 2;
export type Cell = 0 | Player;
export type Board = number[][];
export type WinningCell = [number, number];

// Must match docs/api-spec.md exactly.
export type Evaluation =
  | { status: "in_progress"; next_player: Player }
  | { status: "won"; winner: Player; winning_cells: WinningCell[] }
  | { status: "draw" }
  | { status: "impossible"; reason: string };

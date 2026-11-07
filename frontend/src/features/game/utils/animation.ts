const DROP_BASE_MS = 150;
const DROP_PER_ROW_MS = 70;

/** Duration of the chip-drop animation; also drives `--drop-duration` in Cell.css. */
export const dropDurationMs = (row: number) => DROP_BASE_MS + (row + 1) * DROP_PER_ROW_MS;

export const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

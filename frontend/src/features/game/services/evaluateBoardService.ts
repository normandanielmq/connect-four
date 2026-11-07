import type { Board, Evaluation } from "../types";

export class EvaluateBoardError extends Error {}

// The only place that calls the API. Uses a relative URL (Vite proxies it to :8080).
export async function evaluateBoardRequest(board: Board): Promise<Evaluation> {
  let response: Response;
  try {
    response = await fetch("/evaluate_board_state", {
      method: "POST",
      body: JSON.stringify({ board }),
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    throw new EvaluateBoardError("Could not reach the server.");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new EvaluateBoardError(
      typeof body?.detail === "string"
        ? body.detail
        : "The server rejected the board.",
    );
  }
  return response.json();
}

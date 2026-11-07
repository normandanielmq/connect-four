import { useState } from 'react'

export type Evaluation =
    | { status: "in_progress"; next_player: 1 | 2 }
    | { status: "won"; winner: 1 | 2; winning_cells: [number, number][] }
    | { status: "draw" }
    | { status: "impossible"; reason: string };

export const useEvaluateBoardState = () => {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [result, setResult] = useState<Evaluation | null>(null)

    const evaluateBoard = async (board: number[][]) => {
        setLoading(true)
        setError(null);
        setResult(null);

        try {
            const response = await fetch(
                "/evaluate_board_state",
                {
                    method: "POST",
                    body: JSON.stringify({ board }),
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            )
            if (!response.ok) {
                const body = await response.json().catch(() => null)
                throw new Error(
                    typeof body?.detail === "string"
                        ? body.detail
                        : "The server rejected the board."
                )
            }

            const evaluation: Evaluation = await response.json();
            setResult(evaluation)
            return evaluation
        } catch (error) {
            if (error instanceof TypeError) {
                setError("Could not reach the server.")
            } else {
                setError(error instanceof Error ? error.message : "Request failed")
            }
            return null;
        } finally {
            setLoading(false)
        }
    }

    return { evaluateBoard, loading, error, result }
}

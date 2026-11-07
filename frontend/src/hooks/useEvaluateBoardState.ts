import { useState } from 'react'

type Evaluation = {
    status: "imposible" | "in_progress" | "won" | "draw";
    next_player: 1 | 2;
    winner?: 1 | 2;
    winning_cells?: [number, number][]
    reason?: string;
}

export const useEvaluateBoardState = () => {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [result, setResult] = useState<Evaluation | null>(null)

    const evaluateBoard = async (board: number[][]) => {
        setLoading(false)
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
                throw new Error(await response.text())
            }

            const evaluation: Evaluation = await response.json();
            setResult(evaluation)
            return evaluation
        } catch (error) {
            setError(error instanceof Error ? error.message : "Request failed")
            return null;
        } finally {
            setLoading(false)
        }
    }

    return { evaluateBoard, loading, error, result }
}
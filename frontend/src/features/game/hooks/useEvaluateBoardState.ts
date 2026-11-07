import { useState } from "react";
import { evaluateBoardRequest } from "../services/evaluateBoardService";
import type { Board, Evaluation } from "../types";

export const useEvaluateBoardState = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Evaluation | null>(null);

  const evaluateBoard = async (board: Board) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const evaluation = await evaluateBoardRequest(board);
      setResult(evaluation);
      return evaluation;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { evaluateBoard, loading, error, result };
};

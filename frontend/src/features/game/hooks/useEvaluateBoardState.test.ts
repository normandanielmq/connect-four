import { act, renderHook } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { evaluateBoardRequest } from "../services/evaluateBoardService";
import { createBoard } from "../utils/board";
import { useEvaluateBoardState } from "./useEvaluateBoardState";

vi.mock("../services/evaluateBoardService", () => ({
  evaluateBoardRequest: vi.fn(),
}));

test("stores the result and clears loading on success", async () => {
  vi.mocked(evaluateBoardRequest).mockResolvedValue({ status: "draw" });
  const { result } = renderHook(() => useEvaluateBoardState());

  await act(() => result.current.evaluateBoard(createBoard()));

  expect(result.current.result).toEqual({ status: "draw" });
  expect(result.current.error).toBeNull();
  expect(result.current.loading).toBe(false);
});

test("a non-Error rejection falls back to a generic message", async () => {
  vi.mocked(evaluateBoardRequest).mockRejectedValue("boom");
  const { result } = renderHook(() => useEvaluateBoardState());

  let returned: unknown;
  await act(async () => {
    returned = await result.current.evaluateBoard(createBoard());
  });

  expect(returned).toBeNull();
  expect(result.current.error).toBe("Request failed");
  expect(result.current.result).toBeNull();
  expect(result.current.loading).toBe(false);
});

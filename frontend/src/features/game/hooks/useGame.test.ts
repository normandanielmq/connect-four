import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { useGame } from "./useGame";

const json = (body: unknown) => new Response(JSON.stringify(body));

const mockReducedMotion = (matches: boolean) =>
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({ matches } as MediaQueryList),
  );

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("a full column is ignored without calling the backend", async () => {
  mockReducedMotion(true);
  let next = 2;
  const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async () => {
    const response = json({ status: "in_progress", next_player: next });
    next = next === 1 ? 2 : 1;
    return response;
  });
  const { result } = renderHook(() => useGame());

  for (let i = 0; i < 6; i++) await act(() => result.current.dropChip(0));
  expect(result.current.board.map((row) => row[0])).toEqual([2, 1, 2, 1, 2, 1]);
  expect(spy).toHaveBeenCalledTimes(6);

  await act(() => result.current.dropChip(0));
  expect(spy).toHaveBeenCalledTimes(6);
});

test("drops are ignored once the game is over", async () => {
  mockReducedMotion(true);
  const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
    json({ status: "impossible", reason: "Floating chip" }),
  );
  const { result } = renderHook(() => useGame());

  await act(() => result.current.dropChip(0));
  expect(result.current.gameOver).toBe(true);

  await act(() => result.current.dropChip(1));
  expect(spy).toHaveBeenCalledTimes(1);
  expect(result.current.board[5][1]).toBe(0);
});

test("with reduced motion the status updates without waiting for the drop", async () => {
  mockReducedMotion(true);
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    json({ status: "in_progress", next_player: 2 }),
  );
  const { result } = renderHook(() => useGame());

  await act(() => result.current.dropChip(3));

  expect(result.current.message).toBe("Red's turn");
  expect(result.current.lastMove).toEqual({ row: 5, column: 3 });
});

test("a failed reset keeps the current board", async () => {
  mockReducedMotion(true);
  vi.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(json({ status: "in_progress", next_player: 2 }))
    .mockRejectedValueOnce(new TypeError("Failed to fetch"));
  const { result } = renderHook(() => useGame());

  await act(() => result.current.dropChip(0));
  await act(() => result.current.resetGame());

  expect(result.current.board[5][0]).toBe(1);
  expect(result.current.error).toBe("Could not reach the server.");
});

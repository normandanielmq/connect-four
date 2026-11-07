import { afterEach, expect, test, vi } from "vitest";
import { createBoard } from "../utils/board";
import { EvaluateBoardError, evaluateBoardRequest } from "./evaluateBoardService";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

afterEach(() => vi.restoreAllMocks());

test("posts the board as JSON to the relative endpoint", async () => {
  const spy = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(json({ status: "in_progress", next_player: 1 }));
  const board = createBoard();

  await expect(evaluateBoardRequest(board)).resolves.toEqual({
    status: "in_progress",
    next_player: 1,
  });
  expect(spy).toHaveBeenCalledWith("/evaluate_board_state", {
    method: "POST",
    body: JSON.stringify({ board }),
    headers: { "Content-Type": "application/json" },
  });
});

test("an error response without a JSON body gets a generic message", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response("Internal Server Error", { status: 500 }),
  );
  const request = evaluateBoardRequest(createBoard());
  await expect(request).rejects.toBeInstanceOf(EvaluateBoardError);
  await expect(request).rejects.toThrow("The server rejected the board.");
});

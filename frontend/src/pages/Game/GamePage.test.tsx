import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import GamePage from "./GamePage";

const json = (body: unknown) => new Response(JSON.stringify(body));

const cell = (column: number, row: number, state: string) =>
  screen.findByRole("button", { name: `Column ${column}, row ${row}, ${state}` });

const columnCells = (column: number) =>
  screen.getAllByRole("button", { name: new RegExp(`^Column ${column}, `) });

afterEach(() => vi.restoreAllMocks());

test("reset clears the board and gives the turn back to blue", async () => {
  const spy = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(json({ status: "in_progress", next_player: 2 }))
    .mockResolvedValueOnce(json({ status: "in_progress", next_player: 1 }));
  const user = userEvent.setup();
  render(<GamePage />);

  await user.click(await cell(1, 6, "empty"));
  expect(await screen.findByText("Red's turn")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Reset game" }));
  expect(await cell(1, 6, "empty")).toBeEnabled();
  expect(screen.getByText("Blue's turn")).toBeInTheDocument();
  const [, init] = spy.mock.calls[1];
  expect(JSON.parse(init!.body as string).board.flat().every((v: number) => v === 0)).toBe(true);
});

test("a full column is disabled while other columns stay playable", async () => {
  let next = 2;
  vi.spyOn(globalThis, "fetch").mockImplementation(async () => {
    const response = json({ status: "in_progress", next_player: next });
    next = next === 1 ? 2 : 1;
    return response;
  });
  const user = userEvent.setup();
  render(<GamePage />);

  for (let row = 6; row >= 1; row--) {
    await user.click(await cell(1, row, "empty"));
    await cell(1, row, row % 2 === 0 ? "blue" : "red");
  }

  expect(columnCells(1).every((c) => (c as HTMLButtonElement).disabled)).toBe(true);
  expect(columnCells(2).every((c) => !(c as HTMLButtonElement).disabled)).toBe(true);
});

test("a draw shows the result and stops play", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(json({ status: "draw" }));
  const user = userEvent.setup();
  render(<GamePage />);

  await user.click(await cell(4, 6, "empty"));
  expect(await screen.findByText("It's a draw")).toBeInTheDocument();
  const cells = screen.getAllByRole("button", { name: /^Column/ });
  expect(cells.every((c) => (c as HTMLButtonElement).disabled)).toBe(true);
  expect(screen.getByRole("button", { name: "Reset game" })).toBeEnabled();
});

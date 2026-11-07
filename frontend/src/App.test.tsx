import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import App from "./App";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

const bottomLeft = () =>
  screen.getByRole("button", { name: /^Column 1, row 6, / });

afterEach(() => vi.restoreAllMocks());

test("renders the title", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "Connect Four" })).toBeInTheDocument();
});

test("every cell has an accessible label", () => {
  render(<App />);
  expect(
    screen.getAllByRole("button", { name: /^Column \d, row \d, empty$/ }),
  ).toHaveLength(42);
  expect(screen.getByRole("button", { name: "Column 1, row 6, empty" })).toBeInTheDocument();
});

test("turn text is in a polite live region", () => {
  render(<App />);
  expect(screen.getByText("Blue's turn")).toHaveAttribute("aria-live", "polite");
});

test("shows loading and blocks repeat clicks", async () => {
  let resolve!: (r: Response) => void;
  const spy = vi
    .spyOn(globalThis, "fetch")
    .mockReturnValue(new Promise<Response>((r) => (resolve = r)));
  const user = userEvent.setup();
  render(<App />);

  await user.click(bottomLeft());
  expect(await screen.findByRole("status", { name: "Checking board" })).toBeInTheDocument();
  expect(screen.getByText("Blue's turn")).toBeInTheDocument();
  expect(bottomLeft()).toBeDisabled();
  await user.click(bottomLeft());
  expect(spy).toHaveBeenCalledTimes(1);

  resolve(json({ status: "in_progress", next_player: 2 }));
  expect(await screen.findByText("Red's turn")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Column 1, row 6, blue" })).toBeInTheDocument();
});

test("board is a labelled group", () => {
  render(<App />);
  expect(screen.getByRole("group", { name: /Game board/ })).toBeInTheDocument();
});

test("board is aria-busy only while loading", async () => {
  let resolve!: (r: Response) => void;
  vi.spyOn(globalThis, "fetch").mockReturnValue(
    new Promise<Response>((r) => (resolve = r)),
  );
  const user = userEvent.setup();
  render(<App />);
  const board = screen.getByRole("group", { name: /Game board/ });
  expect(board).toHaveAttribute("aria-busy", "false");
  await user.click(bottomLeft());
  expect(board).toHaveAttribute("aria-busy", "true");
  resolve(json({ status: "in_progress", next_player: 2 }));
  expect(await screen.findByText("Red's turn")).toBeInTheDocument();
  expect(board).toHaveAttribute("aria-busy", "false");
});

test("the newly placed chip is animated dropping from the top", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    json({ status: "in_progress", next_player: 2 }),
  );
  const user = userEvent.setup();
  render(<App />);
  await user.click(bottomLeft());
  const chip = await screen.findByRole("button", { name: "Column 1, row 6, blue" });
  expect(chip).toHaveAttribute("data-dropping", "true");
  expect(chip.style.getPropertyValue("--drop-rows")).toBe("6");
  expect(document.querySelectorAll("[data-dropping]")).toHaveLength(1);
});

test("turn label updates only after the drop animation finishes", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    json({ status: "in_progress", next_player: 2 }),
  );
  const user = userEvent.setup();
  render(<App />);
  await user.click(bottomLeft());
  await screen.findByRole("button", { name: "Column 1, row 6, blue" });
  expect(screen.getByText("Blue's turn")).toBeInTheDocument();
  expect(screen.queryByText("Red's turn")).not.toBeInTheDocument();
  expect(await screen.findByText("Red's turn")).toBeInTheDocument();
});

test("impossible status ends the game and shows the reason", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    json({ status: "impossible", reason: "Floating chip" }),
  );
  const user = userEvent.setup();
  render(<App />);
  await user.click(bottomLeft());
  expect(await screen.findByText("Floating chip")).toBeInTheDocument();
  const cells = screen.getAllByRole("button", { name: /^Column/ });
  expect(cells.every((c) => (c as HTMLButtonElement).disabled)).toBe(true);
});

test("shows a string error detail without raw JSON and keeps the board", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    json({ detail: "Board must be 6x7" }, 422),
  );
  const user = userEvent.setup();
  render(<App />);
  await user.click(bottomLeft());
  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent("Board must be 6x7");
  expect(alert).not.toHaveTextContent('{"detail"');
  expect(screen.getByRole("button", { name: "Column 1, row 6, empty" })).toBeInTheDocument();
});

test("shows a generic message for list error details", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    json({ detail: [{ type: "too_short", loc: [], msg: "x" }] }, 422),
  );
  const user = userEvent.setup();
  render(<App />);
  await user.click(bottomLeft());
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "The server rejected the board.",
  );
});

test("shows a message when the server is unreachable", async () => {
  vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
  const user = userEvent.setup();
  render(<App />);
  await user.click(bottomLeft());
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not reach the server.",
  );
});

test("a win highlights the cells and stops play", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    json({
      status: "won",
      winner: 1,
      winning_cells: [[5, 0], [5, 1], [5, 2], [5, 3]],
    }),
  );
  const user = userEvent.setup();
  render(<App />);
  await user.click(bottomLeft());
  expect(await screen.findByText("Blue wins!")).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Column 2, row 6, empty, winning" }),
  ).toBeInTheDocument();
  const cells = screen.getAllByRole("button", { name: /^Column/ });
  expect(cells.every((c) => (c as HTMLButtonElement).disabled)).toBe(true);
});

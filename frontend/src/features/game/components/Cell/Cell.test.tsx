import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Cell } from "./Cell";

test("a red chip is labelled and styled red", () => {
  render(<Cell value={2} row={0} column={6} winning={false} disabled={false} onSelect={() => {}} />);
  const cell = screen.getByRole("button", { name: "Column 7, row 1, red" });
  expect(cell).toHaveClass("cell", "red");
  expect(cell).not.toHaveAttribute("data-dropping");
});

test("clicking a cell selects its column", async () => {
  const onSelect = vi.fn();
  render(<Cell value={0} row={2} column={4} winning={false} disabled={false} onSelect={onSelect} />);
  await userEvent.click(screen.getByRole("button", { name: "Column 5, row 3, empty" }));
  expect(onSelect).toHaveBeenCalledWith(4);
});

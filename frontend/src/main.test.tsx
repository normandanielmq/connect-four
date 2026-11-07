import { screen } from "@testing-library/react";
import { expect, test } from "vitest";

test("mounts the app into #root", async () => {
  const root = document.createElement("div");
  root.id = "root";
  document.body.appendChild(root);

  await import("./main");

  expect(await screen.findByRole("heading", { name: "Connect Four" })).toBeInTheDocument();
});

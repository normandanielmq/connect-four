import { afterEach, expect, test, vi } from "vitest";
import { dropDurationMs, prefersReducedMotion } from "./animation";

afterEach(() => vi.unstubAllGlobals());

test("chips that fall further take longer", () => {
  expect(dropDurationMs(0)).toBe(220);
  expect(dropDurationMs(5)).toBe(570);
});

test("prefersReducedMotion is false when matchMedia is unavailable", () => {
  vi.stubGlobal("matchMedia", undefined);
  expect(prefersReducedMotion()).toBe(false);
});

test("prefersReducedMotion reads the media query", () => {
  const matchMedia = vi.fn().mockReturnValue({ matches: true });
  vi.stubGlobal("matchMedia", matchMedia);
  expect(prefersReducedMotion()).toBe(true);
  expect(matchMedia).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
});

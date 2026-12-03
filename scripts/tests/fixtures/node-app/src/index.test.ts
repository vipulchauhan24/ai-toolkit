import { describe, expect, it } from "vitest";
import { total } from "./index";

describe("total", () => {
  it("adds two prices", () => {
    expect(total([100, 250])).toBe(350);
  });

  it("returns zero for an empty list", () => {
    expect(total([])).toBe(0);
  });
});

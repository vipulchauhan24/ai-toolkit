import { describe, expect, it } from "vitest";
import { dollars, total } from "./total";

describe("total", () => {
  it("adds two prices", () => {
    expect(total([100, 250])).toBe(350);
  });

  it("returns zero for an empty list", () => {
    expect(total([])).toBe(0);
  });
});

describe("dollars", () => {
  it("formats cents", () => {
    expect(dollars(1250)).toBe("$12.50");
  });
});

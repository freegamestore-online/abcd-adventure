import { describe, expect, it } from "vitest";
import { BASKET_HALF, clampBasket, LIVES, loseLife } from "./catch";

describe("catch rules", () => {
  it("loses one life at a time and never goes below zero", () => {
    expect(loseLife(LIVES)).toBe(LIVES - 1);
    expect(loseLife(0)).toBe(0);
  });
  it("keeps the basket inside the play area", () => {
    expect(clampBasket(-50, 400)).toBe(BASKET_HALF);
    expect(clampBasket(999, 400)).toBe(400 - BASKET_HALF);
    expect(clampBasket(200, 400)).toBe(200);
  });
});

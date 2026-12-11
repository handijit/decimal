import { describe, expect, test } from "vitest";

import rescale from "../lib/modules/rescale";
import type { RoundingMode } from "../lib/types/scaled";
import { NON_SAFE_INTEGERS } from "./support/non-integers";

describe("rescale", () => {
  test("should add digits exactly", () => {
    expect(rescale(12_345, 2, 4)).toBe(1_234_500);
    expect(rescale(-7, 0, 3)).toBe(-7000);
    expect(rescale(5, 3, 3)).toBe(5);
  });

  test("should round once when digits are dropped, half away from zero by default", () => {
    // 2,34567 kg in Qty4 is 23457; the kilogram shows three decimals: 2,346.
    expect(rescale(23_457, 4, 3)).toBe(2346);
    expect(rescale(125, 2, 1)).toBe(13);
    expect(rescale(-125, 2, 1)).toBe(-13);
    expect(rescale(124, 2, 1)).toBe(12);
    expect(rescale(Number.MAX_SAFE_INTEGER, 20, 0)).toBe(0);
  });

  test("should round half to even when asked", () => {
    expect(rescale(125, 2, 1, { mode: "halfEven" })).toBe(12);
    expect(rescale(135, 2, 1, { mode: "halfEven" })).toBe(14);
    expect(rescale(-125, 2, 1, { mode: "halfEven" })).toBe(-12);
  });

  test("should give 0, not -0", () => {
    expect(Object.is(rescale(-0, 2, 4), 0)).toBe(true);
    expect(Object.is(rescale(-4, 1, 0), 0)).toBe(true);
  });

  test("should accept every scale from 0 to 20", () => {
    for (let scale = 0; scale <= 20; scale += 1) {
      expect(rescale(1, scale, scale)).toBe(1);
      expect(rescale(0, 0, scale)).toBe(0);
    }
  });

  test("should throw a TypeError for a value that is not a safe integer or a scale that is not whole", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => rescale(value as number, 2, 2)).toThrow(TypeError);
    }
    expect(() => rescale(1, 1.5, 2)).toThrow(
      new TypeError("rescale: fromScale must be a whole number, received 1.5")
    );
    expect(() => rescale(1, 2, Number.NaN)).toThrow(
      new TypeError("rescale: toScale must be a whole number, received NaN")
    );
    expect(() => rescale(1, Number.POSITIVE_INFINITY, 2)).toThrow(TypeError);
    expect(() => rescale(1, "2" as unknown as number, 2)).toThrow(
      "rescale: fromScale must be a whole number, received string"
    );
  });

  test("should throw a RangeError for a scale outside 0 to 20, an unknown mode or a result past the safe range", () => {
    expect(() => rescale(1, 21, 2)).toThrow(
      new RangeError("rescale: fromScale must be between 0 and 20, received 21")
    );
    expect(() => rescale(1, 2, -1)).toThrow(
      new RangeError("rescale: toScale must be between 0 and 20, received -1")
    );
    expect(() => rescale(1, 2, 1, { mode: "ceil" as RoundingMode })).toThrow(
      RangeError
    );
    expect(() => rescale(1, 0, 20)).toThrow(
      new RangeError(
        "rescale: the result 100000000000000000000 is outside the safe integer range"
      )
    );
  });
});

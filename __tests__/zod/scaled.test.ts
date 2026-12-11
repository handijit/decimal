import { describe, expect, test } from "vitest";

import scaleOf from "../../lib/zod/scale-of";
import scaled from "../../lib/zod/scaled";

describe("scaled", () => {
  test("should carry the scale the column declares, 0 to 20", () => {
    expect(scaleOf(scaled(3))).toEqual({ kind: "scaled", scale: 3 });
    expect(scaleOf(scaled(0))).toEqual({ kind: "scaled", scale: 0 });
    expect(scaleOf(scaled(20))).toEqual({ kind: "scaled", scale: 20 });
  });

  test("should accept a safe integer within its bounds", () => {
    const schema = scaled(3, { min: 0 });
    expect(schema.parse(12_500)).toBe(12_500);
    expect(schema.safeParse(-1).success).toBe(false);
    expect(schema.safeParse(1.5).success).toBe(false);
    expect(() => scaled(3, { min: 1.5 })).toThrow(
      new TypeError("scaled: min must be a safe integer, received 1.5")
    );
  });

  test("should throw a RangeError for a scale outside 0 to 20", () => {
    expect(() => scaled(21)).toThrow(
      new RangeError(
        "scaled: scale must be a whole number from 0 to 20, received 21"
      )
    );
    expect(() => scaled(-1)).toThrow(RangeError);
  });

  test("should throw a TypeError for a scale that is not a whole number", () => {
    expect(() => scaled(1.5)).toThrow(
      new TypeError(
        "scaled: scale must be a whole number from 0 to 20, received 1.5"
      )
    );
    expect(() => scaled(Number.NaN)).toThrow(TypeError);
    expect(() => scaled(Number.POSITIVE_INFINITY)).toThrow(TypeError);
    expect(() => scaled("2" as unknown as number)).toThrow(TypeError);
  });
});

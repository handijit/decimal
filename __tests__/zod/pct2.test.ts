import { describe, expect, test } from "vitest";

import pct2 from "../../lib/zod/pct2";
import scaleOf from "../../lib/zod/scale-of";

describe("pct2", () => {
  test("should accept a safe integer and refuse anything else", () => {
    const schema = pct2();
    expect(schema.parse(25_000)).toBe(25_000);
    expect(schema.parse(-1)).toBe(-1);
    for (const value of [
      0.5,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      "1",
      null,
    ]) {
      expect(schema.safeParse(value).success).toBe(false);
    }
  });

  test("should carry its fixed scale", () => {
    expect(scaleOf(pct2())).toEqual({ kind: "pct2", scale: 2 });
  });

  test("should apply its bounds", () => {
    const schema = pct2({ min: 1, max: 10 });
    expect(schema.safeParse(0).success).toBe(false);
    expect(schema.parse(1)).toBe(1);
    expect(schema.parse(10)).toBe(10);
    expect(schema.safeParse(11).success).toBe(false);
  });

  test("should throw a TypeError for a bound that is not a safe integer", () => {
    expect(() => pct2({ min: Number.NaN })).toThrow(
      new TypeError("pct2: min must be a safe integer, received NaN")
    );
    expect(() => pct2({ max: Number.MAX_SAFE_INTEGER + 1 })).toThrow(TypeError);
  });
});

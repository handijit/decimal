import { describe, expect, test } from "vitest";

import ppm from "../../lib/zod/ppm";
import scaleOf from "../../lib/zod/scale-of";

describe("ppm", () => {
  test("should accept a safe integer and refuse anything else", () => {
    const schema = ppm();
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
    expect(scaleOf(ppm())).toEqual({ kind: "ppm", scale: 4 });
  });

  test("should apply its bounds", () => {
    const schema = ppm({ min: 1, max: 10 });
    expect(schema.safeParse(0).success).toBe(false);
    expect(schema.parse(1)).toBe(1);
    expect(schema.parse(10)).toBe(10);
    expect(schema.safeParse(11).success).toBe(false);
  });

  test("should throw a TypeError for a bound that is not a safe integer", () => {
    expect(() => ppm({ min: Number.NaN })).toThrow(
      new TypeError("ppm: min must be a safe integer, received NaN")
    );
    expect(() => ppm({ max: Number.MAX_SAFE_INTEGER + 1 })).toThrow(TypeError);
  });
});

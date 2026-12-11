import { describe, expect, test } from "vitest";

import price4 from "../../lib/zod/price4";
import scaleOf from "../../lib/zod/scale-of";

describe("price4", () => {
  test("should accept a safe integer and refuse anything else", () => {
    const schema = price4();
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
    expect(scaleOf(price4())).toEqual({ kind: "price4", scale: 4 });
  });

  test("should apply its bounds", () => {
    const schema = price4({ min: 1, max: 10 });
    expect(schema.safeParse(0).success).toBe(false);
    expect(schema.parse(1)).toBe(1);
    expect(schema.parse(10)).toBe(10);
    expect(schema.safeParse(11).success).toBe(false);
  });

  test("should throw a TypeError for a bound that is not a safe integer", () => {
    expect(() => price4({ min: Number.NaN })).toThrow(
      new TypeError("price4: min must be a safe integer, received NaN")
    );
    expect(() => price4({ max: Number.MAX_SAFE_INTEGER + 1 })).toThrow(
      TypeError
    );
  });
});

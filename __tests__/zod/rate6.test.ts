import { describe, expect, test } from "vitest";

import rate6 from "../../lib/zod/rate6";
import scaleOf from "../../lib/zod/scale-of";

describe("rate6", () => {
  test("should refuse a rate below one by default, since a rate is above zero", () => {
    const schema = rate6();
    expect(schema.parse(34_123_456)).toBe(34_123_456);
    expect(schema.parse(1)).toBe(1);
    expect(schema.safeParse(0).success).toBe(false);
    expect(schema.safeParse(-1).success).toBe(false);
    expect(schema.safeParse(1.5).success).toBe(false);
  });

  test("should let the caller move the bounds", () => {
    expect(rate6({ min: 0 }).parse(0)).toBe(0);
    expect(rate6({ max: 10 }).safeParse(11).success).toBe(false);
    expect(rate6({ min: undefined }).safeParse(0).success).toBe(false);
  });

  test("should carry its fixed scale", () => {
    expect(scaleOf(rate6())).toEqual({ kind: "rate6", scale: 6 });
  });

  test("should throw a TypeError for a bound that is not a safe integer", () => {
    expect(() => rate6({ max: 0.5 })).toThrow(
      new TypeError("rate6: max must be a safe integer, received 0.5")
    );
  });
});

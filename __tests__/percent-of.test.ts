import { describe, expect, test } from "vitest";

import percentOf from "../lib/modules/percent-of";
import type { Kurus, Pct2, Price4 } from "../lib/types/scaled";
import { NON_SAFE_INTEGERS } from "./support/non-integers";

const k = (value: number): Kurus => value as Kurus;
const pct = (value: number): Pct2 => value as Pct2;

describe("percentOf", () => {
  test("should take a percentage in the value's own scale, rounded once", () => {
    // %20 of 1.129,50 TL is 225,90 TL; of 30,86 TL it is 6,172 → 6,17 TL.
    expect(percentOf(k(112_950), pct(2000))).toBe(22_590);
    expect(percentOf(k(3086), pct(2000))).toBe(617);
    // %18 of 12,3456 TL as a unit price: 2,222208 → 2,2222 TL.
    expect(percentOf(123_456 as Price4, pct(1800))).toBe(22_222);
    expect(percentOf(k(1000), pct(1250))).toBe(125);
  });

  test("should round a half away from zero, and mirror a negative value", () => {
    expect(percentOf(k(1), pct(5000))).toBe(1);
    expect(percentOf(k(-1), pct(5000))).toBe(-1);
    expect(percentOf(k(-112_950), pct(2000))).toBe(-22_590);
    expect(percentOf(k(1000), pct(-2000))).toBe(-200);
    expect(Object.is(percentOf(k(-1), pct(1)), 0)).toBe(true);
    expect(percentOf(k(500), pct(0))).toBe(0);
  });

  test("should stay exact where the product passes the safe range", () => {
    expect(percentOf(k(Number.MAX_SAFE_INTEGER), pct(10_000))).toBe(
      Number.MAX_SAFE_INTEGER
    );
  });

  test("should check its arguments", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => percentOf(value as Kurus, pct(1))).toThrow(TypeError);
      expect(() => percentOf(k(1), value as Pct2)).toThrow(TypeError);
    }
    expect(() => percentOf(k(Number.NaN), pct(1))).toThrow(
      new TypeError("percentOf: value must be a safe integer, received NaN")
    );
    expect(() => percentOf(k(1), pct(0.5))).toThrow(
      new TypeError("percentOf: rate must be a safe integer, received 0.5")
    );
  });

  test("should throw a RangeError for a share past the safe range", () => {
    expect(() => percentOf(k(Number.MAX_SAFE_INTEGER), pct(20_000))).toThrow(
      /^percentOf: the result \d+ is outside the safe integer range$/
    );
  });
});

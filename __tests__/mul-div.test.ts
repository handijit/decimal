import { describe, expect, test } from "vitest";

import mulDiv from "../lib/modules/mul-div";
import type { RoundingMode } from "../lib/types/scaled";
import { NON_SAFE_INTEGERS } from "./support/non-integers";
import { integerBetween, seeded } from "./support/random";

const MAX = Number.MAX_SAFE_INTEGER;

describe("mulDiv", () => {
  test("should round once, half away from zero by default", () => {
    expect(mulDiv(5, 1, 2)).toBe(3);
    expect(mulDiv(-5, 1, 2)).toBe(-3);
    expect(mulDiv(5, 1, -2)).toBe(-3);
    expect(mulDiv(7, 3, 2)).toBe(11);
    expect(mulDiv(1, 1, 3)).toBe(0);
  });

  test("should round half to even when asked", () => {
    expect(mulDiv(5, 1, 2, { mode: "halfEven" })).toBe(2);
    expect(mulDiv(7, 1, 2, { mode: "halfEven" })).toBe(4);
    expect(mulDiv(-5, 1, 2, { mode: "halfEven" })).toBe(-2);
  });

  test("should take the product exactly where a double would lose digits", () => {
    // A billion lira in kuruş times a six-decimal rate.
    expect(mulDiv(100_000_000_000, 34_123_457, 1_000_000)).toBe(
      3_412_345_700_000
    );
    expect(mulDiv(MAX, 3, 3)).toBe(MAX);
    expect(mulDiv(MAX, MAX, MAX)).toBe(MAX);
    expect(mulDiv(-MAX, 7, 7)).toBe(-MAX);
  });

  test("property: should equal the BigInt formula", () => {
    const random = seeded(12);
    for (let i = 0; i < 500; i += 1) {
      const a = integerBetween(random, -1e12, 1e12);
      const b = integerBetween(random, -1e6, 1e6);
      const divisor = integerBetween(random, 1, 1e8);
      const product = BigInt(a) * BigInt(b);
      const magnitude = product < 0n ? -product : product;
      const d = BigInt(divisor);
      let whole = magnitude / d;
      if ((magnitude % d) * 2n >= d) whole += 1n;
      expect(mulDiv(a, b, divisor)).toBe(Number(product < 0n ? -whole : whole));
    }
  });

  test("should never give -0", () => {
    expect(Object.is(mulDiv(-1, 1, 3), 0)).toBe(true);
    expect(Object.is(mulDiv(-0, 5, 1), 0)).toBe(true);
  });

  test("should throw a TypeError naming the argument that is not a safe integer", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => mulDiv(value as number, 1, 1)).toThrow(TypeError);
      expect(() => mulDiv(1, value as number, 1)).toThrow(TypeError);
      expect(() => mulDiv(1, 1, value as number)).toThrow(TypeError);
    }
    expect(() => mulDiv(Number.NaN, 1, 1)).toThrow(
      "mulDiv: a must be a safe integer, received NaN"
    );
    expect(() => mulDiv(1, Number.POSITIVE_INFINITY, 1)).toThrow(
      "mulDiv: b must be a safe integer, received Infinity"
    );
    expect(() => mulDiv(1, 1, 0.5)).toThrow(
      "mulDiv: divisor must be a safe integer, received 0.5"
    );
  });

  test("should throw a RangeError for a zero divisor, an unknown mode or a result past the safe range", () => {
    expect(() => mulDiv(1, 1, 0)).toThrow(
      new RangeError("mulDiv: the divisor is zero")
    );
    expect(() => mulDiv(1, 1, -0)).toThrow(RangeError);
    expect(() => mulDiv(1, 1, 1, { mode: "down" as RoundingMode })).toThrow(
      RangeError
    );
    expect(() => mulDiv(MAX, 2, 1)).toThrow(
      new RangeError(
        "mulDiv: the result 18014398509481982 is outside the safe integer range"
      )
    );
    expect(() => mulDiv(-MAX, 2, 1)).toThrow(/safe integer range/);
  });
});

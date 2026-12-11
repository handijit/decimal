import { describe, expect, test } from "vitest";

import lineAmount from "../lib/modules/line-amount";
import unitPrice from "../lib/modules/unit-price";
import type { Kurus, Qty4 } from "../lib/types/scaled";
import { expectMinorDigitsChecked } from "./support/digit-cases";
import { NON_SAFE_INTEGERS } from "./support/non-integers";

const k = (value: number): Kurus => value as Kurus;
const q = (value: number): Qty4 => value as Qty4;

describe("unitPrice", () => {
  test("should run the line formula backwards, rounded once", () => {
    // 30,86 TL for 2,5 kg is 12,3440 TL.
    expect(unitPrice(k(3086), q(25_000))).toBe(123_440);
    expect(unitPrice(k(-3086), q(25_000))).toBe(-123_440);
    expect(unitPrice(k(100), q(-30_000))).toBe(-3333);
    expect(unitPrice(k(200), q(30_000))).toBe(6667);
    // 0,01 TL for 8 pieces is 0,00125 TL: a half, away from zero.
    expect(unitPrice(k(1), q(80_000))).toBe(13);
    expect(unitPrice(k(-1), q(80_000))).toBe(-13);
  });

  test("should take the minor digits of the amount's currency", () => {
    expect(unitPrice(k(309), q(25_000), { minorDigits: 0 })).toBe(1_236_000);
    expect(unitPrice(k(30_864), q(25_000), { minorDigits: 3 })).toBe(123_456);
  });

  test("should give back the price of an exact line", () => {
    expect(unitPrice(lineAmount(q(20_000), 125_000 as never), q(20_000))).toBe(
      125_000
    );
  });

  test("should check its arguments", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => unitPrice(value as Kurus, q(1))).toThrow(TypeError);
      expect(() => unitPrice(k(1), value as Qty4)).toThrow(TypeError);
    }
    expect(() => unitPrice(k(1), q(Number.NaN))).toThrow(
      new TypeError("unitPrice: qty must be a safe integer, received NaN")
    );
    expect(() => unitPrice(k(0.5), q(1))).toThrow(
      new TypeError("unitPrice: amount must be a safe integer, received 0.5")
    );
    expectMinorDigitsChecked("unitPrice", (minorDigits) =>
      unitPrice(k(1), q(1), { minorDigits })
    );
  });

  test("should throw a RangeError for a zero quantity or a price past the safe range", () => {
    expect(() => unitPrice(k(100), q(0))).toThrow(
      new RangeError("unitPrice: the quantity is zero")
    );
    expect(() => unitPrice(k(100), q(-0))).toThrow(RangeError);
    expect(() => unitPrice(k(Number.MAX_SAFE_INTEGER), q(1))).toThrow(
      /^unitPrice: the result \d+ is outside the safe integer range$/
    );
  });
});

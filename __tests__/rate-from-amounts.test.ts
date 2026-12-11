import { describe, expect, test } from "vitest";

import rateFromAmounts from "../lib/modules/rate-from-amounts";
import type { Kurus } from "../lib/types/scaled";
import { expectMinorDigitsChecked } from "./support/digit-cases";
import { NON_SAFE_INTEGERS } from "./support/non-integers";

const k = (value: number): Kurus => value as Kurus;

describe("rateFromAmounts", () => {
  test("should give the rate behind a lira amount and a foreign amount", () => {
    // 40.000,00 TL for 1.000,00 USD is 40,000000.
    expect(rateFromAmounts(k(4_000_000), k(100_000))).toBe(40_000_000);
    expect(rateFromAmounts(k(3_412_346), k(100_000))).toBe(34_123_460);
    // A refund: both amounts negative.
    expect(rateFromAmounts(k(-4_000_000), k(-100_000))).toBe(40_000_000);
    // 1,00 TL for 3,00 USD is 0,333333….
    expect(rateFromAmounts(k(100), k(300))).toBe(333_333);
    expect(rateFromAmounts(k(200), k(300))).toBe(666_667);
  });

  test("should take the foreign currency's minor digits", () => {
    expect(rateFromAmounts(k(23_000), k(1000), { minorDigits: 0 })).toBe(
      230_000
    );
    expect(rateFromAmounts(k(3_765_225), k(12_345), { minorDigits: 3 })).toBe(
      3_050_000_000
    );
  });

  test("should check its arguments", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => rateFromAmounts(value as Kurus, k(1))).toThrow(TypeError);
      expect(() => rateFromAmounts(k(1), value as Kurus)).toThrow(TypeError);
    }
    expect(() => rateFromAmounts(k(1), k(Number.NaN))).toThrow(
      new TypeError(
        "rateFromAmounts: amount must be a safe integer, received NaN"
      )
    );
    expect(() => rateFromAmounts(k(0.5), k(1))).toThrow(
      new TypeError(
        "rateFromAmounts: amountBase must be a safe integer, received 0.5"
      )
    );
    expectMinorDigitsChecked("rateFromAmounts", (minorDigits) =>
      rateFromAmounts(k(1), k(1), { minorDigits })
    );
  });

  test("should throw a RangeError when the amounts give no rate above zero", () => {
    expect(() => rateFromAmounts(k(4_000_000), k(0))).toThrow(
      new RangeError("rateFromAmounts: 4000000 for 0 gives no rate above zero")
    );
    expect(() => rateFromAmounts(k(0), k(100))).toThrow(RangeError);
    expect(() => rateFromAmounts(k(-4_000_000), k(100_000))).toThrow(
      new RangeError(
        "rateFromAmounts: -4000000 for 100000 gives no rate above zero"
      )
    );
    // Rounds to zero: a kuruş for the largest amount.
    expect(() => rateFromAmounts(k(1), k(Number.MAX_SAFE_INTEGER))).toThrow(
      /gives no rate above zero/
    );
  });

  test("should throw a RangeError for a rate past the safe range", () => {
    expect(() => rateFromAmounts(k(Number.MAX_SAFE_INTEGER), k(1))).toThrow(
      /^rateFromAmounts: the result \d+ is outside the safe integer range$/
    );
  });
});

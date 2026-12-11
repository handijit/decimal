import { describe, expect, test } from "vitest";

import BASE_RATE from "../lib/modules/base-rate";
import toBase from "../lib/modules/to-base";
import type { Kurus, Rate6 } from "../lib/types/scaled";
import { expectMinorDigitsChecked } from "./support/digit-cases";
import { NON_SAFE_INTEGERS } from "./support/non-integers";
import { integerBetween, seeded } from "./support/random";

const k = (value: number): Kurus => value as Kurus;
const r6 = (value: number): Rate6 => value as Rate6;

describe("toBase", () => {
  test("should turn a foreign amount into lira kuruş, rounded once", () => {
    // 1.000,00 USD at 34,123456 is 34.123,456 → 34.123,46 TL.
    expect(toBase(k(100_000), r6(34_123_456))).toBe(3_412_346);
    expect(toBase(k(-100_000), r6(34_123_456))).toBe(-3_412_346);
    // 0,01 USD at 0,500000 is half a kuruş: away from zero.
    expect(toBase(k(1), r6(500_000))).toBe(1);
    expect(toBase(k(-1), r6(500_000))).toBe(-1);
  });

  test("should take the foreign currency's minor digits", () => {
    // 12,345 g of gold at 3.050,000000 TL a gram.
    expect(toBase(k(12_345), r6(3_050_000_000), { minorDigits: 3 })).toBe(
      3_765_225
    );
    // 1.000 JPY at 0,230000.
    expect(toBase(k(1000), r6(230_000), { minorDigits: 0 })).toBe(23_000);
    // One unit of a currency with any digits at 34,123456 is 34,12 TL.
    for (let digits = 0; digits <= 8; digits += 1) {
      expect(
        toBase(k(10 ** digits), r6(34_123_456), { minorDigits: digits })
      ).toBe(3412);
    }
  });

  test("property: the base rate should leave a lira amount unchanged", () => {
    const random = seeded(41);
    for (let i = 0; i < 200; i += 1) {
      const amount = integerBetween(random, -1e12, 1e12);
      expect(toBase(k(amount), BASE_RATE)).toBe(amount);
    }
  });

  test("should check its arguments", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => toBase(value as Kurus, r6(1))).toThrow(TypeError);
      expect(() => toBase(k(1), value as Rate6)).toThrow(TypeError);
    }
    expect(() => toBase(k(Number.NaN), r6(1))).toThrow(
      new TypeError("toBase: amount must be a safe integer, received NaN")
    );
    expectMinorDigitsChecked("toBase", (minorDigits) =>
      toBase(k(1), r6(1), { minorDigits })
    );
  });

  test("should throw a RangeError for a rate not above zero or a result past the safe range", () => {
    expect(() => toBase(k(1), r6(0))).toThrow(
      new RangeError("toBase: rate must be above zero, received 0")
    );
    expect(() => toBase(k(1), r6(-1))).toThrow(
      new RangeError("toBase: rate must be above zero, received -1")
    );
    expect(() => toBase(k(Number.MAX_SAFE_INTEGER), r6(34_123_456))).toThrow(
      /^toBase: the result \d+ is outside the safe integer range$/
    );
  });
});

import { describe, expect, test } from "vitest";

import BASE_RATE from "../lib/modules/base-rate";
import fromBase from "../lib/modules/from-base";
import type { Kurus, Rate6 } from "../lib/types/scaled";
import { expectMinorDigitsChecked } from "./support/digit-cases";
import { NON_SAFE_INTEGERS } from "./support/non-integers";

const k = (value: number): Kurus => value as Kurus;
const r6 = (value: number): Rate6 => value as Rate6;

describe("fromBase", () => {
  test("should turn lira kuruş into a foreign amount, rounded once", () => {
    expect(fromBase(k(3_400_000), r6(34_000_000))).toBe(100_000);
    // 34.123,46 TL at 34,123456 is 1.000,0001… USD → 1.000,00.
    expect(fromBase(k(3_412_346), r6(34_123_456))).toBe(100_000);
    expect(fromBase(k(-3_400_000), r6(34_000_000))).toBe(-100_000);
    // 0,01 TL at 2,000000 is half a cent: away from zero.
    expect(fromBase(k(1), r6(2_000_000))).toBe(1);
    expect(fromBase(k(-1), r6(2_000_000))).toBe(-1);
    expect(fromBase(k(123_456), BASE_RATE)).toBe(123_456);
  });

  test("should take the foreign currency's minor digits", () => {
    expect(fromBase(k(23_000), r6(230_000), { minorDigits: 0 })).toBe(1000);
    expect(fromBase(k(3_765_225), r6(3_050_000_000), { minorDigits: 3 })).toBe(
      12_345
    );
  });

  test("should check its arguments", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => fromBase(value as Kurus, r6(1))).toThrow(TypeError);
      expect(() => fromBase(k(1), value as Rate6)).toThrow(TypeError);
    }
    expect(() => fromBase(k(0.5), r6(1))).toThrow(
      new TypeError("fromBase: amountBase must be a safe integer, received 0.5")
    );
    expectMinorDigitsChecked("fromBase", (minorDigits) =>
      fromBase(k(1), r6(1), { minorDigits })
    );
  });

  test("should throw a RangeError for a rate not above zero or a result past the safe range", () => {
    expect(() => fromBase(k(1), r6(0))).toThrow(
      new RangeError("fromBase: rate must be above zero, received 0")
    );
    expect(() => fromBase(k(Number.MAX_SAFE_INTEGER), r6(1))).toThrow(
      /^fromBase: the result \d+ is outside the safe integer range$/
    );
  });
});

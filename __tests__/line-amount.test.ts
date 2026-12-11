import { describe, expect, test } from "vitest";

import lineAmount from "../lib/modules/line-amount";
import type { Price4, Qty4 } from "../lib/types/scaled";
import { expectMinorDigitsChecked } from "./support/digit-cases";
import { NON_SAFE_INTEGERS } from "./support/non-integers";
import { integerBetween, seeded } from "./support/random";

const q = (value: number): Qty4 => value as Qty4;
const p = (value: number): Price4 => value as Price4;

describe("lineAmount", () => {
  test("should multiply a quantity by a price and round once, half away from zero", () => {
    // 2,5 kg × 12,3456 TL = 30,864 TL → 30,86 TL.
    expect(lineAmount(q(25_000), p(123_456))).toBe(3086);
    // 3 × 0,0450 TL = 0,135 TL → 0,14 TL; a return line is its mirror.
    expect(lineAmount(q(30_000), p(450))).toBe(14);
    expect(lineAmount(q(-30_000), p(450))).toBe(-14);
    expect(lineAmount(q(30_000), p(-450))).toBe(-14);
    expect(Object.is(lineAmount(q(-1), p(1)), 0)).toBe(true);
  });

  test("should take the minor digits of the price's currency, 0 to 8", () => {
    for (let digits = 0; digits <= 8; digits += 1) {
      expect(lineAmount(q(10_000), p(10_000), { minorDigits: digits })).toBe(
        10 ** digits
      );
    }
    // 2,5 × 123,4567 JPY = 308,64 → 309 yen.
    expect(lineAmount(q(25_000), p(1_234_567), { minorDigits: 0 })).toBe(309);
    // KWD has three minor digits.
    expect(lineAmount(q(25_000), p(123_456), { minorDigits: 3 })).toBe(30_864);
  });

  test("property: should equal the exact BigInt formula", () => {
    const random = seeded(31);
    for (let i = 0; i < 500; i += 1) {
      const qty = integerBetween(random, -1e9, 1e9);
      const price = integerBetween(random, 0, 1e9);
      const product = BigInt(qty) * BigInt(price) * 100n;
      const magnitude = product < 0n ? -product : product;
      let whole = magnitude / 10n ** 8n;
      if ((magnitude % 10n ** 8n) * 2n >= 10n ** 8n) whole += 1n;
      expect(lineAmount(q(qty), p(price))).toBe(
        Number(product < 0n ? -whole : whole)
      );
    }
  });

  test("should check its arguments", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => lineAmount(value as Qty4, p(1))).toThrow(TypeError);
      expect(() => lineAmount(q(1), value as Price4)).toThrow(TypeError);
    }
    expect(() => lineAmount(q(Number.NaN), p(1))).toThrow(
      new TypeError("lineAmount: qty must be a safe integer, received NaN")
    );
    expect(() => lineAmount(q(1), p(0.5))).toThrow(
      new TypeError("lineAmount: price must be a safe integer, received 0.5")
    );
    expectMinorDigitsChecked("lineAmount", (minorDigits) =>
      lineAmount(q(1), p(1), { minorDigits })
    );
  });

  test("should throw a RangeError for an amount past the safe range", () => {
    expect(() =>
      lineAmount(q(Number.MAX_SAFE_INTEGER), p(Number.MAX_SAFE_INTEGER))
    ).toThrow(/^lineAmount: the result \d+ is outside the safe integer range$/);
  });
});

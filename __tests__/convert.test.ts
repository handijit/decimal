import { describe, expect, test } from "vitest";

import BASE_RATE from "../lib/modules/base-rate";
import convert from "../lib/modules/convert";
import type { ConvertOptions } from "../lib/modules/convert";
import type { Kurus, Rate6 } from "../lib/types/scaled";
import { NON_SAFE_INTEGERS } from "./support/non-integers";

const k = (value: number): Kurus => value as Kurus;
const r6 = (value: number): Rate6 => value as Rate6;
const USD = r6(34_000_000);
const EUR = r6(37_000_000);

describe("convert", () => {
  test("should convert through the lira rates, rounded once", () => {
    // 3.400,00 TL is 100,00 USD, and back.
    expect(convert(k(340_000), { fromRate: BASE_RATE, toRate: USD })).toBe(
      10_000
    );
    expect(convert(k(10_000), { fromRate: USD, toRate: BASE_RATE })).toBe(
      340_000
    );
    // 1.000,00 USD in EUR: 918,9189… → 918,92.
    expect(convert(k(100_000), { fromRate: USD, toRate: EUR })).toBe(91_892);
    expect(convert(k(-100_000), { fromRate: USD, toRate: EUR })).toBe(-91_892);
    expect(convert(k(123), { fromRate: EUR, toRate: EUR })).toBe(123);
  });

  test("should take the minor digits of both currencies", () => {
    // 1.000 JPY at 0,230000 is 230,00 TL, 6,7647… USD → 6,76.
    expect(
      convert(k(1000), {
        fromRate: r6(230_000),
        toRate: USD,
        fromMinorDigits: 0,
      })
    ).toBe(676);
    // 100,00 USD in a three-digit currency at 110,000000.
    expect(
      convert(k(10_000), {
        fromRate: USD,
        toRate: r6(110_000_000),
        toMinorDigits: 3,
      })
    ).toBe(30_909);
  });

  test("should check its arguments", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() =>
        convert(value as Kurus, { fromRate: USD, toRate: EUR })
      ).toThrow(TypeError);
      expect(() =>
        convert(k(1), { fromRate: value as Rate6, toRate: EUR })
      ).toThrow(TypeError);
      expect(() =>
        convert(k(1), { fromRate: USD, toRate: value as Rate6 })
      ).toThrow(TypeError);
    }
    expect(() =>
      convert(k(Number.NaN), { fromRate: USD, toRate: EUR })
    ).toThrow(
      new TypeError("convert: amount must be a safe integer, received NaN")
    );
    expect(() =>
      convert(k(1), { fromRate: USD, toRate: EUR, fromMinorDigits: 9 })
    ).toThrow(
      new RangeError("convert: minorDigits must be between 0 and 8, received 9")
    );
    expect(() =>
      convert(k(1), { fromRate: USD, toRate: EUR, toMinorDigits: 1.5 })
    ).toThrow(
      new TypeError("convert: minorDigits must be a whole number, received 1.5")
    );
    // The rates are required.
    expect(() => convert(k(1), undefined as unknown as ConvertOptions)).toThrow(
      TypeError
    );
  });

  test("should throw a RangeError for a rate not above zero or a result past the safe range", () => {
    expect(() => convert(k(1), { fromRate: r6(0), toRate: EUR })).toThrow(
      new RangeError("convert: fromRate must be above zero, received 0")
    );
    expect(() => convert(k(1), { fromRate: USD, toRate: r6(-5) })).toThrow(
      new RangeError("convert: toRate must be above zero, received -5")
    );
    expect(() =>
      convert(k(Number.MAX_SAFE_INTEGER), { fromRate: EUR, toRate: USD })
    ).toThrow(/^convert: the result \d+ is outside the safe integer range$/);
  });
});

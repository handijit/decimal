import { describe, expect, test } from "vitest";

import {
  addRational,
  compareRational,
  divideRational,
  multiplyRational,
  rational,
  rationalFromDigits,
  rationalFromScaled,
  rationalToScaled,
  subtractRational,
} from "../lib/helpers/rational.helper";
import divideRounded from "../lib/modules/divide-rounded";
import type { Rational } from "../lib/types/rational";
import { NON_SAFE_INTEGERS } from "./support/non-integers";
import { integerBetween, seeded } from "./support/random";

const r = (numerator: bigint, denominator = 1n): Rational => ({
  numerator,
  denominator,
});

const NOT_RATIONALS: readonly unknown[] = [
  null,
  undefined,
  1,
  1n,
  "1/2",
  {},
  { numerator: 1, denominator: 2n },
  { numerator: 1n, denominator: 2 },
  { numerator: 1n },
];

describe("rational", () => {
  test("should reduce to lowest terms with the denominator above zero", () => {
    expect(rational(6n, 4n)).toEqual(r(3n, 2n));
    expect(rational(6n, -4n)).toEqual(r(-3n, 2n));
    expect(rational(-6n, -4n)).toEqual(r(3n, 2n));
    expect(rational(0n, -7n)).toEqual(r(0n, 1n));
    expect(rational(5n)).toEqual(r(5n, 1n));
  });

  test("should throw on a zero denominator or parts that are not BigInts", () => {
    expect(() => rational(1n, 0n)).toThrow(RangeError);
    expect(() => rational(1 as unknown as bigint)).toThrow(TypeError);
    expect(() => rational(1n, 2 as unknown as bigint)).toThrow(TypeError);
  });

  test("should throw when a part reaches the limit, the default 2^512 or the caller's", () => {
    expect(rational((1n << 512n) - 1n)).toEqual(r((1n << 512n) - 1n));
    expect(() => rational(1n << 512n)).toThrow(RangeError);
    expect(() => rational(1n, 1n << 512n)).toThrow(RangeError);
    expect(() => rational(-(1n << 512n))).toThrow(/limit/);
    expect(rational(99n, 1n, { limit: 100n })).toEqual(r(99n));
    expect(() => rational(100n, 1n, { limit: 100n })).toThrow(RangeError);
    expect(() => rational(1n, 100n, { limit: 100n })).toThrow(RangeError);
    // Reduced first: 200/400 is 1/2.
    expect(rational(200n, 400n, { limit: 100n })).toEqual(r(1n, 2n));
  });

  test("should refuse a limit that is not a BigInt above one", () => {
    expect(() => rational(1n, 1n, { limit: 100 as unknown as bigint })).toThrow(
      TypeError
    );
    expect(() => rational(0n, 1n, { limit: 1n })).toThrow(RangeError);
    expect(() => rational(0n, 1n, { limit: -5n })).toThrow(RangeError);
  });
});

describe("rationalFromScaled", () => {
  test("should read a scaled integer as the number it stands for", () => {
    expect(rationalFromScaled(123_456, 2)).toEqual(r(30_864n, 25n));
    expect(rationalFromScaled(-50, 2)).toEqual(r(-1n, 2n));
    expect(rationalFromScaled(7, 0)).toEqual(r(7n));
    expect(rationalFromScaled(0, 4)).toEqual(r(0n));
    expect(rationalFromScaled(Number.MAX_SAFE_INTEGER, 20)).toEqual(
      r(BigInt(Number.MAX_SAFE_INTEGER), 10n ** 20n)
    );
  });

  test("should throw on a value that is not a safe integer or a scale out of range", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => rationalFromScaled(value as number, 2)).toThrow(TypeError);
    }
    expect(() => rationalFromScaled(1, 21)).toThrow(RangeError);
    expect(() => rationalFromScaled(1, -1)).toThrow(RangeError);
    expect(() => rationalFromScaled(1, 1.5)).toThrow(TypeError);
    expect(() => rationalFromScaled(1, 2, { limit: 100n })).toThrow(RangeError);
  });
});

describe("rationalFromDigits", () => {
  test("should read digits with the last ones after the point", () => {
    expect(rationalFromDigits("125", 1)).toEqual(r(25n, 2n));
    expect(rationalFromDigits("-5", 2)).toEqual(r(-1n, 20n));
    expect(rationalFromDigits("+0042", 0)).toEqual(r(42n));
    const long = "1234567890123456789012345678901234567890";
    expect(rationalFromDigits(long, 0)).toEqual(r(BigInt(long)));
  });

  test("should throw on text that is not digits, a digit count out of range or past the limit", () => {
    for (const text of ["", "1.5", "1,5", "abc", " 1", "--1", "1e3"]) {
      expect(() => rationalFromDigits(text, 0)).toThrow(TypeError);
    }
    expect(() => rationalFromDigits(12 as unknown as string, 0)).toThrow(
      TypeError
    );
    expect(() => rationalFromDigits("1", 21)).toThrow(RangeError);
    expect(() => rationalFromDigits("1".repeat(200), 0)).toThrow(RangeError);
  });
});

describe("the four operations", () => {
  test("should stay exact and reduce", () => {
    const third = r(1n, 3n);
    const sixth = r(1n, 6n);
    expect(addRational(third, sixth)).toEqual(r(1n, 2n));
    expect(subtractRational(third, sixth)).toEqual(r(1n, 6n));
    expect(subtractRational(sixth, third)).toEqual(r(-1n, 6n));
    expect(multiplyRational(third, r(-3n))).toEqual(r(-1n));
    expect(divideRational(third, sixth)).toEqual(r(2n));
    expect(divideRational(third, r(-2n))).toEqual(r(-1n, 6n));
  });

  test("should keep an expression exact until its result: tutar / adet * oran + kargo", () => {
    // 100,00 TL over 3 pieces, times %18, plus 9,99 TL shipping; rounded once, to kuruş.
    const amount = rationalFromScaled(10_000, 2);
    const pieces = rational(3n);
    const rate = rationalFromScaled(1800, 4);
    const shipping = rationalFromScaled(999, 2);
    const result = addRational(
      multiplyRational(divideRational(amount, pieces), rate),
      shipping
    );
    expect(result).toEqual(r(1599n, 100n));
    expect(rationalToScaled(result, 2)).toBe(1599);
    // Rounding at every step would have given 33,33 × 0,18 = 6,00 (5,9994) + 9,99 = 15,99 here,
    // and drifts elsewhere: 1/3 × 3 is exactly 1.
    expect(multiplyRational(r(1n, 3n), r(3n))).toEqual(r(1n));
  });

  test("should accept a fraction that is not in lowest terms", () => {
    expect(addRational(r(2n, 4n), r(3n, 6n))).toEqual(r(1n));
    expect(compareRational(r(2n, 4n), r(1n, 2n))).toBe(0);
  });

  test("should throw on a zero divisor", () => {
    expect(() => divideRational(r(1n), r(0n))).toThrow(RangeError);
    expect(() => divideRational(r(1n), r(0n, 5n))).toThrow(/right is zero/);
  });

  test("should throw when a result reaches the limit", () => {
    const big = r((1n << 300n) + 1n);
    expect(() => multiplyRational(big, big)).toThrow(RangeError);
    expect(() => addRational(r(60n), r(40n), { limit: 100n })).toThrow(
      RangeError
    );
    expect(() => subtractRational(r(0n), r(100n), { limit: 100n })).toThrow(
      RangeError
    );
    expect(() => divideRational(r(1n), r(1n, 100n), { limit: 100n })).toThrow(
      RangeError
    );
    expect(addRational(r(60n), r(39n), { limit: 100n })).toEqual(r(99n));
  });

  test("should throw on an argument that is not a Rational", () => {
    const operations = [
      addRational,
      subtractRational,
      multiplyRational,
      divideRational,
      compareRational,
    ] as ((left: Rational, right: Rational) => unknown)[];
    for (const operation of operations) {
      for (const value of NOT_RATIONALS) {
        expect(() => operation(value as Rational, r(1n))).toThrow(TypeError);
        expect(() => operation(r(1n), value as Rational)).toThrow(TypeError);
      }
      expect(() => operation(r(1n, 0n), r(1n))).toThrow(RangeError);
      expect(() => operation(r(1n), r(1n, -2n))).toThrow(/denominator/);
    }
  });

  test("property: should agree with the exact cross-multiplied values", () => {
    const random = seeded(51);
    const part = (): bigint => BigInt(integerBetween(random, -10_000, 10_000));
    const positive = (): bigint => BigInt(integerBetween(random, 1, 10_000));
    for (let i = 0; i < 500; i += 1) {
      const a = r(part(), positive());
      const b = r(part(), positive());
      const sum = addRational(a, b);
      expect(sum.numerator * a.denominator * b.denominator).toBe(
        (a.numerator * b.denominator + b.numerator * a.denominator) *
          sum.denominator
      );
      expect(subtractRational(sum, b)).toEqual(
        rational(a.numerator, a.denominator)
      );
      if (b.numerator !== 0n) {
        expect(multiplyRational(divideRational(a, b), b)).toEqual(
          rational(a.numerator, a.denominator)
        );
      }
      const order = compareRational(a, b);
      expect(order).toBe(compareRational(subtractRational(a, b), r(0n)));
      expect(compareRational(b, a)).toBe(order === 0 ? 0 : -order);
    }
  });
});

describe("compareRational", () => {
  test("should order fractions", () => {
    expect(compareRational(r(1n, 3n), r(1n, 2n))).toBe(-1);
    expect(compareRational(r(1n, 2n), r(1n, 3n))).toBe(1);
    expect(compareRational(r(-1n, 2n), r(-1n, 3n))).toBe(-1);
    expect(compareRational(r(0n), r(0n, 9n))).toBe(0);
  });
});

describe("rationalToScaled", () => {
  test("should round once with divideRounded's rule", () => {
    expect(rationalToScaled(r(1n, 3n), 2)).toBe(33);
    expect(rationalToScaled(r(2n, 3n), 2)).toBe(67);
    expect(rationalToScaled(r(-2n, 3n), 2)).toBe(-67);
    expect(rationalToScaled(r(1n, 200n), 2)).toBe(1);
    expect(rationalToScaled(r(-1n, 200n), 2)).toBe(-1);
    expect(rationalToScaled(r(1n, 200n), 2, { mode: "halfEven" })).toBe(0);
    expect(rationalToScaled(r(3n, 200n), 2, { mode: "halfEven" })).toBe(2);
    expect(rationalToScaled(r(5n, 2n), 0)).toBe(3);
    expect(rationalToScaled(r(7n), 4)).toBe(70_000);
  });

  test("property: should be divideRounded on the scaled parts", () => {
    const random = seeded(52);
    for (let i = 0; i < 500; i += 1) {
      const value = r(
        BigInt(integerBetween(random, -1_000_000, 1_000_000)),
        BigInt(integerBetween(random, 1, 1000))
      );
      const scale = integerBetween(random, 0, 6);
      for (const mode of ["halfAwayFromZero", "halfEven"] as const) {
        expect(rationalToScaled(value, scale, { mode })).toBe(
          Number(
            divideRounded(
              value.numerator * 10n ** BigInt(scale),
              value.denominator,
              { mode }
            )
          )
        );
      }
    }
  });

  test("should throw on a bad value, scale or mode, or a result past the safe range", () => {
    for (const value of NOT_RATIONALS) {
      expect(() => rationalToScaled(value as Rational, 2)).toThrow(TypeError);
    }
    expect(() => rationalToScaled(r(1n), 21)).toThrow(RangeError);
    expect(() =>
      rationalToScaled(r(1n), 2, { mode: "up" as "halfEven" })
    ).toThrow(RangeError);
    expect(() =>
      rationalToScaled(r(BigInt(Number.MAX_SAFE_INTEGER)), 1)
    ).toThrow(/safe integer range/);
  });
});

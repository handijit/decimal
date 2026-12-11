import { describe, expect, test } from "vitest";

import roundTogether from "../lib/helpers/round-together.helper";
import divideRounded from "../lib/modules/divide-rounded";
import type { Rational } from "../lib/types/rational";
import { integerBetween, seeded } from "./support/random";

const r = (numerator: bigint, denominator = 1n): Rational => ({
  numerator,
  denominator,
});

const third = r(1n, 3n);

describe("roundTogether", () => {
  test("should round the total once and give the units to the largest fractions", () => {
    // 1/3 kuruş three times is one kuruş; the first of equals takes it.
    expect(roundTogether([third, third, third], 0)).toEqual([1, 0, 0]);
    // 0,005 TL twice is 0,01 TL.
    expect(roundTogether([r(1n, 200n), r(1n, 200n)], 2)).toEqual([1, 0]);
    // 0,4 + 0,7 + 0,9 = 2: the two largest fractions are rounded up.
    expect(roundTogether([r(2n, 5n), r(7n, 10n), r(9n, 10n)], 0)).toEqual([
      0, 1, 1,
    ]);
    // 1,25 + 2,25 + 3,5 = 7: 1 + 2 + 3 and one unit left, to the largest fraction (0,5).
    expect(roundTogether([r(5n, 4n), r(9n, 4n), r(7n, 2n)], 0)).toEqual([
      1, 2, 4,
    ]);
  });

  test("should break a tie of fractions in favour of the first", () => {
    expect(roundTogether([r(1n, 2n), r(1n, 2n), r(1n, 2n)], 0)).toEqual([
      1, 1, 0,
    ]);
    expect(roundTogether([r(-1n, 2n), r(-1n, 2n), r(-1n, 2n)], 0)).toEqual([
      -1, -1, 0,
    ]);
  });

  test("should never move a value without a fraction", () => {
    // 3 + 1/2 + 1/2 = 4: the units go to the fractions, never to the whole 3.
    expect(roundTogether([r(3n), r(1n, 2n), r(1n, 2n)], 0)).toEqual([3, 1, 0]);
    expect(roundTogether([r(5n), r(-2n), r(7n)], 0)).toEqual([5, -2, 7]);
    // A whole value with the largest weight takes nothing either.
    expect(roundTogether([r(100n), r(2n, 3n)], 0)).toEqual([100, 1]);
  });

  test("should round a negative total away from zero onto the negative values", () => {
    expect(roundTogether([r(-1n, 3n), r(-1n, 3n), r(-1n, 3n)], 0)).toEqual([
      -1, 0, 0,
    ]);
    // A refund line among sales: 2,6 − 0,3 = 2,3 → 2; the whole parts 2 + 0 already add up.
    expect(roundTogether([r(13n, 5n), r(-3n, 10n)], 0)).toEqual([2, 0]);
    // −2,6 + 0,3 = −2,3 → −2: the whole parts −2 + 0, nothing left.
    expect(roundTogether([r(-13n, 5n), r(3n, 10n)], 0)).toEqual([-2, 0]);
    // −0,7 − 0,7 + 0,2 = −1,2 → −1: one unit, to the first negative fraction.
    expect(roundTogether([r(-7n, 10n), r(-7n, 10n), r(1n, 5n)], 0)).toEqual([
      -1, 0, 0,
    ]);
  });

  test("should round the total half away from zero, or half to even when asked", () => {
    const halves = [r(1n, 4n), r(1n, 4n)];
    expect(roundTogether(halves, 0)).toEqual([1, 0]);
    expect(roundTogether(halves, 0, { mode: "halfEven" })).toEqual([0, 0]);
    expect(roundTogether([r(3n, 4n), r(3n, 4n), r(1n)], 0)).toEqual([1, 1, 1]);
    // 2,5 total: 3 away from zero, 2 to even.
    expect(
      roundTogether([r(5n, 4n), r(5n, 4n)], 0, { mode: "halfEven" })
    ).toEqual([1, 1]);
    expect(roundTogether([r(5n, 4n), r(5n, 4n)], 0)).toEqual([2, 1]);
  });

  test("should round at a scale", () => {
    // 100,00 TL over three staff members at 2 decimals.
    expect(roundTogether([r(100n, 3n), r(100n, 3n), r(100n, 3n)], 2)).toEqual([
      3334, 3333, 3333,
    ]);
    expect(roundTogether([r(1n, 8n)], 3)).toEqual([125]);
  });

  test("should give [] for an empty list", () => {
    expect(roundTogether([], 2)).toEqual([]);
  });

  test("property: should add up to the rounded total, each value its floor or ceiling", () => {
    const random = seeded(53);
    for (let i = 0; i < 400; i += 1) {
      const count = integerBetween(random, 1, 12);
      const values = Array.from({ length: count }, () =>
        r(
          BigInt(integerBetween(random, -100_000, 100_000)),
          BigInt(integerBetween(random, 1, 97))
        )
      );
      const scale = integerBetween(random, 0, 3);
      const factor = 10n ** BigInt(scale);
      const mode = random() < 0.5 ? "halfAwayFromZero" : "halfEven";
      const result = roundTogether(values, scale, { mode });

      // The exact total over the product of the denominators.
      const denominator = values.reduce((d, v) => d * v.denominator, 1n);
      const numerator = values.reduce(
        (n, v) => n + v.numerator * (denominator / v.denominator),
        0n
      );
      const total = divideRounded(numerator * factor, denominator, { mode });
      expect(BigInt(result.reduce((a, b) => a + b, 0))).toBe(total);

      values.forEach((value, index) => {
        const scaled = value.numerator * factor;
        const got = BigInt(result[index] as number);
        // floor ≤ got ≤ ceiling: got × d within one d of the exact scaled value.
        const offset = got * value.denominator - scaled;
        expect(offset < value.denominator && offset > -value.denominator).toBe(
          true
        );
        if (scaled % value.denominator === 0n) {
          expect(got).toBe(scaled / value.denominator);
        }
      });
    }
  });

  test("should throw on a bad list, value, scale or mode, or a result past the safe range", () => {
    expect(() =>
      roundTogether(third as unknown as readonly Rational[], 0)
    ).toThrow(TypeError);
    expect(() =>
      roundTogether([third, { numerator: 1 } as unknown as Rational], 0)
    ).toThrow(/values\[1\]/);
    expect(() => roundTogether([r(1n, 0n)], 0)).toThrow(RangeError);
    expect(() => roundTogether([third], 21)).toThrow(RangeError);
    expect(() =>
      roundTogether([third], 0, { mode: "down" as "halfEven" })
    ).toThrow(RangeError);
    expect(() =>
      roundTogether([r(BigInt(Number.MAX_SAFE_INTEGER) + 1n)], 0)
    ).toThrow(/safe integer range/);
  });
});

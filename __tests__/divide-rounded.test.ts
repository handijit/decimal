import { describe, expect, test } from "vitest";

import divideRounded from "../lib/modules/divide-rounded";
import type { RoundingMode } from "../lib/types/scaled";
import { integerBetween, seeded } from "./support/random";

// A plain-number reference for small operands: the quotient of two small integers is exact in a
// double whenever it is a half, so the reference itself does not round wrongly.
const reference = (
  numerator: number,
  denominator: number,
  mode: RoundingMode
): number => {
  const exact = Math.abs(numerator) / Math.abs(denominator);
  let whole = Math.floor(exact);
  const fraction = exact - whole;
  if (
    fraction > 0.5 ||
    (fraction === 0.5 && (mode === "halfAwayFromZero" || whole % 2 === 1))
  ) {
    whole += 1;
  }
  return numerator < 0 !== denominator < 0 ? -whole : whole;
};

describe("divideRounded", () => {
  test("should round half away from zero by default, whatever the signs", () => {
    expect(divideRounded(5n, 2n)).toBe(3n);
    expect(divideRounded(-5n, 2n)).toBe(-3n);
    expect(divideRounded(5n, -2n)).toBe(-3n);
    expect(divideRounded(-5n, -2n)).toBe(3n);
    expect(divideRounded(7n, 3n)).toBe(2n);
    expect(divideRounded(8n, 3n)).toBe(3n);
    expect(divideRounded(-8n, 3n)).toBe(-3n);
    expect(divideRounded(0n, 5n)).toBe(0n);
    expect(divideRounded(6n, 3n)).toBe(2n);
  });

  test("should round half to even when asked", () => {
    const halfEven = { mode: "halfEven" } as const;
    expect(divideRounded(5n, 2n, halfEven)).toBe(2n);
    expect(divideRounded(7n, 2n, halfEven)).toBe(4n);
    expect(divideRounded(-5n, 2n, halfEven)).toBe(-2n);
    expect(divideRounded(-7n, 2n, halfEven)).toBe(-4n);
    // Only an exact half is a tie: 2,6 is 3 either way.
    expect(divideRounded(13n, 5n, halfEven)).toBe(3n);
  });

  test("should stay exact past the safe integer range", () => {
    const big = 10n ** 30n;
    expect(divideRounded(big + 5n, 10n)).toBe(10n ** 29n + 1n);
    expect(divideRounded(big + 5n, 10n, { mode: "halfEven" })).toBe(10n ** 29n);
  });

  test("property: should agree with the plain-number reference on small operands", () => {
    const random = seeded(11);
    for (let i = 0; i < 1000; i += 1) {
      const numerator = integerBetween(random, -10_000, 10_000);
      const denominator =
        integerBetween(random, 1, 200) * (random() < 0.5 ? -1 : 1);
      for (const mode of ["halfAwayFromZero", "halfEven"] as const) {
        expect(
          divideRounded(BigInt(numerator), BigInt(denominator), { mode })
        ).toBe(BigInt(reference(numerator, denominator, mode)));
      }
    }
  });

  test("should throw a TypeError for operands that are not BigInts", () => {
    expect(() => divideRounded(1 as unknown as bigint, 2n)).toThrow(
      "divideRounded: expected two BigInts, received 1 and bigint"
    );
    expect(() => divideRounded(1n, Number.NaN as unknown as bigint)).toThrow(
      "divideRounded: expected two BigInts, received bigint and NaN"
    );
    expect(() => divideRounded("1" as unknown as bigint, 2n)).toThrow(
      TypeError
    );
  });

  test("should throw a RangeError for a zero denominator or an unknown mode", () => {
    expect(() => divideRounded(1n, 0n)).toThrow(
      new RangeError("divideRounded: the denominator is zero")
    );
    expect(() => divideRounded(1n, 2n, { mode: "up" as RoundingMode })).toThrow(
      new RangeError(
        'divideRounded: mode must be "halfAwayFromZero" or "halfEven", received up'
      )
    );
  });
});

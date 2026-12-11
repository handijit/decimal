import { describe, expect, test } from "vitest";

import allocate from "../lib/modules/allocate";
import type { AllocationMode, Kurus } from "../lib/types/scaled";
import { NON_SAFE_INTEGERS } from "./support/non-integers";
import { integerBetween, seeded } from "./support/random";

const MAX = Number.MAX_SAFE_INTEGER;
const k = (value: number): Kurus => value as Kurus;

describe("allocate", () => {
  test("should split an instalment plan with the left-over kuruş on the last shares", () => {
    expect(allocate(k(100_000), [1, 1, 1], "lastShare")).toEqual([
      33_333, 33_333, 33_334,
    ]);
    expect(allocate(k(200), [1, 1, 1], "lastShare")).toEqual([66, 67, 67]);
    // 0,05 TL in ten instalments: five of 0,00 and five of 0,01, never a negative instalment.
    expect(allocate(k(5), Array(10).fill(1), "lastShare")).toEqual([
      0, 0, 0, 0, 0, 1, 1, 1, 1, 1,
    ]);
  });

  test("should give the left-over kuruş to the largest weights first, the first of equals", () => {
    expect(allocate(k(1000), [5000, 3000, 2000], "largestShare")).toEqual([
      500, 300, 200,
    ]);
    expect(allocate(k(200), [1, 1, 1], "largestShare")).toEqual([67, 67, 66]);
    expect(allocate(k(10), [1, 3, 3], "largestShare")).toEqual([1, 5, 4]);
  });

  test("should keep a negative total's shares on its side of zero", () => {
    // 0,03 TL of discount over six lines: no line becomes a surcharge.
    const shares = allocate(
      k(-3),
      [100, 200, 300, 400, 500, 600],
      "largestShare"
    );
    expect(shares).toEqual([0, 0, 0, -1, -1, -1]);
    expect(shares.every((share) => !Object.is(share, -0))).toBe(true);
    expect(allocate(k(-100), [1, 1, 1], "lastShare")).toEqual([-33, -33, -34]);
  });

  test("should give a weight of zero nothing and leave an even share exact", () => {
    expect(allocate(k(100), [0, 1, 1], "largestShare")).toEqual([0, 50, 50]);
    expect(allocate(k(101), [0, 1, 1], "largestShare")).toEqual([0, 51, 50]);
    expect(allocate(k(101), [0, 1, 1], "lastShare")).toEqual([0, 50, 51]);
    expect(allocate(k(7), [3], "largestShare")).toEqual([7]);
    expect(allocate(k(0), [1, 2], "lastShare")).toEqual([0, 0]);
    expect(allocate(k(-0), [1, 2], "lastShare")).toEqual([0, 0]);
  });

  test("should work at the edges of the safe range", () => {
    expect(allocate(k(MAX), [1, 1], "largestShare")).toEqual([
      4_503_599_627_370_496, 4_503_599_627_370_495,
    ]);
    expect(allocate(k(-MAX), [1, 1], "lastShare")).toEqual([
      -4_503_599_627_370_495, -4_503_599_627_370_496,
    ]);
    // The weights' total may pass the safe range; it is a BigInt.
    expect(allocate(k(100), [MAX, MAX], "largestShare")).toEqual([50, 50]);
  });

  test("property: shares add up to the total, each within one kuruş of its exact part", () => {
    const random = seeded(21);
    for (let i = 0; i < 500; i += 1) {
      const total = integerBetween(random, -1_000_000, 1_000_000);
      const weights = Array.from(
        { length: integerBetween(random, 1, 12) },
        () => integerBetween(random, 0, 1000)
      );
      if (!weights.some((weight) => weight > 0)) weights[0] = 1;
      const mode: AllocationMode =
        random() < 0.5 ? "largestShare" : "lastShare";
      const shares = allocate(total, weights, mode);
      const whole = BigInt(weights.reduce((a, b) => a + b, 0));

      expect(shares.reduce((a, b) => a + b, 0)).toBe(total);
      shares.forEach((share, index) => {
        const exact = BigInt(total) * BigInt(weights[index] as number);
        const offset = BigInt(share) * whole - exact;
        expect(offset < whole && offset > -whole).toBe(true);
        expect(share === 0 || Math.sign(share) === Math.sign(total)).toBe(true);
        if (exact % whole === 0n) expect(BigInt(share) * whole).toBe(exact);
      });
    }
  });

  test("should throw a TypeError for a total or weight that is not a safe integer", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => allocate(value as number, [1], "lastShare")).toThrow(
        TypeError
      );
      expect(() => allocate(1, [1, value as number], "lastShare")).toThrow(
        /^allocate: weights\[1\] must be a safe integer/
      );
    }
    expect(() => allocate(Number.NaN, [1], "lastShare")).toThrow(
      new TypeError("allocate: total must be a safe integer, received NaN")
    );
  });

  test("should throw a RangeError for an unknown mode, no weights, a negative weight or all zero", () => {
    expect(() => allocate(1, [1], "firstShare" as AllocationMode)).toThrow(
      new RangeError(
        'allocate: mode must be "largestShare" or "lastShare", received firstShare'
      )
    );
    expect(() =>
      allocate(1, [1], undefined as unknown as AllocationMode)
    ).toThrow(RangeError);
    expect(() => allocate(1, [], "lastShare")).toThrow(
      new RangeError("allocate: weights must be a list of at least one")
    );
    expect(() => allocate(1, "11" as unknown as number[], "lastShare")).toThrow(
      RangeError
    );
    expect(() => allocate(1, [1, -1], "lastShare")).toThrow(
      new RangeError("allocate: weights[1] is below zero (-1)")
    );
    expect(() => allocate(1, [0, 0], "lastShare")).toThrow(
      new RangeError("allocate: every weight is zero")
    );
  });
});

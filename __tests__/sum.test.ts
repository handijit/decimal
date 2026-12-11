import { describe, expect, test } from "vitest";

import sum from "../lib/modules/sum";
import type { Kurus } from "../lib/types/scaled";
import { NON_SAFE_INTEGERS } from "./support/non-integers";

const MAX = Number.MAX_SAFE_INTEGER;

describe("sum", () => {
  test("should add scaled integers exactly", () => {
    expect(sum([])).toBe(0);
    expect(sum([1, 2, 3])).toBe(6);
    expect(sum([3086, 617] as Kurus[])).toBe(3703);
    expect(sum([-5, 5])).toBe(0);
    expect(Object.is(sum([-0]), 0)).toBe(true);
  });

  test("should allow intermediate totals past the safe range when the result fits", () => {
    expect(sum([MAX, 1, -1])).toBe(MAX);
    expect(sum([MAX, MAX, -MAX])).toBe(MAX);
  });

  test("should throw a RangeError for a total past the safe range, where + would round silently", () => {
    expect(MAX + 2).toBe(MAX + 1); // the silent rounding sum guards against
    expect(() => sum([MAX, 2])).toThrow(
      new RangeError(
        "sum: the result 9007199254740993 is outside the safe integer range"
      )
    );
    expect(() => sum([-MAX, -1])).toThrow(RangeError);
  });

  test("should throw a TypeError naming the value that is not a safe integer", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => sum([1, value as number])).toThrow(
        /^sum: values\[1\] must be a safe integer/
      );
    }
    expect(() => sum([0.1, 0.2])).toThrow(
      new TypeError("sum: values[0] must be a safe integer, received 0.1")
    );
  });

  test("should throw a TypeError for something that is not a list", () => {
    for (const value of [
      undefined,
      null,
      "12",
      12,
      new Set([1]),
      { length: 1, 0: 1 },
    ]) {
      expect(() => sum(value as unknown as number[])).toThrow(
        new TypeError("sum: expected a list of safe integers")
      );
    }
  });
});

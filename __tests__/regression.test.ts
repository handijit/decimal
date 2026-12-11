import { describe, expect, test } from "vitest";

import roundTogether from "../lib/helpers/round-together.helper";
import allocate from "../lib/modules/allocate";
import sum from "../lib/modules/sum";
import type { Rational } from "../lib/types/rational";
import scaled from "../lib/zod/scaled";

describe("1.0.0 (previously @handijit/decimal 0.2.0)", () => {
  test("sum skipped the holes of a sparse list as if they were zero", () => {
    // eslint-disable-next-line no-sparse-arrays -- the hole is the point
    const values = [1, , 2] as number[];
    expect(() => sum(values)).toThrow(
      new TypeError("sum: values[1] must be a safe integer, received undefined")
    );
  });

  test("allocate accepted a sparse weight list and returned shares with a hole", () => {
    // eslint-disable-next-line no-sparse-arrays -- the hole is the point
    const weights = [1, , 1] as number[];
    expect(() => allocate(100, weights, "lastShare")).toThrow(
      new TypeError(
        "allocate: weights[1] must be a safe integer, received undefined"
      )
    );
  });

  test("roundTogether accepted a sparse list and returned results with a hole", () => {
    const third: Rational = { numerator: 1n, denominator: 3n };
    // eslint-disable-next-line no-sparse-arrays -- the hole is the point
    const values = [third, , third] as Rational[];
    expect(() => roundTogether(values, 0)).toThrow(
      new TypeError(
        "roundTogether: values[1] must be a Rational with BigInt parts, received undefined"
      )
    );
  });

  test("scaled threw a RangeError, not a TypeError, for a scale that is not a whole number", () => {
    expect(() => scaled(2.5)).toThrow(TypeError);
    expect(() => scaled("2" as unknown as number)).toThrow(TypeError);
    // A whole number out of range stays a RangeError.
    expect(() => scaled(21)).toThrow(RangeError);
  });
});

import { describe, expect, test } from "vitest";

import { NON_SAFE_INTEGERS } from "./non-integers";

/** The behaviour every `as*` check shares: a safe integer in, the same number out, -0 as 0. */
const describeBrandCheck = (
  name: string,
  check: (value: number) => number
): void => {
  describe(name, () => {
    test("should return a safe integer unchanged", () => {
      for (const value of [
        0,
        1,
        -1,
        123_456,
        Number.MAX_SAFE_INTEGER,
        -Number.MAX_SAFE_INTEGER,
      ]) {
        expect(check(value)).toBe(value);
      }
    });

    test("should store -0 as 0", () => {
      expect(Object.is(check(-0), 0)).toBe(true);
    });

    test("should throw a TypeError naming itself for anything but a safe integer", () => {
      for (const value of NON_SAFE_INTEGERS) {
        expect(() => check(value as number)).toThrow(TypeError);
      }
      expect(() => check(Number.NaN)).toThrow(
        `${name}: value must be a safe integer, received NaN`
      );
      expect(() => check(0.5)).toThrow(
        `${name}: value must be a safe integer, received 0.5`
      );
      expect(() => check("1" as unknown as number)).toThrow(
        `${name}: value must be a safe integer, received string`
      );
      expect(() => check(Number.MAX_SAFE_INTEGER + 1)).toThrow(
        `${name}: value must be a safe integer, received 9007199254740992`
      );
    });
  });
};

export { describeBrandCheck };

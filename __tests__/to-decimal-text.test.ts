import { describe, expect, test } from "vitest";

import parseDecimalText from "../lib/modules/parse-decimal-text";
import toDecimalText from "../lib/modules/to-decimal-text";
import { NON_SAFE_INTEGERS } from "./support/non-integers";
import { integerBetween, seeded } from "./support/random";

const MAX = Number.MAX_SAFE_INTEGER;

describe("toDecimalText", () => {
  test("should write machine text with a point and no grouping", () => {
    expect(toDecimalText(123_456, 2)).toBe("1234.56");
    expect(toDecimalText(125_000, 4)).toBe("12.5");
    expect(toDecimalText(5, 2)).toBe("0.05");
    expect(toDecimalText(-5, 2)).toBe("-0.05");
    expect(toDecimalText(100, 2)).toBe("1");
    expect(toDecimalText(7, 0)).toBe("7");
    expect(toDecimalText(0, 2)).toBe("0");
    expect(toDecimalText(-0, 2)).toBe("0");
  });

  test("should keep trailing zeros down to minFractionDigits", () => {
    expect(toDecimalText(123_450, 2, { minFractionDigits: 2 })).toBe("1234.50");
    expect(toDecimalText(0, 2, { minFractionDigits: 2 })).toBe("0.00");
    expect(toDecimalText(120, 2, { minFractionDigits: 1 })).toBe("1.2");
    expect(toDecimalText(100, 2, { minFractionDigits: 1 })).toBe("1.0");
    expect(toDecimalText(-100, 2, { minFractionDigits: 2 })).toBe("-1.00");
  });

  test("should handle every scale up to 20 and the ends of the safe range", () => {
    expect(toDecimalText(1, 20)).toBe("0.00000000000000000001");
    expect(toDecimalText(MAX, 20)).toBe("0.00009007199254740991");
    expect(toDecimalText(-MAX, 0)).toBe("-9007199254740991");
    expect(toDecimalText(MAX, 15)).toBe("9.007199254740991");
  });

  test("property: parseDecimalText should read the text back exactly", () => {
    const random = seeded(61);
    for (let i = 0; i < 500; i += 1) {
      const value = integerBetween(random, -MAX, MAX);
      const scale = integerBetween(random, 0, 20);
      expect(parseDecimalText(toDecimalText(value, scale), scale)).toEqual({
        value,
        rounded: false,
      });
    }
  });

  test("should throw a TypeError for a value that is not a safe integer or a digit count that is not whole", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => toDecimalText(value as number, 2)).toThrow(TypeError);
    }
    expect(() => toDecimalText(1.5, 2)).toThrow(
      new TypeError("toDecimalText: value must be a safe integer, received 1.5")
    );
    expect(() => toDecimalText(1, 2.5)).toThrow(
      new TypeError("toDecimalText: scale must be a whole number, received 2.5")
    );
    expect(() => toDecimalText(1, 2, { minFractionDigits: 0.5 })).toThrow(
      new TypeError(
        "toDecimalText: minFractionDigits must be a whole number, received 0.5"
      )
    );
  });

  test("should throw a RangeError for a scale outside 0 to 20 or minFractionDigits past the scale", () => {
    expect(() => toDecimalText(1, 21)).toThrow(
      new RangeError(
        "toDecimalText: scale must be between 0 and 20, received 21"
      )
    );
    expect(() => toDecimalText(1, -1)).toThrow(RangeError);
    expect(() => toDecimalText(1, 2, { minFractionDigits: 3 })).toThrow(
      new RangeError(
        "toDecimalText: minFractionDigits must be between 0 and 2, received 3"
      )
    );
    expect(() => toDecimalText(1, 2, { minFractionDigits: -1 })).toThrow(
      RangeError
    );
  });
});

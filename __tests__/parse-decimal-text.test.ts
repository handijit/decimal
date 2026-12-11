import { describe, expect, test } from "vitest";

import parseDecimalText from "../lib/modules/parse-decimal-text";
import type { RoundingMode } from "../lib/types/scaled";

describe("parseDecimalText", () => {
  test("should read machine text at a scale without a double", () => {
    expect(parseDecimalText("12.5", 4)).toEqual({
      value: 125_000,
      rounded: false,
    });
    expect(parseDecimalText("1234.50", 2)).toEqual({
      value: 123_450,
      rounded: false,
    });
    expect(parseDecimalText("+3", 2)).toEqual({ value: 300, rounded: false });
    expect(parseDecimalText(".5", 2)).toEqual({ value: 50, rounded: false });
    expect(parseDecimalText("5.", 2)).toEqual({ value: 500, rounded: false });
    expect(parseDecimalText("0001.50", 2)).toEqual({
      value: 150,
      rounded: false,
    });
    expect(parseDecimalText("  12.5\t\n", 2)).toEqual({
      value: 1250,
      rounded: false,
    });
    // 0.1 + 0.2 as text is exactly 0.3.
    expect(parseDecimalText("0.3", 1)).toEqual({ value: 3, rounded: false });
  });

  test("should round digits past the scale once and say so", () => {
    expect(parseDecimalText("12.34567", 4)).toEqual({
      value: 123_457,
      rounded: true,
    });
    expect(parseDecimalText("-0.125", 2)).toEqual({
      value: -13,
      rounded: true,
    });
    expect(parseDecimalText("0.124", 2)).toEqual({ value: 12, rounded: true });
    // Zeros past the scale lose nothing.
    expect(parseDecimalText("1.2300", 2)).toEqual({
      value: 123,
      rounded: false,
    });
    expect(parseDecimalText(`0.${"0".repeat(50)}1`, 20)).toEqual({
      value: 0,
      rounded: true,
    });
  });

  test("should round half to even when asked", () => {
    const halfEven = { mode: "halfEven" } as const;
    expect(parseDecimalText("0.125", 2, halfEven)).toEqual({
      value: 12,
      rounded: true,
    });
    expect(parseDecimalText("0.135", 2, halfEven)).toEqual({
      value: 14,
      rounded: true,
    });
    expect(parseDecimalText("-0.125", 2, halfEven)).toEqual({
      value: -12,
      rounded: true,
    });
  });

  test("should give 0, not -0", () => {
    expect(Object.is(parseDecimalText("-0", 2)?.value, 0)).toBe(true);
    expect(parseDecimalText("-0.001", 2)).toEqual({ value: 0, rounded: true });
    expect(Object.is(parseDecimalText("-0.001", 2)?.value, 0)).toBe(true);
  });

  test("should read the ends of the safe range and give null past them", () => {
    expect(parseDecimalText("9007199254740991", 0)?.value).toBe(
      Number.MAX_SAFE_INTEGER
    );
    expect(parseDecimalText("-9007199254740991", 0)?.value).toBe(
      -Number.MAX_SAFE_INTEGER
    );
    expect(parseDecimalText("90071992547409.91", 2)?.value).toBe(
      Number.MAX_SAFE_INTEGER
    );
    expect(parseDecimalText("9007199254740992", 0)).toBeNull();
    expect(parseDecimalText("-9007199254740992", 0)).toBeNull();
    expect(parseDecimalText("90071992547409.915", 2)).toBeNull();
    expect(parseDecimalText("1", 20)).toBeNull();
  });

  test("should give null for text that is not a machine decimal", () => {
    for (const text of [
      "",
      "   ",
      ".",
      "-",
      "+",
      "+.",
      "-.",
      "1e3",
      "1E3",
      "1,5",
      "1.000,50",
      "1 000",
      "1.2.3",
      "--1",
      "+-1",
      "- 1",
      "abc",
      "0x10",
      "Infinity",
      "NaN",
      "١٢",
    ]) {
      expect(parseDecimalText(text, 2)).toBeNull();
    }
  });

  test("should throw a TypeError for text that is not a string", () => {
    expect(() => parseDecimalText(12 as unknown as string, 2)).toThrow(
      new TypeError("parseDecimalText: text must be a string, received number")
    );
    expect(() => parseDecimalText(null as unknown as string, 2)).toThrow(
      "parseDecimalText: text must be a string, received object"
    );
    expect(() => parseDecimalText(undefined as unknown as string, 2)).toThrow(
      TypeError
    );
    expect(() => parseDecimalText("1", 1.5)).toThrow(
      new TypeError(
        "parseDecimalText: scale must be a whole number, received 1.5"
      )
    );
  });

  test("should throw a RangeError for a scale outside 0 to 20 or an unknown mode", () => {
    expect(() => parseDecimalText("1", 21)).toThrow(
      new RangeError(
        "parseDecimalText: scale must be between 0 and 20, received 21"
      )
    );
    expect(() =>
      parseDecimalText("1", 2, { mode: "truncate" as RoundingMode })
    ).toThrow(
      new RangeError(
        'parseDecimalText: mode must be "halfAwayFromZero" or "halfEven", received truncate'
      )
    );
  });
});

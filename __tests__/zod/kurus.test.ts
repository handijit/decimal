import { describe, expect, test } from "vitest";

import kurus from "../../lib/zod/kurus";
import scaleOf from "../../lib/zod/scale-of";

describe("kurus", () => {
  test("should accept a safe integer and refuse anything else", () => {
    const schema = kurus();
    expect(schema.parse(123_456)).toBe(123_456);
    expect(schema.parse(-5)).toBe(-5);
    expect(schema.parse(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER);
    for (const value of [
      1.5,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      Number.MAX_SAFE_INTEGER + 1,
      "1",
      1n,
      null,
      undefined,
    ]) {
      expect(schema.safeParse(value).success).toBe(false);
    }
  });

  test("should take its scale from the row's currency field by default", () => {
    expect(scaleOf(kurus())).toEqual({
      kind: "kurus",
      currencyField: "currency",
    });
    expect(scaleOf(kurus({ currencyField: "para_birimi" }))).toEqual({
      kind: "kurus",
      currencyField: "para_birimi",
    });
  });

  test("should take a fixed currency instead", () => {
    expect(scaleOf(kurus({ currency: "TRY" }))).toEqual({
      kind: "kurus",
      currency: "TRY",
    });
  });

  test("should apply its bounds", () => {
    const schema = kurus({ min: 0, max: 100 });
    expect(schema.safeParse(-1).success).toBe(false);
    expect(schema.parse(0)).toBe(0);
    expect(schema.parse(100)).toBe(100);
    expect(schema.safeParse(101).success).toBe(false);
    expect(scaleOf(schema)).toEqual({
      kind: "kurus",
      currencyField: "currency",
    });
  });

  test("should throw a TypeError for both currency and currencyField, an empty name or a bad bound", () => {
    expect(() => kurus({ currency: "TRY", currencyField: "currency" })).toThrow(
      new TypeError("kurus: give either currency or currencyField, not both")
    );
    expect(() => kurus({ currency: "" })).toThrow(
      new TypeError("kurus: currency must be a non-empty string")
    );
    expect(() => kurus({ currencyField: "" })).toThrow(
      new TypeError("kurus: currencyField must be a non-empty string")
    );
    expect(() => kurus({ currency: 949 as unknown as string })).toThrow(
      TypeError
    );
    expect(() => kurus({ min: 0.5 })).toThrow(
      new TypeError("kurus: min must be a safe integer, received 0.5")
    );
    expect(() => kurus({ max: "10" as unknown as number })).toThrow(
      new TypeError("kurus: max must be a safe integer, received string")
    );
  });
});

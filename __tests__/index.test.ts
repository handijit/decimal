import { describe, expect, test } from "vitest";

import * as api from "../lib/index";

const EXPECTED_FUNCTIONS = [
  "allocate",
  "asKurus",
  "asPct2",
  "asPpm",
  "asPrice4",
  "asQty4",
  "asRate6",
  "convert",
  "divideRounded",
  "fromBase",
  "fromNumber",
  "lineAmount",
  "mulDiv",
  "parseDecimalText",
  "percentOf",
  "ppmOf",
  "rateFromAmounts",
  "rescale",
  "sum",
  "toBase",
  "toDecimalText",
  "toNumber",
  "unitPrice",
] as const;

const EXPECTED_CONSTANTS = [
  "BASE_CURRENCY",
  "BASE_MINOR_DIGITS",
  "BASE_RATE",
  "SCALE",
] as const;

describe("public entry point", () => {
  test("should expose exactly the documented surface", () => {
    expect(Object.keys(api).sort()).toEqual(
      [...EXPECTED_FUNCTIONS, ...EXPECTED_CONSTANTS].sort()
    );
  });

  test("should expose every function as a function", () => {
    for (const name of EXPECTED_FUNCTIONS) {
      expect(typeof api[name]).toBe("function");
    }
  });

  test("should keep the internal helpers off the surface", () => {
    for (const name of ["roundTogether", "rational", "quotient", "brand"]) {
      expect(name in api).toBe(false);
    }
  });

  test("should work through the barrel", () => {
    const net = api.lineAmount(api.asQty4(25_000), api.asPrice4(123_456));
    const vat = api.percentOf(net, api.asPct2(2000));
    expect(api.toDecimalText(api.sum([net, vat]), 2)).toBe("37.03");
    expect(api.toBase(api.asKurus(100), api.BASE_RATE)).toBe(100);
    expect(api.SCALE.rate6).toBe(6);
    expect(api.BASE_CURRENCY).toBe("TRY");
    expect(api.BASE_MINOR_DIGITS).toBe(2);
  });
});

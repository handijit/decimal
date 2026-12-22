// Every example of the README, as written there: a README example that does not run is a bug.
import { describe, expect, test } from "vitest";
import { z } from "zod";

import {
  allocate,
  asKurus,
  asPct2,
  asPpm,
  asRatio6,
  asPrice4,
  asQty4,
  asRate6,
  BASE_RATE,
  convert,
  lineAmount,
  mulDiv,
  parseDecimalText,
  percentOf,
  ppmOf,
  ratioOf,
  rateFromAmounts,
  rescale,
  SCALE,
  sum,
  toBase,
  toDecimalText,
  toNumber,
} from "../lib/index";
import { kurus, price4, qty4, rate6, scaleOf } from "../lib/zod";

describe("README", () => {
  test("quick start", () => {
    const net = lineAmount(asQty4(25_000), asPrice4(123_456));
    expect(net).toBe(3086);
    const vat = percentOf(net, asPct2(2000));
    expect(vat).toBe(617);
    const gross = sum([net, vat]);
    expect(gross).toBe(3703);
    expect(toDecimalText(gross, 2, { minFractionDigits: 2 })).toBe("37.03");
  });

  test("quick start: a record's schema", () => {
    const line = z.object({
      qty: qty4({ min: 1 }),
      price: price4({ min: 0 }),
      amount: kurus(),
      currency: z.string(),
      rate: rate6().nullable(),
    });
    const row = {
      qty: 25_000,
      price: 123_456,
      amount: 3086,
      currency: "TRY",
      rate: null,
    };
    const parsed = line.parse(row);
    expect(lineAmount(parsed.qty, parsed.price) === parsed.amount).toBe(true);
    expect(scaleOf(line.shape.amount)).toEqual({
      kind: "kurus",
      currencyField: "currency",
    });
    expect(scaleOf(line.shape.rate)).toEqual({ kind: "rate6", scale: 6 });
  });

  test("rounding", () => {
    expect(mulDiv(5, 1, 2)).toBe(3);
    expect(mulDiv(5, 1, 2, { mode: "halfEven" })).toBe(2);
  });

  test("formulas", () => {
    expect(toBase(asKurus(100_000), asRate6(34_123_456))).toBe(3_412_346);
    expect(
      toBase(asKurus(12_345), asRate6(3_050_000_000), { minorDigits: 3 })
    ).toBe(3_765_225);
    expect(
      convert(asKurus(340_000), {
        fromRate: BASE_RATE,
        toRate: asRate6(34_000_000),
      })
    ).toBe(10_000);
    expect(rateFromAmounts(asKurus(4_000_000), asKurus(100_000))).toBe(
      40_000_000
    );
    expect(ppmOf(asKurus(100_000), asPpm(17_925))).toBe(1793);
    expect(ratioOf(asKurus(100_000), asRatio6(1_234_567))).toBe(123_457);
    expect(allocate(asKurus(100_000), [1, 1, 1], "lastShare")).toEqual([
      33_333, 33_333, 33_334,
    ]);
    expect(allocate(asKurus(1000), [5000, 3000, 2000], "largestShare")).toEqual(
      [500, 300, 200]
    );
    expect(allocate(asKurus(200), [1, 1, 1], "lastShare")).toEqual([
      66, 67, 67,
    ]);
  });

  test("the formatting hook", () => {
    const formatScaled = (
      value: number,
      scale: number,
      {
        minDecimals = 0,
        maxDecimals = scale,
      }: { minDecimals?: number; maxDecimals?: number } = {}
    ): string => {
      const text = toDecimalText(
        rescale(value, scale, maxDecimals),
        maxDecimals,
        { minFractionDigits: minDecimals }
      );
      const [whole = "", fraction] = text.split(".");
      const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      return fraction === undefined ? grouped : `${grouped},${fraction}`;
    };

    expect(formatScaled(23_457, SCALE.qty4, { maxDecimals: 3 })).toBe("2,346");
    expect(formatScaled(30_000, SCALE.qty4, { maxDecimals: 0 })).toBe("3");
    expect(
      formatScaled(1_234_500, SCALE.price4, { minDecimals: 2, maxDecimals: 4 })
    ).toBe("123,45");
  });

  test("the parsing hook", () => {
    const parseDecimal = (input: string, scale: number): number | null => {
      const machine = input.trim().replaceAll(".", "").replace(",", ".");
      return parseDecimalText(machine, scale)?.value ?? null;
    };

    expect(parseDecimal("12,5", 4)).toBe(125_000);
    expect(parseDecimal("1.250", 4)).toBe(12_500_000);
    expect(parseDecimal("12,5,1", 4)).toBeNull();
  });

  test("an import that warns when it rounds", () => {
    expect(parseDecimalText("12.34567", SCALE.price4)).toEqual({
      value: 123_457,
      rounded: true,
    });
  });

  test("a spreadsheet cell, a UBL amount", () => {
    expect(toNumber(123_456, 2)).toBe(1234.56);
    expect(
      toDecimalText(lineAmount(asQty4(30_000), asPrice4(450)), 2, {
        minFractionDigits: 2,
      })
    ).toBe("0.14");
    expect(toDecimalText(asQty4(25_000), SCALE.qty4)).toBe("2.5");
    expect(parseDecimalText("1234.50", 2)?.value).toBe(123_450);
  });

  test("the scaled types table", () => {
    expect(SCALE).toEqual({
      qty4: 4,
      price4: 4,
      rate6: 6,
      pct2: 2,
      ppm: 4,
      ratio6: 6,
    });
    expect(BASE_RATE).toBe(10 ** SCALE.rate6);
  });
});

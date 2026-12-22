import { describe, expect, expectTypeOf, test } from "vitest";
import { z } from "zod";

import type {
  AllocationMode,
  ConvertOptions,
  CurrencyOptions,
  DecimalTextOptions,
  Kurus,
  ParsedDecimal,
  Pct2,
  Ppm,
  Price4,
  Qty4,
  Rate6,
  RoundingMode,
  RoundingOptions,
  ScaledInteger,
  ScaleInfo,
  ScaleKind,
} from "../lib/index";
import {
  allocate,
  asKurus,
  asPct2,
  asPpm,
  asRatio6,
  asPrice4,
  asQty4,
  asRate6,
  BASE_CURRENCY,
  BASE_RATE,
  convert,
  lineAmount,
  parseDecimalText,
  percentOf,
  ppmOf,
  rateFromAmounts,
  SCALE,
  sum,
  toBase,
  unitPrice,
} from "../lib/index";
import type {
  KurusSchemaOptions,
  ScaledSchema,
  ScaledSchemaOptions,
} from "../lib/zod";
import { kurus, qty4, rate6, scaled, scaleOf } from "../lib/zod";

describe("type surface", () => {
  test("each check should give its own branded type", () => {
    expectTypeOf(asKurus(1)).toEqualTypeOf<Kurus>();
    expectTypeOf(asQty4(1)).toEqualTypeOf<Qty4>();
    expectTypeOf(asPrice4(1)).toEqualTypeOf<Price4>();
    expectTypeOf(asRate6(1)).toEqualTypeOf<Rate6>();
    expectTypeOf(asPct2(1)).toEqualTypeOf<Pct2>();
    expectTypeOf(asPpm(1)).toEqualTypeOf<Ppm>();
    expectTypeOf<Kurus>().toEqualTypeOf<ScaledInteger<"kurus">>();
    expectTypeOf<ScaleKind>().toEqualTypeOf<
      "kurus" | "qty4" | "price4" | "rate6" | "pct2" | "ppm" | "ratio6"
    >();
  });

  test("a branded type should still be a number to read", () => {
    expectTypeOf(asKurus(1)).toExtend<number>();
    expect(asKurus(5) + 1).toBe(6);
  });

  test("the brands should not mix, and a raw number should not pass for one", () => {
    expectTypeOf<Qty4>().not.toExtend<Kurus>();
    expectTypeOf<Kurus>().not.toExtend<Price4>();
    expectTypeOf<Pct2>().not.toExtend<Ppm>();
    expectTypeOf<number>().not.toExtend<Kurus>();

    // @ts-expect-error a quantity is not a price
    expect(lineAmount(asQty4(10_000), asQty4(10_000))).toBe(100);
    // @ts-expect-error a raw number must go through a check first
    expect(lineAmount(10_000, asPrice4(10_000))).toBe(100);
    // @ts-expect-error a ratio is not an exchange rate
    expect(toBase(asKurus(100), asRatio6(1_000_000))).toBe(100);
    // @ts-expect-error a ppm is not a percentage
    expect(percentOf(asKurus(100), asPpm(1))).toBe(0);
    // @ts-expect-error percentOf takes amounts and unit prices only
    expect(percentOf(asQty4(10_000), asPct2(1000))).toBe(1000);
    // @ts-expect-error a rate is not an amount
    expect(toBase(asRate6(1), asRate6(1_000_000))).toBe(1);
  });

  test("the formulas should return the documented kinds", () => {
    expectTypeOf(lineAmount(asQty4(1), asPrice4(1))).toEqualTypeOf<Kurus>();
    expectTypeOf(unitPrice(asKurus(1), asQty4(1))).toEqualTypeOf<Price4>();
    expectTypeOf(toBase(asKurus(1), BASE_RATE)).toEqualTypeOf<Kurus>();
    expectTypeOf(
      convert(asKurus(1), { fromRate: BASE_RATE, toRate: BASE_RATE })
    ).toEqualTypeOf<Kurus>();
    expectTypeOf(
      rateFromAmounts(asKurus(1), asKurus(1))
    ).toEqualTypeOf<Rate6>();
    expectTypeOf(BASE_RATE).toEqualTypeOf<Rate6>();
    const currency: "TRY" = BASE_CURRENCY;
    expect(currency).toBe("TRY");
    expectTypeOf(SCALE.rate6).toEqualTypeOf<6>();
  });

  test("percentOf and ppmOf should keep the value's kind", () => {
    expectTypeOf(percentOf(asKurus(1), asPct2(1))).toEqualTypeOf<Kurus>();
    expectTypeOf(percentOf(asPrice4(1), asPct2(1))).toEqualTypeOf<Price4>();
    expectTypeOf(ppmOf(asPrice4(1), asPpm(1))).toEqualTypeOf<Price4>();
  });

  test("sum and allocate should keep a scaled kind and widen a literal", () => {
    expectTypeOf(sum([asKurus(1), asKurus(2)])).toEqualTypeOf<Kurus>();
    expectTypeOf(sum([1, 2])).toEqualTypeOf<number>();
    expectTypeOf(allocate(asKurus(100), [1, 1], "lastShare")).toEqualTypeOf<
      Kurus[]
    >();
    expectTypeOf(allocate(100, [1, 1], "lastShare")).toEqualTypeOf<number[]>();
    // @ts-expect-error the mode is required in every call
    expect(() => allocate(100, [1])).toThrow(RangeError);
  });

  test("the option and result types should keep their shape", () => {
    expectTypeOf<RoundingMode>().toEqualTypeOf<
      "halfAwayFromZero" | "halfEven"
    >();
    expectTypeOf<AllocationMode>().toEqualTypeOf<
      "largestShare" | "lastShare"
    >();
    expectTypeOf<RoundingOptions>().toEqualTypeOf<{ mode?: RoundingMode }>();
    expectTypeOf<CurrencyOptions>().toEqualTypeOf<{ minorDigits?: number }>();
    expectTypeOf<DecimalTextOptions>().toEqualTypeOf<{
      minFractionDigits?: number;
    }>();
    expectTypeOf<ConvertOptions>().toEqualTypeOf<{
      fromRate: Rate6;
      toRate: Rate6;
      fromMinorDigits?: number;
      toMinorDigits?: number;
    }>();
    expectTypeOf(
      parseDecimalText("1", 2)
    ).toEqualTypeOf<ParsedDecimal | null>();
    expectTypeOf<ScaleInfo>().toExtend<{ readonly kind: string }>();
    // @ts-expect-error a scaled ScaleInfo needs its scale
    const missing: ScaleInfo = { kind: "qty4" };
    expect(missing.kind).toBe("qty4");
  });

  test("a schema should take a number in and give the branded type out", () => {
    expectTypeOf(kurus()).toEqualTypeOf<ScaledSchema<Kurus>>();
    expectTypeOf<z.output<ReturnType<typeof kurus>>>().toEqualTypeOf<Kurus>();
    expectTypeOf<z.input<ReturnType<typeof kurus>>>().toEqualTypeOf<number>();
    expectTypeOf<z.output<ReturnType<typeof qty4>>>().toEqualTypeOf<Qty4>();
    expectTypeOf(rate6()).toEqualTypeOf<ScaledSchema<Rate6>>();
    expectTypeOf(scaled(2)).toEqualTypeOf<ScaledSchema<number>>();
    expectTypeOf(scaleOf(qty4())).toEqualTypeOf<ScaleInfo | undefined>();
    expectTypeOf<KurusSchemaOptions>().toExtend<ScaledSchemaOptions>();

    const parsed = z.object({ qty: qty4(), price: z.number() }).parse({
      qty: 10_000,
      price: 1,
    });
    // @ts-expect-error a plain number from a schema is not a Price4
    expect(lineAmount(parsed.qty, parsed.price)).toBe(0);
  });
});

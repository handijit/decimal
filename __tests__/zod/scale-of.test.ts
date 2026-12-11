import { describe, expect, test } from "vitest";
import { z } from "zod";

import asQty4 from "../../lib/modules/as-qty4";
import kurus from "../../lib/zod/kurus";
import price4 from "../../lib/zod/price4";
import qty4 from "../../lib/zod/qty4";
import rate6 from "../../lib/zod/rate6";
import scaleOf from "../../lib/zod/scale-of";

const QTY = { kind: "qty4", scale: 4 } as const;

describe("scaleOf", () => {
  test("should find the scale through the wrappers a field picks up", () => {
    expect(scaleOf(qty4().optional())).toEqual(QTY);
    expect(scaleOf(qty4().nullable())).toEqual(QTY);
    expect(scaleOf(qty4().nullish())).toEqual(QTY);
    expect(scaleOf(qty4().default(asQty4(0)))).toEqual(QTY);
    expect(scaleOf(qty4().readonly())).toEqual(QTY);
    expect(scaleOf(qty4().catch(asQty4(0)))).toEqual(QTY);
    expect(scaleOf(qty4().optional().nullable().default(null))).toEqual(QTY);
  });

  test("should find it through a refinement and a description", () => {
    expect(scaleOf(qty4().refine((value) => value % 10 === 0))).toEqual(QTY);
    expect(scaleOf(qty4().describe("Miktar"))).toEqual(QTY);
  });

  test("should follow a pipe to its output", () => {
    expect(scaleOf(z.string().transform(Number).pipe(qty4()))).toEqual(QTY);
    expect(scaleOf(z.preprocess((value) => Number(value), price4()))).toEqual({
      kind: "price4",
      scale: 4,
    });
  });

  test("should read a field of an object schema", () => {
    const line = z.object({
      amount: kurus(),
      currency: z.string(),
      rate: rate6().nullable(),
    });
    expect(scaleOf(line.shape.amount)).toEqual({
      kind: "kurus",
      currencyField: "currency",
    });
    expect(scaleOf(line.shape.rate)).toEqual({ kind: "rate6", scale: 6 });
  });

  test("should give undefined for a schema this entry did not make", () => {
    expect(scaleOf(z.int())).toBeUndefined();
    expect(scaleOf(z.string())).toBeUndefined();
    expect(scaleOf(z.object({}))).toBeUndefined();
    expect(scaleOf(z.int().meta({ title: "Adet" }))).toBeUndefined();
    // A transform's output is a new value; it carries no declared scale.
    expect(scaleOf(qty4().transform((value) => value * 2))).toBeUndefined();
  });

  test("should write the scale into the JSON Schema", () => {
    expect(z.toJSONSchema(qty4())).toMatchObject({
      type: "integer",
      handijitDecimal: QTY,
    });
  });
});

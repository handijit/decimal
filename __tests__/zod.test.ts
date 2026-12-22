import { describe, expect, test } from "vitest";
import { z } from "zod";

import { lineAmount } from "../lib/index";
import * as api from "../lib/zod";

const EXPECTED_EXPORTS = [
  "kurus",
  "pct2",
  "ppm",
  "price4",
  "qty4",
  "rate6",
  "ratio6",
  "scaleOf",
  "scaled",
] as const;

describe("zod entry point", () => {
  test("should expose exactly the documented surface", () => {
    expect(Object.keys(api).sort()).toEqual([...EXPECTED_EXPORTS].sort());
  });

  test("should expose every export as a function", () => {
    for (const name of EXPECTED_EXPORTS) {
      expect(typeof api[name]).toBe("function");
    }
  });

  test("should work through the barrel with the core's arithmetic", () => {
    const line = z.object({
      qty: api.qty4({ min: 1 }),
      price: api.price4({ min: 0 }),
      amount: api.kurus(),
      currency: z.string(),
    });
    const parsed = line.parse({
      qty: 25_000,
      price: 123_456,
      amount: 3086,
      currency: "TRY",
    });
    expect(lineAmount(parsed.qty, parsed.price)).toBe(parsed.amount);
    expect(api.scaleOf(line.shape.amount)).toEqual({
      kind: "kurus",
      currencyField: "currency",
    });
  });
});

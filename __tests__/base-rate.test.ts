import { describe, expect, test } from "vitest";

import BASE_RATE from "../lib/modules/base-rate";
import SCALE from "../lib/modules/scale";
import toBase from "../lib/modules/to-base";
import type { Kurus } from "../lib/types/scaled";

describe("BASE_RATE", () => {
  test("should be one lira per lira at the rate's six decimals", () => {
    expect(BASE_RATE).toBe(1_000_000);
    expect(BASE_RATE).toBe(10 ** SCALE.rate6);
  });

  test("should leave a lira amount unchanged", () => {
    expect(toBase(123_456 as Kurus, BASE_RATE)).toBe(123_456);
  });
});

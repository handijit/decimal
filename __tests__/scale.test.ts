import { describe, expect, test } from "vitest";

import SCALE from "../lib/modules/scale";

describe("SCALE", () => {
  test("should hold the digits of each fixed-scale type", () => {
    expect(SCALE).toEqual({
      qty4: 4,
      price4: 4,
      rate6: 6,
      pct2: 2,
      ppm: 4,
      ratio6: 6,
    });
  });

  test("should be frozen, so no caller can change a scale for everyone", () => {
    expect(Object.isFrozen(SCALE)).toBe(true);
    expect(() => {
      (SCALE as { qty4: number }).qty4 = 3;
    }).toThrow(TypeError);
    expect(SCALE.qty4).toBe(4);
  });
});

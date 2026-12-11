import { describe, expect, test } from "vitest";

import BASE_MINOR_DIGITS from "../lib/modules/base-minor-digits";

describe("BASE_MINOR_DIGITS", () => {
  test("should be the lira's two kuruş digits", () => {
    expect(BASE_MINOR_DIGITS).toBe(2);
  });
});

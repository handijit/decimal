import { describe, expect, test } from "vitest";

import BASE_CURRENCY from "../lib/modules/base-currency";

describe("BASE_CURRENCY", () => {
  test("should be the Turkish lira's ISO 4217 code", () => {
    expect(BASE_CURRENCY).toBe("TRY");
  });
});

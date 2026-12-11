import type { ScaleInfo } from "@handijitcom/decimal";
import { z } from "zod";

import type { ScaledSchema, ScaledSchemaOptions } from "./zod.type";

/** The key under which a schema's scale is kept in Zod's global registry. */
const META_KEY = "handijitDecimal";

/** Throws unless a bound is a safe integer. */
const bound = (caller: string, name: string, value: unknown): number => {
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new TypeError(
      `${caller}: ${name} must be a safe integer, received ${typeof value === "number" ? String(value) : typeof value}`
    );
  }
  return value;
};

/** Throws unless a currency code or field name is a non-empty string. */
const nonEmpty = (caller: string, option: string, value: unknown): string => {
  if (typeof value !== "string" || value === "") {
    throw new TypeError(`${caller}: ${option} must be a non-empty string`);
  }
  return value;
};

// Zod 4's `int()` is already limited to the safe integer range and refuses NaN and the
// infinities. The scale goes to the global registry (shared across copies of Zod 4.2 and later),
// where `scaleOf` and a table registry read it, and where `z.toJSONSchema` writes it out.
const buildSchema = <T extends number>(
  caller: string,
  info: ScaleInfo,
  { min, max }: ScaledSchemaOptions
): ScaledSchema<T> => {
  let schema = z.int();
  if (min !== undefined) schema = schema.min(bound(caller, "min", min));
  if (max !== undefined) schema = schema.max(bound(caller, "max", max));
  return schema.meta({ [META_KEY]: info }) as unknown as ScaledSchema<T>;
};

export { buildSchema, META_KEY, nonEmpty };

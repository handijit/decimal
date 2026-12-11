import { buildSchema } from "./build-schema.helper";
import type { ScaledSchema, ScaledSchemaOptions } from "./zod.type";

// The most decimal digits a declared scale may have, as in the core's `rescale`.
const MAX_SCALE = 20;

/**
 * A decimal at a scale the column declares, 0 to 20 digits (a custom number field with three
 * decimals: 12,5 cm is `12500`). The value stays a plain number. A TypeError for a scale that is
 * not a whole number, a RangeError for one outside 0 to 20.
 */
const scaled = (
  scale: number,
  options: ScaledSchemaOptions = {}
): ScaledSchema<number> => {
  const message = `scaled: scale must be a whole number from 0 to ${String(MAX_SCALE)}, received ${String(scale)}`;
  // A fraction or a non-number is a wrong type, as for every digit count of the core entry.
  if (typeof scale !== "number" || !Number.isInteger(scale)) {
    throw new TypeError(message);
  }
  if (scale < 0 || scale > MAX_SCALE) throw new RangeError(message);
  return buildSchema("scaled", { kind: "scaled", scale }, options);
};

export default scaled;

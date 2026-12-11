import type { z } from "zod";

/** A Zod schema of a scaled integer: a safe integer in, the branded type out. */
type ScaledSchema<T extends number> = z.ZodType<T, number>;

/** Bounds of a scaled schema, in the schema's own scale (`min: 0` is no negative amounts). */
type ScaledSchemaOptions = {
  /** Smallest value accepted, a safe integer. */
  min?: number;
  /** Largest value accepted, a safe integer. */
  max?: number;
};

export type { ScaledSchema, ScaledSchemaOptions };

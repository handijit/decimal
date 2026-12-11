import { SCALE } from "@handijitcom/decimal";
import type { Ppm } from "@handijitcom/decimal";

import { buildSchema } from "./build-schema.helper";
import type { ScaledSchema, ScaledSchemaOptions } from "./zod.type";

/** A fine ratio in parts per million. */
const ppm = (options: ScaledSchemaOptions = {}): ScaledSchema<Ppm> =>
  buildSchema("ppm", { kind: "ppm", scale: SCALE.ppm }, options);

export default ppm;

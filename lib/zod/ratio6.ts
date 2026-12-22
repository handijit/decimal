import { SCALE } from "@handijitcom/decimal";
import type { Ratio6 } from "@handijitcom/decimal";

import { buildSchema } from "./build-schema.helper";
import type { ScaledSchema, ScaledSchemaOptions } from "./zod.type";

/** A plain ratio in millionths: a coefficient, an index. */
const ratio6 = (options: ScaledSchemaOptions = {}): ScaledSchema<Ratio6> =>
  buildSchema("ratio6", { kind: "ratio6", scale: SCALE.ratio6 }, options);

export default ratio6;

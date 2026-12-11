import { SCALE } from "@handijitcom/decimal";
import type { Pct2 } from "@handijitcom/decimal";

import { buildSchema } from "./build-schema.helper";
import type { ScaledSchema, ScaledSchemaOptions } from "./zod.type";

/** A percentage in hundredths of a percent. */
const pct2 = (options: ScaledSchemaOptions = {}): ScaledSchema<Pct2> =>
  buildSchema("pct2", { kind: "pct2", scale: SCALE.pct2 }, options);

export default pct2;

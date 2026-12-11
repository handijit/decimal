import { SCALE } from "@handijitcom/decimal";
import type { Qty4 } from "@handijitcom/decimal";

import { buildSchema } from "./build-schema.helper";
import type { ScaledSchema, ScaledSchemaOptions } from "./zod.type";

/** A quantity in ten-thousandths of the base unit. */
const qty4 = (options: ScaledSchemaOptions = {}): ScaledSchema<Qty4> =>
  buildSchema("qty4", { kind: "qty4", scale: SCALE.qty4 }, options);

export default qty4;

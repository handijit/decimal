import { SCALE } from "@handijitcom/decimal";
import type { Price4 } from "@handijitcom/decimal";

import { buildSchema } from "./build-schema.helper";
import type { ScaledSchema, ScaledSchemaOptions } from "./zod.type";

/** A unit price or cost in ten-thousandths of its currency. */
const price4 = (options: ScaledSchemaOptions = {}): ScaledSchema<Price4> =>
  buildSchema("price4", { kind: "price4", scale: SCALE.price4 }, options);

export default price4;

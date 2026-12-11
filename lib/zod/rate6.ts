import { SCALE } from "@handijitcom/decimal";
import type { Rate6 } from "@handijitcom/decimal";

import { buildSchema } from "./build-schema.helper";
import type { ScaledSchema, ScaledSchemaOptions } from "./zod.type";

/** An exchange rate in millionths of a lira. A rate is above zero, so `min` defaults to 1. */
const rate6 = ({
  min = 1,
  max,
}: ScaledSchemaOptions = {}): ScaledSchema<Rate6> =>
  buildSchema("rate6", { kind: "rate6", scale: SCALE.rate6 }, { min, max });

export default rate6;

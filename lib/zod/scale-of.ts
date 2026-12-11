import type { ScaleInfo } from "@handijitcom/decimal";
import { z } from "zod";

import { META_KEY } from "./build-schema.helper";

/**
 * The scale a schema was declared with by this entry, or `undefined` for any other schema. It
 * looks through the wrappers a field picks up on its way into an object (`optional`, `nullable`,
 * `default`, `readonly`, `catch`, a refinement) and through a pipe to its output.
 */
const scaleOf = (schema: z.core.$ZodType): ScaleInfo | undefined => {
  let current: z.core.$ZodType | undefined = schema;
  while (current !== undefined) {
    const info = z.globalRegistry.get(current)?.[META_KEY];
    if (info !== undefined) return info as ScaleInfo;
    const def = current._zod.def as {
      innerType?: z.core.$ZodType;
      out?: z.core.$ZodType;
    };
    current = def.innerType ?? def.out;
  }
  return undefined;
};

export default scaleOf;

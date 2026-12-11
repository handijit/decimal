import type { Kurus, ScaleInfo } from "@handijitcom/decimal";

import { buildSchema, nonEmpty } from "./build-schema.helper";
import type { ScaledSchema, ScaledSchemaOptions } from "./zod.type";

/** Options of `kurus`: where the amount's currency comes from, and its bounds. */
type KurusSchemaOptions = ScaledSchemaOptions & {
  /** The row field that holds the amount's currency code. Default `"currency"`. */
  currencyField?: string;
  /** A fixed currency instead of a field (`"TRY"` for `amount_base`). */
  currency?: string;
};

/**
 * An amount in its currency's minor unit. Its scale is the currency's: by default the row's
 * `currency` field, or a fixed `currency` for a column that is always in one.
 */
const kurus = (options: KurusSchemaOptions = {}): ScaledSchema<Kurus> => {
  const { currency, currencyField, ...bounds } = options;
  if (currency !== undefined && currencyField !== undefined) {
    throw new TypeError(
      "kurus: give either currency or currencyField, not both"
    );
  }
  const info: ScaleInfo =
    currency === undefined
      ? {
          kind: "kurus",
          currencyField: nonEmpty(
            "kurus",
            "currencyField",
            currencyField ?? "currency"
          ),
        }
      : { kind: "kurus", currency: nonEmpty("kurus", "currency", currency) };
  return buildSchema("kurus", info, bounds);
};

export type { KurusSchemaOptions };
export default kurus;

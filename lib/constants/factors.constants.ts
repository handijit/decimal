import { pow10 } from "../helpers/assert.helper";
import BASE_MINOR_DIGITS from "../modules/base-minor-digits";

/** A quantity and a price together carry eight decimals. */
const QTY_PRICE_FACTOR = pow10(8);

/** A rate carries six decimals. */
const RATE_FACTOR = pow10(6);

/** The base currency's minor unit: a lira is 100 kuruş. */
const BASE_FACTOR = pow10(BASE_MINOR_DIGITS);

export { BASE_FACTOR, QTY_PRICE_FACTOR, RATE_FACTOR };

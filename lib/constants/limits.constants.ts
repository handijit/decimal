/** Most minor-unit digits a currency may declare (ISO 4217 uses at most 4). */
const MAX_MINOR_DIGITS = 8;

/** Most decimal digits a scale may have; past it no safe integer has anything left of the point. */
const MAX_SCALE = 20;

/** The largest safe integer as a BigInt, the bound of every result. */
const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);

export { MAX_MINOR_DIGITS, MAX_SAFE, MAX_SCALE };

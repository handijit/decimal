// The exact fraction: an intermediate result kept exact until it is rounded once, on the result
// (the data contract's section 4.2), whatever order a calculation's operations come in.

/**
 * `numerator / denominator`, two BigInts. The functions that make one return it in lowest terms
 * with the denominator above zero, so equal numbers have equal parts; the ones that take one
 * accept any denominator above zero.
 */
type Rational = { readonly numerator: bigint; readonly denominator: bigint };

/** Options of the functions that make a fraction. */
type RationalOptions = {
  /**
   * The magnitude a part of the result must stay below, a BigInt above one; a RangeError past
   * it, so that a chain of operations a user typed cannot grow without bound. Default `2n ** 512n`.
   */
  limit?: bigint;
};

export type { Rational, RationalOptions };

/**
 * The decimal digits each fixed-scale type carries, counted from the unit it is shown in: a
 * quantity in its base unit, a price in its currency, a rate in lira, and both ratios in percent
 * (`pct2` 2000 is %20, `ppm` 17925 is %1,7925). An amount's digits are its currency's.
 */
const SCALE = /*#__PURE__*/ Object.freeze({
  qty4: 4,
  price4: 4,
  rate6: 6,
  pct2: 2,
  ppm: 4,
} as const);

export default SCALE;

// The list below IS the public contract of the core entry; this file holds no logic.
import allocate from "./modules/allocate";
import asKurus from "./modules/as-kurus";
import asPct2 from "./modules/as-pct2";
import asPpm from "./modules/as-ppm";
import asPrice4 from "./modules/as-price4";
import asQty4 from "./modules/as-qty4";
import asRate6 from "./modules/as-rate6";
import asRatio6 from "./modules/as-ratio6";
import BASE_CURRENCY from "./modules/base-currency";
import BASE_MINOR_DIGITS from "./modules/base-minor-digits";
import BASE_RATE from "./modules/base-rate";
import convert from "./modules/convert";
import type { ConvertOptions } from "./modules/convert";
import divideRounded from "./modules/divide-rounded";
import fromBase from "./modules/from-base";
import fromNumber from "./modules/from-number";
import lineAmount from "./modules/line-amount";
import mulDiv from "./modules/mul-div";
import parseDecimalText from "./modules/parse-decimal-text";
import type { ParsedDecimal } from "./modules/parse-decimal-text";
import percentOf from "./modules/percent-of";
import ppmOf from "./modules/ppm-of";
import rateFromAmounts from "./modules/rate-from-amounts";
import ratioOf from "./modules/ratio-of";
import rescale from "./modules/rescale";
import SCALE from "./modules/scale";
import sum from "./modules/sum";
import toBase from "./modules/to-base";
import toDecimalText from "./modules/to-decimal-text";
import type { DecimalTextOptions } from "./modules/to-decimal-text";
import toNumber from "./modules/to-number";
import unitPrice from "./modules/unit-price";
import type { CurrencyOptions, RoundingOptions } from "./types/options";
import type {
  AllocationMode,
  Kurus,
  Pct2,
  Ppm,
  Price4,
  Qty4,
  Rate6,
  Ratio6,
  RoundingMode,
  ScaledInteger,
  ScaleInfo,
  ScaleKind,
} from "./types/scaled";

export {
  allocate,
  asKurus,
  asPct2,
  asPpm,
  asPrice4,
  asQty4,
  asRate6,
  asRatio6,
  BASE_CURRENCY,
  BASE_MINOR_DIGITS,
  BASE_RATE,
  convert,
  divideRounded,
  fromBase,
  fromNumber,
  lineAmount,
  mulDiv,
  parseDecimalText,
  percentOf,
  ppmOf,
  rateFromAmounts,
  ratioOf,
  rescale,
  SCALE,
  sum,
  toBase,
  toDecimalText,
  toNumber,
  unitPrice,
};
export type {
  AllocationMode,
  ConvertOptions,
  CurrencyOptions,
  DecimalTextOptions,
  Kurus,
  ParsedDecimal,
  Pct2,
  Ppm,
  Price4,
  Qty4,
  Rate6,
  Ratio6,
  RoundingMode,
  RoundingOptions,
  ScaledInteger,
  ScaleInfo,
  ScaleKind,
};

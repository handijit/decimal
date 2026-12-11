import brand from "../helpers/brand.helper";
import type { Pct2 } from "../types/scaled";

/** A safe integer as a percentage in hundredths of a percent; a TypeError for anything else. */
const asPct2 = (value: number): Pct2 => brand("asPct2", value);

export default asPct2;

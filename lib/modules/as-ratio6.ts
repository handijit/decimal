import brand from "../helpers/brand.helper";
import type { Ratio6 } from "../types/scaled";

/** A safe integer as a ratio in millionths; a TypeError for anything else. */
const asRatio6 = (value: number): Ratio6 => brand("asRatio6", value);

export default asRatio6;

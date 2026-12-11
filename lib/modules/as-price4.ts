import brand from "../helpers/brand.helper";
import type { Price4 } from "../types/scaled";

/** A safe integer as a price in ten-thousandths; a TypeError for anything else. */
const asPrice4 = (value: number): Price4 => brand("asPrice4", value);

export default asPrice4;

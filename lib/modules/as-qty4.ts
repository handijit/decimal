import brand from "../helpers/brand.helper";
import type { Qty4 } from "../types/scaled";

/** A safe integer as a quantity in ten-thousandths; a TypeError for anything else. */
const asQty4 = (value: number): Qty4 => brand("asQty4", value);

export default asQty4;

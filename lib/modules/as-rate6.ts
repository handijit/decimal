import brand from "../helpers/brand.helper";
import type { Rate6 } from "../types/scaled";

/** A safe integer as a rate in millionths; a TypeError for anything else. */
const asRate6 = (value: number): Rate6 => brand("asRate6", value);

export default asRate6;

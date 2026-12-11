import brand from "../helpers/brand.helper";
import type { Ppm } from "../types/scaled";

/** A safe integer as parts per million; a TypeError for anything else. */
const asPpm = (value: number): Ppm => brand("asPpm", value);

export default asPpm;

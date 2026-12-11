import brand from "../helpers/brand.helper";
import type { Kurus } from "../types/scaled";

/** A safe integer as an amount in its currency's minor unit; a TypeError for anything else. */
const asKurus = (value: number): Kurus => brand("asKurus", value);

export default asKurus;

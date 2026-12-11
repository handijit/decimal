import toDecimalText from "./to-decimal-text";

/**
 * A scaled integer as the nearest double, through its exact decimal text: `123456` at scale 2 is
 * `1234.56`. For a spreadsheet cell, which holds a real number; never for a stored value.
 */
const toNumber = (value: number, scale: number): number =>
  Number(toDecimalText(value, scale));

export default toNumber;

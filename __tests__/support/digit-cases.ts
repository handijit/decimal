import { expect } from "vitest";

/**
 * Checks a function's `minorDigits` argument: 0 to 8 whole digits, a TypeError for a fraction or
 * a non-number, a RangeError outside the range, each naming the function.
 */
const expectMinorDigitsChecked = (
  name: string,
  call: (minorDigits: number) => unknown
): void => {
  for (let digits = 0; digits <= 8; digits += 1) {
    expect(() => call(digits)).not.toThrow();
  }
  expect(() => call(9)).toThrow(
    new RangeError(`${name}: minorDigits must be between 0 and 8, received 9`)
  );
  expect(() => call(-1)).toThrow(
    new RangeError(`${name}: minorDigits must be between 0 and 8, received -1`)
  );
  expect(() => call(2.5)).toThrow(
    new TypeError(`${name}: minorDigits must be a whole number, received 2.5`)
  );
  expect(() => call(Number.NaN)).toThrow(
    new TypeError(`${name}: minorDigits must be a whole number, received NaN`)
  );
  expect(() => call(Number.POSITIVE_INFINITY)).toThrow(TypeError);
  expect(() => call("2" as unknown as number)).toThrow(
    new TypeError(
      `${name}: minorDigits must be a whole number, received string`
    )
  );
};

export { expectMinorDigitsChecked };

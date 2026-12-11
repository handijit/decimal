// Values every safe-integer argument refuses with a TypeError (section 9: numbers and blanks).

/** Numbers that are not safe integers, and values that are not numbers at all. */
const NON_SAFE_INTEGERS: readonly unknown[] = [
  Number.NaN,
  Number.POSITIVE_INFINITY,
  Number.NEGATIVE_INFINITY,
  0.5,
  -1.5,
  Number.MAX_SAFE_INTEGER + 1,
  -Number.MAX_SAFE_INTEGER - 1,
  Number.MAX_VALUE,
  1n,
  "1",
  "",
  null,
  undefined,
  true,
  {},
  [],
  new Number(1), // a boxed number is not a number
];

export { NON_SAFE_INTEGERS };

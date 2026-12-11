// A small seeded generator for the property tests: the same seed gives the same cases on every
// run, so a failure is reproducible. Mulberry32; quality is ample for picking test inputs.

/** A function that returns the next number in [0, 1). */
type Random = () => number;

/** A generator seeded with `seed`. */
const seeded = (seed: number): Random => {
  let state = seed >>> 0;
  return (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
};

/** A whole number from `min` to `max`, both included. */
const integerBetween = (random: Random, min: number, max: number): number =>
  min + Math.floor(random() * (max - min + 1));

export type { Random };
export { integerBetween, seeded };

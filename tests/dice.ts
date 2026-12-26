/** Rolls the same numbers for the same seed, so a test that fails today fails tomorrow as well. */
export function dice(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seeds from 1 to `amount` */
export const seeds = (amount: number) => Array.from({ length: amount }, (_, i) => i + 1);

/** How many of them, between 0 and 1 */
export const share = <T>(list: T[], is: (item: T) => boolean) => list.filter(is).length / list.length;

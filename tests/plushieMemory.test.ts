import { describe, expect, it } from "vitest";
import { plushies } from "@/data/arcade";
import { coinsLeft } from "@/lib/arcade/coins";
import { LIMITS, PAIRS, close, isOver, newRound, openCapsule, type MemoryRound } from "@/lib/arcade/memory";
import { dice, seeds, share } from "./dice";

const all = plushies.map((plush) => plush.id);

/** Two places with the same plushie, and one with another */
function places({ capsules }: MemoryRound) {
  const first = 0;
  return [first, capsules.indexOf(capsules[first], 1), capsules.findIndex((id) => id !== capsules[first])];
}

/** Plays a round, and forgets every capsule with this chance after every try */
function triesOf(forgets: number, seed: number) {
  const random = dice(seed);
  let round = newRound(all, [], random);
  const memory = new Map<number, string>();
  const anyOf = (list: number[]) => list[Math.floor(random() * list.length)];
  while (!isOver(round)) {
    for (const place of [...memory.keys()]) if (random() < forgets) memory.delete(place);
    const shut = [...round.capsules.keys()].filter((place) => !round.found.includes(round.capsules[place]));
    const unknown = shut.filter((place) => !memory.has(place));
    const twin = (place: number) => shut.find((p) => p !== place && memory.get(p) === round.capsules[place]);

    const pair = shut.find((place) => memory.has(place) && twin(place) !== undefined);
    const first = pair ?? anyOf(unknown.length ? unknown : shut);
    const others = unknown.filter((place) => place !== first);
    const second = twin(first) ?? anyOf(others.length ? others : shut.filter((place) => place !== first));
    round = close(openCapsule(openCapsule(round, first), second));
    for (const place of [first, second]) memory.set(place, round.capsules[place]);
  }
  return round.tries;
}

describe("Plushie Memory", () => {
  it("hides eight plushies, each one twice", () => {
    for (const seed of seeds(50)) {
      const { capsules } = newRound(all, [], dice(seed));
      expect(capsules).toHaveLength(2 * PAIRS);
      for (const id of capsules) expect(capsules.filter((other) => other === id)).toHaveLength(2);
    }
  });

  it("brings other plushies in the next round", () => {
    const before = newRound(all, [], dice(1)).capsules;
    const next = newRound(all, before, dice(2)).capsules;
    expect(next.filter((id) => before.includes(id))).toEqual([]);
  });

  it("leaves a pair open and closes everything else", () => {
    const round = newRound(all, [], dice(1));
    const [first, twin, stranger] = places(round);

    const missed = openCapsule(openCapsule(round, first), stranger);
    expect(missed).toMatchObject({ open: [first, stranger], found: [], tries: 1 });
    expect(close(missed).open).toEqual([]);

    const found = openCapsule(openCapsule(round, first), twin);
    expect(found).toMatchObject({ open: [], found: [round.capsules[first]], tries: 1 });
    expect(openCapsule(found, first)).toBe(found);
  });

  it("doesn't count the same capsule twice", () => {
    const one = openCapsule(newRound(all, [], dice(1)), 3);
    expect(openCapsule(one, 3)).toBe(one);
  });

  it("pays three coins to who remembers everything, and fewer to who doesn't", () => {
    const threeCoins = (forgets: number) =>
      share(seeds(400), (seed) => coinsLeft(triesOf(forgets, seed), LIMITS) === 3);
    expect(threeCoins(0)).toBeGreaterThan(0.8);
    expect(threeCoins(0.15)).toBeLessThan(0.5);
    expect(threeCoins(1)).toBeLessThan(0.02);
  });
});

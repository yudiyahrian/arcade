import { describe, expect, it } from "vitest";
import { plushies } from "@/data/arcade";
import { CHUTE, ClawGame, WALL, WIDTH, type Plushie } from "@/lib/arcade/claw";
import { dice, seeds, share } from "./dice";

const FRAME = 1 / 60;
const all = plushies.map((plush) => plush.id);

/** Lets the time run until something is true, for 25 seconds at most */
function until(game: ClawGame, isTrue: () => boolean) {
  for (let i = 0; i < 25 * 60 && !isTrue(); i++) game.advance(FRAME);
  if (!isTrue()) expect.fail("this never happened");
}

const finish = (game: ClawGame) => until(game, () => game.phase === "idle");

/** Plushies with nothing on top of them */
const onTop = ({ plushies: pile }: ClawGame) =>
  pile.filter((p) => !pile.some((other) => other.y < p.y - 3 && Math.abs(other.x - p.x) < 11));

/** One turn of somebody who stops this many pixels next to a plushie */
function aim(game: ClawGame, random: () => number, off: number) {
  const free = onTop(game);
  const { x } = free[Math.floor(random() * free.length)] as Plushie;
  const goal = Math.max(15, Math.min(WIDTH - 9.5, x + off));
  game.start();
  until(game, () => {
    const way = goal - game.x;
    game.input = Math.abs(way) < 1 ? 0 : Math.sign(way);
    if (game.input === 0 && Math.abs(way) > 0.3) game.tap(way / 6);
    return Math.abs(way) < 1.2 && game.input === 0 && game.steady;
  });
  until(game, () => {
    game.drop();
    return game.phase !== "aim";
  });
  finish(game);
}

describe("the claw machine", () => {
  it("starts with every plushie in the pile, and none in the chute", () => {
    for (const seed of seeds(40)) {
      const { plushies: pile } = new ClawGame(all, true, dice(seed));
      expect(pile.map((p) => p.id).sort()).toEqual([...all].sort());
      expect(pile.filter((p) => p.x < CHUTE + WALL)).toEqual([]);
    }
  });

  it("is fair: who aims well wins most of the time, and more often than others", () => {
    const winsWith = (off: number) =>
      share(seeds(40), (seed) => {
        const random = dice(seed);
        const game = new ClawGame(all, true, random);
        aim(game, random, random() < 0.5 ? off : -off);
        return game.won.length > 0;
      });
    const well = winsWith(0);
    expect(well).toBeGreaterThan(0.75);
    expect(winsWith(10)).toBeLessThan(well);
  });

  it("never loses a plushie, whatever somebody does with the claw", () => {
    for (const seed of seeds(6)) {
      const random = dice(seed);
      const game = new ClawGame(all, seed % 2 === 0, random);
      const won: string[] = [];
      for (let turn = 0; turn < 8; turn++) {
        game.start();
        for (let i = 0; i < 180; i++) {
          if (random() < 0.06) game.input = Math.floor(random() * 3) - 1;
          if (random() < 0.03) game.tap(random() < 0.5 ? -1 : 1);
          game.advance(FRAME);
        }
        game.drop();
        finish(game);
        won.push(...game.won);
      }
      expect([...won, ...game.plushies.map((p) => p.id)].sort()).toEqual([...all].sort());
    }
  });

  it("can be emptied", () => {
    const random = dice(5);
    const game = new ClawGame(all, true, random);
    let coins = 0;
    for (; game.plushies.length; coins++) aim(game, random, (random() - 0.5) * 5);
    expect(coins).toBeLessThan(2 * all.length);
  });

  it("doesn't take a double tap on the start button for a grab", () => {
    const game = new ClawGame(all, true, dice(1));
    game.start();
    game.drop();
    expect(game.phase).toBe("aim");
  });
});

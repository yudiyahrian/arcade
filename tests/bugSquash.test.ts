import { describe, expect, it } from "vitest";
import { codePieces } from "@/data/bugSquash";
import { LINES, SECONDS, SquashGame, coinsFor } from "@/lib/arcade/squash";
import { dice, seeds } from "./dice";

const FRAME = 1 / 60;

function started(seed: number, moves = true) {
  const game = new SquashGame(moves, dice(seed));
  game.start();
  return game;
}

const waitForBug = (game: SquashGame) => {
  while (!game.bugs.length) game.advance(FRAME);
  return game.bugs[0];
};

describe("Bug Squash", () => {
  it("pays a coin for ten bugs, and three at most", () => {
    expect([0, 9, 10, 20, 29, 30, 99].map(coinsFor)).toEqual([0, 0, 1, 2, 2, 3, 3]);
  });

  it("shows nine lines of real code", () => {
    for (const { lines } of codePieces) expect(lines).toHaveLength(LINES);
  });

  it("takes 30 seconds, and a pause in another tab doesn't count", () => {
    const game = started(1);
    game.advance(1000);
    expect(game.time).toBeLessThan(0.2);
    let time = game.time;
    for (; game.playing; time += FRAME) game.advance(FRAME);
    expect(time).toBeCloseTo(SECONDS, 0);
  });

  it("never has two bugs in one line, or one in a broken line", () => {
    for (const seed of seeds(60)) {
      const random = dice(seed + 1000);
      const known = new Set<number>();
      for (const game = started(seed); game.playing; game.advance(FRAME)) {
        const lines = game.bugs.map((bug) => bug.line);
        expect(new Set(lines).size).toBe(lines.length);
        for (const { id, line } of game.bugs) {
          if (!known.has(id)) expect(game.isBroken(line)).toBe(false);
          known.add(id);
        }
        if (random() < 0.03) game.hitCode(Math.floor(random() * LINES));
      }
    }
  });

  it("takes a bug away for hitting good code, but never goes below zero", () => {
    const game = started(3);
    const bug = waitForBug(game);
    const [first, second] = [bug.line + 2, bug.line + 4].map((line) => line % LINES);
    game.squash(bug.id);
    expect(game.fixed).toBe(1);
    expect(game.hitCode(first)).toBe(true);
    expect(game.fixed).toBe(0);
    expect(game.hitCode(second)).toBe(true);
    expect(game.fixed).toBe(0);
  });

  it("forgives a tap that comes just too late", () => {
    const game = started(3);
    const bug = waitForBug(game);
    game.squash(bug.id);
    expect(game.hitCode(bug.line)).toBe(false);
  });

  it("pays nothing for hitting all lines as fast as possible", () => {
    for (const perSecond of [6, 12, 20]) {
      const fixed = seeds(40).map((seed) => {
        const game = started(seed);
        for (let i = 0; game.playing; i++) {
          if (i % Math.round(60 / perSecond) === 0) game.press(Math.floor(i / (60 / perSecond)) % LINES);
          game.advance(FRAME);
        }
        return coinsFor(game.fixed);
      });
      expect(Math.max(...fixed)).toBe(0);
    }
  });

  it("lets nothing crawl for people who asked for less motion", () => {
    for (const game = started(8, false); game.playing; game.advance(FRAME)) {
      for (const { from, to } of game.bugs) expect(to).toBe(from);
    }
  });
});

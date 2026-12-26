import { describe, expect, it } from "vitest";
import { Duel, FULL_HEALTH, WIDTH, type Side } from "@/lib/arcade/duel";
import type { Level } from "@/lib/arcade/opponents";
import { dice, seeds, share } from "./dice";
import { duelists } from "./duelists";

const TICK = 1 / 60 + 1e-9;

function wait(duel: Duel, ticks: number) {
  for (let i = 0; i < ticks; i++) duel.advance(TICK);
}

const waitForFight = (duel: Duel) => {
  while (duel.phase !== "fight") duel.advance(TICK);
};

/** Two friends, this many pixels apart, at the start of a round */
function twoFriends(gap: number) {
  const duel = new Duel(dice(1));
  duel.start(null);
  waitForFight(duel);
  placeApart(duel, gap);
  return duel;
}

function placeApart({ fighters: [red, blue] }: Duel, gap: number) {
  red.x = (WIDTH - gap) / 2;
  blue.x = (WIDTH + gap) / 2;
  red.safe = blue.safe = 0;
}

/** Red hits blue until the round is over. Returns how many hits it took. */
function knockOut(duel: Duel) {
  let hits = 0;
  for (; duel.phase === "fight"; hits++) {
    placeApart(duel, 88);
    duel.press(0, "attack");
    wait(duel, 70);
  }
  return hits;
}

describe("the rules", () => {
  it("lets five hits win a round, and two rounds the match", () => {
    const duel = twoFriends(88);
    expect(knockOut(duel)).toBe(5);
    expect(duel.last).toEqual({ winner: 0, knockout: true });
    expect(duel.champion).toBeNull();

    waitForFight(duel);
    expect(duel.round).toBe(2);
    expect(duel.fighters.map((fighter) => fighter.health)).toEqual([FULL_HEALTH, FULL_HEALTH]);
    knockOut(duel);
    expect(duel.champion).toBe(0);
  });

  it.each([0, 1] as Side[])("gives both swords the same reach (fighter %i)", (side) => {
    for (const [gap, health] of [[101, 80], [104, FULL_HEALTH]]) {
      const duel = twoFriends(gap);
      duel.press(side, "attack");
      wait(duel, 80);
      expect(duel.fighters[1 - side].health).toBe(health);
    }
  });

  it("lets two swords bounce off each other when they swing at the same moment", () => {
    const duel = twoFriends(80);
    duel.press(0, "attack");
    wait(duel, 3);
    duel.press(1, "attack");
    wait(duel, 60);
    expect(duel.fighters.map((fighter) => fighter.health)).toEqual([FULL_HEALTH, FULL_HEALTH]);
  });

  it("turns both around when one jumps over the other", () => {
    const duel = twoFriends(46);
    duel.steer(0, 1);
    duel.press(0, "jump");
    wait(duel, 30);
    duel.steer(0, 0);
    wait(duel, 40);
    const [red, blue] = duel.fighters;
    expect(red.x).toBeGreaterThan(blue.x);
    expect([red.face, blue.face]).toEqual([-1, 1]);
  });

  it("doesn't let anybody move before the round starts", () => {
    const duel = new Duel(dice(1));
    duel.start(null);
    const { x } = duel.fighters[0];
    for (let i = 0; i < 70; i++) {
      duel.steer(0, 1);
      duel.press(0, "attack");
      duel.advance(TICK);
    }
    expect(duel.phase).toBe("ready");
    expect(duel.fighters[0]).toMatchObject({ x, act: "free" });
  });

  it("gives the round to the one with more health when the time is up", () => {
    const duel = twoFriends(88);
    duel.press(0, "attack");
    wait(duel, 60);
    placeApart(duel, 280);
    wait(duel, 60 * 60);
    expect(duel.last).toEqual({ winner: 0, knockout: false });
  });

  it("repeats a round that ends in a draw", () => {
    const duel = twoFriends(250);
    wait(duel, 60 * 60);
    expect(duel.last).toEqual({ winner: null, knockout: false });
    waitForFight(duel);
    expect(duel.fighters.map((fighter) => fighter.wins)).toEqual([0, 0]);
  });

  it("goes on where it was after a pause in another tab", () => {
    const duel = twoFriends(250);
    const { clock } = duel;
    duel.advance(500);
    expect(clock - duel.clock).toBeLessThanOrEqual(6); // a tenth of a second
  });

  it("holds, whatever two people press", () => {
    for (const seed of seeds(30)) {
      const random = dice(seed);
      const duel = new Duel(random);
      duel.start(null);
      for (let i = 0; i < 60 * 40; i++) {
        for (const side of [0, 1] as Side[]) {
          if (random() < 0.05) duel.steer(side, ([-1, 0, 1] as const)[Math.floor(random() * 3)]);
          if (random() < 0.05) duel.press(side, "attack");
          if (random() < 0.03) duel.press(side, "jump");
        }
        duel.advance(TICK);
        for (const { x, y, health } of duel.fighters) {
          if (!(x >= 16 && x <= WIDTH - 16 && y >= 0 && y < 62 && health >= 0)) {
            expect.fail(`seed ${seed}, tick ${i}: x ${x}, y ${y}, health ${health}`);
          }
        }
      }
    }
  });
});

describe("the computer", () => {
  function wins(name: string, level: Level) {
    const matches = seeds(120).map((seed) => {
      const random = dice(seed);
      const duel = new Duel(random);
      const duelist = duelists[name](random);
      duel.start(level);
      for (let i = 0; duel.champion === null && i < 60 * 60 * 12; i++) {
        duelist(duel);
        duel.advance(TICK);
      }
      return duel.champion;
    });
    expect(matches).not.toContain(null); // every match comes to an end
    return share(matches, (champion) => champion === 0);
  }

  it.each(Object.keys(duelists))("is harder to beat on every level for a %s", (name) => {
    const [easy, normal, hard] = (["easy", "normal", "hard"] as const).map((level) => wins(name, level));
    expect(easy).toBeGreaterThan(0.75);
    expect(normal).toBeLessThan(easy);
    expect(hard).toBeLessThan(normal);
  });

  it("beats somebody on hard who only hits the button as fast as possible", () => {
    expect(wins("button masher", "hard")).toBeLessThan(0.45);
  });

  it("can be beaten on hard by somebody who is good", () => {
    expect(wins("skilled player", "hard")).toBeGreaterThan(0.4);
  });
});

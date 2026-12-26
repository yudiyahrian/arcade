import { describe, expect, it } from "vitest";
import { typerPieces } from "@/data/codeTyper";
import { KEYS, TyperGame, cutLine } from "@/lib/arcade/typer";
import { dice } from "./dice";

const keys = [...Array(KEYS).keys()];

describe("Code Typer", () => {
  it.each(typerPieces)("can be typed, and fits on the smallest phone ($project.name, $file)", ({ lines }) => {
    const game = new TyperGame(lines, "type", dice(1));
    let last;
    for (const line of lines) {
      expect(line.length).toBeLessThanOrEqual(39);
      expect(line).toMatch(/^[ -~]+$/); // only what is on every keyboard
      for (const character of line.trim()) last = game.type(character);
    }
    expect(last).toBe("end");
    expect(game).toMatchObject({ isOver: true, slips: 0 });
  });

  it.each(typerPieces)("can be tapped piece by piece ($project.name, $file)", ({ lines }) => {
    const game = new TyperGame(lines, "tap", dice(2));
    let last;
    for (const piece of lines.flatMap(cutLine)) {
      const key = keys.find((k) => game.textOf(k) === piece);
      if (key === undefined) expect.fail(`no key says ${piece}`);
      last = game.tap(key);
    }
    expect(last).toBe("end");
    expect(game).toMatchObject({ isOver: true, slips: 0 });
  });

  it("counts a wrong character and stays where it is", () => {
    const game = new TyperGame(["let x = 1;"], "type");
    expect(game.type("l")).toBe("right");
    expect(game.type("x")).toBe("wrong");
    expect(game).toMatchObject({ column: 1, slips: 1, wanted: "e" });
  });

  it("makes the keys wait after a wrong piece, so guessing doesn't help", () => {
    const { lines } = typerPieces[0];
    const game = new TyperGame(lines, "tap", dice(3));
    const [wanted] = cutLine(lines[0]);
    const right = keys.find((key) => game.textOf(key) === wanted)!;
    const wrong = keys.find((key) => game.textOf(key) !== wanted)!;
    expect(game.tap(wrong)).toBe("wrong");
    expect(game.tap(right)).toBeNull();
    for (let i = 0; i < 8; i++) game.advance(0.1);
    expect(game.tap(right)).toBe("right");
  });

  it("starts the clock with the first key", () => {
    const game = new TyperGame(["let x = 1;"], "type");
    game.advance(0.1);
    expect(game.time).toBe(0);
    game.type("l");
    game.advance(0.1);
    expect(game.time).toBeCloseTo(0.1);
  });
});

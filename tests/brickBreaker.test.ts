import { describe, expect, it } from "vitest";
import { brickLevels } from "@/data/brickBreaker";
import { BALLS, BrickGame, HEIGHT, PADDLE, RADIUS, WIDTH, buildWall } from "@/lib/arcade/bricks";
import { widthOfLetters } from "@/lib/arcade/pixelLetters";
import { dice, seeds, share } from "./dice";

const FRAME = 1 / 60;

interface Person {
  /** How far they are off when they guess where a ball comes down, in units */
  error: number;
  /** How fast they move the paddle, in units per second */
  speed: number;
  /** How many seconds ahead they look */
  ahead: number;
}

const good: Person = { error: 7, speed: 320, ahead: 1 };
const beginner: Person = { error: 13, speed: 190, ahead: 0.55 };

/** Plays one level to the end */
function playLevel(level: number, { error, speed, ahead }: Person, seed: number) {
  const random = dice(seed);
  const game = new BrickGame(brickLevels[level], random);
  const guess = () => error * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  let off = 0;
  game.onEvent = ({ type }) => {
    if (type === "paddle" || type === "launch") off = guess();
  };
  for (let time = 0; !game.isOver; time += FRAME) {
    if (time > 600) expect.fail(`level ${level + 1}, seed ${seed}: no end after ten minutes`);
    // The ball that comes down first, and where it will be then
    const [next] = game.balls
      .filter((ball) => ball.vy > 0)
      .map((ball) => ({ ball, left: (PADDLE.y - RADIUS - ball.y) / ball.vy }))
      .sort((a, b) => a.left - b.left);
    let goal = game.balls[0]?.x ?? game.paddle;
    if (next && next.left < ahead) {
      const room = WIDTH - 2 * RADIUS;
      const way = (((next.ball.x - RADIUS + next.ball.vx * next.left) % (2 * room)) + 2 * room) % (2 * room);
      goal = RADIUS + (way > room ? 2 * room - way : way) + off;
    }
    const most = speed * FRAME;
    game.movePaddle(game.paddle + Math.max(-most, Math.min(most, goal - game.paddle)));
    game.advance(FRAME);
    for (const { x, y } of game.balls) {
      if (!(x >= RADIUS && x <= WIDTH - RADIUS && y >= RADIUS && y <= HEIGHT + 3 * RADIUS)) {
        expect.fail(`level ${level + 1}, seed ${seed}: a ball is at ${x}, ${y}`);
      }
    }
  }
  return game;
}

const winsOf = (level: number, person: Person) =>
  share(seeds(60), (seed) => playLevel(level, person, seed).phase === "free");

describe("the walls", () => {
  it.each(brickLevels)("are full, and every name fits on its brick ($plush.name)", (level) => {
    const wall = buildWall(level);
    for (let row = 0; row < level.rows; row++) {
      const bricks = wall.filter((brick) => brick.row === row);
      expect(bricks[0].x).toBe(0);
      expect(bricks.at(-1)!.x + bricks.at(-1)!.width).toBe(WIDTH);
      bricks.slice(1).forEach((brick, i) => expect(brick.x).toBe(bricks[i].x + bricks[i].width + 1));
      for (const { name, width } of bricks) expect(width).toBeGreaterThan(widthOfLetters(name) + 4);
    }
  });

  it("only use letters that can be drawn", () => {
    const letters = new Set(brickLevels.flatMap((level) => [...level.names.join("")]));
    expect([...letters].filter((letter) => widthOfLetters(letter) === 0)).toEqual([]);
  });
});

describe("the ball", () => {
  /** A ball that comes straight down on this place of the paddle: -1 is the left end, 1 the right one */
  function bounceAt(place: number) {
    const game = new BrickGame(brickLevels[0], dice(1));
    game.launch();
    game.balls = [{ x: game.paddle + (place * PADDLE.width) / 2, y: PADDLE.y - 8, vx: 0, vy: 90 }];
    while (game.balls[0].vy > 0) game.advance(FRAME);
    return game.balls[0];
  }

  it("flies where you aim: flat from the end of the paddle, steep from the middle", () => {
    const [left, middle, right] = [-1, 0, 1].map(bounceAt);
    expect(left.vx).toBeLessThan(-50);
    expect(right.vx).toBeGreaterThan(50);
    expect(Math.abs(middle.vx)).toBeLessThan(15);
    expect(middle.vx).not.toBe(0); // straight up and down would never end
  });

  it("needs two hits for a hard brick", () => {
    const level = { ...brickLevels[0], steel: buildWall(brickLevels[0]).length, extraBalls: 0 };
    const game = new BrickGame(level, dice(1));
    const amount = game.bricks.length;
    const throwAtWall = () => {
      const brick = game.bricks.at(-1)!;
      game.balls = [{ x: brick.x + brick.width / 2, y: brick.y + brick.height + 6, vx: 0, vy: -90 }];
      while (game.balls[0].vy < 0) game.advance(FRAME);
    };
    game.launch();
    throwAtWall();
    expect(game.bricks).toHaveLength(amount);
    throwAtWall();
    expect(game.bricks).toHaveLength(amount - 1);
  });

  it("is gone when nobody moves the paddle, and after three of them the game is over", () => {
    const game = new BrickGame(brickLevels[0], dice(1));
    expect(game.ballsLeft).toBe(BALLS);
    game.movePaddle(0);
    for (let i = 0; i < 600 * 60 && !game.isOver; i++) game.advance(FRAME);
    expect(game).toMatchObject({ phase: "out", ballsLeft: 0 });
  });
});

describe("the levels", () => {
  it.each(brickLevels.map((level, i) => [i, level.plush.name] as const))(
    "can all be won by somebody who is good (%i, %s)",
    (level) => {
      expect(winsOf(level, good)).toBeGreaterThan(0.85);
    },
  );

  it("get harder: a beginner frees the first project more often than the last one", () => {
    expect(winsOf(0, beginner)).toBeGreaterThan(winsOf(brickLevels.length - 1, beginner) + 0.15);
  });
});

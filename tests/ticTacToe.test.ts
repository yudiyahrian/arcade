import { describe, expect, it } from "vitest";
import type { Level } from "@/lib/arcade/opponents";
import { DRAW, LINES, legalMoves, newGame, pickMove, play, type Game } from "@/lib/arcade/ticTacToe";
import { dice, seeds, share } from "./dice";

const anyMove = (game: Game, random: () => number) => {
  const moves = legalMoves(game);
  return moves[Math.floor(random() * moves.length)];
};

/** Who has three in a row? Written again, so that the game doesn't check itself. */
const winnerOf = (cells: number[]) => [1, 2].find((mark) => LINES.some((line) => line.every((i) => cells[i] === mark))) ?? 0;

describe("the rules", () => {
  it("never leave anybody without a move, in 3,000 random games", () => {
    // My first version of the game got stuck in one out of five
    for (const seed of seeds(3000)) {
      const random = dice(seed);
      let game = newGame();
      let moves = 0;
      while (!game.result) {
        const move = anyMove(game, random);
        if (move === undefined) expect.fail(`seed ${seed} is stuck after ${moves} moves`);
        game = play(game, move);
        moves++;
      }
      if (moves > 81) expect.fail(`seed ${seed} took ${moves} moves`);
    }
  });

  it("find the same winners as a second referee", () => {
    for (const seed of seeds(300)) {
      const random = dice(seed);
      let game = newGame();
      while (!game.result) {
        const before = game.boards;
        game = play(game, anyMove(game, random));
        const boards = before.map((owner, board) => {
          const cells = game.squares.slice(board * 9, board * 9 + 9);
          return owner || winnerOf(cells) || (cells.includes(0) ? 0 : DRAW);
        });
        expect(game.boards).toEqual(boards);
      }
      expect(game.result).toBe(winnerOf(game.boards.map((owner) => (owner === DRAW ? -1 : owner))) || DRAW);
    }
  });

  it("send you to the board that belongs to the last square", () => {
    const game = play(newGame(), 4 * 9 + 7);
    expect(new Set(legalMoves(game).map((move) => Math.floor(move / 9)))).toEqual(new Set([7]));
  });

  it("let you play anywhere when that board is finished", () => {
    const boards = [0, 0, DRAW, 1, 0, 0, 0, 0, 0];
    for (const finished of [2, 3]) {
      const game = play({ ...newGame(), boards }, 4 * 9 + finished);
      expect(new Set(legalMoves(game).map((move) => Math.floor(move / 9)))).toEqual(new Set([0, 1, 4, 5, 6, 7, 8]));
    }
  });
});

describe("the computer", () => {
  it("wins when it can", () => {
    const squares = Array(81).fill(0);
    for (const move of [0, 1, 2, 9, 10, 11, 18, 19]) squares[move] = 1;
    const game: Game = { ...newGame(), squares, boards: [1, 1, 0, 0, 0, 0, 0, 0, 0], next: 2 };
    expect(pickMove(game, "normal", () => 0.5)).toBe(20);
    expect(pickMove(game, "hard", () => 0.5)).toBe(20);
  });

  /** How often the first one wins. They take turns with who begins. */
  function duel(first: Level, second: Level, games: number) {
    const results = seeds(games).map((seed) => {
      const random = dice(seed);
      const mark = seed % 2 ? 1 : 2;
      let game = newGame();
      while (!game.result) game = play(game, pickMove(game, game.turn === mark ? first : second, random));
      return game.result === mark;
    });
    return share(results, (won) => won);
  }

  it("plays better on normal than on easy", () => {
    expect(duel("normal", "easy", 60)).toBeGreaterThan(0.75);
  });

  it("plays better on hard than on normal", () => {
    expect(duel("hard", "normal", 6)).toBeGreaterThan(0.6);
  });
});

import { describe, expect, it } from "vitest";
import { quizQuestions } from "@/data/quiz";
import { PER_ROUND, pickRound } from "@/lib/arcade/quiz";
import { dice, seeds } from "./dice";

describe("the Project Quiz", () => {
  it("has four different answers to every question, and one of them is right", () => {
    expect(new Set(quizQuestions.map(({ id }) => id)).size).toBe(quizQuestions.length);
    for (const { answers } of quizQuestions) expect(new Set(answers).size).toBe(4);
    for (const { answers } of seeds(50).flatMap((seed) => pickRound(quizQuestions, [], dice(seed)))) {
      expect(answers.filter((answer) => answer.isRight)).toHaveLength(1);
    }
  });

  it("asks five questions about five projects", () => {
    for (const seed of seeds(200)) {
      const round = pickRound(quizQuestions, [], dice(seed));
      expect(round).toHaveLength(PER_ROUND);
      expect(new Set(round.map(({ project }) => project.href)).size).toBe(PER_ROUND);
    }
  });

  it("doesn't always put the right answer in the same place", () => {
    const places = seeds(100).flatMap((seed) =>
      pickRound(quizQuestions, [], dice(seed)).map(({ answers }) => answers.findIndex((answer) => answer.isRight)),
    );
    for (const place of [0, 1, 2, 3]) expect(places.filter((p) => p === place).length).toBeGreaterThan(80);
  });

  it("asks what still pays a coin first", () => {
    const open = quizQuestions[7].id;
    const answered = quizQuestions.map(({ id }) => id).filter((id) => id !== open);
    for (const seed of seeds(50)) {
      const round = pickRound(quizQuestions, answered, dice(seed));
      expect(round[0].id).toBe(open);
      expect(round).toHaveLength(PER_ROUND); // and it still fills the round
    }
  });
});

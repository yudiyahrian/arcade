import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { arcadeGames, plushies, snacks } from "@/data/arcade";
import { projects } from "@/data/projects";

/** A PNG says in bytes 16 to 19 how wide it is */
const widthOf = (picture: string) => readFileSync(`public/images/arcade/${picture}.png`).readUInt32BE(16);

describe("the arcade", () => {
  it.each(arcadeGames)("has a room and a picture for $title", ({ slug }) => {
    expect(existsSync(`src/app/arcade/${slug}/page.tsx`)).toBe(true);
    expect(widthOf(slug)).toBe(72);
  });

  it("has a plushie for every project, and a drawing for every plushie", () => {
    expect(plushies.map(({ id }) => id).sort()).toEqual(projects.map(({ slug }) => slug).sort());
    expect(widthOf("plushies")).toBe(20 * plushies.length);
  });

  it("has a drawing and at least one project for every snack", () => {
    expect(widthOf("snacks")).toBe(16 * snacks.length);
    for (const { usedIn } of snacks) expect(usedIn).not.toEqual([]);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { coinsLeft, untilNextFalls } from "@/lib/arcade/coins";

const KEY = "yudiya-arcade";

/** The arcade in a browser that has this in its storage. The module remembers things, so every test gets a new one. */
async function visit(stored: string | null, isBlocked = false) {
  const storage = new Map(stored === null ? [] : [[KEY, stored]]);
  const check = () => {
    if (isBlocked) throw new Error("Storage is blocked");
  };
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => (check(), storage.get(key) ?? null),
    setItem: (key: string, value: string) => (check(), storage.set(key, value)),
  });
  return { storage, ...(await import("@/lib/arcade/store")) };
}

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

describe("the purse", () => {
  it("has three coins for a new visitor", async () => {
    const { readSave } = await visit(null);
    expect(readSave().coins).toBe(3);
  });

  it("gives no more than there is", async () => {
    const { readSave, spendCoin, storage } = await visit(null);
    expect([1, 2, 3, 4].map(() => spendCoin())).toEqual([true, true, true, false]);
    expect(readSave().coins).toBe(0);
    expect(JSON.parse(storage.get(KEY)!).coins).toBe(0);
  });

  it("sees what was spent somewhere else", async () => {
    const { addCoins, readSave, storage } = await visit('{"coins":9}');
    expect(readSave().coins).toBe(9);
    storage.set(KEY, '{"coins":2}'); // in another tab
    addCoins(1);
    expect(readSave().coins).toBe(3);
  });

  it("keeps every prize once", async () => {
    const { collect, readSave } = await visit(null);
    expect(collect("plushies", "spart")).toBe(true);
    expect(collect("plushies", "spart")).toBe(false);
    expect(readSave().plushies).toEqual(["spart"]);
  });

  it.each(["{", "[]", '{"coins":-5,"plushies":7}', '{"coins":"many","snacks":[1,2]}'])(
    "starts over when the save is damaged: %s",
    async (stored) => {
      const { readSave } = await visit(stored);
      expect(readSave()).toEqual({ coins: 3, plushies: [], snacks: [], answers: [], record: 0, sound: false });
    },
  );

  it("works in a browser that blocks the storage, until the tab closes", async () => {
    const { addCoins, readSave } = await visit(null, true);
    addCoins(2);
    expect(readSave().coins).toBe(5);
  });
});

describe("the coins in a machine", () => {
  it("fall one after the other, and the last one stays", () => {
    expect([0, 14, 15, 19, 20, 500].map((tries) => coinsLeft(tries, [14, 19]))).toEqual([3, 3, 2, 2, 1, 1]);
  });

  it("show how long the next one stays", () => {
    expect(untilNextFalls(7, [14, 19])).toEqual({ left: 7, share: 0.5 });
    expect(untilNextFalls(20, [14, 19])).toBeNull();
  });
});

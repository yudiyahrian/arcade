import type { Act, Duel } from "@/lib/arcade/duel";

/** Decides what to press, 60 times a second */
export type Duelist = (duel: Duel) => void;

type Way = -1 | 0 | 1;
const sign = (value: number) => Math.sign(value) as Way;

/** What somebody sees who is this many ticks late */
function eyes(late: number) {
  const seen: { gap: number; act: Act; tick: number }[] = [];
  return ({ fighters: [me, other] }: Duel) => {
    seen.push({ gap: Math.abs(other.x - me.x), act: other.act, tick: other.tick });
    return seen.at(-late) ?? { gap: 999, act: "free" as Act, tick: 0 };
  };
}

/**
 * Made-up people who play red. Like real ones, they see everything a moment late,
 * and never press a button twice in exactly the same rhythm.
 */
export const duelists: Record<string, (random: () => number) => Duelist> = {
  /** Runs at the other one and hits the button as fast as possible */
  "button masher": (random) => {
    let wait = 0;
    return (duel) => {
      const [me, other] = duel.fighters;
      duel.steer(0, sign(other.x - me.x));
      if (--wait <= 0) {
        duel.press(0, "attack");
        wait = 9 + Math.floor(random() * 14);
      }
      if (random() < 0.004) duel.press(0, "jump");
    };
  },

  /** Comes closer, swings, waits, swings again */
  beginner: (random) => {
    const look = eyes(18);
    let wait = 0;
    return (duel) => {
      const [me, other] = duel.fighters;
      const { gap } = look(duel);
      duel.steer(0, gap > 85 ? sign(other.x - me.x) : 0);
      if (gap < 108 && --wait <= 0) {
        duel.press(0, "attack");
        wait = 24 + Math.floor(random() * 45);
      }
      if (random() < 0.006) duel.press(0, "jump");
    };
  },

  /** Steps back when a sword comes, and strikes when it has missed */
  "skilled player": (random) => {
    const late = 13;
    const look = eyes(late);
    const before = eyes(late + 7);
    let sawIt = false;
    let wait = 0;
    let retreat = 0;
    return (duel) => {
      const [me, other] = duel.fighters;
      const toward = sign(other.x - me.x);
      const away = sign(me.x - other.x);
      const seen = look(duel);
      const comesCloser = before(duel).gap - seen.gap > 4;
      if (seen.act === "swing" && seen.tick <= 1) sawIt = random() < 0.8;
      const swordIsOut = seen.tick + late < 23;

      if (seen.act === "swing" && swordIsOut && sawIt) {
        duel.steer(0, away);
      } else if (seen.act === "swing" && !swordIsOut && seen.gap < 126) {
        duel.steer(0, toward);
        if (Math.abs(other.x - me.x) < 103) duel.press(0, "attack");
      } else if (seen.gap < 126 && comesCloser && --wait <= 0) {
        duel.press(0, "attack");
        wait = 10 + random() * 20;
      } else if (retreat > 0) {
        retreat--;
        duel.steer(0, away);
      } else {
        duel.steer(0, seen.gap > 120 ? toward : seen.gap < 108 ? away : 0);
        if (seen.gap < 118 && random() < 0.02) {
          duel.press(0, "attack");
          retreat = 20;
        }
      }
    };
  },
};

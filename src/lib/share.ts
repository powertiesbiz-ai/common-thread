/**
 * share.ts — the plain-text result a player can share. Shareability is
 * the point of the daily-game format: same theme for everyone, how
 * fast you found it, a streak, and the door back to the game.
 */
import { shortDate } from "./dates";
import { tierWord, type Tier } from "./game";

export const APP_URL = "https://powerties-common-thread.vercel.app";

export function buildShareText(args: {
  dateKey: string;
  found: boolean;
  calledIn: number | null;
  streak: number;
  tier: Tier;
}): string {
  const { dateKey, found, calledIn, streak, tier } = args;
  const result = found
    ? `called it in ${calledIn}`
    : "the thread got away today";
  return [
    `The Common Thread · ${shortDate(dateKey)} (${tierWord(tier)}) — ${result} · Streak: ${streak}`,
    `Play today's game: ${APP_URL}`,
  ].join("\n");
}

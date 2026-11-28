/**
 * storage.ts — localStorage persistence for the streak state and the
 * in-progress round. Local-first by design: everything lives on the
 * player's device. There is no server and no database of players
 * (Keith's standing rule). Loading normalizes older saves through
 * streak.ts so every consumer sees a full StreakState.
 */
import type { RoundState } from "./game";
import {
  emptyStreakState,
  normalizeStreakState,
  type StreakState,
} from "./streak";

const STORAGE_KEY = "common-thread:v1";
const ROUND_KEY = "common-thread:round:v1";

/**
 * Shared hub streak key. The apps hub serves this game under its own
 * domain path (/games/common-thread) via a rewrite, so when the game
 * runs on the hub origin this key sits in the hub's localStorage and
 * the hub page can read it to show the streak under the app's card
 * link. Written on every state save, alongside the game's own record.
 * Harmless on the game's own origin (nothing reads it there).
 */
export const SHARED_STREAK_KEY = "powerties-games:streak:common-thread";

export interface SharedStreak {
  current: number;
  best: number;
  lastPlayed: string | null;
}

export function sharedStreakOf(state: StreakState): SharedStreak {
  return {
    current: state.currentStreak,
    best: state.bestStreak,
    lastPlayed: state.lastPlayedDate ?? state.playedDate ?? null,
  };
}

export function loadStreakState(): StreakState {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return emptyStreakState();
    const parsed = JSON.parse(raw) as Partial<StreakState>;
    return normalizeStreakState(parsed);
  } catch {
    return emptyStreakState();
  }
}

export function saveStreakState(state: StreakState): void {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable (private mode, etc.) — the game still plays;
    // the streak simply doesn't persist.
  }
  try {
    globalThis.localStorage?.setItem(
      SHARED_STREAK_KEY,
      JSON.stringify(sharedStreakOf(state)),
    );
  } catch {
    // Same story for the shared hub copy — never block the game on it.
  }
}

/**
 * The saved round for `dateKey`, or null. A round belongs to its day:
 * yesterday's unfinished round never leaks into today.
 */
export function loadRound(dateKey: string): RoundState | null {
  try {
    const raw = globalThis.localStorage?.getItem(ROUND_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RoundState;
    if (parsed.dateKey !== dateKey) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveRound(round: RoundState): void {
  try {
    globalThis.localStorage?.setItem(ROUND_KEY, JSON.stringify(round));
  } catch {
    // The round simply won't resume after a reload.
  }
}

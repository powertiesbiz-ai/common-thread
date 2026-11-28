/**
 * game.ts — the Common Thread daily game.
 *
 * One hidden theme, five clue words. Word 1 is on the table; the
 * player asks for one more word or calls the theme from four options
 * (the real theme plus three decoys). A wrong call forces the next
 * word onto the table before guessing again. The score is how few
 * words it took: called it in 1 to 5. If all five words are out and
 * the call is still wrong, the round ends "not found," the theme is
 * revealed, and the day still counts as played (the no-lose rule
 * shared by all the PowerTies daily games). The theme is never
 * displayed during play — it has to be found.
 *
 * DEALING (deterministic, client-side, no server):
 *  - Seasonal sets take priority inside their window (holidays are
 *    deliberately obvious Easy days).
 *  - Otherwise the day's tier comes from the block schedule shared
 *    with Balance the Books (20-day blocks, 6 Easy / 9 Standard /
 *    5 Hard, shuffled by seed, never three Hard in a row).
 *  - Within a tier, sets deal in a seeded NO-REPEAT rotation across
 *    the whole active bank (see bank.ts, the yearly freshness rule):
 *    a set cannot come up again until every set in its tier's pool
 *    has been dealt. When a pool runs out, a fresh cycle starts with
 *    a new shuffle.
 */
import { addDays } from "./dates";
import { hashString, mulberry32, shuffled } from "./prng";
import {
  ACTIVE_SEASON,
  THEME_BANK,
  type ThemeSet,
  type Tier,
} from "./bank";

export type { Tier } from "./bank";

/* ── The tier schedule (the Balance the Books block system) ───────── */

const SCHEDULE_EPOCH = "2025-01-01";
const BLOCK_DAYS = 20;
const BLOCK_MIX: readonly Tier[] = [
  ...Array<Tier>(6).fill("easy"),
  ...Array<Tier>(9).fill("standard"),
  ...Array<Tier>(5).fill("hard"),
];

/**
 * A known-good block used only if repair ever failed to converge:
 * exact mix, no Hard run longer than one, safe against any neighbour.
 */
const CANONICAL_BLOCK: readonly Tier[] = [
  "easy", "standard", "hard", "standard", "easy",
  "standard", "hard", "standard", "standard", "easy",
  "hard", "standard", "easy", "standard", "hard",
  "standard", "easy", "standard", "easy", "hard",
];

/** Whole days from an epoch date key to a date key (UTC math). */
function daysBetween(fromKey: string, toKey: string): number {
  const parse = (key: string) => {
    const [y, m, d] = key.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((parse(toKey) - parse(fromKey)) / 86_400_000);
}

/** Total "excess" Hard days in runs of 3+: sum of (runLength − 2). */
function hardExcess(seq: readonly Tier[]): number {
  let excess = 0;
  let run = 0;
  for (const t of seq) {
    run = t === "hard" ? run + 1 : 0;
    if (run > 2) excess += 1;
  }
  return excess;
}

/**
 * Repair a shuffled block so no three Hard days run in a row. The
 * previous block's last two days are fixed context on the left; only
 * this block's own days move. Each accepted swap strictly lowers the
 * total Hard-run excess, so the loop terminates.
 */
function repairBlock(block: Tier[], context: readonly Tier[]): Tier[] {
  const ctx = context.slice(-2);
  const out = [...block];
  for (let step = 0; step < 100; step++) {
    const ext: Tier[] = [...ctx, ...out];
    if (hardExcess(ext) === 0) return out;
    const before = hardExcess(ext);
    let swapped = false;
    let runStart = -1;
    let run = 0;
    let runEnd = -1;
    for (let i = 0; i < ext.length; i++) {
      if (ext[i] === "hard") {
        if (run === 0) runStart = i;
        run++;
        if (run >= 3) {
          runEnd = i;
          break;
        }
      } else {
        run = 0;
      }
    }
    if (runEnd < ctx.length) return [...CANONICAL_BLOCK]; // unreachable: context ≤ 2
    for (let j = ctx.length; j < ext.length; j++) {
      if (ext[j] === "hard" || (j >= runStart && j <= runEnd)) continue;
      const trial = [...ext];
      trial[runEnd] = ext[j];
      trial[j] = "hard";
      if (hardExcess(trial) < before) {
        out[runEnd - ctx.length] = ext[j];
        out[j - ctx.length] = "hard";
        swapped = true;
        break;
      }
    }
    if (!swapped) return [...CANONICAL_BLOCK];
  }
  return [...CANONICAL_BLOCK];
}

const blockCache: Tier[][] = [];

function blockSequence(blockIdx: number): Tier[] {
  for (let b = blockCache.length; b <= blockIdx; b++) {
    const rng = mulberry32(hashString(`common-thread:schedule:${b}`));
    const raw = shuffled(rng, BLOCK_MIX);
    const prev = b > 0 ? blockCache[b - 1] : [];
    blockCache.push(repairBlock(raw, prev.slice(-2)));
  }
  return blockCache[blockIdx];
}

/** The difficulty tier the schedule assigns a date — same for every player. */
export function tierForDate(dateKey: string): Tier {
  const idx = daysBetween(SCHEDULE_EPOCH, dateKey);
  if (idx < 0) return "standard";
  const block = Math.floor(idx / BLOCK_DAYS);
  return blockSequence(block)[idx - block * BLOCK_DAYS];
}

/** "Easy" / "Standard" / "Hard" — the word used in the share line. */
export function tierWord(tier: Tier): string {
  return tier === "easy" ? "Easy" : tier === "hard" ? "Hard" : "Standard";
}

/** The label shown on the game screen. */
export function tierHeadline(tier: Tier, seasonal: boolean): string {
  if (seasonal) return "Today: a holiday treat";
  return tier === "easy"
    ? "Today: an easy one"
    : tier === "hard"
      ? "Today: a hard one"
      : "Today: standard";
}

/* ── The active bank ──────────────────────────────────────────────── */

/** The active season's sets, computed once (the bank is static data). */
const ACTIVE_BANK: ThemeSet[] = THEME_BANK.filter(
  (s) => s.season === ACTIVE_SEASON,
);

/** The sets the game can deal right now: the active season only. */
export function activeBank(): ThemeSet[] {
  return ACTIVE_BANK;
}

function monthDayOf(dateKey: string): string {
  return dateKey.slice(5); // "MM-DD"
}

/** True when a date key's MM-DD falls inside a set's window (inclusive). */
function inWindow(dateKey: string, set: ThemeSet): boolean {
  if (!set.window) return false;
  const md = monthDayOf(dateKey);
  return md >= set.window.start && md <= set.window.end;
}

/** True when the date falls in any active seasonal window. */
export function isSeasonalDay(dateKey: string): boolean {
  return activeBank().some(
    (s) => s.category === "seasonal" && inWindow(dateKey, s),
  );
}

/**
 * The seasonal set for a date, or null outside every window. When a
 * window holds several sets (Christmas has two), the day's position
 * inside the window picks which one; different windows never overlap
 * in the v1 bank, but if they ever did, the pick is still seeded and
 * stable for the date.
 */
export function seasonalSetForDate(dateKey: string): ThemeSet | null {
  const hits = activeBank().filter(
    (s) => s.category === "seasonal" && inWindow(dateKey, s),
  );
  if (hits.length === 0) return null;
  const labels = [...new Set(hits.map((s) => s.window!.label))].sort();
  const label =
    labels.length === 1
      ? labels[0]
      : labels[
          Math.floor(
            mulberry32(hashString(`common-thread:seasonal:${dateKey}`))() *
              labels.length,
          )
        ];
  const group = hits
    .filter((s) => s.window!.label === label)
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  if (group.length === 1) return group[0];
  const year = dateKey.slice(0, 4);
  const offset = daysBetween(`${year}-${group[0].window!.start}`, dateKey);
  return group[Math.abs(offset) % group.length];
}

/* ── The no-repeat rotation ───────────────────────────────────────── */

/** Rotation epoch: the count of tier days starts here. */
const ROTATION_EPOCH = "2026-01-01";

function byId(a: ThemeSet, b: ThemeSet): number {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** The active, non-seasonal pool for a tier, in a stable order. */
export function tierPool(tier: Tier): ThemeSet[] {
  return activeBank()
    .filter((s) => s.category !== "seasonal" && s.tier === tier)
    .sort(byId);
}

/**
 * One cycle of a tier's rotation: a seeded shuffle of the whole pool.
 * Cycles after the first avoid opening with the set the previous
 * cycle closed on, so even the cycle boundary never deals an
 * immediate repeat (pools with more than one set).
 */
function cyclePermutation(tier: Tier, cycle: number): ThemeSet[] {
  const pool = tierPool(tier);
  if (pool.length <= 1) return pool;
  const rng = mulberry32(
    hashString(`common-thread:rotation:${ACTIVE_SEASON}:${tier}:${cycle}`),
  );
  const perm = shuffled(rng, pool);
  if (cycle > 0) {
    const prevLast = cyclePermutation(tier, cycle - 1)[pool.length - 1];
    if (perm[0].id === prevLast.id) {
      [perm[0], perm[1]] = [perm[1], perm[0]];
    }
  }
  return perm;
}

/**
 * How many days of `tier` were dealt before `dateKey`, counting from
 * the rotation epoch and skipping seasonal days (seasonal days deal
 * from their own windows and never consume a rotation slot).
 */
function tierDayIndex(dateKey: string, tier: Tier): number {
  let count = 0;
  let cursor = ROTATION_EPOCH;
  while (cursor < dateKey) {
    if (!isSeasonalDay(cursor) && tierForDate(cursor) === tier) count++;
    cursor = addDays(cursor, 1);
  }
  return count;
}

export interface Dealt {
  set: ThemeSet;
  /** The tier the round plays at (a seasonal set plays as its own tier). */
  tier: Tier;
  seasonal: boolean;
}

/**
 * The set dealt for a date key. Deterministic: the same date always
 * deals the same set, for every player, with no server.
 */
export function dealForDate(dateKey: string): Dealt {
  const seasonal = seasonalSetForDate(dateKey);
  if (seasonal) return { set: seasonal, tier: seasonal.tier, seasonal: true };
  const tier = tierForDate(dateKey);
  const pool = tierPool(tier);
  if (pool.length === 0) {
    // A tier with no sets in the active bank: fall back to any
    // non-seasonal set so the day still plays. Not reachable with
    // the v1 bank (every tier is stocked); a guard, not a path.
    const any = activeBank().filter((s) => s.category !== "seasonal").sort(byId);
    return { set: any[0], tier, seasonal: false };
  }
  const k = tierDayIndex(dateKey, tier);
  const cycle = Math.floor(k / pool.length);
  const set = cyclePermutation(tier, cycle)[k % pool.length];
  return { set, tier, seasonal: false };
}

/* ── The round state machine ──────────────────────────────────────── */

export type RoundStatus = "playing" | "found" | "notfound";

export interface RoundState {
  dateKey: string;
  setId: string;
  /** The hidden theme. Internal until the round ends; the UI must
   *  never render it while status is "playing". */
  theme: string;
  tier: Tier;
  seasonal: boolean;
  /** The five clue words, hardest hint first. */
  words: readonly string[];
  /** The four guess options (theme + decoys) in their seeded order. */
  options: readonly string[];
  /** How many clue words are on the table, 1..5. */
  revealed: number;
  /** Theme options already called wrong this round. */
  wrongPicks: readonly string[];
  status: RoundStatus;
  /** Words on the table when the theme was called, or null. */
  calledIn: number | null;
}

/** Start the round for a date key. Deterministic for the date. */
export function startRound(dateKey: string): RoundState {
  const { set, tier, seasonal } = dealForDate(dateKey);
  const rng = mulberry32(
    hashString(`common-thread:options:${dateKey}:${set.id}`),
  );
  return {
    dateKey,
    setId: set.id,
    theme: set.theme,
    tier,
    seasonal,
    words: set.words,
    options: shuffled(rng, [set.theme, ...set.decoys]),
    revealed: 1,
    wrongPicks: [],
    status: "playing",
    calledIn: null,
  };
}

/** Put one more clue word on the table. A no-op at five words. */
export function revealMore(state: RoundState): RoundState {
  if (state.status !== "playing" || state.revealed >= 5) return state;
  return { ...state, revealed: state.revealed + 1 };
}

/**
 * Call a theme. A correct call ends the round as found, scored by
 * the words on the table. A wrong call is recorded, and it forces
 * the next word onto the table before another call can be made; a
 * wrong call with all five words already out ends the round as not
 * found (the theme is then revealed, and the day still counts).
 */
export function guessTheme(state: RoundState, pick: string): RoundState {
  if (state.status !== "playing") return state;
  if (!state.options.includes(pick)) return state;
  if (state.wrongPicks.includes(pick)) return state;
  if (pick === state.theme) {
    return { ...state, status: "found", calledIn: state.revealed };
  }
  const wrongPicks = [...state.wrongPicks, pick];
  if (state.revealed >= 5) {
    return { ...state, wrongPicks, status: "notfound" };
  }
  return { ...state, wrongPicks, revealed: state.revealed + 1 };
}

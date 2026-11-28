#!/usr/bin/env node
/**
 * common-thread.test.mjs — the v1 test plan, run against the app's
 * real lib code (src/lib), staged and bundled with esbuild, executed
 * under node. Prints PASS/FAIL per assertion and exits non-zero on
 * any failure.
 *
 * Coverage:
 *  - Bank integrity: size, unique ids, five unique words and three
 *    unique decoys per set, valid tiers/tags, the season field on
 *    every set, category counts (business the majority), non-seasonal
 *    tier pool sizes, seasonal windows, no em dashes in bank copy.
 *  - Tier schedule: deterministic, distribution near the 30/45/25
 *    mix across a year, never three Hard days in a row.
 *  - Dealing: deterministic; each seasonal set deals on its one
 *    designated day (Christmas, Thanksgiving, Tax Day, Independence
 *    Day, New Year) and no set deals on two consecutive days; dealt
 *    sets match the day's tier on other days; the no-repeat rotation
 *    deals a
 *    tier's whole pool before any set repeats.
 *  - Round state machine: word 1 on the table; reveal up to five;
 *    a wrong call forces the next word; a wrong call at five words
 *    ends the round not found (and the theme is revealed); a correct
 *    call scores the words on the table; calls after the round ends
 *    are no-ops; the day's real round can be played to a correct call.
 *  - Streak logic: found AND not-found plays both count; same-day
 *    re-play never double-counts; next-day extension; miss-a-day
 *    break; display liveness; best kept.
 *  - Lockout (once-per-day rule): unlock = later of next day's start
 *    and completion + 12h; locked/open availability across the
 *    boundary; migration of pre-rule saved states; countdown
 *    formatting; the lockout never breaks a streak by itself.
 *  - Shared hub key: every save also writes
 *    powerties-games:streak:common-thread in the hub's shape.
 *  - Round persistence: the saved round round-trips; yesterday's
 *    round never loads for today.
 *  - Share text: the exact published formats, found and not found.
 *  - Explore button (source-level, App.tsx/game.css): the
 *    explore-other-apps affordance is a button-styled link to the
 *    hub, it is the LAST element of both end-state panels (results
 *    banner, after the Daily Dose door; locked come-back panel),
 *    and no text-link invite survives anywhere.
 *
 * Usage: node tests/common-thread.test.mjs   (from the app root)
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const staging = join(here, ".staging");
const esbuildBin = join(root, "node_modules", ".bin", "esbuild");

rmSync(staging, { recursive: true, force: true });
mkdirSync(join(staging, "lib"), { recursive: true });
for (const f of ["prng.ts", "dates.ts", "bank.ts", "game.ts", "streak.ts", "share.ts", "storage.ts"]) {
  cpSync(join(root, "src", "lib", f), join(staging, "lib", f));
}

const driver = `
import assert from "node:assert/strict";
import { addDays, startOfDayMs } from "./lib/dates";
import { ACTIVE_SEASON, THEME_BANK } from "./lib/bank";
import {
  dealForDate, tierForDate, tierWord, tierPool, isSeasonalDay,
  seasonalSetForDate, startRound, revealMore, guessTheme,
} from "./lib/game";
import {
  emptyStreakState, recordPlay, isPlayedToday, streakForDisplay,
  computeUnlockAt, isLockedOut, roundAvailability, formatCountdown,
  normalizeStreakState,
} from "./lib/streak";
import { buildShareText } from "./lib/share";
import {
  loadStreakState, saveStreakState, SHARED_STREAK_KEY,
  loadRound, saveRound,
} from "./lib/storage";

let passed = 0;
const failures: string[] = [];
function check(name: string, fn: () => void) {
  try { fn(); passed++; console.log("PASS", name); }
  catch (err) { failures.push(name); console.log("FAIL", name, String(err)); }
}

const yearKeys: string[] = [];
for (let i = 0; i < 365; i++) yearKeys.push(addDays("2026-01-01", i));

// ── Bank integrity ────────────────────────────────────────────────────
check("bank: at least 90 sets (v1 ships 120)", () => {
  assert.ok(THEME_BANK.length >= 90, "only " + THEME_BANK.length);
  assert.equal(THEME_BANK.length, 120);
});

check("bank: ids are unique", () => {
  const ids = new Set(THEME_BANK.map((s) => s.id));
  assert.equal(ids.size, THEME_BANK.length);
});

check("bank: every set has 5 unique words and 3 unique decoys apart from the theme", () => {
  for (const s of THEME_BANK) {
    assert.equal(s.words.length, 5, s.id);
    const words = new Set(s.words.map((w) => w.toLowerCase()));
    assert.equal(words.size, 5, s.id + " has a repeated word");
    assert.equal(s.decoys.length, 3, s.id);
    const decoys = new Set(s.decoys.map((d) => d.toLowerCase()));
    assert.equal(decoys.size, 3, s.id + " has a repeated decoy");
    assert.ok(!decoys.has(s.theme.toLowerCase()), s.id + " decoy equals theme");
  }
});

check("bank: every set carries a valid tier, tags, and the active season", () => {
  assert.equal(ACTIVE_SEASON, 2026);
  for (const s of THEME_BANK) {
    assert.ok(["easy", "standard", "hard"].includes(s.tier), s.id);
    assert.ok(s.tags.length >= 1, s.id + " has no tags");
    assert.equal(s.season, ACTIVE_SEASON, s.id + " season is not the active one");
    assert.ok(["business", "general", "seasonal"].includes(s.category), s.id);
  }
});

check("bank: category counts — business is the majority", () => {
  const counts = { business: 0, general: 0, seasonal: 0 };
  for (const s of THEME_BANK) counts[s.category]++;
  assert.equal(counts.business, 76);
  assert.equal(counts.general, 32);
  assert.equal(counts.seasonal, 12);
  assert.ok(counts.business > THEME_BANK.length / 2, "business is not the majority");
});

check("bank: non-seasonal tier pools are stocked 33 / 48 / 27", () => {
  assert.equal(tierPool("easy").length, 33);
  assert.equal(tierPool("standard").length, 48);
  assert.equal(tierPool("hard").length, 27);
});

check("bank: every seasonal set is Easy and carries a valid window", () => {
  const md = /^\\d{2}-\\d{2}$/;
  for (const s of THEME_BANK.filter((x) => x.category === "seasonal")) {
    assert.equal(s.tier, "easy", s.id);
    assert.ok(s.window, s.id + " has no window");
    assert.ok(md.test(s.window.start) && md.test(s.window.end), s.id);
    assert.ok(s.window.start <= s.window.end, s.id + " window wraps the year");
    assert.ok(md.test(s.window.day), s.id + " day is not MM-DD");
    assert.ok(s.window.start <= s.window.day && s.window.day <= s.window.end,
      s.id + " designated day falls outside its window");
    assert.ok(s.window.label.length > 0, s.id);
  }
  const ctDays = THEME_BANK.filter((x) => x.category === "seasonal").map((s) => s.window.day);
  assert.equal(new Set(ctDays).size, ctDays.length, "two seasonal sets share a designated day");
  for (const s of THEME_BANK.filter((x) => x.category !== "seasonal")) {
    assert.equal(s.window, undefined, s.id + " non-seasonal set has a window");
  }
});

check("bank: no em dashes or en dashes anywhere in bank copy", () => {
  for (const s of THEME_BANK) {
    const all = [s.theme, ...s.words, ...s.decoys, ...s.tags].join(" ");
    assert.ok(!all.includes("—"), s.id + " has an em dash");
    assert.ok(!all.includes("–"), s.id + " has an en dash");
  }
});

// ── Tier schedule ─────────────────────────────────────────────────────
check("schedule: tier is deterministic and not a weekday pattern", () => {
  for (const key of ["2026-11-27", "2026-11-28", "2027-02-14", "2026-12-25"]) {
    assert.equal(tierForDate(key), tierForDate(key), key);
  }
  const mondays = yearKeys.filter((k) => {
    const [y, m, d] = k.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 1;
  });
  const mondayTiers = new Set(mondays.map((k) => tierForDate(k)));
  assert.ok(mondayTiers.size > 1, "all Mondays share one tier — weekday pattern");
});

check("schedule: year mix lands near 30% Easy / 45% Standard / 25% Hard", () => {
  const counts = { easy: 0, standard: 0, hard: 0 };
  for (const key of yearKeys) counts[tierForDate(key)]++;
  assert.ok(counts.easy >= 95 && counts.easy <= 125, "easy=" + counts.easy);
  assert.ok(counts.standard >= 150 && counts.standard <= 180, "standard=" + counts.standard);
  assert.ok(counts.hard >= 75 && counts.hard <= 105, "hard=" + counts.hard);
});

check("schedule: never three Hard days in a row", () => {
  let run = 0;
  for (let i = 0; i < 400; i++) {
    const key = addDays("2026-01-01", i);
    run = tierForDate(key) === "hard" ? run + 1 : 0;
    assert.ok(run <= 2, "three Hard days ending at " + key);
  }
});

// ── Dealing ───────────────────────────────────────────────────────────
check("dealing: deterministic — same date, same set and same round", () => {
  for (const key of ["2026-03-03", "2026-11-28", "2027-02-14", "2026-06-15"]) {
    assert.deepEqual(dealForDate(key), dealForDate(key), key);
    assert.deepEqual(startRound(key), startRound(key), key + " round differs");
  }
});

check("dealing: outside windows, the dealt set matches the day's tier and is in the active bank", () => {
  const activeIds = new Set(THEME_BANK.filter((s) => s.season === ACTIVE_SEASON).map((s) => s.id));
  for (const key of yearKeys) {
    const dealt = dealForDate(key);
    assert.ok(activeIds.has(dealt.set.id), key + " dealt an inactive set");
    if (!dealt.seasonal) {
      assert.equal(dealt.set.tier, tierForDate(key), key + " tier mismatch");
      assert.equal(dealt.tier, tierForDate(key), key);
      assert.notEqual(dealt.set.category, "seasonal", key + " dealt seasonal off-window");
    }
  }
});

check("dealing: a seasonal set deals on its one designated day, and only that day", () => {
  // Christmas: set A deals Dec 25, set B deals Dec 26, and Dec 24 is
  // a plain rotation day even though it sits inside the window.
  assert.equal(seasonalSetForDate("2026-12-25")!.id, "sea-christmas-a");
  assert.equal(seasonalSetForDate("2026-12-26")!.id, "sea-christmas-b");
  assert.equal(dealForDate("2026-12-25").seasonal, true);
  assert.equal(dealForDate("2026-12-26").seasonal, true);
  assert.equal(seasonalSetForDate("2026-12-24"), null, "Dec 24 is in the window but is no set's day");
  assert.equal(dealForDate("2026-12-24").seasonal, false);
  // Thanksgiving: the one set deals on Nov 26 only, never across the
  // whole window (the repeat Keith played on Nov 27 and 28, 2026).
  assert.equal(seasonalSetForDate("2026-11-26")!.id, "sea-thanksgiving");
  for (const key of ["2026-11-25", "2026-11-27", "2026-11-28"]) {
    assert.equal(seasonalSetForDate(key), null, key + " is in the Thanksgiving window but is not its day");
    assert.equal(isSeasonalDay(key), false, key);
    assert.equal(dealForDate(key).seasonal, false, key);
  }
  // Single-set holidays land on their days; other in-window days are plain.
  assert.equal(seasonalSetForDate("2026-04-15")!.window.label, "Tax Day");
  assert.equal(seasonalSetForDate("2026-04-13"), null);
  assert.equal(seasonalSetForDate("2026-04-14"), null);
  assert.equal(seasonalSetForDate("2026-07-04")!.window.label, "Independence Day");
  assert.equal(seasonalSetForDate("2026-01-01")!.window.label, "New Year");
  assert.equal(seasonalSetForDate("2026-10-31")!.window.label, "Halloween");
  assert.equal(seasonalSetForDate("2026-12-20"), null, "Dec 20 is outside every window");
  assert.equal(isSeasonalDay("2026-12-20"), false);
  assert.equal(isSeasonalDay("2026-12-25"), true);
});

check("dealing: no set deals on two consecutive days across 2026 and 2027", () => {
  let prev = dealForDate("2026-01-01").set.id;
  for (let i = 1; i < 730; i++) {
    const key = addDays("2026-01-01", i);
    const id = dealForDate(key).set.id;
    assert.notEqual(id, prev, key + " dealt the same set as the day before");
    prev = id;
  }
});

check("dealing: every seasonal set deals exactly once a year, on its designated day", () => {
  for (const year of ["2026", "2027"]) {
    const counts = new Map<string, number>();
    for (let i = 0; i < 365; i++) {
      const dealt = dealForDate(addDays(year + "-01-01", i));
      if (dealt.seasonal) counts.set(dealt.set.id, (counts.get(dealt.set.id) ?? 0) + 1);
    }
    for (const s of THEME_BANK.filter((x) => x.category === "seasonal" && x.season === ACTIVE_SEASON)) {
      assert.equal(counts.get(s.id) ?? 0, 1, year + ": " + s.id + " did not deal exactly once");
      assert.equal(seasonalSetForDate(year + "-" + s.window.day)!.id, s.id,
        year + ": " + s.id + " is not the set dealt on its designated day");
    }
  }
});

check("dealing: no-repeat rotation — a tier's whole pool deals before any set repeats", () => {
  const dealtByTier: Record<string, string[]> = { easy: [], standard: [], hard: [] };
  for (let i = 0; i < 400; i++) {
    const key = addDays("2026-01-01", i);
    const dealt = dealForDate(key);
    if (dealt.seasonal) continue;
    dealtByTier[dealt.tier].push(dealt.set.id);
  }
  for (const tier of ["easy", "standard", "hard"] as const) {
    const poolSize = tierPool(tier).length;
    const firstCycle = dealtByTier[tier].slice(0, poolSize);
    assert.equal(new Set(firstCycle).size, poolSize,
      tier + " repeated inside its first cycle of " + poolSize);
    // The next cycle also deals the whole pool (a fresh shuffle of it).
    const secondCycle = dealtByTier[tier].slice(poolSize, poolSize * 2);
    assert.equal(new Set(secondCycle).size, poolSize,
      tier + " repeated inside its second cycle");
    assert.deepEqual(new Set(secondCycle), new Set(firstCycle),
      tier + " second cycle is not the same pool");
  }
});

check("dealing: the v1 bank deals over 100 unique days before the first repeat", () => {
  const seen = new Set<string>();
  let firstRepeatDay = -1;
  for (let i = 0; i < 400; i++) {
    const key = addDays("2026-01-01", i);
    const dealt = dealForDate(key);
    if (dealt.seasonal) continue;
    if (seen.has(dealt.set.id)) { firstRepeatDay = i + 1; break; }
    seen.add(dealt.set.id);
  }
  console.log("  first repeat on walk day:", firstRepeatDay, "after", seen.size, "unique sets");
  assert.ok(firstRepeatDay > 100, "first repeat came on day " + firstRepeatDay);
});

// ── Round state machine ───────────────────────────────────────────────
const RK = "2026-03-03"; // an ordinary, non-seasonal day
check("round: starts with one word on the table and four options", () => {
  const r = startRound(RK);
  assert.equal(r.status, "playing");
  assert.equal(r.revealed, 1);
  assert.equal(r.words.length, 5);
  assert.equal(r.options.length, 4);
  assert.equal(new Set(r.options).size, 4, "options repeat");
  assert.equal(r.options.filter((o) => o === r.theme).length, 1, "theme not exactly once");
  assert.deepEqual(r.wrongPicks, []);
  assert.equal(r.calledIn, null);
});

check("round: reveal puts one more word on the table, up to five", () => {
  let r = startRound(RK);
  r = revealMore(r); assert.equal(r.revealed, 2);
  r = revealMore(r); r = revealMore(r); r = revealMore(r);
  assert.equal(r.revealed, 5);
  const stuck = revealMore(r);
  assert.equal(stuck.revealed, 5, "a sixth word appeared");
  assert.equal(stuck, r, "reveal at five should be a no-op");
});

check("round: a correct call scores the words on the table", () => {
  let r = startRound(RK);
  const inOne = guessTheme(r, r.theme);
  assert.equal(inOne.status, "found");
  assert.equal(inOne.calledIn, 1);
  r = revealMore(revealMore(r));
  const inThree = guessTheme(r, r.theme);
  assert.equal(inThree.status, "found");
  assert.equal(inThree.calledIn, 3);
});

check("round: a wrong call forces the next word onto the table", () => {
  let r = startRound(RK);
  const decoy = r.options.find((o) => o !== r.theme)!;
  r = guessTheme(r, decoy);
  assert.equal(r.status, "playing");
  assert.equal(r.revealed, 2, "the wrong call did not force a reveal");
  assert.deepEqual(r.wrongPicks, [decoy]);
  const again = guessTheme(r, decoy);
  assert.equal(again, r, "calling the same wrong theme twice is not a no-op");
});

check("round: a wrong call at five words ends the round not found, theme revealed by state", () => {
  let r = startRound(RK);
  r = revealMore(revealMore(revealMore(revealMore(r))));
  assert.equal(r.revealed, 5);
  const decoy = r.options.find((o) => o !== r.theme)!;
  r = guessTheme(r, decoy);
  assert.equal(r.status, "notfound");
  assert.equal(r.calledIn, null);
  assert.ok(r.theme.length > 0, "the theme must be readable once the round ends");
  const after = guessTheme(r, r.theme);
  assert.equal(after, r, "calls after the round ends are not no-ops");
});

check("round: burning all three decoys leaves only the theme to call", () => {
  let r = startRound(RK);
  for (const decoy of r.options.filter((o) => o !== r.theme)) {
    r = guessTheme(r, decoy);
  }
  assert.equal(r.status, "playing");
  assert.equal(r.revealed, 4, "three wrong calls should force three reveals");
  r = guessTheme(r, r.theme);
  assert.equal(r.status, "found");
  assert.equal(r.calledIn, 4);
});

check("round: today's real round can be played through the lib to a correct call", () => {
  let r = startRound("2026-11-28");
  assert.equal(r.status, "playing");
  r = guessTheme(r, r.theme);
  assert.equal(r.status, "found");
  assert.equal(r.calledIn, 1);
});

// ── Streak logic ──────────────────────────────────────────────────────
const D = "2026-11-27";
check("streak: first play starts at 1 — found or not found, the day counts", () => {
  const found = recordPlay(emptyStreakState(), D, { found: true, calledIn: 3 });
  assert.equal(found.currentStreak, 1);
  assert.equal(found.bestStreak, 1);
  assert.ok(isPlayedToday(found, D));
  assert.equal(found.lastFound, true);
  assert.equal(found.lastCalledIn, 3);
  const missed = recordPlay(emptyStreakState(), D, { found: false, calledIn: null });
  assert.equal(missed.currentStreak, 1, "a not-found day does not count");
  assert.equal(missed.lastFound, false);
  assert.equal(missed.lastCalledIn, null);
});

check("streak: same-day re-play does not double count or rewrite the result", () => {
  const s1 = recordPlay(emptyStreakState(), D, { found: true, calledIn: 3 });
  const s2 = recordPlay(s1, D, { found: false, calledIn: null });
  assert.equal(s2, s1, "the day's first result stands");
});

check("streak: next-day play extends the streak; a missed day breaks it, best kept", () => {
  let s = recordPlay(emptyStreakState(), D, { found: true, calledIn: 2 });
  s = recordPlay(s, addDays(D, 1), { found: false, calledIn: null });
  assert.equal(s.currentStreak, 2);
  s = recordPlay(s, addDays(D, 2), { found: true, calledIn: 5 });
  assert.equal(s.currentStreak, 3);
  s = recordPlay(s, addDays(D, 4), { found: true, calledIn: 1 }); // skipped D+3
  assert.equal(s.currentStreak, 1, "streak restarts at 1");
  assert.equal(s.bestStreak, 3, "best survives the break");
});

check("streak: display is alive today and yesterday, dead after a missed day", () => {
  const s = recordPlay(emptyStreakState(), D, { found: true, calledIn: 3 });
  assert.equal(streakForDisplay(s, D), 1);
  assert.equal(streakForDisplay(s, addDays(D, 1)), 1);
  assert.equal(streakForDisplay(s, addDays(D, 2)), 0);
  assert.equal(streakForDisplay(emptyStreakState(), D), 0);
});

// ── Lockout: once-per-day rule ────────────────────────────────────────
const at = (dayOffset: number, h: number, m = 0) =>
  new Date(2026, 10, 27 + dayOffset, h, m, 0).getTime();

check("lockout: completion at 07:00 unlocks at the next day's start", () => {
  assert.equal(computeUnlockAt(D, at(0, 7)), at(1, 0));
  assert.equal(computeUnlockAt(D, at(0, 7)), startOfDayMs(addDays(D, 1)));
});

check("lockout: completion at 14:00 unlocks 12 hours later, at 02:00", () => {
  assert.equal(computeUnlockAt(D, at(0, 14)), at(1, 2));
});

check("lockout: completion at 23:30 unlocks at 11:30 the next day", () => {
  assert.equal(computeUnlockAt(D, at(0, 23, 30)), at(1, 11, 30));
});

check("lockout: unknown completion time falls back to the next day's start", () => {
  assert.equal(computeUnlockAt(D, null), startOfDayMs(addDays(D, 1)));
});

check("lockout: recordPlay persists the unlock; availability flips at the moment", () => {
  const s = recordPlay(emptyStreakState(), D, { found: true, calledIn: 3 }, at(0, 14));
  assert.equal(s.lastPlayAt, at(0, 14));
  assert.equal(s.nextUnlockAt, at(1, 2));
  assert.ok(isLockedOut(s, at(1, 1, 59)));
  assert.ok(!isLockedOut(s, at(1, 2)), "open exactly at the unlock moment");
  assert.equal(roundAvailability(s, D, at(0, 15)), "played");
  assert.equal(roundAvailability(s, addDays(D, 1), at(1, 1)), "locked");
  assert.equal(roundAvailability(s, addDays(D, 1), at(1, 2)), "open");
  assert.equal(roundAvailability(emptyStreakState(), D, at(0, 9)), "open");
});

check("lockout: migration of a pre-rule saved state (no completion time recorded)", () => {
  const s = normalizeStreakState({
    lastPlayedDate: D, currentStreak: 2, bestStreak: 3,
    playedDate: D, lastFound: true, lastCalledIn: 4,
  });
  assert.equal(s.currentStreak, 2);
  assert.equal(s.bestStreak, 3);
  assert.equal(s.lastCalledIn, 4);
  assert.equal(s.lastPlayAt, null);
  assert.equal(s.nextUnlockAt, startOfDayMs(addDays(D, 1)));
  const fresh = normalizeStreakState({});
  assert.deepEqual(fresh, emptyStreakState());
});

check("lockout: countdown formatting", () => {
  assert.equal(formatCountdown(7 * 3600_000 + 42 * 60_000 + 10_000), "7:42:10");
  assert.equal(formatCountdown(0), "0:00:00");
  assert.equal(formatCountdown(65_000), "0:01:05");
  assert.equal(formatCountdown(26 * 3600_000), "26:00:00");
  assert.equal(formatCountdown(-1), "0:00:00", "never negative");
});

check("lockout: the lockout never breaks a streak by itself", () => {
  let s = recordPlay(emptyStreakState(), D, { found: true, calledIn: 2 }, at(0, 23));
  assert.equal(roundAvailability(s, addDays(D, 1), at(1, 10)), "locked");
  s = recordPlay(s, addDays(D, 1), { found: true, calledIn: 3 }, at(1, 11, 5));
  assert.equal(s.currentStreak, 2, "late unlock, same-day play, streak extends");
  assert.equal(s.bestStreak, 2);
});

// ── Shared hub key + persistence ──────────────────────────────────────
function withStorage(fn: (mem: Map<string, string>) => void) {
  const mem = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
    setItem: (k: string, v: string) => { mem.set(k, v); },
    removeItem: (k: string) => { mem.delete(k); },
  };
  try { fn(mem); } finally { delete (globalThis as any).localStorage; }
}

check("shared hub key: every save writes the hub shape under the shared key", () => {
  withStorage((mem) => {
    assert.equal(SHARED_STREAK_KEY, "powerties-games:streak:common-thread");
    const s1 = recordPlay(emptyStreakState(), D, { found: true, calledIn: 3 }, at(0, 14));
    saveStreakState(s1);
    const raw1 = mem.get(SHARED_STREAK_KEY);
    assert.ok(raw1, "shared key written on play");
    assert.deepEqual(JSON.parse(raw1), { current: 1, best: 1, lastPlayed: D });
    assert.deepEqual(loadStreakState(), s1, "the game's own record round-trips");
    const s2 = recordPlay(s1, addDays(D, 1), { found: false, calledIn: null }, at(1, 12));
    saveStreakState(s2);
    assert.deepEqual(JSON.parse(mem.get(SHARED_STREAK_KEY)!),
      { current: 2, best: 2, lastPlayed: addDays(D, 1) },
      "shared key follows every state change");
  });
});

check("persistence: a saved round round-trips; another day's round does not load", () => {
  withStorage(() => {
    let r = startRound(D);
    r = revealMore(r);
    saveRound(r);
    assert.deepEqual(loadRound(D), r);
    assert.equal(loadRound(addDays(D, 1)), null, "yesterday's round loaded today");
    assert.equal(loadRound("2026-01-05"), null);
  });
});

// ── Share text ────────────────────────────────────────────────────────
check("share: exact formats, found and not found, tier word included", () => {
  assert.equal(tierWord("easy"), "Easy");
  assert.equal(tierWord("standard"), "Standard");
  assert.equal(tierWord("hard"), "Hard");
  assert.equal(
    buildShareText({ dateKey: "2026-11-28", found: true, calledIn: 3, streak: 2, tier: "standard" }),
    "The Common Thread · Nov 28 (Standard) — called it in 3 · Streak: 2\\n" +
      "Play today's game: https://powerties-common-thread.vercel.app",
  );
  assert.equal(
    buildShareText({ dateKey: "2026-11-28", found: false, calledIn: null, streak: 2, tier: "hard" }),
    "The Common Thread · Nov 28 (Hard) — the thread got away today · Streak: 2\\n" +
      "Play today's game: https://powerties-common-thread.vercel.app",
  );
  assert.equal(
    buildShareText({ dateKey: "2026-12-25", found: true, calledIn: 1, streak: 9, tier: "easy" }),
    "The Common Thread · Dec 25 (Easy) — called it in 1 · Streak: 9\\n" +
      "Play today's game: https://powerties-common-thread.vercel.app",
  );
});

console.log("\\n" + passed + " passed, " + failures.length + " failed");
if (failures.length) process.exit(1);
`;

// ── Explore button placement (Keith's rule, Nov 27, 2026) ─────────
// Source-level checks: the lib harness cannot render App.tsx, so the
// button's shape and position are pinned against the source itself.
let srcPassed = 0;
const srcFailures = [];
function srcCheck(name, fn) {
  try { fn(); srcPassed++; console.log("PASS", name); }
  catch (err) { srcFailures.push(name); console.log("FAIL", name, String(err)); }
}

const appSrc = readFileSync(join(root, "src", "App.tsx"), "utf8");
const cssSrc = readFileSync(join(root, "src", "game.css"), "utf8");

srcCheck("explore: the affordance is a button-styled link to the apps hub, defined once", () => {
  assert.ok(appSrc.includes('const HUB_URL = "https://powerties-apps.vercel.app"'));
  assert.ok(
    appSrc.includes('className="ct-btn ct-btn-explore" href={HUB_URL}'),
    "the explore element is not wearing the button styling",
  );
  assert.equal(
    appSrc.split("Explore the other PowerTies apps").length - 1,
    1,
    "the explore label should appear exactly once (the shared button)",
  );
  assert.ok(cssSrc.includes("a.ct-btn"), "game.css gives the anchor real button layout");
});

srcCheck("explore: no text-link invite remains at the top or in the middle", () => {
  assert.ok(!appSrc.includes("hubInvite"), "App.tsx still carries the old invite");
  assert.ok(!appSrc.includes("ct-hub-invite"), "App.tsx still uses the invite class");
  assert.ok(!cssSrc.includes("ct-hub-invite"), "game.css still styles the invite");
  assert.ok(
    !appSrc.includes("a whole page of apps to explore"),
    "the old mid-panel invite copy is still present",
  );
});

srcCheck("explore: on the results screen the button is last, after the Daily Dose door", () => {
  const doorAt = appSrc.indexOf("{door}");
  assert.ok(doorAt > -1, "the Daily Dose door is missing from the results screen");
  const btnAt = appSrc.indexOf("{exploreButton}", doorAt);
  assert.ok(btnAt > doorAt, "no explore button after the door");
  const tail = appSrc.slice(btnAt, appSrc.indexOf("</section>", btnAt)).trim();
  assert.equal(tail, "{exploreButton}", "something renders after the explore button");
});

srcCheck("explore: on the locked come-back panel the button is the last element", () => {
  const panelAt = appSrc.indexOf("One theme a day.");
  assert.ok(panelAt > -1, "the locked panel is missing");
  const btnAt = appSrc.indexOf("{exploreButton}", panelAt);
  assert.ok(btnAt > panelAt, "no explore button in the locked panel");
  const tail = appSrc.slice(btnAt, appSrc.indexOf("</section>", btnAt)).trim();
  assert.equal(tail, "{exploreButton}", "something renders after the explore button");
});

srcCheck("door: the Daily Dose newsletter line still stands on the results screen", () => {
  assert.ok(
    appSrc.includes('const NEWSLETTER_URL = "https://powerties-newsletter.beehiiv.com/subscribe"'),
  );
  assert.ok(appSrc.includes("Daily Dose of Power"), "the door copy is gone");
  assert.ok(appSrc.includes("Subscribe free"), "the door link is gone");
});

console.log(`\nsource checks: ${srcPassed} passed, ${srcFailures.length} failed`);

writeFileSync(join(staging, "driver.ts"), driver);
let driverOk = true;
try {
  execFileSync(
    esbuildBin,
    [
      join(staging, "driver.ts"),
      "--bundle",
      "--platform=node",
      "--format=esm",
      `--outfile=${join(staging, "driver.mjs")}`,
    ],
    { stdio: "inherit" },
  );
  execFileSync(process.execPath, [join(staging, "driver.mjs")], {
    stdio: "inherit",
  });
} catch {
  driverOk = false;
}
if (srcFailures.length || !driverOk) process.exit(1);

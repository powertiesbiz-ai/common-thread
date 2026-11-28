import { useEffect, useMemo, useState } from "react";
import { longDate, todayKey } from "./lib/dates";
import {
  guessTheme,
  revealMore,
  startRound,
  tierHeadline,
  type RoundState,
} from "./lib/game";
import {
  formatCountdown,
  recordPlay,
  roundAvailability,
  streakForDisplay,
  type StreakState,
} from "./lib/streak";
import {
  loadRound,
  loadStreakState,
  saveRound,
  saveStreakState,
} from "./lib/storage";
import { buildShareText } from "./lib/share";

const HUB_URL = "https://powerties-apps.vercel.app";
const NEWSLETTER_URL = "https://powerties-newsletter.beehiiv.com/subscribe";

function roundFor(key: string): RoundState {
  return loadRound(key) ?? startRound(key);
}

export default function App() {
  const [streak, setStreak] = useState<StreakState>(() => loadStreakState());
  const [roundKey, setRoundKey] = useState<string>(() => todayKey());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [round, setRound] = useState<RoundState>(() => roundFor(todayKey()));
  const [showOptions, setShowOptions] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);

  const displayStreak = streakForDisplay(streak, roundKey);
  const availability = roundAvailability(streak, roundKey, nowMs);
  const blocked = availability === "locked";
  const unlockAt = streak.nextUnlockAt;
  const finished = round.status !== "playing";

  // Clock — keeps the countdown live and notices the unlock moment
  // and the calendar rollover without a manual refresh.
  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const id = window.setInterval(tick, 500);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  // Day rollover — once the calendar has moved on AND the next round
  // is unlocked, swap it in.
  useEffect(() => {
    const t = todayKey();
    if (t === roundKey) return;
    if (roundAvailability(streak, t, nowMs) === "locked") return;
    setRoundKey(t);
    setRound(roundFor(t));
    setShowOptions(false);
    setNote(null);
    setShareNote(null);
  }, [nowMs, roundKey, streak]);

  // Record the day the moment a round ends (found or not found, the
  // day counts either way). Guarded by playedDate, so it lands once.
  useEffect(() => {
    if (round.status === "playing") return;
    if (streak.playedDate === round.dateKey) return;
    const updated = recordPlay(
      streak,
      round.dateKey,
      {
        found: round.status === "found",
        calledIn: round.status === "found" ? round.calledIn : null,
      },
      Date.now(),
    );
    setStreak(updated);
    saveStreakState(updated);
  }, [round, streak]);

  function onRevealMore() {
    const next = revealMore(round);
    if (next === round) return;
    setRound(next);
    saveRound(next);
    setNote(null);
  }

  function onGuess(pick: string) {
    const next = guessTheme(round, pick);
    if (next === round) return;
    setRound(next);
    saveRound(next);
    if (next.status === "playing") {
      setNote(
        next.revealed > round.revealed
          ? `Not "${pick}". A wrong call puts another word on the table.`
          : `Not "${pick}".`,
      );
    } else {
      setNote(null);
      setShowOptions(false);
    }
  }

  async function share() {
    const text = buildShareText({
      dateKey: roundKey,
      found: round.status === "found",
      calledIn: round.status === "found" ? round.calledIn : null,
      streak: streakForDisplay(streak, roundKey),
      tier: round.tier,
    });
    try {
      if (navigator.share) {
        await navigator.share({ text });
        setShareNote(null);
        return;
      }
      throw new Error("no share sheet");
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setShareNote("Result copied — paste it anywhere.");
      } catch {
        setShareNote(text);
      }
    }
  }

  const countdown =
    unlockAt != null && nowMs < unlockAt ? (
      <p className="ct-countdown" role="timer">
        Next theme in {formatCountdown(unlockAt - nowMs)}
      </p>
    ) : null;

  // Keith's rule for every game: exploring the other apps is a
  // button at the END of the game (the results screen and the locked
  // come-back panel are the end states), never a link at the top or
  // in the middle of play.
  const exploreButton = (
    <div className="ct-banner-actions ct-explore">
      <a className="ct-btn ct-btn-explore" href={HUB_URL}>
        Explore the other PowerTies apps
      </a>
    </div>
  );

  const door = (
    <p className="ct-door">
      Want one short read with your word game? The Daily Dose of Power is
      a short morning email for business owners.{" "}
      <a className="ct-hub-link" href={NEWSLETTER_URL}>
        Subscribe free
      </a>
    </p>
  );

  const resultLine = useMemo(() => {
    if (round.status === "found") {
      return `Called it in ${round.calledIn} · Streak: ${displayStreak} · Best: ${streak.bestStreak}`;
    }
    if (round.status === "notfound") {
      return `Streak: ${displayStreak} · Best: ${streak.bestStreak}`;
    }
    return null;
  }, [round, displayStreak, streak.bestStreak]);

  return (
    <main className="ct-shell">
      <header className="ct-header">
        <p className="ct-eyebrow">PowerTies · Daily Word Game</p>
        <h1 className="ct-title">The Common Thread</h1>
        <p className="ct-date">{longDate(roundKey)}</p>
        {!blocked && (
          <p className="ct-tier">{tierHeadline(round.tier, round.seasonal)}</p>
        )}
        <div className="ct-stats" aria-label="Your streaks">
          <span className="ct-stat">
            Streak <strong>{displayStreak}</strong>
          </span>
          <span className="ct-stat">
            Best <strong>{streak.bestStreak}</strong>
          </span>
        </div>
      </header>

      {blocked ? (
        <section className="ct-banner ct-banner-win ct-locked" role="status">
          <h2>One theme a day.</h2>
          <p>
            You played today's round, and the lesson gets a day to settle
            before the next one. The next theme unlocks when the countdown
            ends.
          </p>
          {countdown}
          {exploreButton}
        </section>
      ) : (
        <>
          <p className="ct-intro">
            Five words share one theme. The theme is never shown. You have
            to find it. One word is on the table: ask for another, or call
            the theme. The fewer words you need, the better you did.
          </p>

          {finished && (
            <section className="ct-banner ct-banner-win ct-locked" role="status">
              <h2>
                {round.status === "found"
                  ? "You found the thread."
                  : "The thread got away today."}
              </h2>
              <p>
                The theme was: <strong>{round.theme}</strong>
              </p>
              {resultLine ? <p>{resultLine}</p> : null}
              {countdown}
              <div className="ct-banner-actions">
                <button
                  type="button"
                  className="ct-btn ct-btn-primary"
                  onClick={share}
                >
                  Share your result
                </button>
              </div>
              {shareNote ? <p className="ct-note">{shareNote}</p> : null}
              {door}
              {exploreButton}
            </section>
          )}

          <section className="ct-words" aria-label="Clue words">
            {round.words.map((word, i) => {
              const shown = finished || i < round.revealed;
              return (
                <div
                  key={i}
                  className={[
                    "ct-word",
                    shown ? "ct-word-shown" : "ct-word-hidden",
                  ].join(" ")}
                >
                  <span className="ct-word-num">Word {i + 1}</span>
                  <span className="ct-word-text">
                    {shown ? word : "Still hidden"}
                  </span>
                </div>
              );
            })}
          </section>

          {!finished && (
            <>
              <p className="ct-progress" role="status">
                {round.revealed} of 5 words on the table
                {round.wrongPicks.length > 0
                  ? ` · ${round.wrongPicks.length} wrong call${round.wrongPicks.length > 1 ? "s" : ""}`
                  : ""}
              </p>
              {note ? (
                <p className="ct-note ct-note-center">{note}</p>
              ) : null}
              <div className="ct-actions">
                <button
                  type="button"
                  className="ct-btn"
                  onClick={onRevealMore}
                  disabled={round.revealed >= 5}
                >
                  One more word
                </button>
                <button
                  type="button"
                  className="ct-btn ct-btn-primary"
                  onClick={() => setShowOptions((v) => !v)}
                  aria-expanded={showOptions}
                >
                  I know the theme
                </button>
              </div>
              {showOptions && (
                <section className="ct-options" aria-label="Theme options">
                  <p className="ct-options-label">
                    What ties these words together?
                  </p>
                  <div className="ct-options-grid">
                    {round.options.map((option) => {
                      const wrong = round.wrongPicks.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          className={[
                            "ct-option",
                            wrong ? "ct-option-wrong" : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          disabled={wrong}
                          onClick={() => onGuess(option)}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}

          {finished && (
            <section className="ct-options" aria-label="The theme options">
              <p className="ct-options-label">The four calls were:</p>
              <div className="ct-options-grid">
                {round.options.map((option) => {
                  const isTheme = option === round.theme;
                  const wrong = round.wrongPicks.includes(option);
                  return (
                    <div
                      key={option}
                      className={[
                        "ct-option ct-option-static",
                        isTheme ? "ct-option-right" : "",
                        wrong ? "ct-option-wrong" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {option}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}

      <footer className="ct-footer">
        <p>
          No losing here. Find the theme or learn it — the day counts
          either way. One scored round a day, and a fresh theme lands
          every morning.
        </p>
        <p className="ct-footer-brand">
          The Common Thread is a free daily word game from PowerTies
          Consulting Group.
        </p>
      </footer>
    </main>
  );
}

import { ArrowLeft } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookSelector } from "./components/BookSelector";
import { CautionNote } from "./components/Caution";
import { GameBoard } from "./components/GameBoard";
import { Header } from "./components/Header";
import { HintToolbar } from "./components/HintToolbar";
import { PuzzleCode } from "./components/PuzzleCode";
import { Reader } from "./components/Reader";
import { ResultsSummary } from "./components/ResultsSummary";
import { SourceCredit } from "./components/SourceCredit";
import { CATALOG, filterLanguage, langTagOf, loadPassages, loadWork, type CategoryFilter, type LoadedWork, type WorkMeta } from "./data";
import { useStreak } from "./hooks/useStreak";
import { useTheme } from "./hooks/useTheme";
import { useLocale } from "./i18n/locale";
import { LOCALE_LANGUAGES, localeOf, type Strings } from "./i18n/strings";
import { loadReadingPosition, saveReadingPosition } from "./utils/storage";
import {
  applyHintToStreak,
  applyLockHint,
  applyRoundToStreak,
  canLockHint,
  classifyRound,
  moveUnlocked,
  pickRevealTarget,
  scoreRound,
} from "./utils/gameEngine";
import { decodePuzzle, PuzzleCodeError } from "./utils/puzzleCode";
import { createRound, createRoundFromCode, type Round } from "./utils/round";

/** What went wrong, in the player's language (a puzzle code says why it was refused). */
function errorMessage(err: unknown, t: Strings, fallback: string): string {
  return err instanceof PuzzleCodeError ? t.puzzleProblems[err.problem] : fallback;
}

export default function App() {
  const { locale, setLocale, t } = useLocale();
  const [theme, toggleTheme] = useTheme();
  const [streak, updateStreak] = useStreak();

  const [screen, setScreen] = useState<"setup" | "game" | "read">("setup");
  const [reading, setReading] = useState<{ work: WorkMeta; text: LoadedWork; section: number; passage?: number } | null>(null);
  const [category, setCategory] = useState<CategoryFilter>("all");
  // The catalog shows only works written in the interface language's languages.
  const works = filterLanguage(CATALOG, LOCALE_LANGUAGES[locale]);
  const [roundSize, setRoundSize] = useState(4);
  const [round, setRound] = useState<Round | null>(null);
  const [loading, setLoading] = useState(false);
  /** The work whose full text is loading for a round or the reader. */
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** Passage ids already dealt this session, per work, so recent passages aren't repeated. */
  const seenByWork = useRef(new Map<string, Set<string>>());

  const startRound = useCallback(
    async (workId: string) => {
      const work = CATALOG.find((w) => w.id === workId);
      if (!work) return;
      setLoading(true);
      setLoadingId(work.id);
      setError(null);
      try {
        const passages = await loadPassages(work);
        const size = Math.min(roundSize, passages.length);
        const dealt = createRound(work, passages, size, seenByWork.current.get(work.id) ?? new Set());
        seenByWork.current.set(work.id, dealt.seen);
        setRound(dealt.round);
        setScreen("game");
        window.scrollTo({ top: 0 });
      } catch (err) {
        setError(errorMessage(err, t, t.loadTextFailed));
      } finally {
        setLoading(false);
        setLoadingId(null);
      }
    },
    [roundSize, t],
  );

  /** Opens the reader at a passage's section, or where this viewer last stopped reading. */
  const startReading = useCallback(async (workId: string, atPassage?: number) => {
    const work = CATALOG.find((w) => w.id === workId);
    if (!work) return;
    setLoading(true);
    setLoadingId(work.id);
    setError(null);
    try {
      const text = await loadWork(work);
      const saved = loadReadingPosition(work.id);
      const section =
        atPassage !== undefined
          ? Math.max(0, text.sections.findIndex((s) => atPassage >= s.start && atPassage < s.end))
          : Math.min(saved, text.sections.length - 1);
      setReading({ work, text, section, passage: atPassage });
      setScreen("read");
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(errorMessage(err, t, t.loadTextFailed));
    } finally {
      setLoading(false);
      setLoadingId(null);
    }
  }, [t]);

  const turnSection = useCallback((section: number) => {
    setReading((r) => {
      if (!r) return r;
      saveReadingPosition(r.work.id, section);
      return { ...r, section, passage: undefined };
    });
  }, []);

  /** Replays the exact deal described by a puzzle code (from the setup box or ?puzzle=). */
  const startFromCode = useCallback(async (code: string) => {
    setLoading(true);
    setError(null);
    try {
      const spec = decodePuzzle(code);
      const work = CATALOG.find((w) => w.id === spec.workId);
      if (!work) throw new PuzzleCodeError(`No work called “${spec.workId}” in this catalog`, "unknown-work");
      const replay = createRoundFromCode(work, await loadPassages(work), spec);
      // A shared code for a work in another language opens the site in the interface that shows it.
      const workLocale = localeOf(work.language);
      if (workLocale) setLocale(workLocale);
      setRound(replay);
      setScreen("game");
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(errorMessage(err, t, t.loadPuzzleFailed));
    } finally {
      setLoading(false);
    }
  }, [t, setLocale]);

  // Open a shared puzzle from the URL once, then tidy the address bar.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("puzzle");
    if (!code) return;
    params.delete("puzzle");
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
    void startFromCode(code);
  }, [startFromCode]);

  const updatePlaying = (transform: (r: Round, locked: Set<string>) => Round) =>
    setRound((r) => (r && r.phase === "playing" ? transform(r, new Set(r.locked)) : r));

  const handleMove = (from: number, to: number) =>
    updatePlaying((r, locked) => ({ ...r, order: moveUnlocked(r.order, locked, from, to) }));

  const handleReveal = () => {
    if (!round || round.phase !== "playing") return;
    const target = pickRevealTarget(round.order, new Set(round.revealed));
    if (!target) return;
    setRound({ ...round, revealed: [...round.revealed, target], hintsUsed: round.hintsUsed + 1 });
    updateStreak(applyHintToStreak);
  };

  const handleLock = () => {
    if (!round || round.phase !== "playing") return;
    const result = applyLockHint(round.order, round.solution, new Set(round.locked));
    if (!result) return;
    setRound({
      ...round,
      order: result.order,
      locked: [...result.locked],
      hintsUsed: round.hintsUsed + 1,
    });
    updateStreak(applyHintToStreak);
  };

  const handleSubmit = () => {
    if (!round || round.phase !== "playing") return;
    const score = scoreRound(round.order, round.solution);
    const outcome = classifyRound(score, round.hintsUsed);
    updateStreak((s) => applyRoundToStreak(s, { ...score, hintsUsed: round.hintsUsed }));
    setRound({
      ...round,
      phase: "submitted",
      submittedOrder: round.order,
      order: round.solution,
      score,
      outcome,
    });
  };

  const goToSetup = () => {
    setScreen("setup");
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a href="#main" className="micro sr-only bg-ink p-2 text-canvas focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50">
        {t.skipToContent}
      </a>
      <Header streak={streak} theme={theme} onToggleTheme={toggleTheme} onHome={goToSetup} />
      <main id="main" className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-6 lg:px-10 lg:pt-12">
        {screen === "read" && reading ? (
          <Reader
            work={reading.work}
            text={reading.text}
            sectionIndex={reading.section}
            onSection={turnSection}
            focusPassage={reading.passage}
            onPlay={() => startRound(reading.work.id)}
            onClose={goToSetup}
          />
        ) : screen === "setup" || !round ? (
          <BookSelector
            works={works}
            category={category}
            onCategory={setCategory}
            roundSize={roundSize}
            onRoundSize={setRoundSize}
            onPlay={startRound}
            onLoadCode={startFromCode}
            onRead={(id) => startReading(id)}
            loadingId={loadingId}
            loading={loading}
            error={error}
          />
        ) : (
          <div className="grid grid-cols-12 gap-x-6 gap-y-8 pb-16">
            <aside className="col-span-12 lg:col-span-4">
              <div className="space-y-7 lg:sticky lg:top-6">
                <button type="button" className="micro flex items-center gap-2 text-muted hover:text-ink" onClick={goToSetup}>
                  <ArrowLeft size={14} strokeWidth={1.5} /> {t.changeBook}
                </button>
                <RoundHeading work={round.work} />
                <dl className="grid grid-cols-3 border-l border-t border-rule">
                  {[
                    [t.passagesStat, String(round.order.length).padStart(2, "0")],
                    [t.poolStat, round.work.passageCount.toLocaleString(t.numberLocale)],
                    [t.booksStat, String(round.work.bookCount).padStart(2, "0")],
                  ].map(([label, value]) => (
                    <div key={label} className="border-b border-r border-rule p-3">
                      <dt className="micro text-muted">{label}</dt>
                      <dd className="tnum mt-1 truncate text-lg font-extrabold">{value}</dd>
                    </div>
                  ))}
                </dl>
                <HintToolbar
                  hintsUsed={round.hintsUsed}
                  finished={round.phase === "submitted"}
                  canReveal={round.revealed.length < round.order.length}
                  canLock={canLockHint(round.order, new Set(round.locked))}
                  onReveal={handleReveal}
                  onLock={handleLock}
                />
                <PuzzleCode code={round.code} />
                <p className="micro hidden text-muted lg:block">
                  {t.roundFooter(t.categories[round.work.category], round.work.isSeries)}
                </p>
              </div>
            </aside>
            <section className="col-span-12 lg:col-span-8" aria-label={t.roundRegion}>
              <GameBoard
                key={round.number}
                round={round}
                onMove={handleMove}
                onSubmit={handleSubmit}
              />
              {round.phase === "submitted" && (
                <ResultsSummary
                  key={`result-${round.number}`}
                  round={round}
                  streak={streak}
                  onNewRound={() => startRound(round.work.id)}
                  onChangeBook={goToSetup}
                  onRead={() => startReading(round.work.id, round.cards[round.solution[0]].orderIndex)}
                />
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

/**
 * The work a round sorts, at the head of its sidebar: title, author and year, then its source credit and the note on
 * its text's errors, if it has them. The sidebar shows them from the round's start to its result, so the results
 * screen leaves them out.
 */
export function RoundHeading({ work }: { work: WorkMeta }) {
  const { t } = useLocale();
  return (
    <div lang={langTagOf(work)}>
      <p className="micro text-muted">{t.nowSorting}</p>
      <h1 className="display mt-2 text-[2.4rem] sm:text-[3rem]">{work.title}</h1>
      <p className="mt-2 text-sm text-muted">
        {work.author} · {work.yearLabel}
      </p>
      <SourceCredit credit={work.credit} className="mt-1" />
      <CautionNote caution={work.caution} className="mt-1" />
    </div>
  );
}

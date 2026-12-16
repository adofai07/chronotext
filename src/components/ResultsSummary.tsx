import { ArrowRight, BookOpen, Library, RotateCcw } from "lucide-react";
import { useEffect, useRef } from "react";
import { langTagOf } from "../data";
import type { StreakState } from "../utils/gameEngine";
import { slotLabel } from "../utils/gameEngine";
import type { Round } from "../utils/round";
import { TimelineBar } from "./TimelineBar";

interface ResultsSummaryProps {
  round: Round;
  streak: StreakState;
  onNewRound: () => void;
  onChangeBook: () => void;
  /** Opens the reader at the round's earliest passage. */
  onRead: () => void;
}

const COPY = {
  win: { title: "Win", note: (s: StreakState) => `Clean, hint-free order. Streak is now ${String(s.currentStreak).padStart(2, "0")}.` },
  assisted: { title: "Solved with hints", note: () => "Correct order, but assisted. The streak stays at 00 until your next clean win." },
  wrong: { title: "Out of order", note: () => "The blocks have moved into their true order. Streak reset to 00." },
} as const;

export function ResultsSummary({ round, streak, onNewRound, onChangeBook, onRead }: ResultsSummaryProps) {
  const ref = useRef<HTMLElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const score = round.score;
  const outcome = round.outcome;

  useEffect(() => {
    primary.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
  }, []);

  if (!score || !outcome) return null;
  const copy = COPY[outcome];

  const metrics = [
    { label: "Exact matches", value: `${score.exactMatches} / ${score.total}` },
    { label: "Order accuracy", value: `${score.orderAccuracy}%` },
    { label: "Hints used", value: String(round.hintsUsed) },
    { label: "Streak", value: String(streak.currentStreak).padStart(2, "0") },
  ];

  return (
    <section ref={ref} className="mt-8 border-t-2 border-ink pt-5" aria-labelledby="result-title" aria-live="polite">
      <div className="grid grid-cols-12 gap-x-6 gap-y-4">
        <div className="col-span-12 sm:col-span-7">
          <p className="micro text-muted">Result</p>
          <h2 id="result-title" className={`display mt-2 text-[2.6rem] uppercase sm:text-[3.25rem] ${outcome === "wrong" ? "text-[var(--accent)]" : ""}`}>
            {copy.title}
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted">{copy.note(streak)}</p>
        </div>
        <dl className="col-span-12 grid grid-cols-2 border-l border-t border-rule sm:col-span-5">
          {metrics.map((m) => (
            <div key={m.label} className="border-b border-r border-rule p-3">
              <dt className="micro text-muted">{m.label}</dt>
              <dd className="tnum mt-1 text-2xl font-extrabold">{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-8">
        <p className="micro mb-6 flex justify-between text-muted">
          <span>
            Where this round falls in <span lang={langTagOf(round.work)}>{round.work.title}</span>
          </span>
          <span className="tnum">0–100%</span>
        </p>
        <TimelineBar
          className="text-ink"
          showScale
          markers={round.solution.map((id, i) => ({
            key: id,
            percent: round.cards[id].locationPercent,
            colorIndex: round.colorOf[id],
            label: slotLabel(i),
          }))}
          ariaLabel={`Round passages at ${round.solution.map((id) => `${Math.round(round.cards[id].locationPercent)}%`).join(", ")} of the work`}
        />
      </div>

      <div className="mt-8 grid gap-2 sm:grid-cols-2">
        <button ref={primary} type="button" className="btn btn-solid h-14 justify-between px-5" onClick={onNewRound}>
          <span className="flex items-center gap-2">
            <RotateCcw size={16} strokeWidth={1.5} /> New round (same book)
          </span>
          <ArrowRight size={18} strokeWidth={1.5} />
        </button>
        <button type="button" className="btn h-14 justify-between px-5" onClick={onChangeBook}>
          <span className="flex items-center gap-2">
            <Library size={16} strokeWidth={1.5} /> Change book
          </span>
          <ArrowRight size={18} strokeWidth={1.5} />
        </button>
        <button type="button" className="btn h-12 justify-between px-5 sm:col-span-2" onClick={onRead}>
          <span className="flex items-center gap-2">
            <BookOpen size={16} strokeWidth={1.5} /> Read in context — from the earliest passage
          </span>
          <ArrowRight size={18} strokeWidth={1.5} />
        </button>
      </div>
    </section>
  );
}

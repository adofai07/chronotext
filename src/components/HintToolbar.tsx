import { Eye, Pin } from "lucide-react";

interface HintToolbarProps {
  hintsUsed: number;
  canReveal: boolean;
  canLock: boolean;
  finished: boolean;
  onReveal: () => void;
  onLock: () => void;
}

export function HintToolbar({ hintsUsed, canReveal, canLock, finished, onReveal, onLock }: HintToolbarProps) {
  const assisted = hintsUsed > 0;
  return (
    <section aria-label="Hints">
      <div className="micro rule-t flex items-center justify-between pt-2">
        <span className="text-muted">
          Hints used <span className="tnum text-ink">{String(hintsUsed).padStart(2, "0")}</span>
        </span>
        <span
          className={`tnum px-1.5 py-0.5 ${assisted ? "bg-[var(--accent)] text-[var(--accent-ink)]" : "border border-rule text-muted"}`}
          aria-live="polite"
        >
          {assisted ? "Streak broken (assisted)" : "Hints break streak"}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" className="btn h-auto flex-col items-start gap-1 px-3 py-3 text-left" onClick={onReveal} disabled={finished || !canReveal}>
          <span className="flex items-center gap-2">
            <Eye size={16} strokeWidth={1.5} /> Reveal location
          </span>
          <span className="text-[0.68rem] font-medium normal-case tracking-normal opacity-70">Show one card's book &amp; chapter</span>
        </button>
        <button type="button" className="btn h-auto flex-col items-start gap-1 px-3 py-3 text-left" onClick={onLock} disabled={finished || !canLock}>
          <span className="flex items-center gap-2">
            <Pin size={16} strokeWidth={1.5} /> Lock position
          </span>
          <span className="text-[0.68rem] font-medium normal-case tracking-normal opacity-70">Pin one card in its true slot</span>
        </button>
      </div>
    </section>
  );
}

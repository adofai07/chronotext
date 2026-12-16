import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "../i18n/locale";

/** Copies text, falling back to a hidden textarea where the async Clipboard API is unavailable. */
async function copyText(text: string): Promise<boolean> {
  try {
    // writeText can stay pending (e.g. when the document lacks focus), so don't wait forever.
    await Promise.race([
      navigator.clipboard.writeText(text),
      new Promise((_, reject) => window.setTimeout(() => reject(new Error("clipboard timeout")), 800)),
    ]);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

/** The round's reproducible puzzle code, for bug reports and replays. */
export function PuzzleCode({ code }: { code: string }) {
  const { t } = useLocale();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    setStatus((await copyText(code)) ? "copied" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 1800);
  };

  return (
    <section aria-label={t.puzzleCode}>
      <div className="micro rule-t flex items-center justify-between pt-2 text-muted">
        <span>{t.puzzleCode}</span>
        <span>{t.puzzleCodeNote}</span>
      </div>
      <div className="mt-3 flex items-stretch border border-ink">
        <input
          readOnly
          value={code}
          onFocus={(event) => event.currentTarget.select()}
          aria-label={t.puzzleCode}
          className="tnum min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[0.8rem] font-medium tracking-[0.02em] outline-none"
          spellCheck={false}
        />
        <button
          type="button"
          onClick={copy}
          className="micro flex shrink-0 items-center gap-1.5 border-l border-ink px-3 transition-colors hover:bg-ink hover:text-canvas"
          aria-live="polite"
        >
          {status === "copied" ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={1.5} />}
          {status === "copied" ? t.copied : status === "failed" ? t.selectAndCopy : t.copy}
        </button>
      </div>
    </section>
  );
}

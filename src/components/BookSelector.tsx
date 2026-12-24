import { ArrowRight, BookOpen, Loader2, Search, X } from "lucide-react";
import { useState } from "react";
import { filterCatalog, formatBytes, langTagOf, searchCatalog, type CategoryFilter, type SourceCategory, type WorkMeta } from "../data";
import { useLocale } from "../i18n/locale";
import { ROUND_SIZES } from "../utils/gameEngine";
import { CautionSign } from "./Caution";

interface BookSelectorProps {
  /** The works in the interface language. */
  works: WorkMeta[];
  category: CategoryFilter;
  onCategory: (category: CategoryFilter) => void;
  roundSize: number;
  onRoundSize: (size: number) => void;
  /** Starts a round from a work. */
  onPlay: (id: string) => void;
  /** Opens a work in the reader. */
  onRead: (id: string) => void;
  /** Replays the round described by a puzzle code. */
  onLoadCode: (code: string) => void;
  /** The work whose full text is loading, if any (its card shows a spinner). */
  loadingId: string | null;
  loading: boolean;
  error: string | null;
}

/** Card controls show on hover or focus where there is a pointer that hovers, and always on touch screens. */
const REVEAL = "transition-opacity [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100";

const FILTERS: CategoryFilter[] = ["all", "novels", "series-canons", "plays-epics", "fairy-tales-kids", "memoirs-letters", "history-documents"];

function StepLabel({ n, children }: { n: string; children: string }) {
  return (
    <h2 className="micro rule-t flex gap-3 pt-2 text-muted">
      <span className="tnum text-ink">{n}</span>
      {children}
    </h2>
  );
}

export function BookSelector({
  works,
  category,
  onCategory,
  roundSize,
  onRoundSize,
  onPlay,
  onRead,
  onLoadCode,
  loadingId,
  loading,
  error,
}: BookSelectorProps) {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [code, setCode] = useState("");
  const visible = searchCatalog(filterCatalog(works, category), query);
  const categoryLabel = (id: SourceCategory) => t.categories[id];

  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-10 pb-16">
      <aside className="col-span-12 lg:col-span-4">
        <div className="space-y-8 lg:sticky lg:top-6">
          <div>
            <p className="micro mb-3 text-muted">{t.setup}</p>
            <h1 className="display text-[2.75rem] sm:text-[3.5rem]">
              {t.headline[0]}
              <br />
              {t.headline[1]}
            </h1>
            <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-muted">{t.intro}</p>
          </div>

          <section aria-labelledby="step-category">
            <StepLabel n="01">{t.categoryStep}</StepLabel>
            <div id="step-category" className="mt-3 grid grid-cols-2 border-l border-t border-rule" role="group" aria-label={t.filterByCategory}>
              {FILTERS.map((id) => {
                const count = filterCatalog(works, id).length;
                const active = id === category;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onCategory(id)}
                    className={`flex items-center justify-between border-b border-r border-rule px-3 py-3 text-left text-sm font-semibold transition-colors ${
                      id === "all" ? "col-span-2" : ""
                    } ${active ? "bg-ink text-canvas" : "hover:bg-surface"}`}
                  >
                    {id === "all" ? t.all : categoryLabel(id)}
                    <span className="tnum micro opacity-70">{String(count).padStart(2, "0")}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <StepLabel n="02">{t.roundSizeStep}</StepLabel>
            <div className="mt-3 grid grid-cols-5 border-l border-t border-ink" role="radiogroup" aria-label={t.roundSize}>
              {ROUND_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  aria-checked={size === roundSize}
                  onClick={() => onRoundSize(size)}
                  className={`tnum h-12 border-b border-r border-ink text-lg font-bold transition-colors ${
                    size === roundSize ? "bg-ink text-canvas" : "hover:bg-surface"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </section>

          <form
            aria-label={t.loadCodeForm}
            onSubmit={(event) => {
              event.preventDefault();
              if (code.trim()) onLoadCode(code.trim());
            }}
          >
            <p className="micro rule-t pt-2 text-muted">{t.replayCode}</p>
            <div className="mt-3 flex items-stretch border border-rule focus-within:border-ink">
              <input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="CT2.…"
                aria-label={t.puzzleCode}
                autoComplete="off"
                spellCheck={false}
                className="tnum min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[0.8rem] font-medium outline-none placeholder:text-muted"
              />
              <button type="submit" disabled={!code.trim() || loading} className="micro shrink-0 border-l border-rule px-3 enabled:hover:bg-ink enabled:hover:text-canvas disabled:text-muted">
                {t.load}
              </button>
            </div>
          </form>
        </div>
      </aside>

      <section className="col-span-12 lg:col-span-8" aria-label={t.catalogRegion}>
        <div className="micro rule-b flex justify-between pb-2 text-muted">
          <span>{t.catalog}</span>
          <span className="tnum">{t.workCount(visible.length)}</span>
        </div>
        <label className="flex h-12 items-center gap-3 border-x border-b border-ink px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
          <Search size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
          <span className="sr-only">{t.searchLabel}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && setQuery("")}
            placeholder={t.searchPlaceholder}
            autoComplete="off"
            spellCheck={false}
            className="h-full min-w-0 flex-1 bg-transparent text-[0.95rem] font-medium outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} className="text-muted hover:text-ink" aria-label={t.clearSearch}>
              <X size={16} strokeWidth={1.5} />
            </button>
          )}
        </label>
        {error && (
          <p role="alert" className="micro rule-b py-3 text-[var(--accent)]">
            {error}
          </p>
        )}
        {visible.length === 0 && (
          <p className="micro rule-b py-8 text-center text-muted">{t.noMatch(query, category === "all" ? null : categoryLabel(category))}</p>
        )}
        <ul className="grid sm:grid-cols-2">
          {visible.map((work) => {
            const index = works.indexOf(work) + 1;
            const pending = work.id === loadingId;
            return (
              // The Play button's overlay (::after) covers the card, so a click anywhere on it plays.
              <li key={work.id} className="rule-b group relative flex flex-col gap-4 p-5 transition-colors hover:bg-surface sm:odd:border-r sm:odd:border-rule">
                <div className="micro flex w-full items-center justify-between gap-2">
                  <span className="tnum">{String(index).padStart(2, "0")}</span>
                  <span className="flex items-center gap-1.5">
                    {work.isSeries && <span className="border border-current px-1.5 py-0.5">{t.series}</span>}
                    <span className="border border-current px-1.5 py-0.5">{categoryLabel(work.category)}</span>
                  </span>
                </div>
                <div lang={langTagOf(work)}>
                  {/* The title is inline so that the warning sign follows its last word, while the heading names the
                      work alone. The title wraps as usual, but the gap between it and the sign is the block's, which
                      does not wrap, so the sign never starts a line by itself. It sits above the Play button's
                      overlay, so a pointer resting on it gets its explanation. */}
                  <div className="whitespace-nowrap text-[1.35rem] font-extrabold leading-[1.05] tracking-[-0.01em]">
                    <h3 className="inline whitespace-normal">{work.title}</h3>
                    <CautionSign caution={work.caution} className="relative z-10 ml-1.5 align-[-0.1em]" />
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {work.author} · {work.yearLabel}
                  </p>
                </div>
                <p lang={langTagOf(work)} className="text-[0.85rem] leading-snug text-muted">
                  {work.description}
                </p>
                <div className="mt-auto flex items-end justify-between gap-3">
                  <p className="micro tnum flex flex-wrap gap-x-3">
                    <span>{t.passages(work.passageCount.toLocaleString(t.numberLocale))}</span>
                    {work.isSeries && <span>{t.books(work.bookCount)}</span>}
                    <span className="opacity-70">{t.fullText(formatBytes(work.bytes, t.numberLocale))}</span>
                  </p>
                  <div className={`flex shrink-0 ${pending ? "" : REVEAL}`}>
                    <button
                      type="button"
                      onClick={() => onRead(work.id)}
                      disabled={loading}
                      aria-label={t.readWork(work.title)}
                      title={t.read}
                      className="relative z-10 flex h-10 w-10 items-center justify-center border border-r-0 border-ink bg-canvas text-ink transition-colors enabled:hover:bg-surface"
                    >
                      <BookOpen size={16} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onPlay(work.id)}
                      disabled={loading}
                      aria-label={t.playWork(work.title)}
                      className="flex h-10 w-10 items-center justify-center border border-ink bg-ink text-canvas after:absolute after:inset-0 after:content-[''] disabled:cursor-wait"
                    >
                      {pending ? <Loader2 size={18} strokeWidth={1.5} className="animate-spin" /> : <ArrowRight size={18} strokeWidth={1.5} />}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

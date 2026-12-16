import { ArrowRight, BookOpen, Loader2, Search, X } from "lucide-react";
import { useState } from "react";
import {
  CATEGORY_LABELS,
  LANGUAGE_LABELS,
  catalogLanguages,
  filterCatalog,
  filterLanguage,
  formatBytes,
  langTagOf,
  searchCatalog,
  type CategoryFilter,
  type LanguageFilter,
  type WorkMeta,
} from "../data";
import { ROUND_SIZES } from "../utils/gameEngine";

interface BookSelectorProps {
  works: WorkMeta[];
  category: CategoryFilter;
  onCategory: (category: CategoryFilter) => void;
  language: LanguageFilter;
  onLanguage: (language: LanguageFilter) => void;
  selectedId: string;
  onSelect: (id: string) => void;
  roundSize: number;
  onRoundSize: (size: number) => void;
  onStart: () => void;
  /** Replays the round described by a puzzle code. */
  onLoadCode: (code: string) => void;
  /** Opens the selected work in the reader. */
  onRead: () => void;
  loading: boolean;
  error: string | null;
}

const FILTERS: Array<{ id: CategoryFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "novels", label: CATEGORY_LABELS.novels },
  { id: "series-canons", label: CATEGORY_LABELS["series-canons"] },
  { id: "plays-epics", label: CATEGORY_LABELS["plays-epics"] },
  { id: "fairy-tales-kids", label: CATEGORY_LABELS["fairy-tales-kids"] },
  { id: "memoirs-letters", label: CATEGORY_LABELS["memoirs-letters"] },
  { id: "history-documents", label: CATEGORY_LABELS["history-documents"] },
];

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
  language,
  onLanguage,
  selectedId,
  onSelect,
  roundSize,
  onRoundSize,
  onStart,
  onLoadCode,
  onRead,
  loading,
  error,
}: BookSelectorProps) {
  const [query, setQuery] = useState("");
  const [code, setCode] = useState("");
  const inLanguage = filterLanguage(works, language);
  const visible = searchCatalog(filterCatalog(inLanguage, category), query);
  const languages: LanguageFilter[] = ["all", ...catalogLanguages(works)];
  const selected = works.find((w) => w.id === selectedId);

  const startButton = (
    <div className="flex gap-2">
      <button type="button" className="btn btn-solid h-14 min-w-0 flex-1 justify-between px-5 text-sm" onClick={onStart} disabled={!selected || loading}>
        <span>{loading ? "Loading full text…" : "Start Round"}</span>
        {loading ? <Loader2 size={18} strokeWidth={1.5} className="animate-spin" /> : <ArrowRight size={18} strokeWidth={1.5} />}
      </button>
      <button type="button" className="btn h-14 shrink-0 px-4 text-sm" onClick={onRead} disabled={!selected || loading} aria-label={`Read ${selected?.title ?? "the book"}`}>
        <BookOpen size={18} strokeWidth={1.5} /> Read
      </button>
    </div>
  );

  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-10 pb-28 lg:pb-16">
      <aside className="col-span-12 lg:col-span-4">
        <div className="space-y-8 lg:sticky lg:top-6">
          <div>
            <p className="micro mb-3 text-muted">Setup</p>
            <h1 className="display text-[2.75rem] sm:text-[3.5rem]">
              Put the
              <br />
              text in order.
            </h1>
            <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-muted">
              Pick a complete public-domain book, series or canon. You get 2–6 passages drawn from anywhere in its full text. Sort
              them into the order they appear, earliest at 01.
            </p>
          </div>

          <section aria-labelledby="step-language">
            <StepLabel n="01">Language</StepLabel>
            <div id="step-language" className="mt-3 grid grid-cols-3 border-l border-t border-rule" role="group" aria-label="Filter by language">
              {languages.map((id) => {
                const count = filterLanguage(works, id).length;
                const active = id === language;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onLanguage(id)}
                    className={`flex items-center justify-between gap-2 border-b border-r border-rule px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                      id === "all" ? "col-span-3" : ""
                    } ${active ? "bg-ink text-canvas" : "hover:bg-surface"}`}
                  >
                    {id === "all" ? "All" : LANGUAGE_LABELS[id]}
                    <span className="tnum micro opacity-70">{String(count).padStart(2, "0")}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="step-category">
            <StepLabel n="02">Category</StepLabel>
            <div id="step-category" className="mt-3 grid grid-cols-2 border-l border-t border-rule" role="group" aria-label="Filter by category">
              {FILTERS.map((filter) => {
                const count = filterCatalog(inLanguage, filter.id).length;
                const active = filter.id === category;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onCategory(filter.id)}
                    className={`flex items-center justify-between border-b border-r border-rule px-3 py-3 text-left text-sm font-semibold transition-colors ${
                      filter.id === "all" ? "col-span-2" : ""
                    } ${active ? "bg-ink text-canvas" : "hover:bg-surface"}`}
                  >
                    {filter.label}
                    <span className="tnum micro opacity-70">{String(count).padStart(2, "0")}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <StepLabel n="03">Passages per round</StepLabel>
            <div className="mt-3 grid grid-cols-5 border-l border-t border-ink" role="radiogroup" aria-label="Round size">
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

          <section className="hidden lg:block">
            <StepLabel n="04">Start</StepLabel>
            {selected && (
              <p className="mb-3 mt-3 text-sm">
                <span lang={langTagOf(selected)} className="font-bold">
                  {selected.title}
                </span>
                <span className="text-muted"> · {roundSize} passages</span>
              </p>
            )}
            {startButton}
            {error && (
              <p role="alert" className="micro mt-3 text-[var(--accent)]">
                {error}
              </p>
            )}
          </section>

          <form
            aria-label="Load a puzzle code"
            onSubmit={(event) => {
              event.preventDefault();
              if (code.trim()) onLoadCode(code.trim());
            }}
          >
            <p className="micro rule-t pt-2 text-muted">Replay a puzzle code</p>
            <div className="mt-3 flex items-stretch border border-rule focus-within:border-ink">
              <input
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="CT1.…"
                aria-label="Puzzle code"
                autoComplete="off"
                spellCheck={false}
                className="tnum min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[0.8rem] font-medium outline-none placeholder:text-muted"
              />
              <button type="submit" disabled={!code.trim() || loading} className="micro shrink-0 border-l border-rule px-3 enabled:hover:bg-ink enabled:hover:text-canvas disabled:text-muted">
                Load
              </button>
            </div>
          </form>
        </div>
      </aside>

      <section className="col-span-12 lg:col-span-8" aria-label="Books, series and canons">
        <div className="micro rule-b flex justify-between pb-2 text-muted">
          <span>Catalog</span>
          <span className="tnum">{String(visible.length).padStart(2, "0")} works</span>
        </div>
        <label className="flex h-12 items-center gap-3 border-x border-b border-ink px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
          <Search size={16} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
          <span className="sr-only">Search by title or author</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && setQuery("")}
            placeholder="Search title or author"
            autoComplete="off"
            spellCheck={false}
            className="h-full min-w-0 flex-1 bg-transparent text-[0.95rem] font-medium outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} className="text-muted hover:text-ink" aria-label="Clear search">
              <X size={16} strokeWidth={1.5} />
            </button>
          )}
        </label>
        {visible.length === 0 && (
          <p className="micro rule-b py-8 text-center text-muted">
            No works match{query ? ` “${query}”` : ""}
            {language !== "all" ? ` in ${LANGUAGE_LABELS[language]}` : ""}
            {category !== "all" ? ` in ${CATEGORY_LABELS[category]}` : ""}
          </p>
        )}
        <ul className="grid sm:grid-cols-2">
          {visible.map((work) => {
            const index = works.indexOf(work) + 1;
            const active = work.id === selectedId;
            return (
              <li key={work.id} className="rule-b sm:odd:border-r sm:odd:border-rule">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelect(work.id)}
                  onDoubleClick={onStart}
                  className={`group flex h-full w-full flex-col gap-4 p-5 text-left transition-colors ${
                    active ? "bg-ink text-canvas" : "hover:bg-surface"
                  }`}
                >
                  <div className="micro flex w-full items-center justify-between gap-2">
                    <span className="tnum">{String(index).padStart(2, "0")}</span>
                    <span className="flex gap-1.5">
                      {work.language !== "en" && <span className="border border-current px-1.5 py-0.5">{LANGUAGE_LABELS[work.language]}</span>}
                      {work.isSeries && <span className="border border-current px-1.5 py-0.5">Series</span>}
                      <span className="border border-current px-1.5 py-0.5">{CATEGORY_LABELS[work.category]}</span>
                    </span>
                  </div>
                  <div>
                    <h3 lang={langTagOf(work)} className="text-[1.35rem] font-extrabold leading-[1.05] tracking-[-0.01em]">
                      {work.title}
                    </h3>
                    {work.englishTitle && <p className="mt-1 text-sm font-semibold">{work.englishTitle}</p>}
                    <p className={`mt-1 text-sm ${active ? "opacity-80" : "text-muted"}`}>
                      {work.author} · {work.yearLabel}
                    </p>
                  </div>
                  <p className={`text-[0.85rem] leading-snug ${active ? "opacity-80" : "text-muted"}`}>{work.description}</p>
                  <p className="micro tnum mt-auto flex flex-wrap gap-x-3">
                    <span>{work.passageCount.toLocaleString("en-US")} passages</span>
                    {work.isSeries && <span>{work.bookCount} books</span>}
                    <span className="opacity-70">Full text · {formatBytes(work.bytes)}</span>
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-ink bg-canvas px-4 py-3 lg:hidden">
        {error && (
          <p role="alert" className="micro mb-2 text-[var(--accent)]">
            {error}
          </p>
        )}
        <div className="micro mb-2 flex justify-between text-muted">
          <span lang={selected && langTagOf(selected)} className="truncate pr-4">
            {selected?.title}
          </span>
          <span className="tnum">{roundSize} passages</span>
        </div>
        {startButton}
      </div>
    </div>
  );
}

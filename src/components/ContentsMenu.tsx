import { ArrowLeft, Check, ChevronDown, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { ReaderSection } from "../data";
import { useLocale } from "../i18n/locale";

interface ContentsMenuProps {
  sections: ReaderSection[];
  sectionIndex: number;
  onSection: (index: number) => void;
}

interface Group {
  book: string;
  items: Array<{ index: number; label: string }>;
  /** Every label is a bare number ("Genesis 12" → "12"), so the chapters fit a grid. */
  numbered: boolean;
}

/**
 * Themed table of contents. Series and canons open on a list of books and drill into one book's
 * sections; single works list their sections directly.
 */
export function ContentsMenu({ sections, sectionIndex, onSection }: ContentsMenuProps) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  // Book shown in the panel: null is the list of books.
  const [book, setBook] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => {
    const list: Group[] = [];
    sections.forEach((s, index) => {
      if (list.at(-1)?.book !== s.bookTitle) list.push({ book: s.bookTitle, items: [], numbered: true });
      const prefix = `${s.bookTitle} `;
      list.at(-1)!.items.push({ index, label: s.title.startsWith(prefix) ? s.title.slice(prefix.length) : s.title });
    });
    for (const group of list) group.numbered = group.items.every((item) => /^\d+$/.test(item.label));
    return list;
  }, [sections]);
  const nested = groups.length > 1;
  const currentGroup = groups.findIndex((g) => g.items.some((item) => item.index === sectionIndex));
  const shown = nested ? (book === null ? null : groups[book]) : groups[0];

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) toggle.current?.focus();
  };

  // Close on an outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Each level opens on the current entry, scrolled into view and focused.
  useEffect(() => {
    if (!open) return;
    const target = panel.current?.querySelector<HTMLElement>("[data-current]") ?? panel.current?.querySelector<HTMLElement>("[data-item]");
    target?.scrollIntoView({ block: "nearest" });
    target?.focus({ preventScroll: true });
  }, [open, book]);

  const choose = (index: number) => {
    onSection(index);
    close();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Keys stay in the menu (the reader turns sections on ← →).
    event.stopPropagation();
    const items = [...(panel.current?.querySelectorAll<HTMLElement>("[data-item]") ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const grid = shown?.numbered && nested && book !== null;
    const columns = grid ? 6 : 1;
    const move = (step: number) => {
      event.preventDefault();
      items[Math.min(items.length - 1, Math.max(0, at < 0 ? 0 : at + step))]?.focus();
    };
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown") move(columns);
    else if (event.key === "ArrowUp") move(-columns);
    else if (grid && event.key === "ArrowRight") move(1);
    else if (grid && event.key === "ArrowLeft") move(-1);
    else if (event.key === "Home") move(-items.length);
    else if (event.key === "End") move(items.length);
    else if (nested && book !== null && (event.key === "Backspace" || (!grid && event.key === "ArrowLeft"))) {
      event.preventDefault();
      setBook(null);
    }
  };

  const section = sections[sectionIndex];
  const itemClass = (active: boolean) =>
    `flex w-full items-center justify-between gap-3 px-3 text-left text-sm font-semibold outline-offset-[-2px] ${
      active ? "bg-ink text-canvas" : "hover:bg-surface"
    }`;

  return (
    <div ref={root} className="relative" onKeyDown={onKeyDown}>
      <span className="micro rule-t block pt-2 text-muted" id="contents-label">
        {t.contents}
      </span>
      <button
        ref={toggle}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-labelledby="contents-label contents-value"
        className="mt-3 flex h-12 w-full items-center justify-between gap-3 border border-ink bg-canvas px-3 text-left text-sm font-semibold hover:bg-surface"
        onClick={() => {
          if (open) return close();
          setBook(nested ? currentGroup : null);
          setOpen(true);
        }}
      >
        <span id="contents-value" className="min-w-0 truncate">
          {nested && !section.title.startsWith(section.bookTitle) && <span className="text-muted">{section.bookTitle} · </span>}
          {section.title}
        </span>
        <ChevronDown size={16} strokeWidth={1.5} className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          ref={panel}
          className="absolute inset-x-0 top-full z-30 -mt-px flex max-h-[min(26rem,60vh)] flex-col border border-ink bg-canvas"
          style={{ boxShadow: "var(--shadow)" }}
        >
          {shown === null ? (
            <>
              <p className="micro rule-b flex shrink-0 justify-between px-3 py-2.5 text-muted">
                <span>{t.booksHeading}</span>
                <span className="tnum">{groups.length}</span>
              </p>
              <ul className="overflow-y-auto py-1" role="menu">
                {groups.map((group, g) => (
                  <li key={`${group.book}-${g}`} role="none">
                    <button
                      type="button"
                      role="menuitem"
                      data-item
                      {...(g === currentGroup ? { "data-current": "" } : {})}
                      className={`${itemClass(false)} min-h-10`}
                      onClick={() => setBook(g)}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className={`h-1.5 w-1.5 shrink-0 ${g === currentGroup ? "bg-accent" : ""}`} aria-hidden="true" />
                        <span className="truncate">{group.book}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1 text-muted">
                        <span className="tnum text-xs">{group.items.length}</span>
                        <ChevronRight size={14} strokeWidth={1.5} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              {nested && (
                <button
                  type="button"
                  className="micro rule-b flex shrink-0 items-center gap-2 px-3 py-2.5 text-left text-muted hover:text-ink"
                  onClick={() => setBook(null)}
                >
                  <ArrowLeft size={14} strokeWidth={1.5} />
                  <span className="min-w-0 flex-1 truncate">{t.allBooks}</span>
                  <span className="truncate normal-case tracking-normal text-ink">{shown.book}</span>
                </button>
              )}
              {nested && shown.numbered ? (
                <div className="grid grid-cols-6 gap-px overflow-y-auto p-2" role="menu">
                  {shown.items.map((item) => (
                    <button
                      key={item.index}
                      type="button"
                      role="menuitem"
                      data-item
                      {...(item.index === sectionIndex ? { "data-current": "" } : {})}
                      aria-label={`${shown.book} ${item.label}`}
                      className={`tnum h-10 text-sm font-semibold outline-offset-[-2px] ${
                        item.index === sectionIndex ? "bg-ink text-canvas" : "hover:bg-surface"
                      }`}
                      onClick={() => choose(item.index)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              ) : (
                <ul className="overflow-y-auto py-1" role="menu">
                  {shown.items.map((item) => (
                    <li key={item.index} role="none">
                      <button
                        type="button"
                        role="menuitem"
                        data-item
                        {...(item.index === sectionIndex ? { "data-current": "" } : {})}
                        className={`${itemClass(item.index === sectionIndex)} min-h-10 py-2`}
                        onClick={() => choose(item.index)}
                      >
                        <span>{item.label}</span>
                        {item.index === sectionIndex && <Check size={14} strokeWidth={2} className="shrink-0" />}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

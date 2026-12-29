import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CATALOG } from "../data";
import { useLocale } from "../i18n/locale";
import { LOCALES, localesWithWorks, type Locale } from "../i18n/strings";
import { Flag } from "./Flag";

/** The languages on offer, those with works in the catalog: a language joins the menu with its first work. */
const OFFERED = localesWithWorks(CATALOG);

/** Interface-language picker, styled like the reader's Contents menu, each language with its flag. Each language shows only its own works. */
export function LanguageMenu() {
  const { locale, setLocale, t } = useLocale();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLUListElement>(null);
  const current = LOCALES.find((l) => l.id === locale)!;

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

  // Opens on the current language, focused.
  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>("[data-current]")?.focus();
  }, [open]);

  const choose = (id: Locale) => {
    setLocale(id);
    close();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!open) return;
    // Keys stay in the menu (the reader turns sections on ← →).
    event.stopPropagation();
    const items = [...(panel.current?.querySelectorAll<HTMLElement>("[data-item]") ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const move = (index: number) => {
      event.preventDefault();
      items[Math.min(items.length - 1, Math.max(0, index))]?.focus();
    };
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowDown") move(at + 1);
    else if (event.key === "ArrowUp") move(at - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(items.length - 1);
    else if (event.key === "Tab") close(false);
  };

  // One width for every language, so the header stays still when the language changes. The header has no room for a
  // wider one (its controls come within 4px of a 390px phone's edge, and run under the tagline at 1024px), so the
  // toggle and the items pad their sides by 0.5rem, not the Contents menu's 0.75rem, and set the flag, the label and
  // the chevron or check 0.375rem apart, not 0.5rem, to fit the longest label (Français, 56.1px) with 7px to spare.
  // LanguageMenu.test.ts checks every label's measured width against it.
  return (
    <div ref={root} className="relative w-[8rem]" onKeyDown={onKeyDown}>
      <button
        ref={toggle}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`${t.language}: ${current.label}`}
        className="flex h-11 w-full items-center justify-between gap-1.5 border border-ink bg-canvas px-2 text-left text-sm font-semibold hover:bg-surface"
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <Flag locale={current.id} />
          <span lang={current.id} className="truncate">
            {current.label}
          </span>
        </span>
        <ChevronDown size={16} strokeWidth={1.5} className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul
          ref={panel}
          role="menu"
          aria-label={t.language}
          className="absolute inset-x-0 top-full z-30 -mt-px border border-ink bg-canvas py-1"
          style={{ boxShadow: "var(--shadow)" }}
        >
          {OFFERED.map(({ id, label }) => {
            const active = id === locale;
            return (
              <li key={id} role="none">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  data-item
                  {...(active ? { "data-current": "" } : {})}
                  lang={id}
                  className={`flex min-h-10 w-full items-center justify-between gap-1.5 px-2 py-2 text-left text-sm font-semibold outline-offset-[-2px] ${
                    active ? "bg-ink text-canvas" : "hover:bg-surface"
                  }`}
                  onClick={() => choose(id)}
                >
                  <span className="flex items-center gap-1.5">
                    <Flag locale={id} />
                    {label}
                  </span>
                  {active && <Check size={14} strokeWidth={2} className="shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

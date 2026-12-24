import { ArrowLeft, ArrowRight, BookOpen, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { langTagOf, type LoadedWork, type WorkMeta } from "../data";
import { useLocale } from "../i18n/locale";
import { CautionNote } from "./Caution";
import { ContentsMenu } from "./ContentsMenu";
import { PassageText } from "./SortableCard";
import { SourceCredit } from "./SourceCredit";
import { TimelineBar } from "./TimelineBar";

interface ReaderProps {
  work: WorkMeta;
  text: LoadedWork;
  sectionIndex: number;
  onSection: (index: number) => void;
  /** Passage (index into the work) to scroll to and select on opening, e.g. from "Read in context". */
  focusPassage?: number;
  onPlay: () => void;
  onClose: () => void;
}

/** Plain reading mode: the full text, one section (chapter, scene, letter, session) at a time. */
/** Fraction of the viewport height where the passage being read is picked. */
const READING_LINE = 0.3;

export function Reader({ work, text, sectionIndex, onSection, focusPassage, onPlay, onClose }: ReaderProps) {
  const { t } = useLocale();
  const { sections, passages } = text;
  const section = sections[sectionIndex];
  const verse = work.format === "verse";
  const top = useRef<HTMLDivElement>(null);
  const rows = useRef(new Map<number, HTMLDivElement>());
  const inSection = (index?: number) => index !== undefined && index >= section.start && index < section.end;
  // The passage being read: follows the scroll position, a click, or the passage opened from a round.
  const [current, setCurrent] = useState(() => (inSection(focusPassage) ? focusPassage! : section.start));

  useEffect(() => {
    if (inSection(focusPassage)) {
      setCurrent(focusPassage!);
      // Put the passage's top just past the reading line, so the scroll tracker keeps it selected.
      const row = rows.current.get(focusPassage!);
      if (row) window.scrollTo({ top: Math.max(0, row.getBoundingClientRect().top + window.scrollY - window.innerHeight * READING_LINE + 4) });
    } else {
      setCurrent(section.start);
      top.current?.scrollIntoView({ block: "start" });
    }
    // Only a new section (or a new focus target) repositions the page.
  }, [sectionIndex, focusPassage]);

  useEffect(() => {
    let frame = 0;
    const pick = () => {
      frame = 0;
      const line = window.innerHeight * READING_LINE;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let next = section.start;
      for (let i = section.start; i < section.end; i++) {
        const row = rows.current.get(i);
        if (row && (atBottom || row.getBoundingClientRect().top <= line)) next = i;
      }
      setCurrent(next);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(pick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [section.start, section.end]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName)) return;
      if (event.key === "ArrowRight" && sectionIndex < sections.length - 1) onSection(sectionIndex + 1);
      if (event.key === "ArrowLeft" && sectionIndex > 0) onSection(sectionIndex - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sectionIndex, sections.length, onSection]);

  const navButton = (dir: -1 | 1) => {
    const target = sectionIndex + dir;
    const disabled = target < 0 || target >= sections.length;
    return (
      <button
        type="button"
        className={`btn h-12 min-w-0 flex-1 ${dir === 1 ? "justify-end" : "justify-start"}`}
        disabled={disabled}
        onClick={() => onSection(target)}
      >
        {dir === -1 && <ArrowLeft size={16} strokeWidth={1.5} />}
        <span className="truncate">{disabled ? (dir === -1 ? t.beginning : t.theEnd) : sections[target].title}</span>
        {dir === 1 && <ArrowRight size={16} strokeWidth={1.5} />}
      </button>
    );
  };

  return (
    <div ref={top} className="grid scroll-mt-6 grid-cols-12 gap-x-6 gap-y-8 pb-16">
      <aside className="col-span-12 lg:col-span-4">
        <div className="space-y-6 lg:sticky lg:top-6">
          <button type="button" className="micro flex items-center gap-2 text-muted hover:text-ink" onClick={onClose}>
            <ArrowLeft size={14} strokeWidth={1.5} /> {t.backToLibrary}
          </button>
          <div>
            <p className="micro flex items-center gap-2 text-muted">
              <BookOpen size={14} strokeWidth={1.5} /> {t.reading}
            </p>
            <h1 lang={langTagOf(work)} className="display mt-2 text-[2.2rem] sm:text-[2.8rem]">
              {work.title}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {work.author} · {work.yearLabel}
            </p>
            <SourceCredit credit={work.credit} className="mt-1" />
            <CautionNote caution={work.caution} className="mt-1" />
          </div>

          <ContentsMenu sections={sections} sectionIndex={sectionIndex} onSection={onSection} />

          <div>
            <p className="micro mb-5 flex justify-between text-muted">
              <span>{t.positionInWork}</span>
              <span className="tnum">
                {String(sectionIndex + 1).padStart(2, "0")} / {String(sections.length).padStart(2, "0")}
              </span>
            </p>
            <TimelineBar markers={[{ key: "here", percent: passages[current]?.locationPercent ?? section.locationPercent }]} showValue animate decimals={1} className="text-ink" />
          </div>

          <button type="button" className="btn btn-solid h-12 w-full justify-between px-5" onClick={onPlay}>
            <span className="flex items-center gap-2">
              <Play size={16} strokeWidth={1.5} /> {t.playRound}
            </span>
            <ArrowRight size={16} strokeWidth={1.5} />
          </button>
        </div>
      </aside>

      <article className="col-span-12 lg:col-span-8" aria-labelledby="reader-section">
        {/* Above the text so the buttons stay put whatever the section's length. */}
        <nav className="flex gap-2" aria-label={t.sectionNavigation}>
          {navButton(-1)}
          {navButton(1)}
        </nav>
        <p className="micro mt-2 text-center text-muted">{t.keysTurnSections}</p>
        <header className="rule-b mt-8 pb-4">
          {work.isSeries && section.bookTitle !== section.title && (
            <p lang={langTagOf(work)} className="micro text-muted">
              {section.bookTitle}
            </p>
          )}
          <h2 id="reader-section" className="display mt-1 text-[1.8rem] sm:text-[2.2rem]">
            {section.title}
          </h2>
        </header>
        <div className="mx-auto mt-8 max-w-[70ch] space-y-5 pl-5">
          {passages.slice(section.start, section.end).map((passage, offset) => {
            const index = section.start + offset;
            return (
              <div
                key={passage.id}
                ref={(el) => {
                  if (el) rows.current.set(index, el);
                  else rows.current.delete(index);
                }}
                className={`relative ${verse ? "grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3" : ""}`}
                onClick={() => setCurrent(index)}
                aria-current={index === current ? "location" : undefined}
              >
                {index === current && (
                  <svg className="absolute -left-5 top-[0.6rem] text-[var(--accent)]" width="7" height="10" viewBox="0 0 7 10" aria-hidden="true">
                    <path d="M0 0 L7 5 L0 10 Z" fill="currentColor" />
                  </svg>
                )}
                {verse && (
                  <span className="micro tnum pt-1.5 text-muted">{/§?\d+(?:–\d+)?$/.exec(passage.chapterOrSection)?.[0]}</span>
                )}
                <PassageText
                  text={passage.text}
                  format={work.format}
                  lang={langTagOf(work)}
                  oldHangul={work.oldHangul}
                  smallHan={work.smallHan}
                  className="text-[1.05rem] leading-[1.7] sm:text-[1.12rem]"
                />
              </div>
              );
          })}
        </div>
      </article>
    </div>
  );
}

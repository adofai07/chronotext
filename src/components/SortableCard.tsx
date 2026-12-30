import { useSortable, type NewIndexGetter } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Check, MapPin, Menu, Pin } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { Passage, TextFormat } from "../data";
import { useLocale } from "../i18n/locale";
import { slotLabel } from "../utils/gameEngine";
import { TimelineBar } from "./TimelineBar";

export interface CardResult {
  submittedIndex: number;
  trueIndex: number;
}

export interface CardFaceProps {
  passage: Passage;
  /** 1–6 colour token that stays with this passage for the whole round. */
  colorIndex: number;
  /** Revealed location (hint or post-submit). */
  citation: string | null;
  locked?: boolean;
  /** Present after submit: where the player put it vs. where it belongs. */
  result?: CardResult;
  /** Floating copy rendered inside the DragOverlay. */
  overlay?: boolean;
  /** How the work is laid out: play speaker names ("HAMLET.") become labels, PEP code is set in Fira Code. */
  format?: TextFormat;
  /** The text's language (BCP 47), so it is read and set in the right font. */
  lang?: string;
  /** The work is in Old Hangul: its text is set in the Old Hangul font. */
  oldHangul?: boolean;
  /** The work prints each Hanja small after its Hangul reading: Han characters are set small and raised. */
  smallHan?: boolean;
  controls?: ReactNode;
}

const hairline = "color-mix(in srgb, currentColor 35%, transparent)";

// Play passages put each speech on its own line as "SPEAKER. text": a name in capitals, in any script's capitals
// (PÁRMENO, DOÑA FRANCISCA, MÉPHISTOPHÉLÈS), with apostrophes, hyphens and spaces (JEAN-JACQUES) and the ß German
// prints have no capital for (GROßMUTTER), a comma between the names of those who speak together (MACBETH, LENNOX;
// LUCRECIA, MELIBEA) or a German und or French et (FAUST und MEPHISTOPHELES), an ordinal before it (1. BÜRGER, 2e
// GARDE) or a number with its ordinal sign at the end (REGIDOR 1.º, SOLDADO 1º). A stage direction in parentheses may
// follow the name (MEPHISTOPHELES (allein). Habe nun…): the name is set apart, and the direction stays in the text.
const SPEAKER_RE = /^((?:\d+(?:\.|er|re|e) )?\p{Lu}[\p{Lu}\p{M}ß’', -]*(?:(?: und | et )\p{Lu}[\p{Lu}\p{M}ß’', -]*)*(?:\p{Lu}|\p{M}|ß|\d\.?º))(?:\. | (?=\([^()\n]*\)(?:[.:](?: |$)| )))/u;
// Code (PEPs): a fenced block "\n```\n…\n```" (odd parts after splitting) and `code spans`.
const CODE_BLOCK_RE = /\n```\n([\s\S]*?)\n```[ \n]?/;
const CODE_SPAN_RE = /`([^`\n]+)`/;
// A run of Han characters: CJK Unified Ideographs and Extension A, the compatibility ideographs, the supplementary planes.
const HAN_RE = /([\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u{20000}-\u{3FFFF}]+)/u;

/** A line of text with its `code spans` set in Fira Code. */
function withCodeSpans(line: string) {
  if (!line.includes("`")) return line;
  return line.split(CODE_SPAN_RE).map((part, i) =>
    i % 2 ? (
      <code key={i} className="code-span">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

/** Text with its runs of Han characters set small and raised (`.small-han`). */
function withSmallHan(text: string) {
  if (!HAN_RE.test(text)) return text;
  return text.split(HAN_RE).map((part, i) =>
    i % 2 ? (
      <span key={i} className="small-han">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/**
 * Passage body: keeps verse line breaks, sets play speaker names as bold small labels and code in Fira
 * Code. An Old Hangul work's text is set in the Old Hangul font, so its old and modern syllables match,
 * and a work that prints each Hanja small after its reading (`smallHan`) sets the Hanja small and raised.
 */
export function PassageText({
  text,
  format,
  lang,
  oldHangul = false,
  smallHan = false,
  className = "text-[0.98rem] font-medium leading-[1.5] sm:text-[1.05rem]",
}: {
  text: string;
  format: TextFormat;
  lang?: string;
  oldHangul?: boolean;
  smallHan?: boolean;
  className?: string;
}) {
  const inline = (part: string) => (smallHan ? withSmallHan(part) : part);
  return (
    // break-words: a word longer than the line (a cipher, a long address) breaks rather than run out of the card.
    <div lang={lang} className={`${oldHangul ? `old-hangul ${className}` : className} break-words`}>
      {(format === "code" ? text.split(CODE_BLOCK_RE) : [text]).map((part, p) =>
        p % 2 ? (
          <pre key={p} className="code-block">
            <code>{part}</code>
          </pre>
        ) : (
          part.split("\n").map((line, i) => {
            // An empty line between lines is a stanza break.
            if (!line) return i > 0 ? <span key={`${p}-${i}`} className="block h-[0.75em]" aria-hidden="true" /> : null;
            const speaker = format === "play" ? SPEAKER_RE.exec(line) : null;
            return (
              <span key={`${p}-${i}`} className="block">
                {speaker ? (
                  <>
                    <span className="micro mr-1.5 font-extrabold">{speaker[1]}</span>
                    {inline(line.slice(speaker[0].length))}
                  </>
                ) : (
                  format === "code" ? withCodeSpans(line) : inline(line)
                )}
              </span>
            );
          })
        ),
      )}
    </div>
  );
}

/** Presentational colored sentence block (used in the list, the drag overlay and the results). */
export function CardFace({ passage, colorIndex, citation, locked, result, overlay, format, lang, oldHangul, smallHan, controls }: CardFaceProps) {
  const { t } = useLocale();
  const exact = result && result.submittedIndex === result.trueIndex;
  const style: CSSProperties = {
    background: `var(--block-${colorIndex}-bg)`,
    color: `var(--block-${colorIndex}-ink)`,
    boxShadow: overlay ? "var(--shadow)" : locked ? "inset 0 0 0 2px currentColor" : undefined,
    outline: overlay ? "2px solid var(--ink)" : undefined,
    transform: overlay ? "scale(1.01)" : undefined,
  };

  return (
    <div className="relative flex h-full min-h-[5.5rem] w-full" style={style}>
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:p-5">
        {(citation || result || locked) && (
          <div className="micro flex flex-wrap items-center gap-1.5">
            {result &&
              (exact ? (
                <span className="inline-flex items-center gap-1 bg-current px-1.5 py-0.5">
                  <span style={{ color: `var(--block-${colorIndex}-bg)` }} className="inline-flex items-center gap-1">
                    <Check size={12} strokeWidth={2.5} /> {t.exact}
                  </span>
                </span>
              ) : (
                <span className="tnum border border-current px-1.5 py-0.5">
                  {t.yourSlot(slotLabel(result.submittedIndex), slotLabel(result.trueIndex))}
                </span>
              ))}
            {citation && (
              <span className="inline-flex items-center gap-1 border border-current px-1.5 py-0.5 normal-case tracking-[0.02em]">
                <MapPin size={11} strokeWidth={2} />
                {citation}
              </span>
            )}
            {locked && !result && (
              <span className="inline-flex items-center gap-1 border border-current px-1.5 py-0.5">
                <Pin size={11} strokeWidth={2} /> {t.locked}
              </span>
            )}
          </div>
        )}
        <PassageText text={passage.text} format={format ?? "prose"} lang={lang} oldHangul={oldHangul} smallHan={smallHan} />
        {result && (
          <TimelineBar
            className="mt-auto pt-1"
            markers={[{ key: passage.id, percent: passage.locationPercent }]}
            showValue
            ariaLabel={t.throughWork(Math.round(passage.locationPercent))}
          />
        )}
      </div>
      {locked && !result ? (
        <div className="hatch flex w-10 shrink-0 items-start justify-center border-l pt-3" style={{ borderColor: hairline }} aria-hidden="true">
          <span className="p-1" style={{ background: `var(--block-${colorIndex}-bg)` }}>
            <Pin size={16} strokeWidth={1.75} />
          </span>
        </div>
      ) : (
        controls && (
          <div className="flex w-11 shrink-0 flex-col border-l" style={{ borderColor: hairline }}>
            {controls}
          </div>
        )
      )}
    </div>
  );
}

/** Three-bar grip shown in the card's right-hand strip. */
export function DragHandle() {
  return (
    <div className="flex flex-1 items-center justify-center opacity-70" aria-hidden="true">
      <Menu size={18} strokeWidth={1.5} />
    </div>
  );
}

interface SortableCardProps {
  passage: Passage;
  index: number;
  colorIndex: number;
  citation: string | null;
  locked: boolean;
  /** Live projected slot while this card is being dragged (null otherwise). */
  projectedIndex: number | null;
  format: TextFormat;
  lang?: string;
  oldHangul?: boolean;
  smallHan?: boolean;
  getNewIndex: NewIndexGetter;
  style?: CSSProperties;
}

/** A draggable card in the active round; dragging is the only way to move it. Locked cards are pinned. */
export function SortableCard({
  passage,
  index,
  colorIndex,
  citation,
  locked,
  projectedIndex,
  format,
  lang,
  oldHangul,
  smallHan,
  getNewIndex,
  style,
}: SortableCardProps) {
  const { t } = useLocale();
  const { setNodeRef, listeners, isDragging, transform, transition } = useSortable({
    id: passage.id,
    // Locked cards can't be picked up but stay droppable so the projection can skip past them.
    disabled: { draggable: locked, droppable: false },
    getNewIndex,
  });

  return (
    <div
      ref={setNodeRef}
      data-card-id={passage.id}
      aria-roledescription={locked ? t.lockedCard : t.draggableCard}
      className={`relative h-full touch-manipulation select-none ${locked ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}
      style={{ ...style, transform: CSS.Translate.toString(transform), transition }}
      {...(locked ? {} : listeners)}
    >
      <div className={isDragging ? "invisible h-full" : "h-full"}>
        <CardFace
          passage={passage}
          colorIndex={colorIndex}
          citation={citation}
          locked={locked}
          format={format}
          lang={lang}
          oldHangul={oldHangul}
          smallHan={smallHan}
          controls={<DragHandle />}
        />
      </div>
      {isDragging && (
        <div
          className="drop-placeholder absolute inset-0 flex items-center px-4 sm:px-5"
          style={{ borderColor: `var(--block-${colorIndex}-bg)` }}
          aria-hidden="true"
        >
          <span className="micro tnum">{t.position(slotLabel(projectedIndex ?? index))}</span>
        </div>
      )}
    </div>
  );
}

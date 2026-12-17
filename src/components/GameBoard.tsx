import {
  closestCenter,
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, type NewIndexGetter, type SortingStrategy } from "@dnd-kit/sortable";
import { ArrowRight, Pin } from "lucide-react";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { formatCitation, langTagOf } from "../data";
import { useLocale } from "../i18n/locale";
import { moveUnlocked, projectedSlot, slotLabel } from "../utils/gameEngine";
import type { Round } from "../utils/round";
import { CardFace, DragHandle, SortableCard } from "./SortableCard";

interface GameBoardProps {
  round: Round;
  onMove: (from: number, to: number) => void;
  onSubmit: () => void;
}

const FLIP_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const FLIP_MS = 520;

/**
 * Sorting strategy that understands locked slots. dnd-kit calls it for every item (including the
 * drag source, which renders as the dotted placeholder) with the current active/over indices; we
 * compute the projected order with the same helper used on drop, then stack the blocks (each as
 * tall as its text) in that order and translate each item to its place in the stack.
 */
function createLockedStrategy(order: string[], locked: ReadonlySet<string>): SortingStrategy {
  return ({ rects, activeIndex, overIndex, index }) => {
    if (activeIndex < 0 || overIndex < 0) return null;
    const current = rects[index];
    if (!current || rects.some((r) => !r)) return null;
    const projected = moveUnlocked(order, locked, activeIndex, overIndex);
    const gap = rects.length > 1 ? rects[1].top - (rects[0].top + rects[0].height) : 0;
    let top = rects[0].top;
    for (const id of projected) {
      if (id === order[index]) return { x: 0, y: top - current.top, scaleX: 1, scaleY: 1 };
      top += rects[order.indexOf(id)].height + gap;
    }
    return null;
  };
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function GameBoard({ round, onMove, onSubmit }: GameBoardProps) {
  const { order, work, cards, colorOf, phase } = round;
  const { t } = useLocale();
  const submitted = phase === "submitted";
  const lang = langTagOf(work);
  const locked = useMemo(() => new Set(round.locked), [round.locked]);
  const revealed = useMemo(() => new Set(round.revealed), [round.revealed]);

  const listRef = useRef<HTMLDivElement>(null);
  /** Card tops relative to the list, captured just before submit for the FLIP animation. */
  const flipFrom = useRef<Map<string, number> | null>(null);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 160, tolerance: 8 } }),
  );

  const strategy = useMemo(() => createLockedStrategy(order, locked), [order, locked]);
  const getNewIndex = useCallback<NewIndexGetter>(
    ({ id, items, activeIndex, overIndex }) => moveUnlocked(items as string[], locked, activeIndex, overIndex).indexOf(String(id)),
    [locked],
  );

  const activeIndex = activeId ? order.indexOf(activeId) : -1;
  const overIndex = overId ? order.indexOf(overId) : -1;
  const projected = activeIndex >= 0 ? projectedSlot(order, locked, activeIndex, overIndex >= 0 ? overIndex : activeIndex) : null;

  /** Block tops (relative to the list) and heights, measured when a drag starts. */
  const dragLayout = useRef<{ tops: number[]; heights: number[] } | null>(null);
  // Slot numbers follow the blocks: while dragging, each moves to the top of the block that
  // would land in its slot (blocks are as tall as their text, so slots shift with the order).
  const railShift = useMemo(() => {
    const layout = dragLayout.current;
    if (activeIndex < 0 || overIndex < 0 || !layout || layout.tops.length !== order.length) return null;
    const projectedOrder = moveUnlocked(order, locked, activeIndex, overIndex);
    const gap = order.length > 1 ? layout.tops[1] - (layout.tops[0] + layout.heights[0]) : 0;
    let top = layout.tops[0];
    return projectedOrder.map((id, i) => {
      const shift = top - layout.tops[i];
      top += layout.heights[order.indexOf(id)] + gap;
      return shift;
    });
  }, [activeIndex, overIndex, order, locked]);

  const handleDragStart = ({ active }: DragStartEvent) => {
    const list = listRef.current;
    if (list) {
      const listTop = list.getBoundingClientRect().top;
      const rects = [...list.querySelectorAll<HTMLElement>("[role=listitem]")].map((el) => el.getBoundingClientRect());
      dragLayout.current = { tops: rects.map((r) => r.top - listTop), heights: rects.map((r) => r.height) };
    }
    setActiveId(String(active.id));
    setOverId(String(active.id));
  };
  const handleDragOver = ({ over }: DragOverEvent) => setOverId(over ? String(over.id) : null);
  const resetDrag = () => {
    setActiveId(null);
    setOverId(null);
  };
  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    const from = order.indexOf(String(active.id));
    const to = over ? order.indexOf(String(over.id)) : -1;
    resetDrag();
    if (from >= 0 && to >= 0 && from !== to) onMove(from, to);
  };

  const handleSubmit = () => {
    const list = listRef.current;
    if (list) {
      const listTop = list.getBoundingClientRect().top;
      const tops = new Map<string, number>();
      list.querySelectorAll<HTMLElement>("[data-card-id]").forEach((el) => {
        tops.set(el.dataset.cardId!, el.getBoundingClientRect().top - listTop);
      });
      flipFrom.current = tops;
    }
    onSubmit();
  };

  // FLIP: after the order switches to the true order, invert each card back to where the player
  // left it (translateY), then release it to glide into its true slot. Measured relative to the
  // list so layout changes above the board don't skew the motion.
  useLayoutEffect(() => {
    const from = flipFrom.current;
    const list = listRef.current;
    if (!submitted || !from || !list) return;
    if (prefersReducedMotion()) {
      flipFrom.current = null;
      return;
    }
    const listTop = list.getBoundingClientRect().top;
    const moving: HTMLElement[] = [];
    list.querySelectorAll<HTMLElement>("[data-card-id]").forEach((el) => {
      const before = from.get(el.dataset.cardId!);
      if (before === undefined) return;
      const delta = before - (el.getBoundingClientRect().top - listTop);
      if (Math.abs(delta) < 1) return;
      el.style.transition = "none";
      el.style.transform = `translateY(${delta}px)`;
      el.style.zIndex = "1";
      moving.push(el);
    });
    if (moving.length === 0) {
      flipFrom.current = null;
      return;
    }
    void list.offsetHeight; // commit the inverted positions before transitioning
    const frame = requestAnimationFrame(() => {
      flipFrom.current = null;
      moving.forEach((el, i) => {
        el.style.transition = `transform ${FLIP_MS}ms ${FLIP_EASING} ${120 + i * 40}ms`;
        el.style.transform = "";
        el.addEventListener(
          "transitionend",
          () => {
            el.style.transition = "";
            el.style.zIndex = "";
          },
          { once: true },
        );
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      if (flipFrom.current) {
        // Effect torn down before the animation started (e.g. StrictMode re-run): reset cleanly.
        moving.forEach((el) => {
          el.style.transition = "";
          el.style.transform = "";
          el.style.zIndex = "";
        });
      }
    };
  }, [submitted]);

  const status = submitted ? (round.outcome === "wrong" ? t.statusWrong : t.statusCorrect) : t.statusPlaying;

  const citationFor = (id: string) => (submitted || revealed.has(id) ? formatCitation(work, cards[id]) : null);

  const rail = order.map((id, i) => (
    <div
      key={`slot-${i}`}
      aria-hidden="true"
      className="flex flex-col items-start gap-1 border-t border-ink pr-2 pt-2"
      style={{
        gridRow: i + 1,
        gridColumn: 1,
        transform: railShift?.[i] ? `translateY(${railShift[i]}px)` : undefined,
        // Animate only while dragging: after the drop the rows reflow to the same place at once.
        transition: railShift ? "transform 200ms ease" : undefined,
      }}
    >
      <span className="tnum display text-[1.5rem] sm:text-[1.9rem]">{slotLabel(i)}</span>
      {!submitted && locked.has(id) && <Pin size={14} strokeWidth={1.5} className="text-muted" />}
    </div>
  ));

  const activeCard = activeId ? cards[activeId] : null;

  return (
    <div>
      <div
        className="micro mb-4 flex min-h-[2.5rem] items-center justify-between gap-3 border border-rule px-3 py-2 text-muted"
        role="status"
        aria-live="polite"
      >
        <span>{status}</span>
        <span className="hidden sm:inline">{t.earliestLatest}</span>
      </div>

      <div
        ref={listRef}
        role="list"
        aria-label={submitted ? t.trueOrder : t.yourOrder}
        className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-y-3 sm:grid-cols-[4.25rem_minmax(0,1fr)]"
      >
        {rail}
        {submitted ? (
          order.map((id, i) => (
            <div key={id} role="listitem" data-card-id={id} className="relative" style={{ gridRow: i + 1, gridColumn: 2 }}>
              <CardFace
                passage={cards[id]}
                colorIndex={colorOf[id]}
                citation={citationFor(id)}
                result={round.score?.placements[id]}
                format={work.format}
                lang={lang}
                oldHangul={work.oldHangul}
                smallHan={work.smallHan}
              />
            </div>
          ))
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onDragCancel={resetDrag}
          >
            <SortableContext items={order} strategy={strategy}>
              {order.map((id, i) => (
                <div key={id} role="listitem" style={{ gridRow: i + 1, gridColumn: 2 }} className="min-w-0">
                  <SortableCard
                    passage={cards[id]}
                    index={i}
                    colorIndex={colorOf[id]}
                    citation={citationFor(id)}
                    locked={locked.has(id)}
                    projectedIndex={activeId === id ? projected : null}
                    format={work.format}
                    lang={lang}
                    oldHangul={work.oldHangul}
                    smallHan={work.smallHan}
                    getNewIndex={getNewIndex}
                  />
                </div>
              ))}
            </SortableContext>
            <DragOverlay dropAnimation={{ duration: 220, easing: FLIP_EASING }}>
              {activeCard ? (
                <div className="h-full cursor-grabbing">
                  <CardFace
                    passage={activeCard}
                    colorIndex={colorOf[activeCard.id]}
                    citation={citationFor(activeCard.id)}
                    overlay
                    format={work.format}
                    lang={lang}
                    oldHangul={work.oldHangul}
                    smallHan={work.smallHan}
                    controls={<DragHandle />}
                  />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        )}
      </div>

      {!submitted && (
        <div className="mt-6 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-ink pt-4 sm:flex-row sm:items-center">
          <p className="micro text-muted">{t.dragHelp}</p>
          <button type="button" className="btn btn-solid h-14 justify-between gap-6 px-6 text-sm" onClick={handleSubmit}>
            {t.checkOrder} <ArrowRight size={18} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}

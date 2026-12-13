import type { CompactWork, Passage } from "./types";

/** Expands a compact work file into Passages (orderIndex = position in the file). */
export function decodeWork(work: CompactWork, isSeries: boolean): Passage[] {
  if (work.v !== 1) throw new Error(`Unsupported book format v${String(work.v)} for ${work.id}`);
  return work.passages.map(([sectionIndex, locationPercent, text, suffix], orderIndex) => {
    const [bookIndex, label] = work.sections[sectionIndex];
    return {
      id: `${work.id}-${orderIndex}`,
      orderIndex,
      bookTitle: work.books[bookIndex],
      ...(isSeries ? { bookNumber: bookIndex + 1 } : {}),
      chapterOrSection: suffix ? `${label}${suffix}` : label,
      locationPercent,
      text,
    };
  });
}

/** A readable unit of a work (chapter, Bible chapter, scene, letter, session) for the reader. */
export interface ReaderSection {
  /** "Chapter 14", "Genesis 1", "Act III, Scene I". */
  title: string;
  bookTitle: string;
  /** Passage index range [start, end). */
  start: number;
  end: number;
  /** Location of the section's first passage, 0–100. */
  locationPercent: number;
}

/**
 * Splits a work into its sections in reading order: runs of consecutive passages sharing a section.
 * Verse citations ("Genesis 1:" + "1–3") read as the chapter ("Genesis 1").
 */
export function decodeSections(work: CompactWork): ReaderSection[] {
  const sections: ReaderSection[] = [];
  work.passages.forEach(([sectionIndex, locationPercent], i) => {
    const previous = sections.at(-1);
    if (previous && work.passages[i - 1][0] === sectionIndex) {
      previous.end = i + 1;
      return;
    }
    const [bookIndex, label] = work.sections[sectionIndex];
    sections.push({
      title: label.replace(/(\s*·\s*|:)$/, "").trim(),
      bookTitle: work.books[bookIndex],
      start: i,
      end: i + 1,
      locationPercent,
    });
  });
  return sections;
}

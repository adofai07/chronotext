import { CATALOG } from "./catalog";
import { decodeSections, decodeWork, type ReaderSection } from "./decode";
import type { CompactWork, Language, Passage, SourceCategory, WorkMeta } from "./types";

export * from "./types";
export { CATALOG };
export type { ReaderSection };

export type CategoryFilter = "all" | SourceCategory;

export function filterCatalog(works: WorkMeta[], filter: CategoryFilter): WorkMeta[] {
  return filter === "all" ? works : works.filter((w) => w.category === filter);
}

/** The works written in any of `languages` (the interface language picks which: LOCALE_LANGUAGES). */
export function filterLanguage(works: WorkMeta[], languages: readonly Language[]): WorkMeta[] {
  return works.filter((w) => languages.includes(w.language));
}

/**
 * Render tags for languages whose own tag would pick the wrong glyphs. Classical Chinese from Korea
 * renders as "ko": Hanja in their Korean forms from Noto Sans KR, and Korean system fonts (Malgun
 * Gothic, Apple SD Gothic Neo) first for those it lacks, in every browser. "lzh" alone leaves the
 * fallback to the browser's locale, and shapers read it as Traditional Chinese.
 */
const RENDER_TAGS: Partial<Record<Language, string>> = { lzh: "ko" };

/** The tag passages are rendered with, so each script gets its own font ("zh-Hant" → Noto Sans TC). */
export const langTagOf = (work: Pick<WorkMeta, "language" | "langTag">): string => work.langTag ?? RENDER_TAGS[work.language] ?? work.language;

/**
 * Letters a reader types as two, or as another letter, in a search: "strasse" finds "Straße", "oeuvre" finds "Œuvre",
 * "aesop" finds "Æsop", and the long s of an old print (ſ) is an s. NFD does not take them apart, since none of them
 * is a letter with a mark on it.
 */
const SPELLED_OUT: Record<string, string> = { ß: "ss", œ: "oe", æ: "ae", ſ: "s" };

/** Lower-case, accent-free form so "miserables" finds "Les Misérables" and "strasse" finds "Straße". */
function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[ßœæſ]/g, (letter) => SPELLED_OUT[letter]);
}

/** Instant library search across titles, authors and the books inside a series. */
export function searchCatalog(works: WorkMeta[], query: string): WorkMeta[] {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return works;
  return works.filter((work) => {
    const haystack = fold([work.title, work.englishTitle ?? "", work.author, ...work.books].join(" "));
    return terms.every((term) => haystack.includes(term));
  });
}

export interface LoadedWork {
  passages: Passage[];
  sections: ReaderSection[];
}

const cache = new Map<string, Promise<LoadedWork>>();

/** Fetches and decodes a work's full text once; later rounds and reading reuse the in-memory copy. */
export function loadWork(work: WorkMeta): Promise<LoadedWork> {
  let pending = cache.get(work.id);
  if (!pending) {
    pending = fetch(`${import.meta.env.BASE_URL}${work.file}`)
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load ${work.title} (${response.status})`);
        return response.json() as Promise<CompactWork>;
      })
      .then((compact) => ({ passages: decodeWork(compact, work.isSeries), sections: decodeSections(compact) }));
    pending.catch(() => cache.delete(work.id));
    cache.set(work.id, pending);
  }
  return pending;
}

export function loadPassages(work: WorkMeta): Promise<Passage[]> {
  return loadWork(work).then((loaded) => loaded.passages);
}

export function isLoaded(work: WorkMeta): boolean {
  return cache.has(work.id);
}

/**
 * Location label: book title for multi-book series/canons, then the chapter/section. A section
 * named after its book (a short story with no parts) is cited once.
 */
export function formatCitation(work: Pick<WorkMeta, "isSeries">, passage: Passage): string {
  return work.isSeries && passage.chapterOrSection !== passage.bookTitle ? `${passage.bookTitle} · ${passage.chapterOrSection}` : passage.chapterOrSection;
}

// An Intl.NumberFormat is slow to build and the catalog writes a size for every work it lists, so each is built once.
const sizeFormats = new Map<string, Intl.NumberFormat>();

/**
 * A work's size as the interface writes numbers (`locale` is its numberLocale, English when none is given): "1.2 MB" in
 * English, "1,2 MB" in Spanish. toFixed and Math.round still round the size and Intl only writes the digits, so the
 * English, Korean and Japanese sizes stay exactly as they were. Nor are the digits grouped: a size under 1 MB is at most
 * 1024 KB, which English wrote so and Spanish writes so anyway.
 */
export function formatBytes(bytes: number, locale = "en-US"): string {
  const [size, decimals, unit] = bytes >= 1024 * 1024 ? [Number((bytes / 1024 / 1024).toFixed(1)), 1, "MB"] : [Math.round(bytes / 1024), 0, "KB"];
  const key = `${locale} ${decimals}`;
  let format = sizeFormats.get(key);
  if (!format) sizeFormats.set(key, (format = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: false })));
  return `${format.format(size)} ${unit}`;
}

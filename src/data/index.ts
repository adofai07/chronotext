import { CATALOG } from "./catalog";
import { decodeSections, decodeWork, type ReaderSection } from "./decode";
import type { CompactWork, Language, Passage, SourceCategory, WorkMeta } from "./types";

export * from "./types";
export { CATALOG };
export type { ReaderSection };

export type CategoryFilter = "all" | SourceCategory;
export type LanguageFilter = "all" | Language;

export function filterCatalog(works: WorkMeta[], filter: CategoryFilter): WorkMeta[] {
  return filter === "all" ? works : works.filter((w) => w.category === filter);
}

export function filterLanguage(works: WorkMeta[], filter: LanguageFilter): WorkMeta[] {
  return filter === "all" ? works : works.filter((w) => w.language === filter);
}

/** The languages the catalog has works in, English first, then by number of works. */
export function catalogLanguages(works: WorkMeta[]): Language[] {
  const counts = new Map<Language, number>();
  for (const work of works) counts.set(work.language, (counts.get(work.language) ?? 0) + 1);
  return [...counts.keys()].sort((a, b) => Number(b === "en") - Number(a === "en") || counts.get(b)! - counts.get(a)! || a.localeCompare(b));
}

/** The tag passages are rendered with, so each script gets its own font ("zh-Hant" → Noto Sans TC). */
export const langTagOf = (work: Pick<WorkMeta, "language" | "langTag">): string => work.langTag ?? work.language;

/** Lower-case, accent-free form so "miserables" finds "Les Misérables". */
function fold(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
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

/** Location label: book title for multi-book series/canons, then the chapter/section. */
export function formatCitation(work: Pick<WorkMeta, "isSeries">, passage: Passage): string {
  return work.isSeries ? `${passage.bookTitle} · ${passage.chapterOrSection}` : passage.chapterOrSection;
}

export function formatBytes(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

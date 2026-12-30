// Jacques le Fataliste et son maître, Denis Diderot (scripts/works/fr/jacques-le-fataliste.mjs): checks the built book
// file directly (public/books/jacques-le-fataliste.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=jacques-le-fataliste --no-catalog
// The boundary and placement reviews may later join neighbouring passages, with the line break or space between them;
// the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "jacques-le-fataliste";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] } };

/** The Gutenberg file the module pins, as the build caches it (the coverage check is skipped without it). */
const FILE = new URL("../../../.cache/gutenberg/39976.txt", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2408;
/** The sections: the five stages of the story, the novel having no parts. */
const STAGES = ["Début", "Première partie", "Milieu", "Dernière partie", "Fin"];
const FIRST = "Comment s'étaient-ils rencontrés\u202F? Par hasard, comme tout le monde. Comment s'appelaient-il\u202F? Que vous importe\u202F?";
const LAST = "et qu'il s'endormait.";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone, œ as oe. */
const lettersOf = (text: string) => text.normalize("NFC").replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/[^\p{L}\p{N}]/gu, "");

describe("Jacques le Fataliste et son maître (jacques-le-fataliste)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Jacques le Fataliste et son maître"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Jacques le Fataliste et son maître",
      englishTitle: "Jacques the Fatalist and His Master",
      language: "fr",
      author: "Denis Diderot",
      category: "novels",
      format: "play",
      yearLabel: "1796 / 1875",
    });
    expect(work.description).toBe(
      "Chevauchant vers une destination que le narrateur refuse de dire, Jacques tente de conter ses amours à son maître, sans cesse interrompu par l'hôtesse du Grand-Cerf, les rencontres de la route et le narrateur lui-même.",
    );
    // A Gutenberg text asks for no credit, and the text is proofread.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
  });

  it("is cited by the five stages of the story, in order", () => {
    expect(book.sections).toEqual(STAGES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the travellers' meeting and closes on Jacques asleep, without the notice or the notes", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["NOTICE PRÉLIMINAIRE", "Schiller en avait traduit", "VARIANTE", "(BR.)", "Notes de transcription", "ROSENKRANZ", "Le passage renfermé"]) {
      expect(all, left).not.toContain(left);
    }
    // The fictitious editor's closing paragraphs are the novel's.
    expect(all).toContain("L'éditeur ajoute\u00A0: La huitaine est passée.");
  });

  it("sets each speech under its speaker's name, on a line of its own", () => {
    expect(passageWith("C'est un grand mot que cela.")).toContain("LE MAÎTRE. C'est un grand mot que cela.\nJACQUES. Mon capitaine ajoutait que chaque balle qui partait d'un fusil avait son billet.");
    // The narration after a speech starts a line of its own, so that it never reads as the speech.
    expect(passageWith("Après une courte pause, Jacques s'écria")).toContain("LE MAÎTRE. Et il avait raison...\nAprès une courte pause, Jacques s'écria\u00A0: Que le diable");
    // The full stop the print leaves out after one name.
    expect(passageWith("Ils étaient brocanteurs.")).toContain("JACQUES. Ils étaient brocanteurs.");
    expect(all).toContain("JACQUES, à son maître.");
    expect(all).not.toMatch(/(?:^|\n)(?:JACQUES|LE MAÎTRE)\.?(?:\n|$)/);
  });

  it("puts right the transcription's slip and keeps the print's own", () => {
    expect(all).toContain("Quelle compagnie y trouvèrent-ils\u202F?");
    expect(all).not.toContain("trouvèrent ils");
    // The print's own readings, checked on the scan.
    expect(all).toContain("deux lits de sangles dans une chambre formée de cloisons entr'ouvertes");
    expect(all).toContain("pièce de monnaie à pendre ou assassiner");
  });

  it("keeps the words of the passages the first edition lacks, without the editor's brackets", () => {
    expect(passageWith("Comment va la gorge")).toContain("LE MAÎTRE. Comment va la gorge\u202F?");
    expect(passageWith("Ici Jacques reprit sa gourde").startsWith("Ici Jacques reprit sa gourde")).toBe(true);
    expect(all).not.toMatch(/\[|\]/);
  });

  it("sets the quotations as the corpus reads them", () => {
    // The stolen horse: an exchange the print closes but never opens.
    expect(passageWith("Bâillez, bâillez")).toContain("«\u202F—\u00A0Bâillez, bâillez, monsieur");
    // The hostess's story: the marquise and the marquis speak under their names inside her quotation.
    expect(all).toContain("MADAME DE LA POMMERAYE. ");
    // The exempt and the pâtissier: the exchange is a line of the teller's quotation each.
    expect(passageWith("Rassure-toi, avisons seulement")).toContain("L'exempt lui dit\u00A0: Rassure-toi, avisons seulement");
    expect(all).toContain("L'EXEMPT. Où est votre mari\u202F?");
  });

  it("keeps the text clean, in the printing's spelling: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/(?<!\*)\*(?!\*)/);
      expect(text, text).not.toMatch(/[_[\]\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    for (const kept of ["très-volontiers", "cœur", "poëte", "remercîment", "Desglands", "Mme de La Pommeraye"]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/\boe(?:ur|il)\b|coeur|soeur/);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with French spacing and its quotation marks paired", () => {
    for (const text of texts) {
      expect(endsComplete(text.trim(), "fr"), text).toBe(true);
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!existsSync(FILE))("keeps every letter of the novel, in order, and leaves out only the footnotes", async () => {
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const raw = stripGutenbergBoilerplate(readFileSync(FILE, "utf8")).replace(/\r\n?/g, "\n");
    const start = raw.indexOf("\nJACQUES LE FATALISTE ET SON MAÎTRE\n");
    const body = raw.slice(start, raw.indexOf(LAST, start) + LAST.length);
    // Each block of the file is either the next stretch of the passages' letters (its footnote calls aside) or left
    // out; what is left out is the heading and the footnotes, each a block that opens with its label and the blocks of
    // verse or references that follow it inside the footnote.
    const letters = lettersOf(texts.join(""));
    let at = 0;
    let previousSkipped = false;
    let notes = 0;
    for (const block of body.split(/\n\s*\n/)) {
      const l = lettersOf(block.replace(/\[\d+\]/g, ""));
      if (!l) continue;
      if (letters.startsWith(l, at)) {
        at += l.length;
        previousSkipped = false;
        continue;
      }
      if (/^\[\d+\]/.test(block.trim())) notes++;
      else expect(previousSkipped || block.trim() === "JACQUES LE FATALISTE ET SON MAÎTRE", block.slice(0, 80)).toBe(true);
      previousSkipped = true;
    }
    expect(at).toBe(letters.length);
    // Footnotes 6 to 85: the first five are in Assézat's notice.
    expect(notes).toBe(80);
  });
});

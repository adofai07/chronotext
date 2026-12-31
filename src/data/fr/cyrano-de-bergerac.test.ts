// Cyrano de Bergerac, Edmond Rostand (scripts/works/fr/cyrano-de-bergerac.mjs): checks the built book file directly
// (public/books/cyrano-de-bergerac.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=cyrano-de-bergerac --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section; the checks hold before and
// after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "cyrano-de-bergerac";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Errata = [string, string, number, { section?: string; line?: boolean }?][];
type Spec = Record<string, unknown> & { errata: Errata; capitals: [string, string][]; corrections: [string, string, string, number][] };
type Play = { scenes: { label: string; speeches: { speaker: string; lines: string[] }[] }[]; prose: { label: string; paragraphs: string[] }[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: { revid: number; title: string }[];
  SPEC: Spec;
  readWsPlay: (pages: { title: string; html: string }[], spec: Spec) => Play;
};

/** Passages as cut, before any review. */
const AS_CUT = 729;
/** The scenes of each act, as the print numbers them. */
const SCENES: [string, number][] = [
  ["I", 7],
  ["II", 11],
  ["III", 14],
  ["IV", 10],
  ["V", 6],
];
const LABELS = ["Dédicace", ...SCENES.flatMap(([act, n]) => Array.from({ length: n }, (_, i) => `Acte ${act}, scène ${i + 1}`))];
/** A speaker's name at the start of a line, as the cards read it: capitals, "et" between two. */
const SPEAKER = /(^|\n)(\p{Lu}[\p{Lu}\p{M}'’ -]*(?: et \p{Lu}[\p{Lu}\p{M}'’ -]*)?\p{Lu})\. /gu;
/** Letters and figures only, in lower case: what "every word in order" compares. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The cached rendering of a pinned revision. */
const parsed = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);

/** `html` without the elements of class `name` (any tag), their contents and the elements inside them. */
function withoutClass(html: string, name: string) {
  let out = html;
  for (let m; (m = new RegExp(`<([a-z0-9]+)\\b[^>]*\\sclass="${name}"[^>]*>`).exec(out)); ) {
    const tag = m[1];
    const tags = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, "g");
    tags.lastIndex = m.index;
    let depth = 0;
    let end = out.length;
    for (let t; (t = tags.exec(out)); ) {
      if (t[2]) continue;
      depth += t[1] ? -1 : 1;
      if (depth === 0) {
        end = tags.lastIndex;
        break;
      }
    }
    out = out.slice(0, m.index) + out.slice(end);
  }
  return out;
}

/**
 * The words of an act as fr.wikisource renders it, read without the module's reader: from its first scene's heading to
 * its end, without the speakers' names, the stage directions, the words the page hides (a shared line's first part),
 * the headings and the "RIDEAU." that ends the act; each correction the proofreaders mark read as the module decides it.
 */
function actLetters(html: string, corrections: [string, string, string, number][]) {
  let page = html.replace(/<style[\s\S]*?<\/style>/g, "");
  page = page.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print: string, read: string) => {
    const decode = (t: string) => t.replace(/&#160;/g, "\u00A0").replace(/&#39;/g, "'").replace(/&amp;/g, "&");
    const entry = corrections.find(([p, r]) => p === decode(print) && r === decode(read));
    return entry?.[2] === "print" ? print : read;
  });
  page = page.slice(page.indexOf("<h3"));
  for (const name of ["personnage", "didascalie"]) page = withoutClass(page, name);
  page = withoutClass(page.replace(/<span style="visibility:hidden; color:transparent;">/g, '<span class="hidden">'), "hidden");
  page = page.replace(/<h[1-6][\s\S]*?<\/h[1-6]>/g, " ").replace(/RIDEAU\./g, " ");
  return letters(page.replace(/<[^>]+>/g, " ").replace(/&#[0-9]+;|&[a-z]+;/g, " "));
}

describe("Cyrano de Bergerac (cyrano-de-bergerac)", () => {
  it("is one book, Cyrano de Bergerac", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Cyrano de Bergerac"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Cyrano de Bergerac",
      englishTitle: "Cyrano de Bergerac",
      language: "fr",
      author: "Edmond Rostand",
      category: "plays-epics",
      format: "play",
      yearLabel: "1898",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Cadet de Gascogne, poète et bretteur au nez démesuré, Cyrano prête ses mots au beau Christian pour séduire Roxane, sa cousine, qu'il aime en secret, et ne se trahit qu'au soir de sa mort, quinze ans plus tard, la comédie héroïque en cinq actes en vers.",
    );
    // Wikisource asks for no credit, and the proofread text needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Cyrano de Bergerac"]);
  });

  it("has the dedication and the forty-eight scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the dedication to Coquelin and closes on Cyrano's panache", () => {
    expect(texts[0]).toBe(
      "C’est à l’âme de CYRANO que je voulais dédier ce poème. Mais puisqu’elle a passé en vous, COQUELIN, c’est à vous que je le dédie.\nE. R.",
    );
    expect(texts[1].startsWith("LE PORTIER. Holà\u202F! vos quinze sols\u202F!\nLE CAVALIER. J’entre gratis\u202F!")).toBe(true);
    expect(texts.at(-1)!.endsWith("ROXANE. C’est\u202F?…\nCYRANO. Mon panache.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of each speech, as the print heads them", () => {
    const names = new Set<string>();
    for (const text of texts.slice(1)) {
      expect(text, text).toMatch(/^\p{Lu}[\p{Lu}\p{M}'’ -]*(?: et \p{Lu}[\p{Lu}\p{M}'’ -]*)?\p{Lu}\. /u);
      for (const m of text.matchAll(SPEAKER)) names.add(m[2]);
    }
    for (const name of ["CYRANO", "ROXANE", "CHRISTIAN", "LE BRET", "DE GUICHE", "RAGUENEAU", "CARBON", "LE FACHEUX", "PREMIER PATISSIER", "LIGNIÈRE", "UN HOMME DE LETTRES", "MÈRE MARGUERITE", "SŒUR MARTHE"]) {
      expect(names, name).toContain(name);
    }
    for (const name of ["CHRISTAN", "BRET", "LIGNIERE", "UN HOMME DE LETTRE", "LE FÂCHEUX", "PREMIER PÂTISSIER"]) expect(names, name).not.toContain(name);
  });

  it("leaves out the title page, the cast, the settings, the stage directions and the curtains", () => {
    for (const left of ["SIX CENT TRENTE", "PERSONNAGES", "Coquelin.", "Le Bargy", "UNE REPRÉSENTATION", "LA RÔTISSERIE DES POÈTES", "La salle de l’Hôtel de Bourgogne", "RIDEAU", "Il s’assied par terre", "lui montrant des jeux", "Ils font des armes", "SCÈNE", "ACTE"]) {
      expect(all, left).not.toContain(left);
    }
    expect(all).not.toMatch(/\((?:Il|Elle|Ils|On) /);
    // An aside that is dialogue stays.
    expect(passageWith("Je viens (ô mon Christian")).toContain("Je viens (ô mon Christian, mon maître\u202F!");
  });

  it("puts right the transcription's departures from the print, its capitals and its words", async () => {
    const { SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(SPEC.errata).toHaveLength(117);
    // Read without their spaces, which French spacing sets afresh.
    const flat = (text: string) => text.replace(/\s+/g, "");
    const flatAll = flat(all.replace(SPEAKER, "$1"));
    for (const [, right] of SPEC.errata) expect(flatAll, right).toContain(flat(right));
    for (const kept of ["Et j’accepterai donc…", "— un grain", "Oh\u202F! mais, moi, je vais voir\u202F!", "Relevait les mousquets déjà braqués sur moi", "quand son arc est le moindre", "Je suis donc dans Venise", "Avoir son encensoir", "De Saint-Amant\u202F!", "« Mademoiselle,\nLes tambours", "Aï\u202F!", "qu’Elles sont malignes"]) {
      expect(flatAll, kept).toContain(flat(kept));
    }
    // The print sets the capitals A and O bare.
    expect(all).not.toMatch(/[ÀÔ]/);
    expect(all).toContain("A la porte de Nesle");
    expect(all).toContain("O femme, adorable carogne");
    for (const wrong of ["accepterais", "pointés sur moi", "son acte est", "à Venise", "Saint-Amand", "Christan"]) expect(all, wrong).not.toContain(wrong);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |\s,|  /;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  const cached = async () => {
    const { PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    return PAGES.every(({ revid }) => existsSync(parsed(revid)));
  };

  it("keeps every word of the play, in order, as the pages give them, but where the errata put the print's back", async () => {
    if (!(await cached())) return;
    const { PAGES, SPEC, readWsPlay } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const pages = PAGES.map(({ revid }) => JSON.parse(readFileSync(parsed(revid), "utf8")).parse as { title: string; text: string }).map((p) => ({ title: p.title, html: p.text }));
    // The module's reading, before its capitals and errata, has every word the acts' pages have outside the names,
    // directions and headings…
    const raw = readWsPlay(pages, { ...SPEC, errata: [], capitals: [] });
    const reading = (play: Play) => play.scenes.map((s) => s.speeches.map((sp) => sp.lines.join(" ")).join(" ")).join(" ");
    expect(letters(reading(raw))).toBe(pages.slice(2).map((p) => actLetters(p.html, SPEC.corrections)).join(""));
    // …and the passages, their speakers' names aside, are its reading with them, whole and in order.
    const play = readWsPlay(pages, SPEC);
    expect(letters(all.replace(SPEAKER, "$1"))).toBe(letters([play.prose.map((p) => p.paragraphs.join(" ")).join(" "), reading(play)].join(" ")));
  });
});

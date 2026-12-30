// Heidis Lehr- und Wanderjahre, Johanna Spyri (scripts/works/de/heidi.mjs): checks the built book file directly
// (public/books/heidi.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=heidi --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "heidi";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; DTA_DIR: string };
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the check against the source is skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 1173;
/** The fourteen chapters, as their headings and titles print them. */
const LABELS = [
  "Capitel I, Zum Alm-Oehi hinauf",
  "Capitel II, Beim Großvater",
  "Capitel III, Auf der Weide",
  "Capitel IV, Bei der Großmutter",
  "Capitel V, Es kommt ein Besuch und dann noch einer, der mehr Folgen hat",
  "Capitel VI, Ein neues Capitel und lauter neue Dinge",
  "Capitel VII, Fräulein Rottenmeier hat einen unruhigen Tag",
  "Capitel VIII, Im Hause Sesemann geht’s unruhig zu",
  "Capitel IX, Der Hausherr hört Allerlei in seinem Hause, das er noch nicht gehört hat",
  "Capitel X, Eine Großmama",
  "Capitel XI, Heidi nimmt auf einer Seite zu und auf der andern ab",
  "Capitel XII, Im Hause Sesemann spukt’s",
  "Capitel XIII, Am Sommerabend die Alm hinan",
  "Capitel XIV, Am Sonntag, wenn’s läutet",
];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The chapters' letters as the TEI file has them, read without the DTA helper: the body without the chapters'
 * headings, the running heads and signatures, the DTA's corrections taken, long s as the module writes it; then the
 * errata that change letters.
 */
function sourceLetters(xml: string) {
  const body = xml.slice(xml.indexOf("<body>"), xml.indexOf("</body>"));
  const text = body
    .replace(/<head\b[\s\S]*?<\/head>/g, "")
    .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
    .replace(/<choice><sic>[\s\S]*?<\/sic><corr>([\s\S]*?)<\/corr><\/choice>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/ſ/g, "s")
    .normalize("NFC");
  let out = letters(text);
  for (const [from, to] of [["lächeltederJaundsiehst", "lächeltederGroßvaterJaundsiehst"], ["Beitstanz", "Veitstanz"], ["sprachlesvor", "sprachlosvor"], ["HerrCandatstand", "HerrCandidatstand"]]) {
    expect(out.split(from).length - 1, from).toBe(1);
    out = out.replace(from, to);
  }
  return out;
}

describe("Heidis Lehr- und Wanderjahre (heidi)", () => {
  it("is one book, the first part of Heidi", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Heidis Lehr- und Wanderjahre"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Heidis Lehr- und Wanderjahre",
      englishTitle: "Heidi",
      language: "de",
      author: "Johanna Spyri",
      category: "fairy-tales-kids",
      yearLabel: "1880",
    });
    expect(work.description).toBe(
      "Die verwaiste Heidi wächst beim grimmigen Alm-Oehi in den Bündner Bergen auf, hütet mit dem Geißenpeter die Ziegen, wird als Gespielin der gelähmten Klara nach Frankfurt geholt und kehrt, krank vor Heimweh, auf die Alm zurück.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/spyri_heidi_1880" });
    expect(work.caution).toBeUndefined();
  });

  it("has the fourteen chapters in order, labelled by heading and title", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(new Set(order).size).toBe(LABELS.length);
  });

  it("opens on the path up from Mayenfeld and closes on the Großmama's coming, without the book's matter", () => {
    expect(texts[0]).toBe(
      "Vom freundlichen Dorfe Mayenfeld führt ein Fußweg durch grüne, baumreiche Fluren bis zum Fuße der Höhen, die von dieser Seite groß und ernst auf das Thal herniederschauen.",
    );
    expect(texts.at(-1)!.endsWith("da kommen alle Dinge bald in die erwünschte Ordnung und Richtigkeit, nach außen wie nach innen.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The title page, the table of contents, the series' signature line and the printer's line.
    for (const left of ["Lehr- und Wanderjahre", "Eine Geschichte für Kinder", "Inhalt.", "Capitel I.", "Kleine Geschichten", "Perthes", "Gotha"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("takes the DTA's corrections and the errata, and keeps the print's spelling", () => {
    expect(all).toContain("unter seinen buschigen Augenbraunen hervor");
    expect(all).toContain("oder Veitstanz in solchen Verhältnissen");
    expect(all).toContain("„Meinst du“, lächelte der Großvater. „Ja, und siehst du, Heidi,");
    expect(all).toContain("Fräulein Rottenmeier saß erst sprachlos vor Entsetzen");
    expect(passageWith("stand sehr verlegen am Tisch")).toContain("Der Herr Candidat stand sehr verlegen am Tisch");
    expect(all).not.toMatch(/Beitstanz|sprachles|Candat\b|Srafe|Nnn/);
    for (const kept of ["Mayenfeld", "Alm-Oehi", "Gaißenpeter", "Thür", "Brod", "„Hör auf zu hopfen", "„Nu, Sebastian", "fiel ihn um den Hals", "in’s Dörfli", "Wart’ einen Augenblick"]) {
      expect(all, kept).toContain(kept);
    }
    expect(all).not.toMatch(/[ſ¬'–]/);
    // A quotation inside another opens with ‚ and closes with ‘, never with a comma or an apostrophe.
    expect(all).toContain("hieß er eben nur noch der ‚Alm-Oehi‘.“");
    expect(all).toContain("und sagt: ‚Es ist mir zu hart‘; das habe ich selbst gesehen");
    expect(all).not.toMatch(/(?<=[\s„(]),(?=\p{L})|‚[^‘’]*’(?=[.;,]?[“\s])/u);
  });

  it("sets the hymn in the last chapter on its lines, a quotation the passages close and reopen", () => {
    expect(passageWith("Die güldne Sonne")).toMatch(/während es las:\n„Die güldne Sonne\nVoll Freud’ und Wonne\nBringt unsern Gränzen\nMit ihrem Glänzen\nEin herzerquickendes, liebliches Licht\.“$/);
    expect(all).toContain("Freude die Fülle\nUnd selige Stille\nDarf ich erwarten\nIm himmlischen Garten,\nDahin sind meine Gedanken gericht’t.“");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』‹›]|^\s|\s$|  | \n|\n /);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage but one on a sentence, with its quotation marks paired", () => {
    // One sentence longer than a card is cut at a comma (Klara's account of the lessons, chapter VI).
    expect(texts.filter((text) => !endsComplete(text.trim(), "de"))).toEqual([expect.stringMatching(/ergriffen von Etwas, das wir lesen,“$/)]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every letter of the chapters, in order", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const { DTA_DIR } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(letters(texts.join(""))).toBe(sourceLetters(await dtaTei("kernBelletristik", DTA_DIR)));
  });
});

// Mozart auf der Reise nach Prag, Eduard Mörike (scripts/works/de/mozart-auf-der-reise-nach-prag.mjs): checks the built
// book file directly (public/books/mozart-auf-der-reise-nach-prag.json), so it runs before the work is in the catalog.
// Rebuild with
//   node scripts/build-books.mjs --only=mozart-auf-der-reise-nach-prag --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section, with a space between them (or
// the line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "mozart-auf-der-reise-nach-prag";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { kind: string; text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  DIR_NAME: string;
  ERRATA: [string, string, number?][];
  mozart: (xml: string) => Paragraph[];
};

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 442;
/**
 * The passages as cut that end inside a sentence: one, the long period on the Volkstett's plans for the Figaro (p. 24),
 * cut at a comma inside the Oberstin's speech.
 */
const CUT = 1;
const STAGES = ["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Mozart auf der Reise nach Prag (mozart-auf-der-reise-nach-prag)", () => {
  it("is one book, the novella with its dedication", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Mozart auf der Reise nach Prag"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Mozart auf der Reise nach Prag",
      englishTitle: "Mozart's Journey to Prague",
      language: "de",
      author: "Eduard Mörike",
      category: "novels",
      yearLabel: "1855",
    });
    expect(work.description).toBe(
      "Auf der Fahrt zur Aufführung des Don Juan in Prag pflückt Mozart im Schlossgarten des Grafen von Schinzberg eine Pomeranze, wird zur Verlobungsfeier von dessen Nichte Eugenie geladen, spielt aus seiner neuen Oper und weckt in Eugenie die Ahnung seines frühen Todes.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/moerike_mozart_1856" });
    expect(work.caution).toBeUndefined();
  });

  it("is cited by the five stages of the story, in order", () => {
    expect(book.sections).toEqual(STAGES.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(STAGES.length - 1);
  });

  it("opens on the dedication and the journey, and closes on the Bohemian song", () => {
    expect(texts[0]).toBe(
      "Seinen Freunden,\nden beiden Componisten\nLouis Hetsch,\nMusikdirector in Mannheim,\nund\nFriedrich Ernst Kauffmann,\nProfessor in Stuttgart,\nzugeeignet\nvom Verfasser.",
    );
    expect(texts[1]).toBe("Im Herbst des Jahrs 1787 unternahm Mozart in Begleitung seiner Frau eine Reise nach Prag, um Don Juan daselbst zur Aufführung zu bringen.");
    expect(texts.at(-1)).toBe(
      "Zwei schwarze Rößlein weiden\nAuf der Wiese,\nSie kehren heim zur Stadt\nIn muntern Sprüngen.\nSie werden schrittweis gehn\nMit deiner Leiche;\nVielleicht, vielleicht noch eh’\nAn ihren Hufen\nDas Eisen los wird,\nDas ich blitzen sehe!",
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the songs and verses in their lines, the toast as one run of lines", () => {
    // A singer's name stays with the lines he sings, so that no passage ends on one.
    expect(passageWith("Mögen Ihn die Götter")).toMatch(
      /zu singen:\nMögen Ihn die Götter stärken\nZu den angenehmen Werken —\nMax \(fortfahrend\)\.\nWovon der da Ponte weder,\nNoch der große Schikaneder —\nMozart\.\nNoch bi Gott der Componist\n’s Mindest’ weiß zu dieser Frist!$/,
    );
    // The toast, which the reviews join to the sentence after it, on a line of its own.
    expect(passageWith("Haupt-Spitzbub").startsWith(
      "Graf.\nAlle, alle soll sie jener\nHaupt-Spitzbub von Italiene\nNoch erleben, wünsch’ ich sehr,\nUnser Signor Bonbonnière!\nMax.\nGut, ich geb’ ihm hundert Jahre —\nMozart.\nWenn ihn nicht sammt seiner Waare —\nAlle drei con forza.\nNoch der Teufel holt vorher,\nUnsern Monsieur Bonbonnière.\nDurch des Grafen ausnehmende Singlust",
    )).toBe(true);
    expect(passageWith("Giovinette")).toMatch(/des Liedchens:\nGiovinette, che fatte all’ amore, che fatte all’ amore,\nNon lasciate/);
    expect(passageWith("Che piacer")).toMatch(/che passi l’età!\nSe nel seno vi bulica il core, vi bulica il core,\nIl remedio vedete lo quà! La la la! La la la!\nChe piacer, che piacer che sarà!\nAh la la! Ah la la u\. s\. f\.\n„Mittlerweile/);
    expect(all).toContain("Ihm der Mund zu wässern an;\n\nLächelnd nimmt der Gott der Töne");
    expect(passageWith("Ein Tännlein grünet wo")).toMatch(/^Ein Tännlein grünet wo,\nWer weiß, im Walde;/);
  });

  it("applies the book's errata and the readings of the scans", () => {
    for (const read of [
      "die Ehre der Bekanntschaft mit diesem",
      "die klirrenden Spitzen seines",
      "das Gefühl der Reue nicht",
      "eine kleine leichte Numer",
      "den seinigen dem",
      "der fleißigsten Geiger",
      "sein Blatt hervor",
      "und Max mag sein Gedicht",
      "Rest seines Texts",
      "eines solchen Vortrags",
      "für Eugenien hätte der Zufall",
      "Was werden sie in Wien",
      "nicht zu verheimlichen!",
      "so wollen wir dem Querkopf",
      "rannte an ihm vorbei; er fragte",
      "seines Einkaufs doppelt;",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["Neue nicht", "Rumer", "feinigen", "steißig", "bervor", " Mar ", "Texis", "Vertrags", "weiden sie", "u. f. f.", "verheimliche!", "Bekanntschaft in"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the text clean: no footnotes, title pages or errata list, no markup, NFC, a card's length", () => {
    for (const left of ["Liebe Schwestern", "So nannte Mozart", "Profilbild", "Bei dieser Zählung", "Berichtigungen", "Buchdruckerei", "Novelle", "Cotta"]) {
      expect(all, left).not.toContain(left);
    }
    for (const kept of ["seyn", "Comödienwald", "allmählig", "versetze er", "Gestäude"]) expect(all, kept).toContain(kept);
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'ſ\u0364¬\u300C\u300D\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060]|^\s|\s$| \n|\n |  | [:;!?]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but one, with its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/,“$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the novella, in order, and no passage runs across a break", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    const xml = await dtaTei("kernBelletristik", module.DIR_NAME);
    // The TEI file read without the DTA helper: the dedication and the body, without the running heads, signatures and
    // the footnotes, ſ as the module writes it.
    const text = xml.slice(xml.indexOf('<div type="dedication">'), xml.indexOf("</front>")) + xml.slice(xml.indexOf("<body>"), xml.lastIndexOf("</body>"));
    const source = text
      .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
      .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
      // A line's end or a block's edge parts words; any other tag sits inside a word or between its marks.
      .replace(/<lb\/>|<\/?(?:p|div|l|lg)\b[^>]*>/g, " ")
      .replace(/<[^>]+>/g, "")
      .replace(/ſ/g, "s")
      .normalize("NFC");
    let expected = wordsOf(source);
    for (const [from, to, times = 1] of module.ERRATA) {
      expect(expected.split(wordsOf(from)).length - 1, from).toBe(times);
      expected = expected.replaceAll(wordsOf(from), wordsOf(to));
    }
    expect(wordsOf(all)).toBe(expected);
    // Each break (after the dedication, the rule before the last part) falls between two passages.
    const paragraphs = module.mozart(xml);
    const starts = new Set<number>();
    let at = 0;
    for (const text of texts) {
      starts.add(at);
      at += wordsOf(text).length;
    }
    let offset = 0;
    let breaks = 0;
    for (const paragraph of paragraphs) {
      if (typeof paragraph === "symbol") {
        breaks++;
        expect(starts.has(offset), `a break at ${offset}`).toBe(true);
      } else offset += wordsOf(paragraph.text).length;
    }
    expect(offset).toBe(at);
    expect(breaks).toBe(2);
  });
});

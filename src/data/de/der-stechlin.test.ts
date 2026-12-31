// Der Stechlin, Theodor Fontane (scripts/works/de/der-stechlin.mjs): checks the built book file directly
// (public/books/der-stechlin.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-stechlin --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space between them (or
// the line break a cut took out), never across a scene break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "der-stechlin";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Chapter = { label: string; scenes: { text: string }[][] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  DTA_DIR: string;
  ERRATA: [string, string, number?][];
  LABELS: string[];
  TEI_FIXES: [string, string, number?][];
  SINGLES: string[];
  readStechlin: (xml: string) => Chapter[];
};
type Dta = { dtaTei: (key: string, dirName: string) => Promise<string> };

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 2805;
/** The asterisms inside the chapters. */
const SCENE_BREAKS = 85;
/** The passages that end on no sentence's end: a sentence cut at its clauses, as it is longer than a card. */
const RUN_ON = ["der Sittlichkeit zu gute kommende Betrachtungen zu knüpfen,", "ob Krammetsvögel da sind, und die Thür“"];
/** A text's letters and figures alone. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Der Stechlin (der-stechlin)", () => {
  it("is one book, the novel", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Der Stechlin"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Der Stechlin",
      englishTitle: "The Stechlin",
      language: "de",
      author: "Theodor Fontane",
      category: "novels",
      yearLabel: "1898",
    });
    expect(work.description).toBe(
      "Der alte Major Dubslav von Stechlin plaudert auf seinem märkischen Schloss am See, der bei großen Erschütterungen der Welt aufsprudelt, mit Gästen und Nachbarn über alte und neue Zeit, verliert die Reichstagswahl an einen Sozialdemokraten und stirbt, nachdem sein Sohn Woldemar Armgard von Barby geheiratet hat.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/fontane_stechlin_1899" });
    expect(work.caution).toBeUndefined();
  });

  it("has the forty-six chapters, in order, each under its part", async () => {
    const { LABELS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    expect(LABELS).toHaveLength(46);
    expect(LABELS[0]).toBe("Schloß Stechlin, Erstes Kapitel");
    expect(LABELS[10]).toBe("Nach dem „Eierhäuschen“, Elftes Kapitel");
    expect(LABELS[24]).toBe("Verlobung. Weihnachtsreise nach Stechlin, Fünfundzwanzigstes Kapitel");
    expect(LABELS.at(-1)).toBe("Verweile doch. Tod. Begräbnis. Neue Tage, Sechsundvierzigstes Kapitel");
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the lake country north of Ruppin and closes on Melusine's letter, without the book's matter", () => {
    expect(texts[0].startsWith("Im Norden der Grafschaft Ruppin, hart an der mecklenburgischen Grenze, zieht sich von dem Städtchen Gransee bis nach Rheinsberg hin")).toBe(true);
    expect(texts.at(-1)).toBe(
      "Das alles galt dem Einundzwanzigsten. Am Tage vorher aber traf ein Brief Melusinens bei Lorenzen ein, an dessen Schluß es hieß: „Und nun, lieber Pastor, noch einmal das eine. Morgen früh zieht das junge Paar in das alte Herrenhaus ein, meine Schwester und mein Schwager. Erinnern Sie sich bei der Gelegenheit unsres in den Weihnachtstagen geschlossenen Paktes: es ist nicht nötig, daß die Stechline weiterleben, aber es lebe der Stechlin.“",
    );
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["Alle Rechte", "Erstes Kapitel", "Verlag von Wilhelm Hertz", "Werke von Theodor Fontane"]) expect(all, left).not.toContain(left);
  });

  it("makes the errata, read on the page images, and keeps the print's spelling and its slips", () => {
    for (const read of [
      "daß wir unsern Auslug",
      "Wackelstege, drauf wir hier",
      "einzige Stelle, wo wir den Mund",
      "Da waren wir den andern voraus",
      "was wir so gemeinschaftlich",
      "See, den wir auf unserer",
      "daß wir nicht auch Bescheid",
      "„Ja, Uncke, wir haben",
      "Und nun hätten Sie sehen sollen",
      "mit einem wotanartigen",
      "daß es ein wildes Land ist",
      "dann wüßt’ ich bestimmt",
      "wußt’ ich, welchem Elend",
      "sehr zu paß kam",
      "ein richtiger Lindwurm",
      "werde ich Ihnen bei diesem",
      "lieber Lorenzen, werden",
      "an die sich Ihnen",
      "„Nun ja, Cromwell",
      "Satansstuhl genannt‘. Das",
      "„‚Wer seinen Weg",
      "kleine Heft hier. Höre.‘ Und nun",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["motanartig", "mildes Land", "zu patz", "richtger", "Lorenzeu", "Inhen", "Uncke, mir"]) expect(all, left).not.toContain(left);
    for (const kept of ["Thür", "giebt", "Comtesse", "scharmant", "Liquerkasten", "verwogen", "Krittikk", "Da haben wie beispielsweise", "gehört zu habe", "Ermytrud", "natülich", "Dubslaw", "Dublav", "Cujacias", "Rechtanwalt"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("sets the letters' dateline, salutation and signature on lines of their own", () => {
    // Armgard's letter: Dubslav reads its dateline, and the passage after it opens on the salutation.
    expect(texts.some((text) => text.endsWith("Dann nahm er die Einlage und las:\n„Rom, im März.“"))).toBe(true);
    expect(texts.some((text) => text.startsWith("Teuerste Baronin!\nAn wen könnt’ ich von hier aus lieber schreiben als an Sie?"))).toBe(true);
    const dresden = texts.find((text) => text.includes("Lieber Lorenzen.\n"))!;
    // The reviews join the letter to the sentence that introduces it, its salutation on a line of its own.
    expect(dresden).toContain("ein paar kurze Zeilen an Lorenzen richtete.\nLieber Lorenzen.\nSeit einer halben Stunde sind wir in Dresden");
    expect(texts.some((text) => text.endsWith("Wie immer Ihr alter, treu und dankbar ergebenster\nWoldemar v. St."))).toBe(true);
  });

  it("closes each single quotation with ‘, but in the paragraphs whose single marks the print leaves unpaired", async () => {
    const { SINGLES } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    for (const text of texts) {
      expect(text, text).not.toMatch(/(?<=[\s„(—]|^),(?=\p{L})|[‛']/u);
      const paired = (text.match(/‚/g) ?? []).length === (text.match(/‘/g) ?? []).length;
      if (!paired) expect(SINGLES.some((snippet) => text.includes(snippet)) || /Joao de Deus|Tradition|Konkurrentinnen|Askese/.test(text), text).toBe(true);
    }
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_*"ſ¬\u0364\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060『』»«]|^\s|\s$|  | \n|\n | [;:!?]|–/u);
      expect(text, text).not.toMatch(/(?<![\p{L}\p{M}])J[^aeiouäöüy\P{L}]/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, but two cut at a clause, with its quotation marks paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "de")).map((text) => RUN_ON.find((end) => text.endsWith(end)))).toEqual(RUN_ON);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
      expect(curlyUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!existsSync(ZIP))("keeps every letter of the novel, in order, and no passage runs across a scene break", async () => {
    const { dtaTei } = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const xml = await dtaTei("kernBelletristik", module.DTA_DIR);
    let fixed = xml;
    for (const [from, to] of module.TEI_FIXES) fixed = fixed.replaceAll(from, to);
    // The TEI read without the DTA helper: the body, without the running heads, signatures, catchwords and the chapters'
    // headings (the labels), the DTA's corrections taken, ſ as the module writes it; then the errata.
    let expected = letters(
      fixed
        .slice(fixed.indexOf("<body>"), fixed.indexOf("</body>"))
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<head>[\s\S]*?<\/head>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<[^>]+>/g, "")
        .replace(/ſ/g, "s")
        .normalize("NFC"),
    );
    for (const [from, to, times = 1] of module.ERRATA) {
      if (letters(from) === letters(to)) continue;
      expect(expected.split(letters(from)).length - 1, from).toBe(times);
      expected = expected.replaceAll(letters(from), letters(to));
    }
    expect(letters(texts.join(""))).toBe(expected);
    // Each asterism falls between two passages of its chapter.
    const chapters = module.readStechlin(xml);
    let breaks = 0;
    chapters.forEach((chapter, s) => {
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += letters(text).length));
      let offset = 0;
      for (const scene of chapter.scenes.slice(0, -1)) {
        offset += letters(scene.map(({ text }) => text).join("")).length;
        expect(ends.has(offset), `${chapter.label}: a passage runs across a scene break`).toBe(true);
        breaks++;
      }
    });
    expect(breaks).toBe(SCENE_BREAKS);
  });
});

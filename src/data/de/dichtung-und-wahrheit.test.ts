// Aus meinem Leben. Dichtung und Wahrheit, Johann Wolfgang von Goethe (scripts/works/de/dichtung-und-wahrheit.mjs):
// checks the built book file directly (public/books/dichtung-und-wahrheit.json), so it runs before the work is in the
// catalog. Rebuild with
//   node scripts/build-books.mjs --only=dichtung-und-wahrheit --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a book, with a space between them (or the
// line break a cut took out), never across a break; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "dichtung-und-wahrheit";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { kind: string; text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PARTS: { dirName: string; fixes: [string, string, number?][] }[];
  ERRATA: [string, string, number?][];
  dichtungUndWahrheit: (xmls: string[]) => { label: string; paragraphs: Paragraph[] }[];
};

/** The DTA's ZIP the module reads, as the build caches it (the checks against the source are skipped without it). */
const ZIP = new URL("../../../.cache/dta/dta_kernkorpus_belletristik_2026-02-10.zip", import.meta.url);
/** Passages as cut, before any review. */
const AS_CUT = 5289;
/** The passages as cut that end inside a sentence: long periods cut at a comma, and Gretchen's words breaking off. */
const CUT = 6;
/** Breaks: the printed rules and the tale's heading. */
const BREAKS = 7;
const LABELS = [
  "Vorwort",
  ...["Erstes", "Zweytes", "Drittes", "Viertes", "Fünftes"].map((n) => `Erster Theil, ${n} Buch`),
  ...["Sechstes", "Siebentes", "Achtes", "Neuntes", "Zehntes"].map((n) => `Zweyter Theil, ${n} Buch`),
  ...["Eilftes", "Zwölftes", "Dreyzehntes", "Vierzehntes", "Funfzehntes"].map((n) => `Dritter Theil, ${n} Buch`),
];
/** The mottos of the three parts, from their title pages. */
const MOTTOS = ["Ὁ μὴ δαρεὶς ἄνθρωπος οὐ παιδεύεται.", "Was man in der Jugend wünscht, hat man im Alter die Fülle.", "Es ist dafür gesorgt, daß die Bäume nicht in den Himmel wachsen."];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Aus meinem Leben. Dichtung und Wahrheit (dichtung-und-wahrheit)", () => {
  it("is one book, the fifteen books of the three parts", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Aus meinem Leben. Dichtung und Wahrheit"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Aus meinem Leben. Dichtung und Wahrheit",
      englishTitle: "From My Life: Poetry and Truth",
      language: "de",
      author: "Johann Wolfgang von Goethe",
      category: "memoirs-letters",
      yearLabel: "1811–1814",
    });
    expect(work.description).toBe(
      "Goethe erzählt sein Leben von der Geburt in Frankfurt 1749 über die Kaiserkrönung, das Studium in Leipzig und Straßburg, Friederike in Sesenheim und den Sommer in Wetzlar bis zu Götz und Werther, in den drei Teilen, die er selbst herausgab, ohne den nachgelassenen vierten.",
    );
    expect(work.credit).toEqual({ text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/goethe_leben01_1811" });
    expect(work.caution).toBeUndefined();
  });

  it("has the preface and the fifteen books, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens each part on its motto, and closes on the peace in the house before the departure for Weimar", () => {
    expect(texts[0]).toBe(
      `${MOTTOS[0]}\nAls Vorwort zu der gegenwärtigen Arbeit, welche desselben vielleicht mehr als eine andere bedürfen möchte, stehe hier der Brief eines Freundes, durch den ein solches, immer bedenkliches Unternehmen veranlaßt worden.`,
    );
    expect(passageWith(MOTTOS[1])).toMatch(new RegExp(`^${MOTTOS[1]}\\nSo trieb es mich wechselsweise, meine Genesung zu befördern`));
    expect(passageWith(MOTTOS[2])).toMatch(new RegExp(`^${MOTTOS[2]}\\nNachdem ich in jener Laube zu Sesenheim meine Erzählung vollendet`));
    expect(passageWith("Am 28. August 1749")).toMatch(/^Am 28\. August 1749, Mittags mit dem Glockenschlage zwölf, kam ich in Frankfurt am Main auf die Welt\./);
    expect(texts.at(-1)!.endsWith("ein solcher Friede über unser Haus und dessen Bewohner, dergleichen es lange nicht genossen hatte.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("sets the tale's heading, the verse and the dialogue's speakers on lines of their own", () => {
    expect(passageWith("Der neue Paris, Knabenmährchen.")).toMatch(/^Der neue Paris, Knabenmährchen\.\nMir träumte neulich in der Nacht vor Pfingstsonntag/);
    expect(passageWith("Eines Manns Rede")).toContain("die kurze Inschrift:\nEines Manns Rede\nIst keines Manns Rede:\nMan soll sie billig hören Beede.");
    expect(passageWith("Lang bey Hofe, lang bey Höll!")).toMatch(/ ich einiges einschalte\.\nA\.\nLang bey Hofe, lang bey Höll!\nB\.\nDort wärmt sich mancher gute Gesell!\nA\.\nSo wie ich bin, bin ich mein eigen;\nMir soll Niemand eine Gunst erzeigen\./);
    expect(passageWith("Und blüht der Waizen so")).toMatch(/^B\.\nUnd blüht der Waizen so reist er auch,\nDas ist immer so ein alter Brauch;\n/);
    expect(passageWith("Then old Age and Experience")).toContain("\nThen old Age and Experience, hand in hand,\nLead him to death, and make him understand,");
  });

  it("applies the readings of the scans and keeps the print's spelling", () => {
    for (const read of [
      "den seltsamsten Prüfungen durch",
      "zur linken Seite",
      "verknüpfte, arbeitete durch",
      "diesem oder jenem Werk besondere",
      "Wünsche und Vorsätze",
      "das Verlangen diese Bilder",
      "seine kleinen blauen Augen",
      "wirkte nichts auf sie",
      "Logik noch Metaphysik",
      "im Mondschein",
      "die Vergangenheit und Zukunft",
      "Schriftstellerey zu verleiden",
      "wie das Wasser im Gefäß",
      "der guten Jahrszeit",
    ]) {
      expect(all, read).toContain(read);
    }
    for (const left of ["Breile", "Veriangen", "Metaphysit", "Lueifer", "Verganggenheit", "Mondschien", "hieit", "fieißig", "unbegreifiiche", "freundlch", "Leidenschaft :", "wurden‚", "Kinder!‘"]) {
      expect(all, left).not.toContain(left);
    }
    for (const kept of ["seyn", "Gretchen", "Herder", "Lavater", "Sesenheim"]) expect(all, kept).toContain(kept);
    // A compound's hyphen, which the print sets with a space on each side, or the transcription keys as an en dash.
    for (const hyphen of ["Sanct-Gallen-Thor", "prosaisch-epische", "Territorial- und Geleitsstreitigkeit", "Johannis- und Stachelbeer-Büsche"]) expect(all, hyphen).toContain(hyphen);
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_'ſ\u0364¬ϑ\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\u2060]|^\s|\s$| \n|\n |  | [:;!?]|–|\p{L} - \p{L}/u);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    for (const left of ["Cottaischen Buchhandlung", "Tübingen, in der", "Erster Theil.", "Von Goethe"]) expect(all, left).not.toContain(left);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but a few long periods, with its quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    for (const text of cut) expect(text, text).toMatch(/[,“]$/);
    for (const text of texts) {
      expect(quotesUnpaired(text, "de"), text).toBe(false);
    }
    // The print leaves a quotation open where Goethe breaks off a speech (the Knabenmährchen's frame, a letter's quoted
    // paragraphs); at most a passage in two hundred keeps a „ or “ unpaired.
    expect(texts.filter((text) => curlyUnpaired(text, "de")).length).toBeLessThanOrEqual(Math.floor(texts.length * 0.005));
  });

  it.skipIf(!existsSync(ZIP))("keeps every word of the three parts and their mottos, in order, and no passage runs across a break", async () => {
    const module = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const { dtaTei } = await load<{ dtaTei: (key: string, dirName: string) => Promise<string> }>("../../../scripts/works/de/_dta.mjs");
    const xmls = await Promise.all(module.PARTS.map((part) => dtaTei("kernBelletristik", part.dirName)));
    const { ckAtBreaks } = await load<{ ckAtBreaks: (xml: string) => string }>("../../../scripts/works/de/_line-breaks.mjs");
    // The TEI files read without the DTA helper: each part's motto, then its body, without the running heads,
    // signatures and catchwords, the notes, the misreadings the DTA corrects and the books' headings (the labels),
    // with the module's fixes, ſ and the small e over a vowel as the module writes them.
    let source = "";
    for (const [p, part] of module.PARTS.entries()) {
      let xml = xmls[p];
      for (const [from, to] of part.fixes) xml = xml.replaceAll(from, to);
      // A "ck" the print breaks at a line's end as "k-k" is spelt as within a line, as the module reads it.
      xml = ckAtBreaks(xml);
      source += ` ${/<epigraph>\s*<quote>([\s\S]*?)<\/quote>/.exec(xml)![1]} `;
      source += xml
        .slice(xml.indexOf("<body>"), xml.lastIndexOf("</body>"))
        .replace(/<fw\b[^>]*>[\s\S]*?<\/fw>/g, "")
        .replace(/<note\b[^>]*>[\s\S]*?<\/note>/g, "")
        .replace(/<choice><sic>[\s\S]*?<\/sic>(?:<corr>([\s\S]*?)<\/corr>|<corr\/>)<\/choice>/g, (_, corr = "") => corr)
        .replace(/<head>((?:(?!<\/head>)[\s\S])*)<\/head>/g, (whole, inner: string) => (/Paris/.test(inner) ? whole : ""))
        // A line's end or a block's edge parts words; any other tag sits inside a word or between its marks.
        .replace(/<lb\/>|<\/?(?:p|div|head|l|lg|item|list)\b[^>]*>/g, " ");
    }
    source = source.replace(/<[^>]+>/g, "").replace(/ſ/g, "s").replace(/([aouAOU])\u0364/g, (_, v: string) => ({ a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" })[v as "a"]).normalize("NFC");
    let expected = wordsOf(source);
    for (const [from, to, times = 1] of module.ERRATA) {
      expect(expected.split(wordsOf(from)).length - 1, from).toBe(times);
      expected = expected.replaceAll(wordsOf(from), wordsOf(to));
    }
    expect(wordsOf(all)).toBe(expected);
    // Each break of a book (a printed rule, the tale's heading) falls between two passages.
    const sections = module.dichtungUndWahrheit(xmls);
    expect(sections.map(({ label }) => label)).toEqual(LABELS);
    let breaks = 0;
    for (const [s, { paragraphs }] of sections.entries()) {
      const starts = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) {
        if (section !== s) continue;
        starts.add(at);
        at += wordsOf(text).length;
      }
      let offset = 0;
      for (const paragraph of paragraphs) {
        if (typeof paragraph === "symbol") {
          breaks++;
          expect(starts.has(offset), `${LABELS[s]} at ${offset}`).toBe(true);
        } else offset += wordsOf(paragraph.text).length;
      }
      expect(offset).toBe(at);
    }
    expect(breaks).toBe(BREAKS);
  });
});

// Der Biberpelz, Gerhart Hauptmann (scripts/works/de/der-biberpelz.mjs): checks the built book file directly
// (public/books/der-biberpelz.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=der-biberpelz --no-catalog
// The boundary and placement reviews may later join neighbouring passages of an act, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/der-biberpelz.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const lines = all.split("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Speech = { speaker: string; lines: string[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; ERRATA: [string, string, number][]; loadTei: () => Promise<string>; parsePlay: (xml: string) => { acts: { label: string; speeches: Speech[] }[] } };
type Part = { kind: string; text?: string; lines?: string[] };
type Block = { kind: string; text?: string; parts?: Part[] };
type Dta = {
  DTA_CACHE_DIR: string;
  DTA_ZIPS: Record<string, { file: string }>;
  teiDocument: (xml: string, options: object) => { front: unknown; body: unknown };
  sections: (div: unknown) => { type: string | null; blocks: Block[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 546;
const ACTS = ["Erster Akt", "Zweiter Akt", "Dritter Akt", "Vierter Akt"];
/** The private-use marks the module uses while it groups (a direction's speaker, a direction after a name, a kept blank). */
const MARKS = /[\uE011-\uE013]/;
/** The text with its whitespace and quotation marks gone (a cut may close and reopen a quotation). */
/** Fraktur's one capital for I and J, keyed as J, which the module sets as I before a consonant but l and r. */
const frakturI = (text: string) => text.replace(/(?<![\p{L}\p{M}\p{N}])J(?=[bcdfghjkmnpqstvwxzßBCDFGHJKMNPQSTVWXZ])/gu, "I");
const bare = (text: string) => frakturI(text).replace(/[\s„“”]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The speakers' headings the module gives, read from the play as it parses it. */
const speakersOf = (play: { acts: { speeches: Speech[] }[] }) => new Set(play.acts.flatMap((act) => act.speeches.map((s) => s.speaker)).filter((s) => !MARKS.test(s)));
/** A line's speaker's heading and what sets it apart: "NAME. " or "NAME " before a direction. */
const headingOf = (names: Set<string>) => new RegExp(`^(${[...names].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?:\\. | (?=\\())`);

describe("Der Biberpelz (der-biberpelz)", () => {
  it("is one book, Der Biberpelz", () => {
    expect(book.id).toBe("der-biberpelz");
    expect(book.books).toEqual(["Der Biberpelz"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/der-biberpelz.mjs")).default;
    expect(work).toMatchObject({
      id: "der-biberpelz",
      title: "Der Biberpelz",
      englishTitle: "The Beaver Coat",
      language: "de",
      author: "Gerhart Hauptmann",
      category: "plays-epics",
      format: "play",
      yearLabel: "1893",
      joiner: "\n",
      credit: { text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/hauptmann_biberpelz_1893" },
    });
    expect(work.description).toBe(
      "Von der Winternacht, in der die Waschfrau Wolff mit einem Rehbock im Sack heimkommt, bis zu Amtsvorsteher von Wehrhahns Urteil, sie sei eine ehrliche Haut, die Diebskomödie in ihren vier Akten.",
    );
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Der Biberpelz"]);
  });

  it("has the four acts in order", () => {
    expect(book.sections).toEqual(ACTS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(ACTS.length - 1);
  });

  it("opens on the first act's kitchen and closes on Frau Wolff's last words", () => {
    expect(texts[0]).toMatch(/^\(Kleiner, blaugetünchter, flacher Küchenraum mit niedriger Decke; /);
    expect(passageWith("Adelheid! Adelheid!")).toContain("FRAU WOLFF (unsichtbar, von außen). Adelheid! Adelheid! (Stille; dann wird von der andern Seite an’s Fenster gepocht). Wirschte gleich uffmachen!");
    expect(texts.at(-1)!.endsWith("FRAU WOLFF (resignirt den Kopf schüttelnd). Da wees ich nu nich ...")).toBe(true);
    expect(passageWith("die Wolffen ist eine ehrliche Haut")).toContain("Und so wahr es ist, wenn ich hier sage: die Wolffen ist eine ehrliche Haut, so sage ich Ihnen mit gleicher Bestimmtheit: Ihr Doktor Fleischer, von dem wir da sprachen, das ist ein lebensgefährlicher Kerl!");
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names the speakers in capitals as the print does, the misspelt headings written as the others name them", async () => {
    const mod = await load<Module>("../../../scripts/works/de/der-biberpelz.mjs");
    const names = speakersOf(mod.parsePlay(await mod.loadTei()));
    expect([...names].sort()).toEqual(
      ["ADELHEID", "ADELHEID’S", "ADELHEID’S STIMME", "EINE MÄNNERSTIMME", "FLEISCHER", "FRAU MOTES", "FRAU WOLFF", "GLASENAPP", "JULIUS", "JULIUS WOLFF", "KRÜGER", "LEONTINE", "MITTELDORF", "MOTES", "PHILIPP", "WEHRHAHN", "WULKOW"].sort(),
    );
    for (const wrong of ["FRAU WOFF", "FRAU WOLFFEN", "WEHRHAHM", "WEHRHAN", "MITTELDORFF", "JULIAN"]) expect(all, wrong).not.toMatch(new RegExp(`(^|\\n)${wrong}[. (]`));
    // The dialogue keeps its own forms of the names.
    expect(all).toContain("Mutter Wolffen");
    expect(all).toMatch(/Julian/);
    // Every line that opens with a name in capitals opens with one of the play's speakers.
    const heading = headingOf(names);
    for (const line of lines) if (/^\p{Lu}{2,}[\p{Lu} ]*[.(]/u.test(line)) expect(line, line).toMatch(heading);
  });

  it("keeps the stage directions: between speeches on lines of their own, after a name, and whole inside a speech", () => {
    expect(passageWith("Stück Rehwild")).toContain("FRAU WOLFF (war bemüht ein Stück Rehwild aus dem Sack hervorzuziehen). I, schinden thun se Dich also bei Kriegers?");
    expect(passageWith("Mama! Mama! mach doch")).toContain("ADELHEID’S (Stimme herein). Mama! Mama! mach doch bloß man uff!");
    // The direction over the speeches spoken at once, and the words a direction hands on.
    expect(lines).toContain("(Sprechen gleichzeitig.)");
    expect(passageWith("’N Abend")).toContain("LEONTINE (sucht schnell hinauszukommen, trifft aber in der Thür auf ihren Vater, sagt flüchtig: „’N Abend“ und wischt an ihm vorüber hinaus).");
    expect(passageWith("schneuzt sich")).toContain("Ich weeß nich, wenn ich so’n Jungen seh … (sie nimmt den Schürzenzipfel und schneuzt sich) da is mersch, als wenn ich glei heulen mißte.");
  });

  it("opens no passage inside a direction under a speaker's name", async () => {
    const mod = await load<Module>("../../../scripts/works/de/der-biberpelz.mjs");
    const heading = headingOf(speakersOf(mod.parsePlay(await mod.loadTei())));
    for (const text of texts) {
      const first = text.split("\n")[0];
      if (heading.test(first)) expect(first.replace(heading, ""), first).not.toMatch(/^[^(]*\)/);
    }
  });

  it("leaves out the front and back matter and the list of characters", () => {
    for (const left of ["Personen-Verzeichniß", "von Wehrhahn, Amtsvorsteher", "Frau Wolff, Waschfrau", "Ort des Geschehens", "Septennatskampf", "Den Bühnen gegenüber", "College Crampton", "S. Fischer", "Druck von"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the print's spelling and dialect, with ſ and the transcription's marks normalised", () => {
    for (const kept of ["Jleich", "ick laß mir nich schinden", "Thür", "ꝛc. ꝛc."]) expect(all, kept).toContain(kept);
    expect(all).not.toMatch(/[ſ¬\u0364]/);
    // Fraktur's one capital for I and J: keyed as J once ("Jmmer"), set as I, but before l and r, the dialect's G.
    expect(all).not.toMatch(/(?<![\p{L}\p{M}\p{N}])J[bcdfghjkmnpqstvwxzßBCDFGHJKMNPQSTVWXZ]/u);
    expect(all).toContain("Immer beweg Dich.");
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|--|^\s|\s$| \n|\n | {2}|\) ,/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
  });

  it("ends its passages on a sentence, with their quotation marks paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(0.005);
    for (const text of texts) {
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("puts right the transcription's misreadings, each as the page has it", async () => {
    const mod = await load<Module>("../../../scripts/works/de/der-biberpelz.mjs");
    expect(mod.ERRATA.length).toBeGreaterThan(0);
    // The words without the speakers' headings, which a passage that opens inside a speech repeats.
    const heading = headingOf(speakersOf(mod.parsePlay(await mod.loadTei())));
    const words = lines.map((line) => line.replace(heading, "")).join(" ");
    for (const [wrong, right] of mod.ERRATA) {
      expect(bare(words), right).toContain(bare(right));
      expect(words.replace(/\s+/g, " "), wrong).not.toContain(wrong);
    }
  });

  it("keeps every word of the play, in order, as the DTA's transcription has it", async () => {
    const dta = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    if (!existsSync(`${dta.DTA_CACHE_DIR}/${dta.DTA_ZIPS.kernBelletristik.file}`)) return;
    const mod = await load<Module>("../../../scripts/works/de/der-biberpelz.mjs");
    const xml = await mod.loadTei();
    const doc = dta.teiDocument(xml, { inlineStage: (text: string) => text });
    const play = dta
      .sections(doc.body)
      .flatMap((s) => s.blocks)
      .filter((b) => b.kind !== "cast")
      .flatMap((b) => (b.kind === "stage" ? [b.text ?? ""] : (b.parts ?? []).flatMap((p) => p.lines ?? [p.text ?? ""])));
    // The passages without their speakers' headings, which the source gives apart from the words.
    const heading = headingOf(speakersOf(mod.parsePlay(xml)));
    const words = lines.map((line) => line.replace(heading, "")).join("");
    // The transcription's misreadings, put right as the page has them (ERRATA).
    const amended = mod.ERRATA.reduce((text, [wrong, right]) => text.replaceAll(wrong, right), play.join(""));
    expect(bare(words)).toBe(bare(amended));
  });
});

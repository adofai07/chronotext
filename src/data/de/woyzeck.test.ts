// Woyzeck, Georg Büchner (scripts/works/de/woyzeck.mjs): checks the built book file directly
// (public/books/woyzeck.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=woyzeck --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/woyzeck.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const lines = all.split("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Speech = { speaker: string; lines: string[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ERRATA: [string, string, number][];
  loadTei: () => Promise<string>;
  parsePlay: (xml: string) => { scenes: { label: string; speeches: Speech[] }[] };
};
type Part = { kind: string; text?: string; lines?: string[] };
type Block = { kind: string; text?: string; speaker?: string | null; parts?: Part[] };
type Dta = {
  DTA_CACHE_DIR: string;
  DTA_ZIPS: Record<string, { file: string }>;
  teiDocument: (xml: string, options: object) => { body: unknown };
  sections: (div: unknown) => { path: string[]; blocks: Block[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 217;
/** The scenes' places as Franzos heads them. */
const PLACES = [
  "Zimmer", "Oeffentlicher Platz. Buden", "Das Innere der Bude", "Stube", "Der Hof des Doctors", "Freies Feld. Die Stadt in der Ferne", "Die Stadt", "Studirstube des Doctors",
  "Straße", "Straße", "Mariens Stube", "Wirthshaus", "Die Wachtstube", "Wirthshaus", "Freies Feld", "Kaserne", "Kasernenhof", "Mariens Stube", "Kramladen", "Straße", "Kaserne",
  "Waldweg am Teich", "Wirthshaus", "Waldweg am Teich", "Früher Morgen. Vor Mariens Hausthür", "Secirsaal",
];
const LABELS = PLACES.map((place, i) => `${i + 1}. Scene: ${place}`);
/** The private-use marks the module uses while it groups (a direction's speaker, a direction after a name, a kept blank). */
const MARKS = /[\uE011-\uE013]/;
/** The text with its whitespace and quotation marks gone (the module sets the transcription's " as „ and “, and a cut may close and reopen a quotation). */
const bare = (text: string) => text.replace(/[\s„“”"]/g, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** The speakers' headings the module gives, read from the play as it parses it. */
const speakersOf = (play: { scenes: { speeches: Speech[] }[] }) => new Set(play.scenes.flatMap((scene) => scene.speeches.map((s) => s.speaker)).filter((s) => !MARKS.test(s)));
/** A line's speaker's heading and what sets it apart: "NAME. " or "NAME " before a direction. */
const headingOf = (names: Set<string>) => new RegExp(`^(${[...names].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?:\\. | (?=\\())`);

describe("Woyzeck (woyzeck)", () => {
  it("is one book, Woyzeck", () => {
    expect(book.id).toBe("woyzeck");
    expect(book.books).toEqual(["Woyzeck"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule); a short work keeps 100.
    expect(book.passages.length).toBeGreaterThanOrEqual(100);
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/woyzeck.mjs")).default;
    expect(work).toMatchObject({
      id: "woyzeck",
      title: "Woyzeck",
      englishTitle: "Woyzeck",
      language: "de",
      author: "Georg Büchner",
      category: "plays-epics",
      format: "play",
      yearLabel: "1879",
      joiner: "\n",
      credit: { text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/buechner_werke_1879" },
    });
    expect(work.description).toBe(
      "Vom Hauptmann, den Wozzeck rasiert, bis zum Secirsaal, das Trauerspiel-Fragment in den sechsundzwanzig Szenen, in denen Karl Emil Franzos es 1879 als „Wozzeck“ herausgab.",
    );
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Woyzeck"]);
  });

  it("has Franzos's 26 scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the Hauptmann being shaved and closes in the Secirsaal", () => {
    expect(texts[0]).toMatch(/^Der Hauptmann\. Wozzeck\. Hauptmann auf einem Stuhl\. Wozzeck rasirt ihn\.\nHAUPTMANN\. Langsam, Wozzeck, langsam; eins nach dem Andern\./);
    expect(all).toMatch(/Chirurg\. Arzt\. Richter\.\nRICHTER\. Ein guter Mord, ein ächter Mord, ein schöner Mord, .*\nARZT\. (— )+—$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
  });

  it("names the speakers in capitals as the print does, the hero Wozzeck", async () => {
    const mod = await load<Module>("../../../scripts/works/de/woyzeck.mjs");
    const names = speakersOf(mod.parsePlay(await mod.loadTei()));
    for (const name of ["WOZZECK", "MARIE", "HAUPTMANN", "DOCTOR", "DOKTOR", "ANDRES", "TAMBOUR-MAJOR", "MARGARETH", "JUDE", "ALTER MANN und KIND"]) expect(names, name).toContain(name);
    for (const name of names) expect(name, name).toMatch(/^\p{Lu}[\p{Lu}ß' -]*(?: und \p{Lu}[\p{Lu}ß' -]*)*$/u);
    expect(all).not.toContain("Woyzeck");
    expect(all).not.toContain("WOYZECK");
    // Every line that opens with a name in capitals opens with one of the play's speakers.
    const heading = headingOf(names);
    for (const line of lines) if (/^\p{Lu}{2,}[\p{Lu} ]*[.(]/u.test(line)) expect(line, line).toMatch(heading);
  });

  it("keeps the stage directions: between speeches on lines of their own, after a name, and inside a speech", () => {
    expect(passageWith("Ich bin doch ein schlecht Mensch.")).toContain("MARIE (allein, nach einer Pause). Ich bin doch ein schlecht Mensch. Ich könnt mich erstechen.");
    expect(all).toContain("Luder! (Schlägt das Fenster zu). Komm, mein Bub!");
    expect(all).toContain("Er ist ein guter Mensch, aber (mit Würde), Wozzeck, Er hat keine Moral!");
    // "Nacht." over Wozzeck's heading in the second "Waldweg am Teich".
    expect(passageWith("Das Messer? — Wo ist das Messer?")).toMatch(/(^|\n)Nacht\.\nWOZZECK \(kommt herangewankt\.\) Das Messer\? — Wo ist das Messer\?/);
    expect(lines).toContain("(wirft das Geld hin, nimmt das Messer, ab.)");
  });

  it("opens no passage inside a direction under a speaker's name", async () => {
    const mod = await load<Module>("../../../scripts/works/de/woyzeck.mjs");
    const heading = headingOf(speakersOf(mod.parsePlay(await mod.loadTei())));
    for (const text of texts) {
      const first = text.split("\n")[0];
      if (heading.test(first)) expect(first.replace(heading, ""), first).not.toMatch(/^[^(]*\)/);
    }
  });

  it("sets the transcription's quotation marks as the print's „ and “", () => {
    expect(all).not.toContain('"');
    expect(passageWith("es ging der Rauch auf vom Land")).toContain("Steht nicht geschrieben: „Und sieh, es ging der Rauch auf vom Land, wie ein Rauch vom Ofen.“");
  });

  it("leaves out Franzos's notes and the rest of the volume", () => {
    for (const left of ["Zur Textkritik", "Das vorstehende Fragment", "Manuscript", "K. E. F.", "Danton", "Leonce", "Lenz"]) expect(all, left).not.toContain(left);
  });

  it("keeps the print's spelling and Franzos's dashes, with ſ and the transcription's marks normalised", () => {
    for (const kept of ["rasirt", "philosophirt", "heut' zu früh", "gep—t", "Doctor"]) expect(all, kept).toContain(kept);
    expect(all).toContain("WOZZECK. — — — — — — — — — — — — — — — — — — — — — — — — — —");
    expect(all).not.toMatch(/[ſ¬\u0364]/);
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
    const mod = await load<Module>("../../../scripts/works/de/woyzeck.mjs");
    expect(mod.ERRATA.length).toBeGreaterThan(0);
    // The words without the speakers' headings, which a passage that opens inside a speech repeats.
    const heading = headingOf(speakersOf(mod.parsePlay(await mod.loadTei())));
    const words = lines.map((line) => line.replace(heading, "")).join(" ");
    for (const [wrong, right] of mod.ERRATA) {
      expect(bare(words), right).toContain(bare(right));
      expect(words.replace(/\s+/g, " "), wrong).not.toContain(wrong);
    }
  });

  it("keeps every word of the fragment, in order, as the DTA's transcription has it", async () => {
    const dta = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    if (!existsSync(`${dta.DTA_CACHE_DIR}/${dta.DTA_ZIPS.kernBelletristik.file}`)) return;
    const mod = await load<Module>("../../../scripts/works/de/woyzeck.mjs");
    const xml = await mod.loadTei();
    const doc = dta.teiDocument(xml, { inlineStage: (text: string) => text });
    const play = dta
      .sections(doc.body)
      .filter((s) => s.path[0] === "Wozzeck. Ein Trauerspiel-Fragment." && !/^Zur Textkritik/.test(s.path[1] ?? ""))
      .flatMap((s) => s.blocks)
      // The speech keyed with no speaker gives Wozzeck's heading as a paragraph of its own.
      .flatMap((b) => (b.kind === "stage" ? [b.text ?? ""] : (b.parts ?? []).filter((p, i) => !(b.speaker === null && i === 1 && p.text === "Wozzeck")).flatMap((p) => p.lines ?? [p.text ?? ""])));
    // The passages without their speakers' headings, which the source gives apart from the words.
    const heading = headingOf(speakersOf(mod.parsePlay(xml)));
    const words = lines.map((line) => line.replace(heading, "")).join("");
    // The transcription's misreadings, put right as the page has them (ERRATA).
    const amended = mod.ERRATA.reduce((text, [wrong, right]) => text.replaceAll(wrong, right), play.join(""));
    expect(bare(words)).toBe(bare(amended));
  });
});

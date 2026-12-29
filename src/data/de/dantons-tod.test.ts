// Dantons Tod, Georg Büchner (scripts/works/de/dantons-tod.mjs): checks the built book file directly
// (public/books/dantons-tod.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=dantons-tod --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/dantons-tod.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const lines = all.split("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Speech = { speaker: string; lines: string[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  CUT_LIMIT: number;
  ERRATA: [string, string, number][];
  loadTei: () => Promise<string>;
  parsePlay: (xml: string) => { scenes: { label: string; speeches: Speech[] }[] };
};
type Part = { kind: string; text?: string; lines?: string[] };
type Block = { kind: string; text?: string; parts?: Part[] };
type Dta = {
  DTA_CACHE_DIR: string;
  DTA_ZIPS: Record<string, { file: string }>;
  teiDocument: (xml: string, options: object) => { body: unknown };
  sections: (div: unknown) => { path: string[]; blocks: Block[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 517;
/** The scenes' places as Franzos heads them, act by act (the first scene has no heading). */
const ACTS: [string, (string | null)[]][] = [
  ["Erster Act", [null, "Eine Gasse", "Der Jacobinerklubb", "Eine Gasse", "Ein Zimmer", "Ein Zimmer"]],
  [
    "Zweiter Act",
    [
      "Ein Zimmer", "Eine Promenade", "Ein Zimmer", "Freies Feld", "Ein Zimmer", "Straße vor Danton's Hause", "Der National-Convent", "Das Luxemburg", "Ein Zimmer",
      "Das Luxemburg", "Das Revolutions-Tribunal", "Das Luxemburg", "Der Wohlfahrts-Ausschuß", "Die Conciergerie", "Ein Zimmer", "Das Revolutions-Tribunal",
      "Platz vor dem Justiz-Palaste",
    ],
  ],
  ["Dritter Akt", ["Ein Zimmer", "Eine Straße", "Die Conciergerie", "Platz vor der Conciergerie", "Die Conciergerie", "Ein Zimmer", "Der Revolutions-Platz", "Eine Straße", "Der Revolutions-Platz"]],
];
const LABELS = ACTS.flatMap(([act, places]) => places.map((place, i) => `${act}, ${i + 1}. Scene${place ? `: ${place}` : ""}`));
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

describe("Dantons Tod (dantons-tod)", () => {
  it("is one book, Dantons Tod", () => {
    expect(book.id).toBe("dantons-tod");
    expect(book.books).toEqual(["Dantons Tod"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/dantons-tod.mjs")).default;
    expect(work).toMatchObject({
      id: "dantons-tod",
      title: "Dantons Tod",
      englishTitle: "Danton's Death",
      language: "de",
      author: "Georg Büchner",
      category: "plays-epics",
      format: "play",
      yearLabel: "1835 / 1879",
      joiner: "\n",
      credit: { text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/buechner_werke_1879" },
    });
    expect(work.description).toBe(
      "Von Danton zu Julies Füßen neben dem Spieltisch bis zu Luciles „Es lebe der König!“ an der Guillotine, das Drama der Schreckensherrschaft in den drei Akten der Ausgabe von Karl Emil Franzos.",
    );
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Dantons Tod"]);
  });

  it("has Franzos's three acts and their 32 scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Danton at Julie's feet and closes on Lucile led away", () => {
    expect(texts[0]).toMatch(/^Hérault Séchelles, einige Damen \(am Spieltische\), Danton, Julie, seine Gattin \(etwas weiter weg, Danton auf einem Schemel zu den Füßen Julien's\)\.(\n|$)/);
    expect(all).toContain("DANTON. Sieh die hübsche Dame, wie artig sie die Karten dreht! Ja wahrhaftig. sie versteht's;");
    expect(all.endsWith("LUCILE (sinnend und wie ein Entschluß fassend, plötzlich): Es lebe der König!\nBÜRGER. Im Namen der Republik!\n(Sie wird von der Wache umringt und weggeführt.)")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names the speakers in capitals as the print does, St. Just written out", async () => {
    const mod = await load<Module>("../../../scripts/works/de/dantons-tod.mjs");
    const names = speakersOf(mod.parsePlay(await mod.loadTei()));
    for (const name of ["DANTON", "ROBESPIERRE", "SAINT JUST", "HÉRAULT", "COLLOT D'HERBOIS", "BARRÈRE", "EINE DAME", "DAME", "ERSTER BÜRGER", "LUCILE"]) expect(names, name).toContain(name);
    for (const name of names) expect(name, name).toMatch(/^\p{Lu}[\p{Lu}ß' -]*(?: und \p{Lu}[\p{Lu}ß' -]*)*$/u);
    expect(all).not.toMatch(/(^|\n)ST\. JUST/);
    // The dialogue keeps the print's "St. Just".
    expect(passageWith("liegt ihm wie Johannes am Herzen")).toContain("St. Just liegt ihm wie Johannes am Herzen");
    // Every line that opens with a name in capitals opens with one of the play's speakers.
    const heading = headingOf(names);
    for (const line of lines) if (/^\p{Lu}{2,}[\p{Lu} ]*[.(]/u.test(line)) expect(line, line).toMatch(heading);
  });

  it("keeps the stage directions: between speeches on lines of their own, after a name, and inside a speech", () => {
    expect(passageWith("JULIE (sich abwendend)")).toContain("DANTON. Nein, Julie, ich liebe dich wie das Grab.\nJULIE (sich abwendend). Oh!\nDANTON. Nein! höre!");
    expect(all).toContain("Aber (er deutet ihr auf Stirn und Augen) da, da, was liegt hinter dem?");
    // The words a direction hands on stay with it.
    expect(passageWith("Es kommen Leute gelaufen")).toContain("WEIB. Zu Hilfe! Hilfe! (Es kommen Leute gelaufen:) Reißt sie auseinander, reißt sie auseinander!");
    // The entrances the print sets apart without parentheses, on lines of their own (after the speech's last direction).
    for (const entrance of ["Lacroix, Adelaide, Rosalie treten ein.", "Danton und Camille treten auf.", "Fouquier, Amar und Vouland treten ein."]) {
      expect(lines.some((line) => line === entrance || line.endsWith(`.) ${entrance}`)), entrance).toBe(true);
    }
    expect(lines).toContain("(Sie wird von der Wache umringt und weggeführt.)");
  });

  it("opens no passage inside a direction under a speaker's name", async () => {
    const mod = await load<Module>("../../../scripts/works/de/dantons-tod.mjs");
    const heading = headingOf(speakersOf(mod.parsePlay(await mod.loadTei())));
    for (const text of texts) {
      const first = text.split("\n")[0];
      if (heading.test(first)) expect(first.replace(heading, ""), first).not.toMatch(/^[^(]*\)/);
    }
  });

  it("sets the transcription's quotation marks as the print's „ and “", () => {
    expect(all).not.toContain('"');
    expect(passageWith("Hast du deinen Schild")).toContain("was der Göttliche den Alcibiades fragte, als er ihn eines Tages finster und niedergeschlagen fand: „Hast du deinen Schild auf dem Schlachtfelde verloren,");
    expect(all).toContain("Das „und“ dazwischen ist ein langes Wort");
  });

  it("leaves out the list of characters, Franzos's notes and the rest of the volume", () => {
    for (const left of ["Personen.", "Georg Danton,", "Deputirte.", "Procurator des Gemeinderaths", "Zur Textkritik", "Varianten", "O. M.", "N. S.", "Vorbericht der Verlagshandlung", "Sauerländer", "K. E. F.", "Leonce", "Wozzeck", "Lenz"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the print's spelling, with ſ and the transcription's marks normalised", () => {
    for (const kept of ["Republick", "Guillotinen-Romantik", "Schooße", "lieg' ich", "Todtenglocken"]) expect(all, kept).toContain(kept);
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

  it("ends its passages on a sentence, but for the few its module counts, with their quotation marks paired", async () => {
    const { CUT_LIMIT } = await load<Module>("../../../scripts/works/de/dantons-tod.mjs");
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of texts) {
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("puts right the transcription's misreadings, each as the page has it", async () => {
    const mod = await load<Module>("../../../scripts/works/de/dantons-tod.mjs");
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
    const mod = await load<Module>("../../../scripts/works/de/dantons-tod.mjs");
    const xml = await mod.loadTei();
    const doc = dta.teiDocument(xml, { inlineStage: (text: string) => text });
    const acts = ACTS.map(([act]) => `${act}.`);
    const play = dta
      .sections(doc.body)
      .filter((s) => acts.includes(s.path[0]))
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

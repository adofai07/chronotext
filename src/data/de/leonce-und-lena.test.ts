// Leonce und Lena, Georg Büchner (scripts/works/de/leonce-und-lena.mjs): checks the built book file directly
// (public/books/leonce-und-lena.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=leonce-und-lena --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/leonce-und-lena.json", import.meta.url), "utf8")) as CompactWork;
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
  parsePlay: (xml: string) => { sections: { label: string; speeches: Speech[] }[] };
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
const AS_CUT = 247;
/** The acts as the print heads them, and their scenes. */
const ACTS: [string, string[]][] = [
  ["Erster Akt", ["Erste Scene", "Zweite Scene", "Dritte Scene", "Vierte Scene", "Fünfte Scene", "Sechste Scene"]],
  ["Zweiter Akt", ["Erste Scene", "Zweite Scene", "Dritte Scene", "Vierte Scene"]],
  ["Dritter Akt", ["Erste Scene", "Zweite Scene", "Dritte Scene"]],
];
/** The Vorrede, then each act's motto (the first two acts have one) and its scenes. */
const LABELS = ["Vorrede", ...ACTS.flatMap(([act, scenes]) => [...(act === "Dritter Akt" ? [] : [act]), ...scenes.map((scene) => `${act}, ${scene}`)])];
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
const speakersOf = (play: { sections: { speeches: Speech[] }[] }) => new Set(play.sections.flatMap((section) => section.speeches.map((s) => s.speaker)).filter((s) => !MARKS.test(s)));
/** A line's speaker's heading and what sets it apart: "NAME. " or "NAME " before a direction. */
const headingOf = (names: Set<string>) => new RegExp(`^(${[...names].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?:\\. | (?=\\())`);

describe("Leonce und Lena (leonce-und-lena)", () => {
  it("is one book, Leonce und Lena", () => {
    expect(book.id).toBe("leonce-und-lena");
    expect(book.books).toEqual(["Leonce und Lena"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule); a short work keeps 100.
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.max(100, Math.ceil(AS_CUT * 0.4)));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/leonce-und-lena.mjs")).default;
    expect(work).toMatchObject({
      id: "leonce-und-lena",
      title: "Leonce und Lena",
      englishTitle: "Leonce and Lena",
      language: "de",
      author: "Georg Büchner",
      category: "plays-epics",
      format: "play",
      yearLabel: "1850 / 1879",
      joiner: "\n",
      credit: { text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/buechner_werke_1879" },
    });
    expect(work.description).toBe(
      "Von Prinz Leonce, der sich im Garten langweilt, bis zu Valerios Dekret, das im Reich Popo die Arbeit unter Strafe stellt, das Lustspiel in seinen drei Akten.",
    );
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Leonce und Lena"]);
  });

  it("has the Vorrede, the mottos and the three acts' thirteen scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the Vorrede and the first act's motto and closes on Valerio's decree", () => {
    expect(texts[0]).toMatch(/^Alfieri: „E la Fama\?“\nGozzi: „E la Fame\?“(\n|$)/);
    expect(all).toContain("„O wär' ich doch ein Narr!\nMein Ehrgeiz geht auf eine bunte Jacke“\nWie es Euch gefällt.");
    expect(all).toContain("Wie ist mir eine Stimme doch erklungen\nIm tiefsten Innern,\nUnd hat mit einemmale mir verschlungen\nAll mein Erinnern.\nAdalbert von Chamisso.");
    expect(all).toContain("Ein Garten.\nLeonce (halb ruhend auf einer Bank). Der Hofmeister.\nLEONCE. Mein Herr, was wollen Sie von mir?");
    expect(all).toContain("VALERIO. Und ich werde Staatsminister, und es wird ein Dekret erlassen,");
    expect(all.endsWith("und dann legen wir uns in den Schatten und bitten Gott um Makkaroni, Melonen und Feigen, um musikalische Kehlen, klassische Leiber und um eine kommende Religion!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(2);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(98);
  });

  it("names the speakers in capitals as the print does, the policemen written out", async () => {
    const mod = await load<Module>("../../../scripts/works/de/leonce-und-lena.mjs");
    const names = speakersOf(mod.parsePlay(await mod.loadTei()));
    for (const name of ["LEONCE", "LENA", "VALERIO", "PETER", "KÖNIG", "ROSETTA", "GOUVERNANTE", "ERSTER POLIZEIDIENER", "ZWEITER POLIZEIDIENER", "LENA und LEONCE", "DER GANZE STAATSRATH IM CHOR"]) {
      expect(names, name).toContain(name);
    }
    for (const name of names) expect(name, name).toMatch(/^\p{Lu}[\p{Lu}ß' -]*(?: und \p{Lu}[\p{Lu}ß' -]*)*$/u);
    expect(all).not.toMatch(/(^|\n)(ERSTER|ZWEITER) P\./);
    // The direction that names the second policeman shortened stays as printed.
    expect(all).toContain("(Zweiter P. zieht ein Papier aus der Tasche und überreicht es ihm.)");
    // Every line that opens with a name in capitals opens with one of the play's speakers.
    const heading = headingOf(names);
    for (const line of lines) if (/^\p{Lu}{2,}[\p{Lu} ]*[.(]/u.test(line)) expect(line, line).toMatch(heading);
  });

  it("keeps the stage directions: between speeches on lines of their own, after a name, and inside a speech", () => {
    expect(passageWith("Die Bienen sitzen so träg")).toContain("LEONCE (allein, streckt sich auf der Bank aus). Die Bienen sitzen so träg an den Blumen,");
    expect(all).toContain("— (er nimmt Sand auf, wirft ihn in die Höhe und fängt ihn mit dem Rücken der Hand wieder auf) — jetzt werf' ich sie in die Höhe.");
    // The directions the print sets apart without parentheses, on lines of their own (after the speech's last direction).
    for (const direction of ["König Peter. Der Staatsrath.", "Der Staatsrath tritt auf. Leonce bleibt auf dem Boden sitzen. Valerio.", "Leonce tritt auf, bemerkt die Prinzessin und nähert sich ihr leise.", "König Peter und der Staatsrath treten ein."]) {
      expect(lines.some((line) => line === direction || line.endsWith(`.) ${direction}`)), direction).toBe(true);
    }
  });

  it("opens no passage inside a direction under a speaker's name", async () => {
    const mod = await load<Module>("../../../scripts/works/de/leonce-und-lena.mjs");
    const heading = headingOf(speakersOf(mod.parsePlay(await mod.loadTei())));
    for (const text of texts) {
      const first = text.split("\n")[0];
      // The direction the print leaves without its opening parenthesis follows Leonce's words, which open his line.
      if (heading.test(first)) expect(first.replace(heading, "").replace("bauen? Lena lehnt sich an und schüttelt den Kopf.)", ""), first).not.toMatch(/^[^(]*\)/);
    }
  });

  it("sets the transcription's quotation marks as the print's „ and “", () => {
    expect(all).not.toContain('"');
    expect(passageWith("geht auf zwei Füßen")).toContain("Dummkopf! — „geht auf zwei Füßen, hat zwei Arme,");
  });

  it("leaves out the list of characters, Franzos's notes and the rest of the volume", () => {
    for (const left of ["König Peter vom Reiche Popo", "Prinz Leonce, sein Sohn", "Bauern u. s. w.", "Zur Textkritik", "Kutzkow", "Varianten", "K. E. F.", "Danton", "Wozzeck", "Lenz"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the print's spelling and its own slips, with ſ and the transcription's marks normalised", () => {
    for (const kept of ["eine kommende Religion", "Lena lehnt sich an und schüttelt den Kopf.) Aber", "probirt", "thun"]) expect(all, kept).toContain(kept);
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
    const { CUT_LIMIT } = await load<Module>("../../../scripts/works/de/leonce-und-lena.mjs");
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    for (const text of texts) {
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("puts right the transcription's misreadings, each as the page has it", async () => {
    const mod = await load<Module>("../../../scripts/works/de/leonce-und-lena.mjs");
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
    const mod = await load<Module>("../../../scripts/works/de/leonce-und-lena.mjs");
    const xml = await mod.loadTei();
    const doc = dta.teiDocument(xml, { inlineStage: (text: string) => text });
    const play = dta
      .sections(doc.body)
      .filter((s) => s.path[0] === "Leonce und Lena. Ein Lustspiel." && !/^Zur Textkritik/.test(s.path[1] ?? ""))
      .flatMap((s) => s.blocks.map((b) => ({ ...b, vorrede: s.path[1] === "Vorrede:" })))
      .filter((b) => b.kind !== "cast")
      // The Vorrede's two names are the print's text; every other speaker's heading is given apart.
      .flatMap((b) => (b.kind === "sp" ? [...(b.vorrede ? [b.speaker ?? ""] : []), ...(b.parts ?? []).flatMap((p) => p.lines ?? [p.text ?? ""])] : [b.text ?? ""]));
    // The passages without their speakers' headings, which the source gives apart from the words.
    const heading = headingOf(speakersOf(mod.parsePlay(xml)));
    const words = lines.map((line) => line.replace(heading, "")).join("");
    // The transcription's misreadings, put right as the page has them (ERRATA).
    const amended = mod.ERRATA.reduce((text, [wrong, right]) => text.replaceAll(wrong, right), play.join(""));
    expect(bare(words)).toBe(bare(amended));
  });
});

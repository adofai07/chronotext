// Die Weber, Gerhart Hauptmann (scripts/works/de/die-weber.mjs): checks the built book file directly
// (public/books/die-weber.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=die-weber --no-catalog
// The boundary and placement reviews may later join neighbouring passages of an act, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/die-weber.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const lines = all.split("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Speech = { speaker: string; lines: string[] };
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; ERRATA: [string, string, number][]; loadTei: () => Promise<string>; parsePlay: (xml: string) => { dedication: string[]; acts: { label: string; speeches: Speech[] }[] } };
type Part = { kind: string; text?: string; lines?: string[] };
type Block = { kind: string; text?: string; parts?: Part[] };
type Dta = {
  DTA_CACHE_DIR: string;
  DTA_ZIPS: Record<string, { file: string }>;
  teiDocument: (xml: string, options: object) => { front: unknown; body: unknown };
  sections: (div: unknown) => { type: string | null; blocks: Block[] }[];
};

/** Passages as cut, before any review. */
const AS_CUT = 670;
const ACTS = ["Erster Akt", "Zweiter Akt", "Dritter Akt", "Vierter Akt", "Fünfter Akt"];
/** The private-use marks the module uses while it groups (a direction's speaker, a direction after a name, a kept blank). */
const MARKS = /[\uE011-\uE013]/;
/** The text with its whitespace and quotation marks gone (a cut may close and reopen a quotation). */
/** Fraktur's one capital for I and J, which the transcription keys as J and the module sets as I before a consonant. */
const frakturI = (text: string) => text.replace(/(?<![\p{L}\p{M}\p{N}])J(?=[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ])/gu, "I");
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

describe("Die Weber (die-weber)", () => {
  it("is one book, Die Weber", () => {
    expect(book.id).toBe("die-weber");
    expect(book.books).toEqual(["Die Weber"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search, and credits the DTA", async () => {
    const work = (await load<Module>("../../../scripts/works/de/die-weber.mjs")).default;
    expect(work).toMatchObject({
      id: "die-weber",
      title: "Die Weber",
      englishTitle: "The Weavers",
      language: "de",
      author: "Gerhart Hauptmann",
      category: "plays-epics",
      format: "play",
      yearLabel: "1892",
      joiner: "\n",
      credit: { text: "Deutsches Textarchiv", url: "https://www.deutschestextarchiv.de/hauptmann_weber_1892" },
    });
    expect(work.description).toBe(
      "Von der Lohnauszahlung in Dreißigers Kontor in Peterswaldau bis zum Tod des alten Hilse an seinem Webstuhl, das Schauspiel aus den vierziger Jahren in seinen fünf Akten.",
    );
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Die Weber"]);
  });

  it("has the dedication, then the five acts in order", () => {
    expect(book.sections).toEqual(["Widmung", ...ACTS].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(ACTS.length);
  });

  it("opens on the dedication to Hauptmann's father and closes on Mutter Hilse's last words", () => {
    expect(texts[0]).toMatch(/^Meinem Vater Robert Hauptmann widme ich dieses Drama\.\nWenn ich Dir, lieber Vater, dieses Drama zuschreibe, /);
    expect(passageWith("Dein Gerhart.")).toMatch(/was „ein armer Mann wie Hamlet ist“ zu geben hat\.\nDein Gerhart\.$/);
    const act = book.passages.findIndex(([section]) => section === 1);
    expect(texts[act]).toMatch(/^Ein geräumiges, graugetünchtes Zimmer in Dreißigers Haus zu Peterswaldau\. /);
    expect(texts.at(-1)!.endsWith("MUTTER HILSE. Nu mach ock, Mann, und sprich a Wort, ’s kann een’n ja orntlich Angst werd’n.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names the speakers in capitals as the print does, the shortened and misspelt headings written as the play names them", async () => {
    const mod = await load<Module>("../../../scripts/works/de/die-weber.mjs");
    const names = speakersOf(mod.parsePlay(await mod.loadTei()));
    for (const name of ["CASSIRER NEUMANN", "NEUMANN", "EXPEDIENT PFEIFER", "DREISSIGER", "FRAU DREISSIGER", "FRAU KITTELHAUS", "DER ALTE HILSE", "MIELCHEN", "ANSORGE und DER ALTE BAUMERT"]) {
      expect(names, name).toContain(name);
    }
    for (const name of names) expect(name, name).toMatch(/^\p{Lu}[\p{Lu}ß’ „“-]*(?: und \p{Lu}[\p{Lu}ß’ „“-]*)*$/u);
    for (const wrong of ["FR. DREISSIGER", "FR. KITTELHAUS", "DER ALTE HISE", "PFEIFFER", "HORNICH", "FRAU WETZEL", "MUTTERT BAUMERT", "MILCHEN"]) {
      expect(names, wrong).not.toContain(wrong);
      expect(all, wrong).not.toMatch(new RegExp(`(^|\\n)${wrong.replace(".", "\\.")}[. (]`));
    }
    // Every line that opens with a name in capitals opens with one of the play's speakers.
    const heading = headingOf(names);
    for (const line of lines) if (/^\p{Lu}{2,}[\p{Lu} ]*[.(]/u.test(line)) expect(line, line).toMatch(heading);
  });

  it("keeps the stage directions: between speeches on lines of their own, after a name, and whole inside a speech", () => {
    expect(passageWith("Bleibt sechzehn Silbergroschen")).toContain("CASSIRER NEUMANN (Geld aufzählend). Bleibt sechzehn Silbergroschen zwei Pfennig.");
    // The first act's opening description keeps its two paragraphs as two lines.
    expect(lines.some((l) => l.startsWith("Es ist ein schwüler Tag gegen Ende Mai. Die Uhr zeigt zwölf."))).toBe(true);
    // The old Hilse's death, whole in one passage with the words it hands to his wife.
    expect(passageWith("Zu Tode getroffen")).toContain(
      "(Eine Salve kracht. Zu Tode getroffen richtet sich der alte Hilse hoch auf und plumpt vornüber auf den Webstuhl. Zugleich erschallt verstärktes Hurrah-Rufen. Mit Hurrah stürmen die Leute, welche bisher im Hausfiur gestanden, ebenfalls hinaus. Die alte Frau sagt mehrmals fragend) „Vater, Vater, was is denn mit Dir?“",
    );
    // The plundering of Dreißiger's house, after the last words of his speech, stands on a line of its own.
    expect(lines.some((l) => l.startsWith("(Ab mit Pfeifer.) (Einige Secunden bleibt der Raum leer. Im Salon zerklirren Fenster."))).toBe(true);
    // A direction after a speech's last words stands on a line of its own; one that finishes them runs on.
    expect(lines).toContain("(Dreißiger, Neumann und die Weberfrau führen den Jungen in’s Comptoir. Unter den Webern entsteht eine Bewegung, wie bei Schulkindern, wenn der Lehrer die Klasse verlassen hat. Man reckt und streckt sich, man flüstert, tritt von einem Fuß auf den andern und in einigen Sekunden ist das Reden laut und allgemein.)");
    expect(passageWith("herscht de (Er wischt")).toContain("das nich ernt’s Garn und wird fettig — herscht de (Er wischt ihr mit einem Lappen die Hände ab.)");
  });

  it("opens no passage inside a direction under a speaker's name", async () => {
    const mod = await load<Module>("../../../scripts/works/de/die-weber.mjs");
    const heading = headingOf(speakersOf(mod.parsePlay(await mod.loadTei())));
    for (const text of texts) {
      const first = text.split("\n")[0];
      if (heading.test(first)) expect(first.replace(heading, ""), first).not.toMatch(/^[^(]*\)/);
    }
  });

  it("leaves out the front and back matter, the lists of characters and the print's end marks", () => {
    for (const left of ["Personen des ersten Aktes", "Fabrikantengruppe", "Alle Rechte vorbehalten", "Den Bühnen gegenüber", "Vor Sonnenaufgang", "Ende des dritten Aktes", "Ende des vierten Aktes", "Schluß.", "Das Weberlied wird gesungen", "Es liegt ein Schloß in Oesterreich", "Druck von R. Boll", "Personenverzeichnitz", "Die Vorgänge dieser Dichtung"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("keeps the print's spelling and dialect, with ſ and the transcription's marks normalised", () => {
    // Fraktur's one capital for I and J, keyed as J before a consonant, is set as I (frakturI).
    expect(all).not.toMatch(/(?<![\p{L}\p{M}\p{N}])J[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ]/u);
    for (const kept of ["Ich hab a par hundert Thaler", "Comptoir", "Nöthigung", "Kleenigkeit", "ꝛc."]) expect(all, kept).toContain(kept);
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
    // One sentence too long for a card is cut at a comma: Pfeifer's plea, after his long direction.
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(0.005);
    for (const text of texts) {
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("puts right the transcription's misreadings, each as the page has it", async () => {
    const mod = await load<Module>("../../../scripts/works/de/die-weber.mjs");
    expect(mod.ERRATA.length).toBeGreaterThan(0);
    // The words without the speakers' headings, which a passage that opens inside a speech repeats.
    const heading = headingOf(speakersOf(mod.parsePlay(await mod.loadTei())));
    const words = lines.map((line) => line.replace(heading, "")).join(" ");
    for (const [wrong, right] of mod.ERRATA) {
      expect(bare(words), right).toContain(bare(right));
      expect(words.replace(/\s+/g, " "), wrong).not.toContain(wrong);
    }
    // The Webermädchen's exit in Act V, whose worn last letters the transcription keys as "…": a line of its own, as
    // the print sets it after her speech's last words, before Mielchen's.
    expect(lines).toContain("(Verschwindet.)");
    expect(all).not.toMatch(/Berschwind|…\)/);
  });

  it("keeps every word of the play, in order, as the DTA's transcription has it", async () => {
    const dta = await load<Dta>("../../../scripts/works/de/_dta.mjs");
    if (!existsSync(`${dta.DTA_CACHE_DIR}/${dta.DTA_ZIPS.kernBelletristik.file}`)) return;
    const mod = await load<Module>("../../../scripts/works/de/die-weber.mjs");
    const xml = await mod.loadTei();
    const doc = dta.teiDocument(xml, { inlineStage: (text: string) => text });
    const dedication = dta.sections(doc.front).filter((s) => s.type === "dedication").flatMap((s) => s.blocks.map((b) => b.text ?? ""));
    const play = dta
      .sections(doc.body)
      .flatMap((s) => s.blocks)
      .filter((b) => b.kind !== "cast")
      .flatMap((b) => (b.kind === "stage" ? [b.text ?? ""] : (b.parts ?? []).flatMap((p) => p.lines ?? [p.text ?? ""])))
      .filter((t) => !["Ende des dritten Aktes.", "Ende des vierten Aktes.", "Schluß."].includes(t) && !t.startsWith("Das Weberlied wird gesungen"));
    // The passages without their speakers' headings, which the source gives apart from the words.
    const heading = headingOf(speakersOf(mod.parsePlay(xml)));
    const words = lines.map((line) => line.replace(heading, "")).join("");
    // The transcription's misreadings, put right as the page has them (ERRATA).
    const amended = mod.ERRATA.reduce((text, [wrong, right]) => text.replaceAll(wrong, right), [...dedication, ...play].join(""));
    expect(bare(words)).toBe(bare(amended));
  });
});

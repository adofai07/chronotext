// Frühlings Erwachen, Frank Wedekind (scripts/works/de/fruehlings-erwachen.mjs): checks the built book file directly
// (public/books/fruehlings-erwachen.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=fruehlings-erwachen --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired } from "../../../scripts/lib/corpus-rules.mjs";
import type { CompactWork } from "../types";

const ID = "fruehlings-erwachen";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const lines = all.split("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Gutenberg = { stripGutenbergBoilerplate: (raw: string) => string };
/** A Gutenberg file without Gutenberg's header and licence, as the build reads it. */
const stripped = async (file: URL) => (await load<Gutenberg>("../../../scripts/lib/gutenberg.mjs")).stripGutenbergBoilerplate(readFileSync(file, "utf8"));
type Speech = { speaker: string; lines: string[] };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  ACTS: string[];
  DEDICATION: string[];
  NAMES: Record<string, string>;
  CUT_LIMIT: number;
  readPlay: (ebook: { text: string; html: string }) => { dedication: string[]; scenes: { label: string; parts: Speech[][] }[] };
};
type Shared = { DIRECTION: string };

/** The ebook as the build caches it (the checks against it are skipped without it). */
const TEXT = new URL("../../../.cache/gutenberg/45091.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/de/gutenberg/pg45091-images.html", import.meta.url);
const cached = existsSync(TEXT) && existsSync(HTML);
const ebook = async () => ({ text: await stripped(TEXT), html: readFileSync(HTML, "utf8") });
/** Passages as cut, before any review. */
const AS_CUT = 505;
const ORDINALS = ["Erste", "Zweite", "Dritte", "Vierte", "Fünfte", "Sechste", "Siebente"];
const SCENES = [5, 7, 7];
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone, in capitals (ß as SS, as the speakers' names are set). */
const letters = (text: string) => text.toUpperCase().replace(/[^\p{L}\p{N}]/gu, "");
/** The speakers' names the module gives, read from the play as it parses it. */
async function speakers() {
  const mod = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
  const { DIRECTION } = await load<Shared>("../../../scripts/works/de/reigen.mjs");
  return new Set(mod.readPlay(await ebook()).scenes.flatMap((s) => s.parts.flat().map((sp) => sp.speaker)).filter((s) => s !== DIRECTION));
}
/** A line's speaker's heading and what sets it apart: "NAME. " or "NAME " before a direction. */
const headingOf = (names: Set<string>) =>
  new RegExp(`^(${[...names].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?:\\. | (?=\\())`);

describe("Frühlings Erwachen (fruehlings-erwachen)", () => {
  it("is one book, Frühlings Erwachen", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Frühlings Erwachen"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has German metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/de/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Frühlings Erwachen",
      englishTitle: "Spring Awakening",
      language: "de",
      author: "Frank Wedekind",
      category: "plays-epics",
      format: "play",
      // The first edition, Zürich 1891; the text is Langen's printing of 1907.
      yearLabel: "1891",
      joiner: "\n",
    });
    expect(work.description).toMatch(/^Von Wendlas vierzehntem Geburtstag bis zu Melchiors Begegnung mit dem vermummten Herrn/);
    expect(work.caution).toBeUndefined();
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Frühlings Erwachen"]);
  });

  it("has the dedication, then the nineteen scenes in order, each with its act", async () => {
    const { ACTS } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const labels = ACTS.flatMap((act, a) => ORDINALS.slice(0, SCENES[a]).map((ordinal) => `${act}, ${ordinal} Szene`));
    expect(labels).toHaveLength(19);
    expect(book.sections).toEqual(["Widmung", ...labels].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on the dedication and Wendla's dress, and closes on Moritz's last words", () => {
    expect(texts[0]).toBe("Dem vermummten Herrn\nder Verfasser");
    expect(texts[1]).toMatch(/^Wohnzimmer\nWENDLA\. Warum hast du mir das Kleid so lang gemacht, Mutter\?\nFRAU BERGMANN\. Du wirst vierzehn Jahr heute!/);
    expect(texts.at(-1)!).toMatch(/\nMORITZ \(allein\) — Da sitze ich nun mit meinem Kopf im Arm\./);
    expect(texts.at(-1)!.endsWith("wärme mich an der Verwesung und lächle ...")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("starts a passage after the rows of dashes in Moritz's last scene", () => {
    // The module marks the passage after the break (`breakBefore`), so that neither review joins it to the one before.
    const k = texts.findIndex((text) => text.startsWith("MORITZ. (Im Ufergebüsch)\nHab’ ich sie doch unwillkürlich wiedergefunden"));
    expect(k).toBeGreaterThan(0);
    expect(texts[k - 1].endsWith("dieses Freudenmädchen auf meinem Jammerweg! — — O! — O!")).toBe(true);
    expect(all).not.toMatch(/— — — — — — — — — — — — —\n— — —/);
  });

  it("keeps the stage directions: the settings, between speeches, after or under a name, and inside a speech", () => {
    expect(lines).toContain("(Alle entfernen sich bis auf Moritz und Melchior.)");
    expect(passageWith("Mein einziges Herzblatt!")).toContain("FRAU BERGMANN (sie küssend) Mein einziges Herzblatt!");
    expect(passageWith("Nein, da möcht’ ich schon lieber")).toContain("WENDLA (das Kleid in Schrank hängend) Nein, da möcht’ ich schon lieber gleich vollends zwanzig sein ...!");
    expect(lines).toContain("MELCHIOR (geht vorüber und grüßt)");
    expect(passageWith("verbrennt ihn")).toContain("Daß ich nicht vergesse ... (er zieht Frau Gabors Brief aus der Tasche und verbrennt ihn) — Wie die Funken irren");
    // Hänschen's monologue, named by its scene's setting.
    expect(passageWith("HÄNSCHEN RILOW (ein Licht in der Hand")).toMatch(/^HÄNSCHEN RILOW \(ein Licht in der Hand, verriegelt die Tür hinter sich und öffnet den Deckel\)\. Hast du zu Nacht gebetet, Desdemona\?/);
  });

  it("keeps Frau Gabor's letter's lines and the gravestone's inscription whole", () => {
    expect(passageWith("Lieber Herr Stiefel!")).toMatch(/^FRAU GABOR \(sitzt, schreibt\): Lieber Herr Stiefel!\nNachdem ich 24 Stunden/);
    expect(passageWith("Fanny G.")).toMatch(/zugetanen\nmütterlichen Freundin\nFanny G\.$/);
    expect(passageWith("Hier ruht in Gott")).toContain(
      "Hier ruht in Gott\nWendla Bergmann,\ngeboren am 5. Mai 1878,\ngestorben an der Bleichsucht den\n27. Oktober 1892.\nSelig sind, die reinen Herzens sind ...",
    );
  });

  it.skipIf(!cached)("names the speakers in capitals, writing out the two titles the print shortens", async () => {
    const names = await speakers();
    for (const name of ["WENDLA", "FRAU BERGMANN", "MELCHIOR", "MORITZ", "MORITZ STIEFEL", "HÄNSCHEN RILOW", "HÄNSCHEN", "DOKTOR PROKRUSTES", "DOKTOR VON BRAUSEPULVER", "DER VERMUMMTE HERR", "DIE ÜBRIGEN"]) {
      expect(names, name).toContain(name);
    }
    for (const name of names) expect(name, name).toMatch(/^\p{Lu}[\p{Lu}ß’ -]*$/u);
    expect(all).not.toMatch(/(^|\n)DR\. /);
    const heading = headingOf(names);
    for (const line of lines) if (/^\p{Lu}{2,}[\p{Lu} ]*[.(]/u.test(line)) expect(line, line).toMatch(heading);
    // No passage opens inside a direction under a speaker's name.
    for (const text of texts) {
      const first = text.split("\n")[0];
      if (heading.test(first)) expect(first.replace(heading, ""), first).not.toMatch(/^[^(]*\)/);
    }
  });

  it("leaves out the front and back matter", () => {
    for (const left of ["Aufführungsrecht", "Elfte bis fünfzehnte Auflage", "Verlag für Litteratur", "Mine-Haha", "Geheftet", "Hesse & Becker", "Transkription"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("sets the print's apostrophe and dash, and keeps its spelling", () => {
    expect(all).not.toMatch(/['′–]|--/);
    for (const kept of ["Hätt’ ich gewußt", "Prinzeßkleidchen", "Moritura me salutat!", "Summa — summa cum laude!!"]) expect(all, kept).toContain(kept);
  });

  it("ends no passage on an abbreviation, an initial or an ordinal", () => {
    // "z. B.", "Dr.", a single letter, an ordinal ("am 5."), which end no sentence: a passage that ended on one would
    // leave the sentence to the next; Frau Gabor's letter ends on her signature's initial, "Fanny G.".
    const abbreviated = /(?:^|[\s(„»])(?:\p{L}|Dr|Hr|Hrn|Fr|Frl|St|Sr|Se|Nr|Bd|Prof|ca|vgl|bzw|geb|heil|\d{1,3}|[IVXLC]+)\.$/u;
    expect(texts.filter((text) => abbreviated.test(text) && !text.endsWith("\nFanny G."))).toEqual([]);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("de"));
      expect(text, text).not.toMatch(/[_=~*|{}<>[\]\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n | {2}/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(683);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends its passages on a sentence but where the print does not, with their quotation marks paired", async () => {
    const { CUT_LIMIT } = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const cut = texts.filter((text) => !endsComplete(text.trim(), "de"));
    // The dedication, five directions the print ends without a stop, and one of Sonnenstich's periods cut at a comma.
    expect(cut.length / AS_CUT).toBeLessThanOrEqual(CUT_LIMIT);
    expect(cut).toContain("Dem vermummten Herrn\nder Verfasser");
    for (const text of texts) {
      expect(curlyUnpaired(text, "de"), text).toBe(false);
      expect(quotesUnpaired(text, "de"), text).toBe(false);
    }
  });

  it.skipIf(!cached)("keeps every word of the play, in order, as the ebook's plain text has it", async () => {
    const mod = await load<Module>(`../../../scripts/works/de/${ID}.mjs`);
    const plain = (await ebook()).text;
    const from = plain.indexOf("Dem vermummten Herrn");
    const to = plain.indexOf("Albert Langen Verlag für Litteratur u. Kunst München");
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    // The plain text without the acts' and scenes' headings, the speakers' headings (=Name=), the label of the picture
    // of the gravestone, and the name in the setting of Hänschen's monologue, which is his heading on the card.
    const source = plain
      .slice(from, to)
      .replace(/^(?:Erster|Zweiter|Dritter) Akt$/gm, "")
      .replace(new RegExp(`^(?:${ORDINALS.join("|")}) Szene$`, "gm"), "")
      .replace(/^=[^=\n]+=/gm, "")
      .replace("[Illustration:", "")
      .replace("_Hänschen Rilow_ (ein Licht", "(ein Licht");
    const heading = headingOf(await speakers());
    expect(letters(lines.map((line) => line.replace(heading, "")).join("\n"))).toBe(letters(source));
    expect(Object.keys(mod.NAMES)).toEqual(["Dr. Prokrustes", "Dr. von Brausepulver"]);
  });
});

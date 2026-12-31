// Le Cid, Pierre Corneille (scripts/works/fr/le-cid.mjs, which holds the reader the four Corneille plays share): checks the built book file directly
// (public/books/le-cid.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-cid --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a scene, a line apart; the checks hold
// before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-cid";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
/** French spacing as the module sets it, for the strings these checks look for. */
const { frenchSpacing } = await load<{ frenchSpacing: (text: string) => string }>("../../../scripts/lib/french-spacing.mjs");
type Item = { kind: string; lines: string[] };
type Spec = { id: string; volume: number; corrections: [string, string][]; errata?: [string, string][] } & Record<string, unknown>;
type Module = { default: Record<string, unknown> & { books: { title: string }[] }; SPEC: Spec };
type Reader = {
  VOLUMES: Record<number, { gutenberg: number }>;
  readPlay: (html: string, spec: Spec) => { items: { examen: Item[]; play: Item[] } };
  checkPlain: (items: { examen: Item[]; play: Item[] }, plain: string, spec: Spec) => void;
};

/** Passages as cut, before any review. */
const AS_CUT = 383;
/** The scenes of each act, as the print heads them. */
const SCENES = [6, 8, 6, 5, 7];
/** The speakers, as the print heads their speeches. */
const SPEAKERS = ["CHIMÈNE", "DON ALONSE", "DON ARIAS", "DON DIÈGUE", "DON FERNAND", "DON RODRIGUE", "DON SANCHE", "ELVIRE", "L'INFANTE", "LE COMTE", "LE PAGE", "LÉONOR"];
/** The lines of verse of the play, each a line of its own (a line two speakers share counts once for each). */
const LINES = 1907;
/** The ebook as the build caches it (the checks against it are skipped without it). */
const TEXT = new URL("../../../.cache/gutenberg/36011.txt", import.meta.url);
const HTML = new URL("../../../.cache/web/fr/gutenberg/pg36011-images.html", import.meta.url);
const cached = existsSync(TEXT) && existsSync(HTML);
/** A speaker's name at the start of a line, as the cards set it apart. */
const NAMED = new RegExp(`^(?:${SPEAKERS.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\. `);
/** A text's letters and figures alone, œ as oe. */
const lettersOf = (text: string) => text.normalize("NFC").replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/[^\p{L}\p{N}]/gu, "");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

describe("Le Cid (le-cid)", () => {
  it("is one book, the Examen and the play", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Le Cid"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Cid",
      englishTitle: "The Cid",
      language: "fr",
      author: "Pierre Corneille",
      category: "plays-epics",
      format: "play",
      joiner: "\n",
      // First printed in March 1637, after the first performances; the text is Corneille's last, of 1682.
      yearLabel: "1637",
    });
    expect(work.description).toMatch(/^Pour venger l'affront fait à son vieux père, Rodrigue tue en duel/);
    expect(work.caution).toBeUndefined();
    expect(work.credit).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Le Cid"]);
  });

  it("has the Examen, then each scene of the five acts, labelled as the print heads them", () => {
    const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
    const labels = SCENES.flatMap((n, a) => Array.from({ length: n }, (_, s) => `Acte ${roman[a]}, scène ${roman[s]}`));
    expect(book.sections).toEqual(["Examen", ...labels].map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
  });

  it("opens on Corneille's Examen and closes on the play's last lines", () => {
    expect(texts[0].startsWith(frenchSpacing("Ce poëme a tant d'avantages du côté du sujet"))).toBe(true);
    const first = book.passages.findIndex(([section]) => section === 1);
    expect(texts[first].startsWith(frenchSpacing("CHIMÈNE. Elvire, m'as-tu fait un rapport bien sincère ?\nNe déguises-tu rien de ce qu'a dit mon père ?"))).toBe(true);
    expect(texts.at(-1)!.endsWith(frenchSpacing("Pour vaincre un point d'honneur qui combat contre toi,\nLaisse faire le temps, ta vaillance et ton roi."))).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("leaves out the editor's matter, the front matter Corneille dropped in 1660, the cast and the stage directions", () => {
    for (const left of ["Ce fut en quelque sorte à M. de Chalon", "Ce portrait vivant que je vous offre", "Voilà ce qu'a prêté l'histoire", "Avia pocos dias", "gentilshommes castillans", "La scène est à Séville", "Il lui donne un soufflet", "mettant l'épée à la main", "Mocedades", "TRAGÉDIE", "NOTICE", "LISTE DES ÉDITIONS", "ACTEURS", "FIN DU", "Var.", "Marty-Laveaux", "Gutenberg"]) {
      expect(all, left).not.toContain(left);
    }
    // No line is a direction in parentheses, and none keeps a footnote's call or a line number.
    expect(all.split("\n").filter((line) => /^\(.*\)$/.test(line))).toEqual([]);
    expect(all).not.toMatch(/\[\d|\d/);
  });

  it("names every speech's speaker in capitals, as the print heads it", () => {
    const named = new Set(all.split("\n").flatMap((line) => (NAMED.exec(line)?.[0] ? [NAMED.exec(line)![0].slice(0, -2)] : [])));
    expect([...named].sort()).toEqual([...SPEAKERS].sort());
    // Every passage of the play opens with a speaker's name; no other line opens with a name in capitals.
    texts.forEach((text, i) => {
      if (book.passages[i][0] > 0) expect(text, text).toMatch(NAMED);
    });
    for (const line of all.split("\n")) if (/^\p{Lu}[\p{Lu}' ]+\. /u.test(line)) expect(line, line).toMatch(NAMED);
  });

  it("keeps every line of verse on a line of its own, and the lines Corneille quotes in the Examen", () => {
    const lines = book.passages.filter(([section]) => section > 0).flatMap(([, , text]) => text.split("\n"));
    expect(lines).toHaveLength(LINES);
    expect(passageWith("Hoc amet")).toContain("Hoc amet, hoc spernat promissi carminis auctor\u202F;\nPleraque negligat.");
    expect(passageWith("se termine\nSans faire aucun des deux")).toMatch(/se termine\nSans faire aucun des deux ni vaincu ni vainqueur\.$/);
  });

  it("keeps the print's spelling, and puts right where the ebook departs from the print", async () => {
    const { SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    for (const kept of ["connoître", "foiblesse", "étoit", "desirs", "siége", "Lorsqu'en perdant la force on perd aussi la vie", "Tu les as prévenus", "Laisse faire le temps, ta vaillance et ton roi."]) expect(all, kept).toContain(frenchSpacing(kept));
    expect(all).not.toMatch(/coeur|soeur|voeu|oeil|--/);
    for (const [found, meant] of [...(SPEC.errata ?? []), ...SPEC.corrections]) {
      expect(all.replaceAll("\n", " "), meant).toContain(frenchSpacing(meant));
      if (!meant.includes(found)) expect(all.replaceAll("\n", " "), found).not.toContain(frenchSpacing(found));
    }
  });

  it("keeps the text clean: no markup, NFC, a card's length", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(markupFor("fr"));
      expect(text, text).not.toMatch(/[_*[\]{}<>\u2060-\u2064\u2015\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n | {2}/);
      expect(text.normalize("NFC")).toBe(text);
      expect(text.length).toBeGreaterThanOrEqual(11);
      expect(text.length).toBeLessThanOrEqual(scaled(650, "fr"));
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence and none on an abbreviation, with French spacing and its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => /(?:^|[\s\u00A0'])(?:\p{L}|MM|Mme|Mlle|Mgr|St|Ste|chap|liv|lib|cap|vol)\.$/u.test(text))).toEqual([]);
    for (const text of texts) {
      expect(quotesUnpaired(text, "fr"), text).toBe(false);
      expect(spacingFault(text, "fr"), text).toBeNull();
    }
  });

  it.skipIf(!cached)("keeps every word of the Examen and the play, in order, as the ebook has them, the print's readings put right", async () => {
    const { SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const reader = await load<Reader>("../../../scripts/works/fr/le-cid.mjs");
    const { stripGutenbergBoilerplate } = await load<{ stripGutenbergBoilerplate: (raw: string) => string }>("../../../scripts/lib/gutenberg.mjs");
    const { items } = reader.readPlay(readFileSync(HTML, "utf8"), SPEC);
    // The HTML's reading is the plain text's, line for line (it throws otherwise).
    reader.checkPlain(items, stripGutenbergBoilerplate(readFileSync(TEXT, "utf8")), SPEC);
    const kept = [...items.examen, ...items.play].filter((item) => item.kind === "examen" || item.kind === "verse");
    const source = SPEC.corrections.reduce((text, [found, meant]) => text.replace(found, meant), kept.flatMap((item) => item.lines).join("\n"));
    expect(lettersOf(texts.map((text) => text.split("\n").map((line) => line.replace(NAMED, "")).join("\n")).join("\n"))).toBe(lettersOf(source));
  });
});

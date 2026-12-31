// Bérénice, Jean Racine (scripts/works/fr/berenice.mjs): checks the built book file directly
// (public/books/berenice.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=berenice --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section; the checks hold before and
// after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "berenice";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Correction = [string, string, number];
type Rendered = { headings: { index: number }[]; paragraphs: string[] };
/** The French Wikisource's reading of a rendered page (scripts/lib/sources/wikisource.mjs), loaded for the coverage check. */
type Wikisource = { wikisource: (lang: string) => { renderedText: (html: string) => Rendered } };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: { revid: number; title: string }[];
  SPEC: { front: { heading: string[]; label: string | null }[]; misprints: Correction[]; printed: Correction[]; errata: Correction[] };
};

/** Passages as cut, before any review. */
const AS_CUT = 295;
/** The scenes of each act, as the print numbers them. */
const SCENES = [5, 5, 4, 8, 7];
const ROMAN = ["I", "II", "III", "IV", "V"];
const FRONT = ["À Monseigneur Colbert", "Préface"];
const LABELS = [...FRONT, ...SCENES.flatMap((n, a) => Array.from({ length: n }, (_, i) => `Acte ${ROMAN[a]}, scène ${i + 1}`))];
/** The speakers, in capitals, as the print heads them. */
const SPEAKERS = ["ANTIOCHUS", "ARSACE", "BÉRÉNICE", "PHÉNICE", "TITUS", "PAULIN", "RUTILE"];
const SPEAKER_LABEL = new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g");
/** The rendered page as the build caches it (the check against the source is skipped without it). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** Letters and figures only, in lower case: what "every word in order" compares. */
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/**
 * The words of the dedication, the preface and the play as the transcription has them, read without the module's
 * reader: the page as MediaWiki renders it, without the repeats it hides, the speakers' names and the stage
 * directions, its headings apart; the front's headings, the list of characters (from its heading to the first act)
 * and the print's closing line left out; the marked corrections decided as the module decides them, and its errata
 * made.
 */
function sourceLetters(html: string, spec: Module["SPEC"], renderedText: (html: string) => Rendered) {
  const decided = (print: string, read: string) => (spec.misprints.some(([p, r]) => p === print && r === read) ? read : print);
  const headings = new Set(spec.front.flatMap((piece) => piece.heading));
  const page = renderedText(
    html
      .replace(/<span style="visibility:hidden; color:transparent;">[^<]*<\/span>/g, "")
      .replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print: string, read: string) => decided(print, read))
      .replace(/<span class="personnage"[^>]*>[^<]*<\/span>/g, "")
      .replace(/<div class="didascalie"[^>]*>[\s\S]*?<\/div>/g, "")
      .replace(/<span class="didascalie"[^>]*>[^<]*<\/span>/g, ""),
  );
  const cast = page.paragraphs.indexOf("PERSONNAGES.");
  const paragraphs = [...page.paragraphs.slice(0, cast), ...page.paragraphs.slice(page.headings[0].index)].filter(
    (paragraph) => !headings.has(paragraph) && paragraph !== "FIN DE BÉRÉNICE.",
  );
  const text = spec.errata.reduce((t, [wrong, right]) => t.replaceAll(wrong, right), paragraphs.join("\n"));
  return letters(text);
}

describe("Bérénice (berenice)", () => {
  it("is one book, Bérénice", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Bérénice"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Bérénice",
      englishTitle: "Berenice",
      language: "fr",
      author: "Jean Racine",
      category: "plays-epics",
      format: "play",
      yearLabel: "1671",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Devenu empereur, Titus doit renvoyer de Rome la reine Bérénice, qu'il aime et dont il est aimé, tandis qu'Antiochus l'aime en silence ; tous trois se séparent sans que le sang coule, la tragédie avec l'épître à Colbert et la préface de Racine.",
    );
    // Wikisource asks for no credit, and the validated text, collated with the scans, needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Bérénice"]);
  });

  it("has the dedication, the preface and the twenty-nine scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the dedication to Colbert and closes on Antiochus's last sigh", () => {
    expect(texts[0].startsWith("MONSEIGNEUR,\nQuelque juste défiance que j’aie de moi-même et de mes ouvrages,")).toBe(true);
    expect(passageWith("RACINE.")).toMatch(/Je suis avec un profond respect,\nMONSEIGNEUR,\nVotre très-humble et très-obéissant serviteur,\nRACINE\.$/);
    expect(passageWith("Titus, reginam Berenicen")).toMatch(/^Titus, reginam Berenicen… cui etiam nuptias pollicitus ferebatur… statim ab urbe dimisit invitus invitam\. C’est-à-dire que «\u202FTitus/);
    expect(passageWith("Arrêtons un moment")).toMatch(/^ANTIOCHUS\. Arrêtons un moment\. La pompe de ces lieux,\nJe le vois bien, Arsace, est nouvelle à tes yeux\./);
    expect(texts.at(-1)!.endsWith("Pour la dernière fois, adieu, seigneur.\nANTIOCHUS. Hélas\u202F!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line", () => {
    book.passages.forEach(([section, , text]) => {
      if (section < FRONT.length) return;
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^(\p{Lu}[\p{Lu}\p{M}]*)\. /u.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    });
  });

  it("leaves out the title, the list of characters, the headings, the stage directions, the notes and the closing line", () => {
    for (const left of [
      "TRAGÉDIE",
      "1670",
      "SECRÉTAIRE D’ÉTAT",
      "PERSONNAGES",
      "empereur de Rome",
      "La scène est à Rome",
      "ACTE",
      "Scène",
      "Titus lit une lettre",
      "se laisse tomber sur un siége",
      "se levant",
      "in Tito",
      "FIN DE BÉRÉNICE",
    ]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("takes the misprints the transcription corrects, Paulin's lost half-line among them, and puts back the print's readings", async () => {
    const { SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(SPEC.misprints.map(([print, read]) => `${print} → ${read}`)).toEqual([". → ", " → ;", " → Elle sortait, Seigneur.", "embrarassée → embarrassée"]);
    expect(SPEC.printed).toEqual([]);
    expect(SPEC.errata.map(([wrong, right]) => `${wrong} → ${right}`)).toEqual([
      "construire ce qu’il pense. → construire ce qu’il pense ?",
      "Elle sortait, Seigneur. → Elle sortait, seigneur.",
      "vouliez vous soustraire. → vouliez vous soustraire,",
    ]);
    expect(passageWith("Elle sortait, seigneur.")).toMatch(/Charge le ciel de vœux pour vos prospérités\.\nElle sortait, seigneur\.\nTITUS\. Trop aimable princesse/);
    expect(passageWith("Trop aimable princesse")).toMatch(/\nTITUS\. Trop aimable princesse\u202F!\nHélas\u202F!/);
    for (const kept of [
      "La Judée en pâlit\u00A0: le triste Antiochus\nSe compta le premier",
      "viendront joindre les leurs\u202F;",
      "ma langue embarrassée",
      "construire ce qu’il pense\u202F?",
      "Vous-même, à mes regards qui vouliez vous soustraire,\nPrince",
      "dans tous les poëtes",
      "d’un long siége douteux",
    ]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F·]|^\s|\s$| \n|\n |\s,|  /;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence, with its guillemets paired", () => {
    expect(texts.filter((text) => !endsComplete(text.trim(), "fr"))).toEqual([]);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every word of the dedication, the preface and the play, in order", async (context) => {
    const { PAGES, SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!existsSync(cached(PAGES[0].revid))) return context.skip();
    const html = JSON.parse(readFileSync(cached(PAGES[0].revid), "utf8")).parse.text as string;
    const { wikisource } = await load<Wikisource>("../../../scripts/lib/sources/wikisource.mjs");
    expect(letters(all.replace(SPEAKER_LABEL, "$1"))).toBe(sourceLetters(html, SPEC, wikisource("fr").renderedText));
  });
});

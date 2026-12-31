// Andromaque, Jean Racine (scripts/works/fr/andromaque.mjs): checks the built book file directly
// (public/books/andromaque.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=andromaque --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section; the checks hold before and
// after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "andromaque";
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
const AS_CUT = 334;
/** The scenes of each act, as the print numbers them. */
const SCENES = [4, 5, 8, 6, 5];
const ROMAN = ["I", "II", "III", "IV", "V"];
const FRONT = ["À Madame", "Première préface", "Seconde préface"];
const LABELS = [...FRONT, ...SCENES.flatMap((n, a) => Array.from({ length: n }, (_, i) => `Acte ${ROMAN[a]}, scène ${i + 1}`))];
/** The speakers, in capitals, as the print heads them. */
const SPEAKERS = ["ORESTE", "PYLADE", "PYRRHUS", "PHŒNIX", "ANDROMAQUE", "HERMIONE", "CLÉONE", "CÉPHISE"];
const SPEAKER_LABEL = new RegExp(`(^|\\n)(?:${SPEAKERS.join("|")})\\. `, "g");
/** The rendered pages as the build caches them (the check against the source is skipped without them). */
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
 * The words of the dedication, the prefaces and the play as the transcription has them, read without the module's
 * reader: each page as MediaWiki renders it, without the repeats it hides, the speakers' names and the stage
 * directions, its headings apart; the list of characters, the front's headings and the print's closing line left
 * out; the marked corrections decided as the module decides them, and its errata made.
 */
function sourceLetters(pages: { title: string; html: string }[], spec: Module["SPEC"], renderedText: (html: string) => Rendered) {
  const decided = (print: string, read: string) => (spec.misprints.some(([p, r]) => p === print && r === read) ? read : print);
  const headings = new Set(spec.front.flatMap((piece) => piece.heading));
  const paragraphs = pages
    .filter(({ title }) => !title.endsWith("/Personnages"))
    .flatMap(({ html }) =>
      renderedText(
        html
          .replace(/<span style="visibility:hidden; color:transparent;">[^<]*<\/span>/g, "")
          .replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print: string, read: string) => decided(print, read))
          .replace(/<span class="personnage"[^>]*>[^<]*<\/span>/g, "")
          .replace(/<div class="didascalie"[^>]*>[\s\S]*?<\/div>/g, "")
          .replace(/<span class="didascalie"[^>]*>[^<]*<\/span>/g, ""),
      ).paragraphs,
    )
    .filter((paragraph) => !headings.has(paragraph) && paragraph !== "FIN D’ANDROMAQUE");
  const text = spec.errata.reduce((t, [wrong, right]) => t.replaceAll(wrong, right), paragraphs.join("\n"));
  return letters(text);
}

describe("Andromaque (andromaque)", () => {
  it("is one book, Andromaque", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Andromaque"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Andromaque",
      englishTitle: "Andromache",
      language: "fr",
      author: "Jean Racine",
      category: "plays-epics",
      format: "play",
      yearLabel: "1668",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "À Buthrote, Oreste aime Hermione, qui aime Pyrrhus, qui aime Andromaque, fidèle à Hector ; la captive consent à épouser Pyrrhus pour sauver son fils, et Oreste tue le roi sur l'ordre d'Hermione avant de sombrer dans la folie, la tragédie avec l'épître à Madame et les deux préfaces de Racine.",
    );
    // Wikisource asks for no credit, and the text, collated with the scans, needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Andromaque"]);
  });

  it("has the dedication, the two prefaces and the twenty-eight scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the dedication to Madame and closes on Pylade's last words", () => {
    expect(texts[0].startsWith("MADAME,\nCe n’est pas sans sujet que je mets votre illustre nom à la tête de cet ouvrage.")).toBe(true);
    expect(passageWith("RACINE.")).toMatch(/avec laquelle je suis,\nMADAME,\nDE VOTRE ALTESSE ROYALE,\nLe très-humble, très-obéissant et très-fidèle serviteur,\nRACINE\.$/);
    expect(passageWith("Oui, puisque je retrouve un ami si fidèle")).toMatch(/^ORESTE\. Oui, puisque je retrouve un ami si fidèle,\nMa fortune va prendre une face nouvelle\u202F;/);
    expect(texts.at(-1)!.endsWith("Sauvons-le. Nos efforts deviendraient impuissants\nS’il reprenait ici sa rage avec ses sens.")).toBe(true);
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

  it("keeps Virgil's lines in the second preface, and carries the quotations of several lines on with the guillemet de suite", () => {
    expect(passageWith("Littoraque Epiri legimus")).toContain("c’est Énée qui parle\u00A0:\nLittoraque Epiri legimus, portuque subimus\nChaonio, et celsam Buthroti ascendimus urbem…\n…\n…\nSolemnes tum forte dapes");
    expect(passageWith("O felix una ante alias")).toMatch(/^«\u202FO felix una ante alias Priameia virgo,\n»\u202FHostilem ad tumulum, Trojæ sub mœnibus altis,\n[\s\S]*\n»\u202FExcipit incautum, patriasque obtruncat ad aras\.\u202F»$/);
    expect(passageWith("Chère épouse, dit-il")).toContain("«\u202FChère épouse, dit-il en essuyant mes larmes,\n»\u202FJ’ignore quel succès le sort garde à mes armes\u202F;");
    expect(passageWith("Montre au fils à quel point")).toMatch(/^ANDROMAQUE\. »\u202FSi d’un heureux hymen la mémoire t’est chère,\n»\u202FMontre au fils à quel point tu chérissais le père\.\u202F»\n/);
    expect(all).not.toMatch(/«\u202F«|»\u202F»|· ·/);
  });

  it("leaves out the list of characters, the headings, the stage directions, the editor's notes and the closing line", () => {
    for (const left of ["PERSONNAGES", "veuve d’Hector, captive de Pyrrhus", "La scène est à Buthrote", "TRAGÉDIE", "ACTE", "Scène", "se jetant aux pieds de Pyrrhus", "soldats d’Oreste", "Vers 292", "Après avoir côtoyé", "(G.)", "FIN D’ANDROMAQUE"]) {
      expect(all, left).not.toContain(left);
    }
  });

  it("puts back the print's readings where the transcription departs from it", async () => {
    const { SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(SPEC.errata).toHaveLength(16);
    expect(SPEC.misprints).toEqual([]);
    expect(SPEC.printed).toEqual([]);
    for (const kept of [
      "ne la connaissent guère que pour la veuve d’Hector",
      "Ledæam Hermionem, lacedæmoniosque hymenæos",
      "Ah\u202F! qu’ils s’aiment, Phœnix\u202F! j’y consens",
      "Comment lui rendre un cœur que vous me retenez\u202F!",
      "Je fais ce que tu veux\u00A0: je consens qu’il me voie\u202F;",
      "Je vous réponds déja de son consentement",
      "Tu l’as vu comme elle m’a traité.",
      "Si je vous aime\u202F! o dieux\u202F!",
      "Leur haine va donner un père au fils d’Hector.",
      "Ne souffre qu’à regret qu’une autre t’entretienne.",
      "Que vois-je\u202F? est-ce Hermione\u202F?",
      "Elle a trouvé Pyrrhus porté par des soldats",
    ]) {
      expect(all, kept).toContain(kept);
    }
    for (const gone of ["connaissaient guère", "qu’un autre t’entretienne", "porté sur des soldats", "réponds déjà"]) expect(all, gone).not.toContain(gone);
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

  it("keeps every word of the dedication, the prefaces and the play, in order", async (context) => {
    const { PAGES, SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(({ revid }) => existsSync(cached(revid)))) return context.skip();
    const pages = PAGES.map(({ title, revid }) => ({ title, html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string }));
    const { wikisource } = await load<Wikisource>("../../../scripts/lib/sources/wikisource.mjs");
    expect(letters(all.replace(SPEAKER_LABEL, "$1"))).toBe(sourceLetters(pages, SPEC, wikisource("fr").renderedText));
  });
});

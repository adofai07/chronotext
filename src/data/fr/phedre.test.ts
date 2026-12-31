// Phèdre, Jean Racine (scripts/works/fr/phedre.mjs): checks the built book file directly (public/books/phedre.json), so
// it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=phedre --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a section; the checks hold before and
// after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "phedre";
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
const AS_CUT = 313;
/** The scenes of each act, as the print numbers them. */
const SCENES = [5, 6, 6, 6, 7];
const ROMAN = ["I", "II", "III", "IV", "V"];
const LABELS = ["Préface", ...SCENES.flatMap((n, a) => Array.from({ length: n }, (_, i) => `Acte ${ROMAN[a]}, scène ${i + 1}`))];
/** The speakers, in capitals, as the print heads them. */
const SPEAKERS = ["HIPPOLYTE", "THÉRAMÈNE", "ŒNONE", "PHÈDRE", "PANOPE", "ARICIE", "ISMÈNE", "THÉSÉE"];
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
 * The words of the preface and the play as the transcription has them, read without the module's reader: each page
 * as MediaWiki renders it, without the repeats it hides, the speakers' names and the stage directions, its headings
 * apart; the list of characters, the front's headings and the print's closing line left out; the marked corrections
 * decided as the module decides them, and its errata made.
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
    .filter((paragraph) => !headings.has(paragraph) && paragraph !== "FIN DE PHÈDRE.");
  const text = spec.errata.reduce((t, [wrong, right]) => t.replaceAll(wrong, right), paragraphs.join("\n"));
  return letters(text);
}

describe("Phèdre (phedre)", () => {
  it("is one book, Phèdre", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Phèdre"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Phèdre",
      englishTitle: "Phaedra",
      language: "fr",
      author: "Jean Racine",
      category: "plays-epics",
      format: "play",
      yearLabel: "1677",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Brûlée d'un amour coupable pour Hippolyte, le fils de son époux Thésée qu'on croit mort, Phèdre se déclare, puis laisse Œnone accuser le jeune homme au retour du roi, qui le livre à la colère de Neptune, la tragédie en cinq actes avec la préface de Racine.",
    );
    // Wikisource asks for no credit, and the text, collated with the scans, needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["Phèdre"]);
  });

  it("has the preface and the thirty scenes in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on Racine's preface and closes on Thésée's last words", () => {
    expect(texts[0].startsWith("Voici encore une tragédie dont le sujet est pris d’Euripide.")).toBe(true);
    expect(passageWith("Le dessein en est pris")).toMatch(/^HIPPOLYTE\. Le dessein en est pris\u00A0: je pars, cher Théramène,\nEt quitte le séjour de l’aimable Trézène\./);
    expect(texts.at(-1)!.endsWith("Que, malgré les complots d’une injuste famille,\nSon amante aujourd’hui me tienne lieu de fille\u202F!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("names every speaker in capitals at the start of a line, and the speaker of each monologue", () => {
    book.passages.forEach(([section, , text]) => {
      if (section === 0) return;
      expect(text, text).toMatch(new RegExp(`^(?:${SPEAKERS.join("|")})\\. `));
      for (const line of text.split("\n")) {
        const speaker = /^(\p{Lu}[\p{Lu}\p{M}]*)\. /u.exec(line)?.[1];
        if (speaker) expect(SPEAKERS, line).toContain(speaker);
      }
    });
    expect(passageWith("Ô toi qui vois la honte où je suis descendue")).toMatch(/^PHÈDRE\. Ô toi qui vois/);
    expect(passageWith("Misérable, tu cours à ta perte infaillible")).toMatch(/^THÉSÉE\. Misérable/);
    expect(passageWith("Il sort. Quelle nouvelle a frappé mon oreille")).toMatch(/^PHÈDRE\. Il sort\./);
    expect(passageWith("Quelle est donc sa pensée")).toMatch(/^THÉSÉE\. Quelle est donc sa pensée/);
  });

  it("keeps an alexandrine two speakers share on each speaker's line, and the quotations of Théramène's account", () => {
    expect(passageWith("ŒNONE. Aimez-vous\u202F?")).toContain("ŒNONE. Aimez-vous\u202F?\nPHÈDRE. De l’amour j’ai toutes les fureurs.");
    // Cut inside the quotation, the account is closed there and carried on with the guillemet de suite after
    // Théramène's name again; the reviews join the two, as the print sets them.
    expect(passageWith("Prends soin après ma mort")).toMatch(
      /«\u202FLe ciel, dit-il, m’arrache une innocente vie\.\n»\u202FPrends soin après ma mort de la triste Aricie\.\n»\u202FCher ami, si mon père un jour désabusé\n»\u202FPlaint le malheur/,
    );
    // No line keeps the words the transcription repeats unseen to indent a shared line.
    expect(all).not.toContain("Aimez-vous\u202F? De l’amour");
  });

  it("leaves out the list of characters, the headings, the stage directions, the editor's notes and the closing line", () => {
    for (const left of [
      "PERSONNAGES",
      "fils d’Égée, roi d’Athènes",
      "La scène est à Trézène",
      "TRAGÉDIE",
      "1677",
      "ACTE",
      "Scène",
      "Elle s’assied",
      "dans le fond du théâtre",
      "seule.",
      "Act. III",
      "expression tirée de la Bible",
      "(G.)",
      "FIN DE PHÈDRE",
    ]) {
      expect(all, left).not.toContain(left);
    }
    expect(passageWith("N’allons point plus avant")).toContain("Et mes genoux tremblants se dérobent sous moi.\nHélas\u202F!");
  });

  it("puts back the print's readings where the transcription follows another text", async () => {
    const { SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(SPEC.errata).toHaveLength(53);
    expect(SPEC.misprints.map(([print, read]) => `${print} → ${read}`)).toEqual(["amené → amenée", "veux → vœux", "Thésee → Thésée"]);
    expect(SPEC.printed.map(([print]) => print)).toEqual(["avoûrai"]);
    for (const kept of [
      "Je laisse et aux lecteurs et au temps",
      "les premiers poëtes tragiques",
      "très-scrupuleusement",
      "lorsque avec vous",
      "je l’avoûrai, cette jeune Aricie",
      "M’ait fait sucer encor",
      "Procuste, Cercyon",
      "Hippolyte\u202F? grands dieux\u202F!",
      "reconnaît Hippolyte",
      "neveux d’Érechthée",
      "que la Terre a conçu",
      "Toute autre aurait pour moi",
      "Neptune le protége",
      "Que dis-je\u202F? il n’est point mort",
      "Je t’avoûrai de tout",
      "Et lorsque avec transport",
      "N’était qu’un faible essai des tourments que j’endure",
      "Le sacrilége vœu",
      "Nous le prîrons tous deux",
      "Pour n’être point forcée",
      "Théramène, est-ce toi\u202F? qu’as-tu fait de mon fils\u202F?",
      "Par mon époux lui-même à Trézène amenée",
      "La fortune à mes vœux cesse d’être opposée",
      "J’aime, je l’avoûrai, cet orgueil généreux",
    ]) {
      expect(all, kept).toContain(kept);
    }
    for (const gone of ["poète", "poème", "Procruste", "Érechtée", "reconnait", "M’a fait sucer", "prierons", "lorsqu’avec", "du tourment que", "Tout autre aurait", "protège", "sacrilège", "avouerai"]) {
      expect(all, gone).not.toContain(gone);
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

  it("keeps every word of the preface and the play, in order", async (context) => {
    const { PAGES, SPEC } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    if (!PAGES.every(({ revid }) => existsSync(cached(revid)))) return context.skip();
    const pages = PAGES.map(({ title, revid }) => ({ title, html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string }));
    const { wikisource } = await load<Wikisource>("../../../scripts/lib/sources/wikisource.mjs");
    expect(letters(all.replace(SPEAKER_LABEL, "$1"))).toBe(sourceLetters(pages, SPEC, wikisource("fr").renderedText));
  });
});

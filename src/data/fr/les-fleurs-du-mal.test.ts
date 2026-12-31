// Les Fleurs du mal, Charles Baudelaire (scripts/works/fr/les-fleurs-du-mal.mjs): checks the built book file directly
// (public/books/les-fleurs-du-mal.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=les-fleurs-du-mal --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a poem, with the line break or the blank
// line a cut took out; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "les-fleurs-du-mal";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join("\n");
const labels = book.sections.map(([, label]) => label);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Block = { lines: string[]; before: string };
type Module = {
  default: Record<string, unknown> & { books: { title: string }[]; joiner?: string };
  PAGES: [string, number][];
  sectionsOf: (rendered: { html: string }[]) => { label: string; blocks: Block[] }[];
};

/** Passages as cut, before any review (the repeated stanzas of "Le Beau Navire" each joined to a neighbour). */
const AS_CUT = 643;
/**
 * The passages as cut that end inside a sentence: the last of "L'Irremédiable", which the print ends without a stop
 * ("— La conscience dans le Mal"), and one of "Le Cygne", whose sentence runs on over two stanzas longer than a card.
 */
const CUT = 2;
/** The root page, the dedication's scan page, and the poems' pages, as the build caches them. */
const ROOT = 15069774;
const DEDICATION = 7547801;
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Les Fleurs du mal (les-fleurs-du-mal)", () => {
  it("is one book, Les Fleurs du mal", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Les Fleurs du mal"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Les Fleurs du mal",
      englishTitle: "The Flowers of Evil",
      language: "fr",
      author: "Charles Baudelaire",
      category: "plays-epics",
      yearLabel: "1857",
      joiner: "\n",
    });
    expect(work.description).toBe(
      "Les cent vingt-six poèmes de l'édition de 1861, de Bénédiction au Voyage, où le poète passe du spleen à l'idéal, erre dans les Tableaux parisiens et cherche dans le vin, la révolte et la mort l'oubli de l'Ennui.",
    );
    // Wikisource asks for no credit, and the validated text needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the dedication, Au lecteur and the 126 poems of the six parts, in order", () => {
    expect(labels.slice(0, 3)).toEqual(["Dédicace", "Au lecteur", "Spleen et Idéal, I. Bénédiction"]);
    expect(labels.at(-1)).toBe("La Mort, CXXVI. Le Voyage, VIII");
    // Each poem by its part, its numeral and the title the print's table gives it, the numerals in order.
    const numerals = [...new Set(labels.slice(2).map((label) => /^[^,]+, ([IVXLC]+)\./.exec(label)?.[1]))];
    expect(numerals).toHaveLength(126);
    const parts = [...new Set(labels.slice(2).map((label) => label.split(",")[0]))];
    expect(parts).toEqual(["Spleen et Idéal", "Tableaux parisiens", "Le Vin", "Fleurs du mal", "Révolte", "La Mort"]);
    for (const label of ["Spleen et Idéal, XXIV. Je t’adore à l’égal de la voûte nocturne", "Spleen et Idéal, XXXVIII. Un Fantôme, I. Les Ténèbres", "Tableaux parisiens, LXXXIX. Le Cygne, II", "Spleen et Idéal, LXXV. Spleen", "Spleen et Idéal, LX. Franciscæ meæ Laudes", "La Mort, CXXVI. Le Voyage, V"]) {
      expect(labels, label).toContain(label);
    }
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on the dedication to Gautier and closes on « du nouveau », without the print's FIN or the table", () => {
    expect(texts[0]).toBe(
      "AU POËTE IMPECCABLE\nAU PARFAIT MAGICIEN ÈS LETTRES FRANÇAISES\nÀ MON TRÈS-CHER ET TRÈS-VÉNÉRÉ\nMAÎTRE ET AMI\nTHÉOPHILE GAUTIER\nAVEC LES SENTIMENTS\nDE LA PLUS PROFONDE HUMILITÉ\nJE DÉDIE\nCES FLEURS MALADIVES\nC. B.",
    );
    expect(texts.at(-1)!.endsWith("Plonger au fond du gouffre, Enfer ou Ciel, qu’importe\u202F?\nAu fond de l’Inconnu pour trouver du nouveau\u202F!")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["FIN.", "TABLE", "SPLEEN ET IDÉAL", "Attention", "clé de tri", "POULET-MALASSIS", "BRACQUEMOND"]) expect(all, left).not.toContain(left);
  });

  it("keeps each stanza on its lines and sets stanzas apart, as the print does", () => {
    expect(passageWith("Souvent, pour s’amuser")).toBe(
      "Souvent, pour s’amuser, les hommes d’équipage\nPrennent des albatros, vastes oiseaux des mers,\nQui suivent, indolents compagnons de voyage,\nLe navire glissant sur les gouffres amers.",
    );
    // The lines the print sets under a title open the poem's first passage, on lines of their own.
    expect(passageWith("Andromaque, je pense à vous")).toMatch(/^À VICTOR HUGO\nAndromaque, je pense à vous\u202F! Ce petit fleuve,\n/);
    expect(passageWith("Contemplons ce trésor")).toMatch(/^STATUE ALLÉGORIQUE DANS LE GOÛT DE LA RENAISSANCE\nÀ ERNEST CHRISTOPHE\nSTATUAIRE\nContemplons ce trésor/);
    expect(passageWith("Je veux bâtir pour toi")).toMatch(/^EX-VOTO DANS LE GOÛT ESPAGNOL\nJe veux bâtir pour toi, Madone/);
    expect(passageWith("Je te frapperai sans colère")).toMatch(/^À J\. G\. F\nJe te frapperai sans colère\n/);
    // A stanza after another is set apart by a blank line, inside a passage or where a merge joins two.
    expect(passageWith("Il en est un plus laid")).toContain("Dans la ménagerie infâme de nos vices,\n\nIl en est un plus laid");
    expect(texts.filter((text) => text.includes("\n\n\n"))).toEqual([]);
    // The half-line "Le Voyage" sets invisibly before its sixth part is not the text: the line it shares is read once.
    expect(all.split("Dites, qu’avez-vous vu\u202F?").length - 1).toBe(1);
    expect(texts).toContain("Et puis, et puis encore\u202F?");
  });

  it("keeps the print's spelling and the transcription's capitals", () => {
    for (const kept of ["des puissances supremes", "Le Poëte apparaît", "Une douleur très-simple", "ces Te Deum", "Quæ imbuta es magnete", "—\u00A0La conscience dans le Mal", "cœur"]) {
      expect(all, kept).toContain(kept);
    }
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\uFEFF']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
  });

  it("ends its passages where a sentence or a clause does, but for the print's two, with its guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
    // A speech that runs over stanzas is closed where a passage ends inside it and reopened in the next.
    expect(passageWith("Ah\u202F! que n’ai-je mis bas")).toMatch(/Où mon ventre a conçu mon expiation\u202F!\u202F»$/);
    expect(passageWith("Puisque tu m’as choisie")).toMatch(/^«\u202FPuisque tu m’as choisie/);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const revids = [ROOT, ...PAGES.map(([, revid]) => revid), DEDICATION];
    if (!revids.every((revid) => existsSync(cached(revid)))) return context.skip();
    const sections = sectionsOf(revids.map((revid) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
    expect(sections.map(({ label }) => label)).toEqual(labels);
    for (const [s, { label, blocks }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(blocks.flatMap(({ lines }) => lines).join(" ")));
    }
    // Against the pages as rendered, read apart from the module: every poem's lines, but for the headings (a part's, a
    // poem's, a numbered part's), the closing FIN., the wiki's messages and the half-line hidden for the layout.
    const { withoutFurniture } = await load<{ withoutFurniture: (html: string) => string }>(`../../../scripts/works/fr/${ID}.mjs`);
    const raw = PAGES.map(([, revid]) => JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string)
      .map((html) => withoutFurniture(html.slice(html.indexOf('<div class="prp-pages-output"'))))
      .map((html) =>
        html
          .replace(/<h[23]\b[\s\S]*?<\/h[23]>|<h4\b[^>]*>(?:\s|<span[^>]*><\/span>)*[IVX]+(?:<br \/><br \/><span class="sc">[^<]*<\/span>)?<\/h4>/g, " ")
          .replace(/<style\b[\s\S]*?<\/style>|<span class="error">[\s\S]*?<\/span>|<span style="visibility:hidden[^>]*>[^<]*<\/span>/g, " ")
          // The small capitals typed in lower case, which the print shows in capitals.
          .replace(/<div style="[^"]*font-variant:small-caps;">([^<]*)<\/div>/g, (_, small: string) => small.toUpperCase())
          .replace(/<[^>]+>/g, " ")
          .replace(/&#?\w+;/g, " "),
      )
      .join(" ");
    expect(wordsOf(book.passages.filter(([section]) => section > 0).map(([, , text]) => text).join(" "))).toBe(wordsOf(raw).replace(/FIN$/, ""));
  });
});

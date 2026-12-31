// Le Spleen de Paris, Charles Baudelaire (scripts/works/fr/le-spleen-de-paris.mjs): checks the built book file directly
// (public/books/le-spleen-de-paris.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=le-spleen-de-paris --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a poem, with a space between them (or the
// line break a cut took out); the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const ID = "le-spleen-de-paris";
const book = JSON.parse(readFileSync(new URL(`../../../public/books/${ID}.json`, import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const labels = book.sections.map(([, label]) => label);
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Paragraph = { text: string } | symbol;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number, string?][];
  MISPRINTS: [string, string, number][];
  ERRATA: [string, string, number][];
  sectionsOf: (rendered: { html: string }[]) => { label: string; paragraphs?: Paragraph[]; blocks?: { lines: string[] }[] }[];
  withoutFurniture?: (html: string) => string;
};

/** Passages as cut, before any review. */
const AS_CUT = 605;
/** The passages as cut that end inside a sentence: one of "Les Projets", a period longer than a card cut at a comma. */
const CUT = 1;
/** The root page and the pieces' pages, as the build caches them. */
const ROOT = 14944481;
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

describe("Le Spleen de Paris (le-spleen-de-paris)", () => {
  it("is one book, the Petits poëmes en prose", () => {
    expect(book.id).toBe(ID);
    expect(book.books).toEqual(["Petits poëmes en prose"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>(`../../../scripts/works/fr/${ID}.mjs`)).default;
    expect(work).toMatchObject({
      id: ID,
      title: "Le Spleen de Paris",
      englishTitle: "Paris Spleen",
      language: "fr",
      author: "Charles Baudelaire",
      category: "plays-epics",
      yearLabel: "1869",
    });
    expect(work.description).toBe(
      "Les cinquante poèmes en prose, de L'Étranger aux Bons Chiens, où Baudelaire promène dans Paris ses foules, ses veuves, ses vieux saltimbanques et ses pauvres, que la première édition intitule Petits poëmes en prose.",
    );
    // Wikisource asks for no credit, and the validated text needs no caution.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
  });

  it("has the dedication, the fifty poems and the Épilogue, in order", () => {
    expect(labels).toHaveLength(52);
    expect(labels.slice(0, 3)).toEqual(["À Arsène Houssaye", "I. L’Étranger", "II. Le Désespoir de la vieille"]);
    expect(labels.slice(-3)).toEqual(["XLIX. Assommons les pauvres", "L. Les Bons Chiens", "Épilogue"]);
    // Each poem by its numeral and the title the print's table gives it, without what a dash adds there.
    for (const label of ["XVI. L’Horloge", "XXII. Le Crépuscule du soir", "XXX. La Corde", "XLVIII. Anywhere out of the world"]) expect(labels, label).toContain(label);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on « Mon cher ami » and closes on the Épilogue's last line, without the table or the rest of the volume", () => {
    expect(texts[0].startsWith("Mon cher ami, je vous envoie un petit ouvrage dont on ne pourrait pas dire, sans injustice,")).toBe(true);
    expect(texts.at(-1)!.endsWith("Et bandits, tels souvent vous offrez des plaisirs\nQue ne comprennent pas les vulgaires profanes.")).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    for (const left of ["TABLE", "PARADIS ARTIFICIELS", "Paradis artificiels", "PETITS POËMES EN PROSE", "Hachisch", "MICHEL LÉVY"]) expect(all, left).not.toContain(left);
  });

  it("sets apart the lines the print sets apart: the dedications, the letter's closing, the Épilogue's verse", () => {
    expect(passageWith("Les illusions, —\u00A0me disait mon ami")).toMatch(/^À ÉDOUARD MANET\n«\u202FLes illusions, —\u00A0me disait mon ami/);
    expect(passageWith("Cette vie est un hôpital")).toMatch(/^N’IMPORTE OÙ HORS DU MONDE\.\nCette vie est un hôpital/);
    expect(passageWith("Votre bien affectionné")).toMatch(/d’accomplir juste ce qu’il a projeté de faire\.\nVotre bien affectionné,\nC\. B\.$/);
    expect(passageWith("Le cœur content")).toMatch(/^Le cœur content, je suis monté sur la montagne\nD’où l’on peut contempler la ville en son ampleur,\n/);
  });

  it("takes the one misprint the transcription marks, and puts the « the print leaves out and a space the transcription leaves out", async () => {
    const { MISPRINTS, ERRATA } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    expect(MISPRINTS).toEqual([["superfine", "superflue", 1]]);
    expect(all).toContain("au fil interminable d’une intrigue superflue.");
    expect(all).not.toContain("superfine");
    expect(ERRATA.map(([, read]) => read)).toEqual(["singulières. « Moi, je vais vous raconter", "regardez là-bas…&#160;! <i>Le</i> voyez-vous"]);
    expect(all).toContain("vitalité singulières. «\u202FMoi, je vais vous raconter");
    expect(all).toContain("regardez là-bas…\u202F! Le voyez-vous\u202F?");
  });

  it("carries a speech over its paragraphs with the guillemet de suite, as French sets it now", () => {
    // The friend's tale in "La Corde" reopens each paragraph with « in the print: here the » that carries it on.
    expect(all).toContain("»\u202FMa profession de peintre me pousse");
    expect(all).not.toContain("«\u202FMa profession de peintre");
    expect(all.split(/(?:^|[ \n])»\u202F/).length - 1).toBeGreaterThanOrEqual(21);
  });

  it("keeps the print's spelling", () => {
    for (const kept of ["Tant poëte que je sois", "musicale sans rhythme et sans rime", "non-seulement je restais", "cœur"]) expect(all, kept).toContain(kept);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    // Asterisks only for the name the print leaves out ("la cour de ***").
    const bad = /[\u2015\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F\uFEFF']|^\s|\s$| \n|\n |\s,|_|--|\[|\]|(?<!\*)\*(?!\*)/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(all).toContain("devant la cour de ***\u202F;");
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("ends every passage on a sentence but one, with its guillemets paired", () => {
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut.length).toBeLessThanOrEqual(CUT);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const { sectionsOf, PAGES } = await load<Module>(`../../../scripts/works/fr/${ID}.mjs`);
    const revids = [ROOT, ...PAGES.map(([, revid]) => revid)];
    if (!revids.every((revid) => existsSync(cached(revid)))) return context.skip();
    const rendered = revids.map((revid) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string }));
    const sections = sectionsOf(rendered);
    expect(sections.map(({ label }) => label)).toEqual(labels);
    for (const [s, { label, paragraphs, blocks }] of sections.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = paragraphs ? paragraphs.map((p) => (typeof p === "symbol" ? "" : p.text)).join(" ") : blocks!.flatMap(({ lines }) => lines).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
    // Against the pages as rendered, read apart from the module: every piece, but for its heading and the volume's.
    const { withoutFurniture } = await load<{ withoutFurniture: (html: string) => string }>("../../../scripts/works/fr/les-fleurs-du-mal.mjs");
    const raw = rendered
      .slice(1)
      .map(({ html }) => withoutFurniture(html.slice(html.indexOf('<div class="prp-pages-output"'))))
      .map((html) => html.replace(/<h[23]\b[\s\S]*?<\/h[23]>|<style\b[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&#?\w+;/g, " "))
      .join(" ");
    expect(wordsOf(all)).toBe(wordsOf(raw));
  });
});

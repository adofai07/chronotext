// L'Île des Pingouins, Anatole France (scripts/works/fr/l-ile-des-pingouins.mjs): checks the built book file directly
// (public/books/l-ile-des-pingouins.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=l-ile-des-pingouins --no-catalog
// The boundary and placement reviews may later join neighbouring passages of a chapter, with a space (or the line break
// before a line set apart), up to 683 characters; the checks hold before and after them.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { endsComplete, markupFor, quotesUnpaired, spacingFault } from "../../../scripts/lib/corpus-rules.mjs";
import { scaled } from "../../../scripts/lib/languages.mjs";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/l-ile-des-pingouins.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const all = texts.join(" ");
const load = async <T,>(path: string) => (await import(/* @vite-ignore */ new URL(path, import.meta.url).href)) as T;
type Module = {
  default: Record<string, unknown> & { books: { title: string }[] };
  PAGES: [string, number][];
  sectionsOf: (pages: { html: string }[]) => [string, ({ text: string; before: string } | symbol)[]][];
};

/** Passages as cut, before any review. */
const AS_CUT = 2007;
const ROMAN = ["premier", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"];
/** Each book's label and its chapters' titles, as the sections cite them. */
const BOOKS: [string, string[]][] = [
  [
    "Livre premier",
    [
      "Vie de saint Maël",
      "Vocation apostolique de saint Maël",
      "La tentation de saint Maël",
      "Navigation de saint Maël sur l’océan de Glace",
      "Baptême des pingouins",
      "Une assemblée au Paradis",
      "Une assemblée au Paradis (suite et fin)",
      "Métamorphose des pingouins",
    ],
  ],
  [
    "Livre II",
    [
      "Les premiers voiles",
      "Les premiers voiles (suite et fin)",
      "Le bornage des champs et l’origine de la propriété",
      "La première assemblée des États de Pingouinie",
      "Les noces de Kraken et d’Orberose",
      "Le dragon d’Alca",
      ...Array<string>(6).fill("Le dragon d’Alca (suite)"),
      "Le dragon d’Alca (suite et fin)",
    ],
  ],
  [
    "Livre III",
    [
      "Brian le Pieux et la reine Glamorgane",
      "Draco le Grand. —\u00A0Translation des reliques de sainte Orberose",
      "La reine Crucha",
      "Les lettres\u00A0: Johannès Talpa",
      "Les arts\u00A0: les primitifs de la peinture pingouine",
      "Marbode",
      "Signes dans la lune",
    ],
  ],
  ["Livre IV", ["La Rouquine", "Trinco", "Voyage du docteur Obnubile"]],
  [
    "Livre V",
    ["Les révérends pères Agaric et Cornemuse", "Le prince Crucho", "Le conciliabule", "La vicomtesse Olive", "Le prince des Boscénos", "La chute de l’émiral", "Conclusion"],
  ],
  [
    "Livre VI",
    [
      "Le général Greatauk, duc du Skull",
      "Pyrot",
      "Le comte de Maubec de la Dentdulynx",
      "Colomban",
      "Les révérends pères Agaric et Cornemuse",
      "Les sept cents pyrots",
      "Bidault-Coquille et Maniflore. Les socialistes",
      "Le procès Colomban",
      "Le père Douillard",
      "Le conseiller Chaussepied",
      "Conclusion",
    ],
  ],
  [
    "Livre VII",
    [
      "Le salon de madame Clarence",
      "L’œuvre de Sainte-Orberose",
      "Hippolyte Cérès",
      "Le mariage d’un homme politique",
      "Le cabinet Visire",
      "Le sopha de la favorite",
      "Les premières conséquences",
      "Nouvelles conséquences",
      "Les dernières conséquences",
    ],
  ],
];
const LABELS = [
  "Préface",
  ...BOOKS.flatMap(([label, titles]) => titles.map((title, i) => `${label}, chapitre ${ROMAN[i]}. ${title}`)),
  "Livre VII, Apogée de la civilisation pingouine",
  ...[1, 2, 3, 4].map((n) => `Livre VIII, § ${n}`),
];
/** The first and last passages as cut (a merge only adds the passage after the first, or before the last). */
const FIRST =
  "Malgré la diversité apparente des amusements qui semblent m’attirer, ma vie n’a qu’un objet. Elle est tendue tout entière vers l’accomplissement d’un grand dessein. J’écris l’histoire des Pingouins.";
const LAST = "Quinze millions d’hommes travaillaient dans la ville géante.";
/** The rendered pages as the build caches them (the coverage checks are skipped without them). */
const cached = (revid: number) => new URL(`../../../.cache/web/fr/ws/parse-${revid}.json`, import.meta.url);
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** A text's letters and figures alone. */
const wordsOf = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** The module's sections, read from the cached pages, or null without them. */
const sections = async () => {
  const { sectionsOf, PAGES } = await load<Module>("../../../scripts/works/fr/l-ile-des-pingouins.mjs");
  if (!PAGES.every(([, revid]) => existsSync(cached(revid)))) return null;
  return sectionsOf(PAGES.map(([, revid]) => ({ html: JSON.parse(readFileSync(cached(revid), "utf8")).parse.text as string })));
};

describe("L'Île des Pingouins (l-ile-des-pingouins)", () => {
  it("is one book, L'Île des Pingouins", () => {
    expect(book.id).toBe("l-ile-des-pingouins");
    expect(book.books).toEqual(["L'Île des Pingouins"]);
    // The reviews may join at most 60% of the passages as cut (the corpus tests' rule).
    expect(book.passages.length).toBeGreaterThanOrEqual(Math.ceil(AS_CUT * 0.4));
    expect(book.passages.length).toBeLessThanOrEqual(AS_CUT);
  });

  it("has French metadata, with the English title only for search", async () => {
    const work = (await load<Module>("../../../scripts/works/fr/l-ile-des-pingouins.mjs")).default;
    expect(work).toMatchObject({
      id: "l-ile-des-pingouins",
      title: "L'Île des Pingouins",
      englishTitle: "Penguin Island",
      language: "fr",
      author: "Anatole France",
      category: "novels",
      yearLabel: "1908",
    });
    expect(work.description).toBe(
      "Des pingouins que saint Maël baptise par erreur à la ville géante des temps futurs, l'histoire de la Pingouinie, ses saints, ses rois, sa république et ses affaires.",
    );
    // Wikisource asks for no credit, the proofread text needs no caution, and the novel is prose.
    expect(work.credit).toBeUndefined();
    expect(work.caution).toBeUndefined();
    expect(work.format).toBeUndefined();
    expect(work.books.map((b) => b.title)).toEqual(["L'Île des Pingouins"]);
  });

  it("has the preface and the chapters of the eight books, in order", () => {
    expect(book.sections).toEqual(LABELS.map((label) => [0, label]));
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(LABELS.length - 1);
  });

  it("opens on the preface and closes on the city of the endless history", () => {
    expect(texts[0].startsWith(FIRST)).toBe(true);
    expect(texts.at(-1)!.endsWith(LAST)).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    expect(passageWith("Quiberon, 1er septembre 1907.")).toMatch(/croisée\.\nQuiberon, 1er septembre 1907\.$/);
  });

  it("leaves out the footnotes and the edition's own pages", () => {
    for (const gone of [
      "Au pays des manchots",
      "Journal de l’expédition antarctique",
      "Nous avons cherché vainement cette phrase",
      "Ce ministère ayant exercé une action considérable",
      "TABLE",
      "Calmann",
      "_ _",
    ]) {
      expect(all, gone).not.toContain(gone);
    }
  });

  it("keeps the epigraphs, the cipher, the songs and the titles of the pieces quoted, on lines of their own", () => {
    expect(passageWith("Ζεῦ πάτερ")).toBe(
      "Ζεῦ πάτερ, ἀλλὰ σὺ ῥῦσαι ὑπ’ ἠέρος υἷας Ἀχαιῶν,\nποίησον δ’αἴθρην, δὸς δ’ὀφθαλμοῖσιν ἰδέσθαι·\nἐν δὲ φάει καὶ ὄλεσσον, ἐπεί νύ τοι εὔαδεν οὕτως.\n(Iliad., XVII, v. 645 et seq.)",
    );
    expect(passageWith("Montesquiou")).toBe("Il n’y a de supportable que les choses extrêmes.\nComte Robert de Montesquiou.");
    // The epigraphs and the cipher, which the reviews join, each line on its own.
    expect(passageWith("Herodot.")).toBe(
      [
        "Τῇ Ἑλλάδι πενίη μὲν αἰε κοτε σύντροφός ἐστι, ἀρετὴ δὲ ἔπακτός ἐστι, ἀπό τε σοφίῃς κατεργασμένη καὶ νόμου ἰσχυροῦ.",
        "(Herodot., Hist., VII, CII.)",
        "Vous n’aviez donc pas vu que c’étaient des anges.",
        "(Liber terribilis.)",
        "Bqsfttfusftpvtusbjuf bmbvupsjufeftspjtfueftfnqfsfv",
        "stbqsftbxpjsqspdmbnfuspjtgpjttbmjcfsufmbgsbodftft",
        "utpvnjtfbeftdpnqbhojftgjobodjfsftrvjejtqptfoueftsjdif",
        "ttftevqbztfuqbsmfnpzfoevofqsfttfbdifuffejsjhfoumpqj",
        "ojpo.",
        "Voufnpjoxfsjejrvf.",
      ].join("\n"),
    );
    expect(passageWith("Sir William Ramsay.")).toMatch(/\nSir William Ramsay\.$/);
    expect(passageWith("Vierge du Paradis")).toMatch(/\nVierge du Paradis,\nViens, viens dans la nuit brune,\nEt sur nous resplendis\nComme la lune\.$/);
    for (const title of ["LA VISION DE MARGARITONE", "LA DESCENTE DE MARBODE AUX ENFERS", "VOYAGE DU JEUNE DJAMBI EN PINGOUINIE"]) {
      expect(passageWith(title), title).toMatch(new RegExp(`(?:^|\\n)${title}\\n\\p{Lu}`, "u"));
    }
  });

  it("follows the print where the transcription departs from it", () => {
    for (const kept of [
      "des chantiers pour la construction des navires",
      "les deux tiers du chemin de la vie, et il espérait",
      "je mis tant de soin, à les observer",
      "résolument conservateurs. On garda",
      "Le γνώθι σεαυτὸν de la philosophie",
      "en balayant la cour\u00A0:",
      "sénéchal et pannetier",
      "en m’époumonnant à prêcher",
      "qu’elle ne l’apesantissait pas",
      "chargées, apesanties de perles",
      "transbordeur chariait",
      "je vous débarasserais de cet animal",
      "Ce gnôme arrivait au conseil",
    ]) {
      expect(all, kept).toContain(kept);
    }
    for (const gone of ["σεαυτὁν", "Ce gnome", "la cour\u202F;", "“", "”"]) expect(all, gone).not.toContain(gone);
  });

  it("puts right the print's slips in its quotation marks", () => {
    expect(passageWith("Mort aux Marsouins")).toMatch(/«\u202FVivent les Pingouins\u202F! Mort aux Marsouins\u202F!\u202F»\u202F»$/);
    expect(passageWith("à ce que rapporte Vasari")).toContain("Margaritone, à ce que rapporte Vasari, «\u202Fmourut à l’âge de soixante-dix-sept ans");
    expect(passageWith("dans la femme.")).toMatch(/«\u202FTrois choses sont difficiles .* de l’homme dans la femme\.\u202F»$/);
  });

  it("keeps the text clean: no markup, no marks of its own, NFC, a card's length, French spacing", () => {
    const bad = /[\u2060-\u2064\uE000-\uF8FF\u0000-\u0009\u000B-\u001F]|^\s|\s$| \n|\n |_|--|\[|\]|\*/;
    expect(texts.filter((text) => markupFor("fr").test(text) || bad.test(text))).toEqual([]);
    expect(texts.filter((text) => text.normalize("NFC") !== text || text.length < 11 || text.length > scaled(650, "fr"))).toEqual([]);
    expect(texts.filter((text) => spacingFault(text, "fr"))).toEqual([]);
    expect(new Set(texts).size).toBe(texts.length);
    expect(all).not.toMatch(/\b(?:coeur|oeil|oeuvre|soeur|voeu|moeurs)/);
  });

  it("ends every passage on a sentence, as French ends one, but where a long one is cut, with its guillemets paired", () => {
    // One sentence of book VI longer than a card is cut at a comma where no ; or : will do.
    const cut = texts.filter((text) => !endsComplete(text.trim(), "fr"));
    expect(cut).toHaveLength(1);
    expect(cut[0].endsWith("mais qu’il ne les avait jamais livrées, attendu que,")).toBe(true);
    expect(texts.filter((text) => quotesUnpaired(text, "fr"))).toEqual([]);
  });

  it("keeps every letter of the text, in order", async (context) => {
    const read = await sections();
    if (!read) return context.skip();
    expect(read.map(([label]) => label)).toEqual(LABELS);
    for (const [s, [label, pieces]] of read.entries()) {
      const passages = book.passages.filter(([section]) => section === s).map(([, , text]) => text);
      const text = pieces.flatMap((piece) => (typeof piece === "symbol" ? [] : [piece.text])).join(" ");
      expect(wordsOf(passages.join(" ")), label).toBe(wordsOf(text));
    }
  });

  it("ends a passage where the epigraphs over a book end, which no review's merge crosses", async (context) => {
    // The module marks the passage after the epigraphs (`breakBefore`), so that neither review joins it to them.
    const read = await sections();
    if (!read) return context.skip();
    let breaks = 0;
    for (const [s, [label, pieces]] of read.entries()) {
      const ends = new Set<number>();
      let at = 0;
      for (const [section, , text] of book.passages) if (section === s) ends.add((at += wordsOf(text).length));
      let scene = 0;
      for (const piece of pieces) {
        if (typeof piece !== "symbol") scene += wordsOf(piece.text).length;
        else {
          expect(ends.has(scene), `${label}: a passage runs across the epigraphs' end`).toBe(true);
          breaks++;
        }
      }
    }
    expect(breaks).toBe(3);
  });
});

// Illuminations, Arthur Rimbaud: the prose poems, as first printed: Les Illuminations (Paris, Publications de la Vogue,
// 1886), and the five pieces first printed in his Poésies complètes (Paris, Léon Vanier, 1895).
//
// Sources:
// - 1886: French Wikisource, "Illuminations (éd. 1886)" (ROOT, pinned at revision 15187210), whose table lists the
//   pages of the book's pieces, one page per piece (PAGES), each pinned to its revision and read as MediaWiki renders
//   it (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the
//   module checks that the table lists those pages, in that order. They transclude the scan "Rimbaud - Les
//   Illuminations, 1886.djvu" (BnF ark btv1b8610832j), whose pages taken are proofread or validated (checkQuality
//   throws for any below proofread); the sections taken are pinned by their digest (SECTIONS_SHA256), so that a
//   proofreader's later change to a scan page fails loudly.
// - 1895: Project Gutenberg #29302, "Poésies complètes" (produced by Laurent Vogel, Robert Connal and the Online
//   Distributed Proofreading Team from the BnF's images), the file fetchText caches as .cache/gutenberg/29302.txt,
//   pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs): its "PROSE" section, the five pieces.
//
// Edition: Rimbaud published none of these himself, so the first printings are the originals: the 1886 book for the
// pieces it prints, and the 1895 volume for the five it adds (Fairy, Guerre, Génie, Jeunesse, Solde), which together
// make up the prose collection known as the Illuminations. The 1886 book also prints verse of 1872 (Rimbaud's "vers
// nouveaux", not part of the Illuminations): those pieces are left out, by name "Honte", "« Nous sommes tes grands
// parents »" (Comédie de la soif), "Chanson de la plus haute tour", "« Ô saisons, ô châteaux »", "Bruxelles", "Âge
// d'or", "Éternité", "« La rivière de cassis »", "« Loin des oiseaux, des troupeaux »" (Larme), "Michel et Christine"
// and "« Qu'est-ce pour nous, mon cœur »" (TABLE), with Verlaine's "Préface". The pieces keep the 1886 book's order
// and its layout: it runs "Les Ponts" on after "Ouvriers" and "Fête d'hiver" after "Marine", without their titles,
// and so do these sections.
//
// Checked against the prints. 1886: the Wikisource transcription departs from its scan throughout, mostly where it
// gives the readings of later editions made from Rimbaud's manuscript ("outre les conceptions" for the print's "entre",
// "on évince les cochers" for "en a enivré", "Brooklyn" for "Brooklin", commas and dashes added or dropped): every page
// of the pieces taken (scan pages 19–72, 75–76, 85–86, 104–107 and 110, about 6,700 words) was read against the page
// images (Wikimedia Commons, the scan above), and each of the 44 departures found is set as the print has it (ERRATA,
// with the scan page), about seven in 1,000 words. Kept as the transcription mends them: four slips of the print, a
// stop left out ("fortes roses" at the end of Fleurs), a letter dropped and one that does not agree ("ces livre sans
// intérêt", "celle qui sais vous garrotter", Enfance V and Phrases), and the dash Angoisse leaves uninked ("partout,
// démon"); the capitals the print sets plain are accented ("À une raison", "Ô la face cendrée"), as French typography
// does. 1895: Gutenberg's text comes from the BnF's copy of the volume's corrected proofs, which the printed book
// departs from in some twenty places (its "Flairy" is the proofs' misprint for "Fairy"): every page of the "Prose" was
// read against the page images of the printed book (archive.org bub_gb_EZA7AQAAMAAJ, Google's scan of a copy of the
// 1895 Vanier edition, pp. 121–131), and each difference is set as the print has it (ERRATA_1895). Kept as the proofs
// read: two misprints of the printed book ("bien imprévne", "plus bieuveillant"); and the œ the plain text writes "oe"
// is set as the print sets it ("l'œuvre", "chœur").
//
// What is taken: from the 1886 book, the 35 prose pieces from "Après le Déluge" to "Démocratie"; from the 1895 volume,
// the five, from "Pour Hélène se conjurèrent" to "leur commission de sitôt !". Left out: Verlaine's preface, the verse
// pieces named above, the title pages and tables, the transcribers' notes of the Gutenberg file and the rest of the
// 1895 volume (the verse, Verlaine's preface, the publisher's notes).
//
// Cleaning: French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash, U+00A0 after one that opens a line or follows punctuation), since the sources give their no-break spaces as
// spaces or none. Italics go ("O mon Bien !", Mouvement set in italics); the Gutenberg transcribers' _underscores_ go,
// their "--" is the dash, and their "'" the apostrophe the print sets (’). "Démocratie" reopens each paragraph of its
// speech with «, in the old way: each such mark becomes the » that carries a quotation on (the guillemet de suite), as
// French sets it now (carriedSections in madame-bovary.mjs; REOPENED counts them).
//
// Sections: each piece by its title ("Après le Déluge", "Being Beauteous", "À une raison"), the two pieces the 1886
// book titles "Villes" by their opening words too ("Villes (« Ce sont des villes ! »)"), and a piece in numbered parts
// by its part ("Enfance, I", "Vies, III", "Jeunesse, I. Dimanche", "Jeunesse, IV").
//
// Verse and breaks: "Marine" and "Mouvement" are set in lines, each kept on a line of its own (Marine's ten lines,
// then the paragraph of "Fête d'hiver" the book runs on; Mouvement's four stanzas). "Phrases" is a run of fragments
// that the print parts with a wider space (BREAK_BEFORE, five where a page shows it): no passage runs across one, and
// the passage after it opens after a hard break (`breakBefore`), which no merge crosses (groupSection in
// madame-bovary.mjs).
//
// Grouping: the prose by groupSection (madame-bovary.mjs), piece by piece: groupCut (scripts/lib/sources/
// long-sentences.mjs) groups as groupProse does, after cutting each sentence longer than a card at its clauses; a
// fragment too short for a passage of its own joins a neighbour, and each passage is read back against the text,
// character by character, which proves that nothing is lost, repeated or changed. The verse by groupStanzas
// (les-fleurs-du-mal.mjs). Nothing of the work is left out: the module throws if anything would be.
//
// Size: about 7,800 words and 225 passages, fewer than the 250 of a full text, in pieces of its own: a short work
// (SHORT_WORKS in src/data/books.test.ts; check-book --short).

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { normalizeTitle, pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { fold, groupStanzas, withoutFurniture } from "./les-fleurs-du-mal.mjs";
import { withAbbreviations } from "./les-dieux-ont-soif.mjs";
import { BREAK, carriedSections, groupSection } from "./madame-bovary.mjs";

const ID = "illuminations";
const TITLE = "Illuminations";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

/** The root page of the 1886 book, whose table lists its pieces' pages: [title, pinned revid]. */
const ROOT = ["Illuminations (éd. 1886)", 15187210];
/**
 * The pages the root's table lists, in order: [subpage of ROOT, pinned revid, label] for a prose piece taken, [subpage]
 * for Verlaine's preface and the verse left out (see the header).
 */
export const TABLE = [
  ["Préface"],
  ["Après le Déluge", 13607657, "Après le Déluge"],
  ["Barbare", 13606815, "Barbare"],
  ["Mystique", 13606614, "Mystique"],
  ["Aube", 13606578, "Aube"],
  ["Fleurs", 13606820, "Fleurs"],
  ["Being Beauteous", 13607684, "Being Beauteous"],
  ["Antique", 13607685, "Antique"],
  ["Royauté", 13606632, "Royauté"],
  ["Enfance", 13606826, "Enfance"],
  ["Vies", 13606642, "Vies"],
  ["Ornières", 13606620, "Ornières"],
  ["Marine", 13607695, "Marine"],
  ["Mouvement", 13606612, "Mouvement"],
  ["Villes « Ce sont des villes ! »", 13606646, "Villes (« Ce sont des villes ! »)"],
  ["Villes « L’acropole officielle »", 13607686, "Villes (« L’acropole officielle… »)"],
  ["Métropolitain", 13606616, "Métropolitain"],
  ["Promontoire", 13606628, "Promontoire"],
  ["Scènes", 13606634, "Scènes"],
  ["Parade", 13607687, "Parade"],
  ["Ville", 13606644, "Ville"],
  ["Départ", 13606594, "Départ"],
  ["À une raison", 13606660, "À une raison"],
  ["H", 13606602, "H"],
  ["Angoisse", 13607719, "Angoisse"],
  ["Bottom", 13606584, "Bottom"],
  ["Veillées", 13606640, "Veillées"],
  ["Nocturne vulgaire", 13606618, "Nocturne vulgaire"],
  ["Matinée d’ivresse", 13606608, "Matinée d’ivresse"],
  ["Phrases", 13606626, "Phrases"],
  ["Conte", 13606590, "Conte"],
  ["Honte"],
  ["Vagabonds", 13606638, "Vagabonds"],
  ["« Nous sommes tes grands parents »"],
  ["Chanson de la plus haute tour"],
  ["Ouvriers", 13606622, "Ouvriers"],
  ["« Ô saisons, ô châteaux »"],
  ["Bruxelles"],
  ["Âge d’or"],
  ["Éternité"],
  ["« La rivière de cassis »"],
  ["« Loin des oiseaux, des troupeaux »"],
  ["Michel et Christine"],
  ["Dévotion", 13606596, "Dévotion"],
  ["Soir historique", 13606636, "Soir historique"],
  ["« Qu’est-ce pour nous, mon cœur »"],
  ["Démocratie", 13606592, "Démocratie"],
];
/** The prose pieces taken, in order: [subpage, revid, label]. */
export const PAGES = TABLE.filter((entry) => entry.length === 3);
/** The SHA-256 of the 1886 sections as read, [label, paragraphs] (see sectionsOf1886). */
const SECTIONS_SHA256 = "4bccf79201e623d7ab75002fa5c99fc20dae712b27054111f7ceebab21ef2d95";
/** The Gutenberg ebook of the 1895 volume, and the SHA-256 of the file fetchText returns. */
const GUTENBERG = 29302;
const GUTENBERG_SHA256 = "a0827cf6826b72ca060b8888b9c1ffcccd0d7a4a97195eb1987e9b99a0f075e2";

/**
 * The 1886 transcription's departures from its print, each [as transcribed, as printed, times], read on the page
 * images (see the header), with the scan page; applied to the paragraphs as rendered, before French spacing. "¶" in a
 * reading parts two paragraphs the transcription runs together.
 */
export const ERRATA = [
  ["roule sur le pont, et passe", "roule sur le pont et passe", 1], // page 20
  ["Oh ! Le pavillon", "Oh ! le pavillon", 1], // page 21
  ["Ô Douceurs, ô monde", "Ô douceurs, ô monde", 1], // page 22
  ["et toute l’après-midi", "et tout l’après-midi", 1], // page 29
  ["de démarche et de costume tyranniques", "de démarche et de costumes tyranniques", 1], // page 30
  ["et que, d’ailleurs je suis", "et que, d’ailleurs, je suis", 1], // page 36
  ["et les hommes sur leurs bêtes", "et les hommes, sur leurs bêtes", 1], // page 38
  ["Le gouffre à l’étambot\n", "Le gouffre à l’étambot,\n", 1], // page 40
  ["On voit, roulant comme une digue au delà de la route", "— On voit, roulant comme une digue au-delà de la route", 1], // page 41
  ["Des cortèges de Mabs", "Des cortéges de Mabs", 1], // page 43
  ["L’acropole officielle outre les conceptions", "L’acropole officielle entre les conceptions", 1], // page 44
  ["On a reproduit dans un goût", "On a reproduit, dans un goût", 1], // page 44
  ["officiers de constructions", "officiers de construction", 1], // page 44
  ["on évince les cochers", "en a enivré les cochers", 1], // page 44
  ["compte quelque cents âmes", "compte quelque cent âmes", 1], // page 45
  ["arqué ; les derniers potagers", "arqué ; ces derniers potagers", 1], // page 47
  ["damas damnant de longueur", "damas damnant de langueur", 1], // page 48
  ["ces drapeaux noirs et les rayons bleus", "ces drapeaux noirs et ces rayons bleus", 1], // page 48
  ["de quelque Brooklyn", "de quelque Brooklin", 1], // page 49
  ["qui permettent, aux heures du jour", "qui permettent aux heures du jour", 1], // page 50
  ["illustres de l’art, de décorer merveilleusement les façades du Palais", "illustres de l’art de décorer merveilleusement les façades de Palais", 1], // page 50
  ["aux lanternes et aux feuilles.", "aux lanternes et aux feuilles,", 1], // page 51
  ["réduits ménagés sous les plafonds", "réduits ménagés sur les plafonds", 1], // page 51
  ["couronné par les taillis", "couronné de taillis", 1], // page 52
  ["se divise sur une scène", "se divise sur notre scène", 1], // page 52
  ["ressemble à ceci, — la Mort", "ressemble à ceci — la Mort", 1], // page 55
  ["(Ô palmes ! diamant — Amour", "(Ô palmes ! diamant ! — Amour", 1], // page 59
  ["les tourterelles de la veillée.", "les tourterelles de la veillée. . . . . . . . . . . .", 1], // page 63: the row of points
  ["et les armées, ( — Postillon", "et les armées,¶( — Postillon", 1], // pages 64–65: a new paragraph
  ["discrétion des esclaves", "discrétions des esclaves", 1], // page 67
  ["entouré d’un luxe inouï, — et je suis", "entouré d’un luxe inouï, et je suis", 1], // page 68
  ["à carreau blanc et brun", "à carreaux blanc et brun", 1], // page 85
  ["Le temps était couvert, et ce vent", "Le temps était couvert et ce vent", 1], // page 85
  ["à un sentier assez haut elle me fit", "à un sentier assez haut, elle me fit", 1], // page 85
  ["La ville, avec sa fumée", "La ville avec sa fumée", 1], // page 85
  ["bénie par le ciel et les ombrages", "bénie par le ciel, et les ombrages", 1], // page 85
  ["ceux-là bombés, d’autres descendant ou obliquant", "ceux-là bouclés, d’autres descendant en obliquant", 1], // page 86
  ["Pour les hommes ! À madame", "Pour les hommes ! — À madame", 1], // page 104
  ["notre propre vice sérieux.", "notre propre vice sérieux,", 1], // page 105
  ["la nuit rouge, — (son cœur", "la nuit rouge — (son cœur", 1], // page 105
  ["des reines et des mignonnes, on a les saintes", "des reines et des mignonnes ; on a les saintes", 1], // page 106
];
/**
 * The Gutenberg text's departures from the 1895 print (the proofs' readings), each [as transcribed, as printed,
 * times], read on the page images of the printed book (see the header), with its page; applied to the paragraphs as
 * unwrapped, before French spacing.
 */
export const ERRATA_1895 = [
  ["tous les succès civils, respecté", "tous les succès civils respecté", 1], // page 122
  ["des gaîtés des hommes", "des gaités des hommes", 1], // page 124
  ["nous a tous tous aimé", "nous a tous aimé", 1], // page 124
  ["dans le monde soupire après les abandons", "dans le monde, soupire après des abandons", 1], // page 126
  ["Les desperadves", "Les desperadoes", 1], // page 126
  ["se rassemble et se monte", "se rassemble et remonte", 1], // page 127
  ["deuils: ce monde", "deuils: le monde", 1], // page 127
  ["Mais à présent, le labeur", "Mais à présent, ce labeur", 1], // page 127
  ["tes calculs, toi, tes impatiences", "tes calculs toi, tes impatiences", 1], // page 127
  ["une liaison, en l’humanité fraternelle est discrète", "une raison, en l’humanité fraternelle et discrète", 1], // page 127
  ["les tics d’orgueil, l’affaissement", "les tics d’orgueil puéril, l’affaissement", 1], // page 128
  ["n’ont pas vendus,", "n’ont pas vendu,", 1], // page 130
  ["orchestrales, et leurs", "orchestrales et leurs", 1], // page 130
  ["irrépréssible", "irrépressible", 1], // page 130
  ["l’avenir qu’ils font:", "l’avenir qu’ils font!", 1], // page 131
  ["calcul et sauts", "calcul et les sauts", 1], // page 131
  ["splendeurs et invisibles", "splendeurs invisibles", 1], // page 131
  ["sa gaîté effroyante", "sa gaité effrayante", 1], // page 131
  ["inquestionable", "inquestionnable", 1], // page 131
  ["l’oeuvre", "l’œuvre", 1], // page 127
  ["choeur", "chœur", 2], // page 128
];
/** The paragraphs of "Phrases" the print sets after a wider space, by their opening words. */
const BREAK_BEFORE = ["Quand nous sommes très forts", "Une matinée couverte", "J’ai tendu des cordes", "Le haut étang", "Pendant que les fonds publics"];
/** The pieces set in lines, and how many lines each stanza has (Marine's last block is the prose run on after it). */
const VERSE = new Map([
  ["Marine", { stanzas: [10], prose: 1 }],
  ["Mouvement", { stanzas: [8, 8, 6, 4], prose: 0 }],
]);
/** The pieces in numbered parts, and their numerals. */
const PARTS = new Map([
  ["Enfance", ["I", "II", "III", "IV", "V"]],
  ["Vies", ["I", "II", "III"]],
  ["Veillées", ["I", "II", "III"]],
]);
/** How many paragraphs reopen with « a quotation the one before leaves open (Démocratie). */
const REOPENED = 3;
/** The five pieces of 1895: their headings in the Gutenberg file and their labels (the print's titles). */
const PIECES_1895 = [
  { heading: ["I", "FLAIRY"], label: "Fairy" },
  { heading: ["II", "GUERRE"], label: "Guerre" },
  { heading: ["III", "GÉNIE"], label: "Génie" },
  { heading: ["IV", "JEUNESSE", "I", "DIMANCHE"], label: "Jeunesse, I. Dimanche" },
  { heading: ["II", "SONNET"], label: "Jeunesse, II. Sonnet" },
  { heading: ["III", "VINGT ANS"], label: "Jeunesse, III. Vingt ans" },
  { heading: ["IV"], label: "Jeunesse, IV" },
  { heading: ["V", "SOLDES"], label: "Solde" },
];

/** `text` with the errata of `list` applied, each counted in `met`. */
function corrected(text, list, met) {
  let out = text;
  for (const erratum of list) {
    const found = out.split(erratum[0]).length - 1;
    if (found) met.set(erratum, (met.get(erratum) ?? 0) + found);
    out = out.replaceAll(erratum[0], erratum[1]);
  }
  return out;
}

/** Throws unless each erratum of `list` was met as many times as it says. */
function checkErrata(list, met, what) {
  for (const erratum of list) if ((met.get(erratum) ?? 0) !== erratum[2]) throw new Error(`${ID}: the ${what} erratum "${erratum[0]}" is met ${met.get(erratum) ?? 0} times, not ${erratum[2]}`);
}

/** A paragraph as groupSection takes it: { text, kind, before } (French spacing set). */
const prose = (text) => ({ text: frenchSpacing(text), kind: "prose", before: " " });

/** The 1886 pages as rendered, [root, ...pieces], after checking the root's table and the scan pages' quality. */
async function renderedPages(helpers) {
  const [root, ...pieces] = await wsRenderedPages(helpers, [[ROOT[1], ROOT[0]], ...PAGES.map(([page, revid]) => [revid, `${ROOT[0]}/${page}`])]);
  const links = pageLinks(root.html).map(({ title }) => title);
  if (links.join("|") !== TABLE.map(([page]) => normalizeTitle(`${ROOT[0]}/${page}`)).join("|")) throw new Error(`${ID}: the table lists ${links.join(", ")}`);
  await checkQuality(helpers, [...new Set(pieces.flatMap((page) => scanPages(page.html)))], { what: ID, name: `${ID}-quality` });
  return [root, ...pieces];
}

/** The 1886 pieces as sections [{ label, book, paragraphs }] for the prose and [{ label, blocks }] for the verse. */
export function sectionsOf1886(rendered) {
  const [, ...pieces] = rendered;
  const met = new Map();
  const sections = [];
  for (const [p, piece] of pieces.entries()) {
    const [page, , title] = PAGES[p];
    const label = frenchSpacing(title);
    const { headings, paragraphs } = renderedText(withoutFurniture(piece.html));
    if (paragraphs.some((paragraph) => typeof paragraph !== "string")) throw new Error(`${ID}: an ornament in ${page}`);
    // The piece's heading (the title, without the opening words that tell the two "Villes" apart), then its parts.
    const parts = PARTS.get(page) ?? [];
    const titles = headings.map(({ title }) => title);
    if (fold(titles[0] ?? "") !== fold(page.replace(/ «.*$/, "")) || headings[0].index !== 0 || titles.slice(1).join() !== parts.join()) {
      throw new Error(`${ID}: ${page}'s headings: ${titles.join(", ")}`);
    }
    const read = (texts) => texts.flatMap((text) => corrected(text, ERRATA, met).split("¶"));
    const verse = VERSE.get(page);
    if (verse) {
      // The lines, each a line whether the transcription sets it in a paragraph of its own or after a <br>.
      const lines = read(paragraphs).flatMap((paragraph) => paragraph.split("\n")).map((line) => line.trim()).filter(Boolean);
      const blocks = [];
      let at = 0;
      for (const count of verse.stanzas) {
        blocks.push({ lines: lines.slice(at, at + count).map(frenchSpacing), before: blocks.length ? "\n\n" : "" });
        at += count;
      }
      for (let k = 0; k < verse.prose; k++) blocks.push({ lines: [frenchSpacing(lines[at++])], before: "\n" });
      if (at !== lines.length) throw new Error(`${ID}: ${page} has ${lines.length} lines, not ${at}`);
      sections.push({ label, blocks });
      continue;
    }
    const bounds = parts.length ? [...headings.slice(1).map(({ index }) => index), paragraphs.length] : [0, paragraphs.length];
    if (bounds[0] !== 0) throw new Error(`${ID}: ${page} has text before its first part`);
    for (let s = 0; s + 1 < bounds.length; s++) {
      const out = [];
      for (const text of read(paragraphs.slice(bounds[s], bounds[s + 1]))) {
        if (text.includes("\n")) throw new Error(`${ID}: a paragraph of several lines in ${page}: "${text.slice(0, 60)}"`);
        if (page === "Phrases" && BREAK_BEFORE.some((words) => text.startsWith(words))) out.push(BREAK);
        out.push(prose(text));
      }
      sections.push({ label: parts.length ? `${label}, ${parts[s]}` : label, book: null, paragraphs: out });
    }
  }
  checkErrata(ERRATA, met, "1886");
  const breaks = sections.flatMap(({ paragraphs = [] }) => paragraphs).filter((paragraph) => paragraph === BREAK).length;
  if (breaks !== BREAK_BEFORE.length) throw new Error(`${ID}: ${breaks} breaks in Phrases, not ${BREAK_BEFORE.length}`);
  pinned(sections.map(({ label, paragraphs, blocks }) => [label, paragraphs ? paragraphs.map((p) => (p === BREAK ? null : p.text)) : blocks]), SECTIONS_SHA256, `${ID}: the Wikisource pages`);
  return sections;
}

/**
 * The five pieces of 1895 as sections [{ label, book, paragraphs }], from the Gutenberg text without its
 * boilerplate.
 */
export function sectionsOf1895(raw) {
  const text = raw.replace(/\r\n?/g, "\n");
  const start = text.search(/^PROSE$/m);
  const end = text.search(/^TABLE$/m);
  if (start < 0 || end < start) throw new Error(`${ID}: the "PROSE" section is not found in Gutenberg #${GUTENBERG}`);
  const blocks = text
    .slice(start, end)
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .slice(1);
  const met = new Map();
  const sections = [];
  let piece = 0;
  for (let b = 0; b < blocks.length; ) {
    const next = PIECES_1895[piece];
    if (next && next.heading.every((line, k) => blocks[b + k] === line)) {
      sections.push({ label: next.label, book: null, paragraphs: [] });
      piece++;
      b += next.heading.length;
      continue;
    }
    if (!sections.length) throw new Error(`${ID}: text before the first piece of 1895: "${blocks[b].slice(0, 40)}"`);
    // The transcription's typography as the print's: no _underscores_ for italics, the dash for "--", the apostrophe
    // the print sets (’) for its "'".
    const unwrapped = blocks[b].replace(/\s*\n\s*/g, " ").replaceAll("_", "").replaceAll("--", "—").replaceAll("'", "’");
    if (/[[\]*#<>{}=]/.test(unwrapped)) throw new Error(`${ID}: a mark of the transcription in 1895: "${unwrapped.slice(0, 60)}"`);
    sections.at(-1).paragraphs.push(prose(corrected(unwrapped, ERRATA_1895, met)));
    b++;
  }
  if (piece !== PIECES_1895.length) throw new Error(`${ID}: ${piece} of the ${PIECES_1895.length} headings of 1895 found`);
  checkErrata(ERRATA_1895, met, "1895");
  return sections;
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Illuminations",
  language: "fr",
  author: "Arthur Rimbaud",
  category: "plays-epics",
  yearLabel: "1886–1895",
  description:
    "Les poèmes en prose où Rimbaud fait surgir, après le Déluge, des enfances, des aubes, des villes et des parades, du Barbare au Génie, tels que les publièrent La Vogue en 1886 et Vanier en 1895.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => ({ pages: await renderedPages(helpers), text: await gutenbergText(helpers, GUTENBERG, GUTENBERG_SHA256) }),
      units: ({ pages, text }, helpers) => {
        const grouping = withAbbreviations(helpers);
        const sections = [...sectionsOf1886(pages), ...sectionsOf1895(text)];
        carriedSections(sections.filter(({ paragraphs }) => paragraphs), { id: ID, reopened: REOPENED });
        const units = sections.flatMap(({ label, paragraphs, blocks }) =>
          paragraphs
            ? groupSection(paragraphs, grouping, { id: ID, section: label })
            : groupStanzas(blocks, { what: `${ID}: ${label}` }).map((unit) => ({ section: label, ...unit })),
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

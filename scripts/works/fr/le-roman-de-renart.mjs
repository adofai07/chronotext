// Le Roman de Renart (branches of the late twelfth and thirteenth centuries), in its Old French text: "Le Roman du
// Renart, publié d'après les manuscrits de la Bibliothèque du Roi des XIIIe, XIVe et XVe siècles, par M. D. M. Méon",
// Paris, Treuttel et Würtz, 1826, tomes 1 to 3: the thirty-two branches, from "C'est la branche de Renart et d'Ysengrin
// com il issirent de la mer" to "La Mort Renart".
//
// Source: French Wikisource, "Le Roman du Renart - D. M. Méon - 1826", one page per branch (PAGES, each pinned to its
// revision), read as MediaWiki renders them (wsRenderedPages in scripts/lib/sources/wikisource.mjs, cached as
// .cache/web/fr/ws/parse-<revid>.json). They transclude the scans "Le Roman du Renart, 1826, tome 1.djvu" to "tome
// 3.djvu" (Google's scans), every page proofread or validated (checkQuality throws for any page below proofread). The
// lines taken are pinned by their digest (LINES_SHA256), so that a proofreader's later change fails loudly.
//
// Edition: Méon's is the one proofread transcription of an old printing of the Roman; Martin's critical edition
// (Strasbourg, 1882–1887) exists only as scans. Méon died in 1829. Wikisource has written Méon's own errata (the lists at
// the end of each tome) into the text, marking each with a note: the corrections stay, the notes go. Left out: tome 4,
// whose Couronnement Renart and Renart le Nouvel are separate works by other authors, Méon's Avertissement, his notes,
// the glossaries and the errata lists, the "FIN DU TOME PREMIER." and the like that close the tomes, and Wikisource's
// header.
//
// Measured against the scan before the transcription was trusted: nine pages read whole on the page images (pages 100
// and 300 of tome 1; 60, 150, 260 and 350 of tome 2; 120, 200 and 250 of tome 3, about 1,400 words) showed two
// departures, "comnencié" for the print's "conmencié" and "traistres" for "traïstres" (both tome 2), under the bar of
// about 2 in 1,000 words. Tomes 2 and 3 were proofread once, from the scan's OCR, whose slips some of their lines keep;
// so each tome was collated word by word with archive.org's OCR of three other copies of the same printing (tome 1:
// leromandurenart04gigoog, 03gigoog, 06gigoog, 03reyngoog; tome 2: 02gigoog, 08gigoog, 01reyngoog; tome 3: 00gigoog,
// 05gigoog, 02reyngoog), and the places where two of them agree against the transcription, their own confusions aside
// (C for G, l for i, the accents they add), were read on the page images, with a few more the first reading flagged:
// fifty-two slips, put right (ERRATA, each with its tome and page), and none of the OCR's own readings; and three more
// the transcription keeps from the scan's OCR, a figure 1 for an l ("1oing", "c1amors", "1'ostel"), and three specks
// of the scan it reads as marks ("dist .Renart ,", "Lor ,toli-ge"), each read on the scan.
//
// Cleaning, typography only: the line numbers in the margin go; the print's rows of dots where a manuscript has a gap
// stay, a dot with a space after each as the print spaces them (". . . . . qu'il a perdue"); a decorated initial reads
// as its letter; a line the transcription opens with a wiki indent (":Laidement", ":::Ici luec") is a line the print
// indents, and a stray "0" between two pages of branch 30 (tome 3, pages 66 and 67) goes (STRAY). French spacing is
// set on every line (frenchSpacing in scripts/lib/french-spacing.mjs: U+202F before
// ; ! ? and U+00A0 before :), since the rendering gives its no-break spaces as spaces. The transcription marks twelve
// misprints of the print it corrects ({{corr}}: "jucbant" for "juchant", "Renartt", a stray full stop): each mends a
// reading that was French in no period and is taken (CORRECTIONS); the module throws on any it has not listed. Méon
// sets no quotation marks: speeches run on in the verse as the manuscripts give them.
//
// Sections: the branches, each by the heading Méon sets over it, without its full stop ("Si coume Renart prist
// Chantecler le Coc", "La Mort Renart"). Each line of verse is a line of its own.
//
// Grouping: versePassages from la-chanson-de-roland.mjs, branch by branch: runs of lines that end a sentence at a line's
// end, packed as groupProse packs sentences (126 to 336 characters, never over 683), a passage of at least 126 ending
// where the print indents a line to open a verse paragraph; a sentence a card cannot hold is cut at the end of a line,
// after a ; or : where one will do, else after a comma. The units after the first in a branch start a line.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { pinned, wikisource } from "../../lib/sources/wikisource.mjs";
import { laisseUnits } from "./la-chanson-de-roland.mjs";

const ID = "le-roman-de-renart";
const TITLE = "Le Roman de Renart";
const { checkQuality, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

/** The root page, whose table lists the branches: [title, pinned revid]. */
export const ROOT = ["Le Roman du Renart - D. M. Méon - 1826", 15259823];
/** The branch pages, in order: [subpage, the dash the title uses (Wikisource names tomes 2 and 3 with —), pinned revid]. */
export const PAGES = [
  ["1", "-", 5961107],
  ["2", "-", 5961108],
  ["3", "-", 5961109],
  ["4", "-", 5961110],
  ["5", "-", 5961111],
  ["6", "-", 5961112],
  ["7", "-", 5961113],
  ["8", "-", 5961114],
  ["9", "-", 5961116],
  ["10", "-", 5911414],
  ["11", "-", 5914756],
  ["12", "-", 5911416],
  ["13", "-", 5928131],
  ["14", "-", 5931973],
  ["15", "-", 5935260],
  ["16", "-", 5935275],
  ["17", "-", 5935290],
  ["18", "-", 5935296],
  ["19", "-", 5935300],
  ["21", "—", 6695090],
  ["22", "—", 6244283],
  ["23", "—", 6247617],
  ["24", "—", 6244268],
  ["25", "—", 6267571],
  ["26", "—", 6234314],
  ["27", "—", 6055737],
  ["29", "—", 6695087],
  ["30", "—", 6676670],
  ["31", "—", 6685938],
  ["32", "—", 6695021],
  ["33", "—", 6700327],
  ["34", "—", 6693257],
];
/** A branch page's full title. */
export const pageTitle = ([subpage, dash]) => `Le Roman du Renart - D. M. Méon ${dash} 1826/${subpage}`;
/** The SHA-256 of the branches' headings and lines as read (see branchesOf). */
const LINES_SHA256 = "d4cd47401d58d12528c04b9140beeffd8e9bc97c59fcd72034cbd22f532e4c2d";

/** The transcription's marked corrections, [the print's reading, the correction], each met once and taken. */
export const CORRECTIONS = [
  ["jucbant", "juchant"],
  ["fa", "sa"],
  ["entlers", "entiers"],
  ["Renartt", "Renart"],
  ["prdom", "prodom"],
  [".", ""],
  ["Qni", "Qui"],
  ["sonavet", "souavet"],
  ["Cinz", "Einz"],
  [".", ","],
  [",", ""],
  ["es fondrer", "esfondrer"],
];

/**
 * The transcription's slips, each read on the scan: [tome, scan page, the line as transcribed, as printed]. Most keep a
 * misreading of the scan's OCR (avait for avoit, maulalent for mautalent) or give a word in a later spelling than the
 * print's (par for por, comment for conment).
 */
export const ERRATA = [
  [1, 47, "Qui en vos avait sa fiance !", "Qui en vos avoit sa fiance !"],
  [1, 103, "Et les denz trenchaz et aguz,", "Et les denz trenchanz et aguz,"],
  [1, 131, "Moult bien, ce croi, nos i metron.", "Moult bien, ce croi, vos i metron."],
  [1, 189, "Car l’en n’en puet conter me conte.", "Car l’en n’en puet conter le conte."],
  [1, 203, "Par ce se je sui petit hom", "Por ce se je sui petit hom"],
  [1, 203, "Par qoi estes-vos si estoz", "Por qoi estes-vos si estoz"],
  [1, 239, "Pardonez li vo maulalent,", "Pardonez li vo mautalent,"],
  [1, 240, "Li uns n’ait l’autre contre cuer,", "Si uns n’ait l’autre contre cuer,"],
  [1, 254, "Si auré sanz plus cet véel,", "Si auré sanz plus cel véel,"],
  [1, 295, "Il m’est avis, se dist li Leus,", "Il m’est avis, ce dist li Leus,"],
  [1, 345, "Se tu ne garde bien t’enor,", "Se tu ne gardes bien t’enor,"],
  [1, 345, "Qui de maulalent s’aïra", "Qui de mautalent s’aïra"],
  [1, 368, "Moult s’apareile et se rebrace,", "Moult s’apareille et se rebrace,"],
  [2, 30, "En fist as denz si grant martire ,", "En fist as denz si grant martire,"],
  [2, 32, "Dist qu’il avait mal en l’oreille :", "Dist qu’il avoit mal en l’oreille :"],
  [2, 37, "De 1oing esta, si le ramposne :", "De loing esta, si le ramposne :"],
  [2, 46, "Tybert, sail outre, dist .Renart ,", "Tybert, sail outre, dist Renart,"],
  [2, 48, "Quant Martinet dist, levez sus,", "Qant Martinet dist, levez sus,"],
  [2, 55, "Lor ,toli-ge lor covenant.", "Lor toli-ge lor covenant."],
  [2, 56, "Il li otroie quanqu’il volt,", "Il li otroie qanqu’il volt,"],
  [2, 56, "Se vos avez les ponz lever,", "Se vos avez les ponz levez,"],
  [2, 61, "Qu’il ne sevent dire par qoi.", "Qu’il ne sevent dire por qoi."],
  [2, 80, "Véiste-vos onques si bel ?", "Véistes-vos onques si bel ?"],
  [2, 80, "Dame Hersent, comment qu’il prenge,", "Dame Hersent, conment qu’il prenge,"],
  [2, 80, "Et vos, sire Tybert li Chaz.", "Et vos, sire Tyberz li Chaz."],
  [2, 80, "Vos m’eschapates par engin.", "Vos m’eschapastes par engin."],
  [2, 84, "Mès ne la porent enpirer", "Mès ne la porent enpirier"],
  [2, 116, "Ne parla guere hautement,", "Ne parla gueres hautement,"],
  [2, 135, "Se par ce sont mi fil bastart,", "Se por ce sont mi fil bastart,"],
  [2, 150, "Si a comnencié à chanter", "Si a conmencié à chanter"],
  [2, 153, "L’Arche-preste conmence à poire,", "L’Arche-prestre conmence à poire,"],
  [2, 171, "Que bien voi qu’aidier ne le puet,", "Que bien voi qu’aidier ne se puet,"],
  [2, 184, "Se nus m’en voloit entrependre :", "Se nus m’en voloit entreprendre :"],
  [2, 184, "Noble conmande que il die,", "Nobles conmande que il die,"],
  [2, 187, "Donques seroie plus qu’erites :", "Donc seroie-je plus qu’erites :"],
  [2, 187, "Que fous fui quant m’en entremis,", "Que fous fui qant m’en entremis,"],
  [2, 318, "Mès onc por ce plus tast n’en vint,", "Mès onc por ce plus tost n’en vint,"],
  [2, 325, "Et li Rois par le hu se lieve.", "Et li Rois por le hu se lieve."],
  [2, 97, "Au Roi vienent à granz c1amors", "Au Roi vienent à granz clamors"],
  [2, 315, "Si que qant à 1’ostel retorne", "Si que qant à l’ostel retorne"],
  [2, 343, "Savent à blasmer se conmence", "Sovent à blasmer se conmence"],
  [2, 350, "Et li traistres si me dist", "Et li traïstres si me dist"],
  [3, 27, "Se droit alat par ce païs.", "Se droit alast par ce païs."],
  [3, 34, "Par tot l’or qu’éust en Pavie", "Por tot l’or qu’éust en Pavie"],
  [3, 41, "Que recovrer morlel gaaing.", "Que recovrer mortel gaaing."],
  [3, 78, "Que vos daignier à moi parler.", "Que vos daigniez à moi parler."],
  [3, 82, "Voldriez-vos toz jous soner ?", "Voldriez-vos toz jors soner ?"],
  [3, 129, "Par amor Deu et Seint Richier,", "Por amor Deu et Seint Richier,"],
  [3, 131, "Qu’Ysengin i lessa le pié.", "Qu’Ysengrin i lessa le pié."],
  [3, 133, "Si se mist tantot el troton,", "Si se mist tantost el troton,"],
  [3, 138, "N’i a as granment atendu,", "N’i a pas granment atendu,"],
  [3, 155, "Vers lui est venuz maintenant,", "Vers lui est venuz meintenant,"],
  [3, 185, "Qui estes mes comperes doz,", "Qui estes mes conperes doz,"],
  [3, 217, "Par foi, fait Morout, volontiers.", "Par foi, fait Morout, volentiers."],
  [3, 232, "Ysengrin, si li a baillé,", "Ysengrin, si li a baillié,"],
  [3, 331, "Or di ayant, mar es bailliz,", "Or di avant, mar es bailliz,"],
  [3, 336, "Sitost con Renart l’aparcut,", "Sitost con Renart l’aparçut,"],
  [3, 390, "Où Renart jut sans nul delit", "Où Renart jut sanz nul delit"],
];

/** The heading over the first branch, the title of the whole ("ROMAN du Renart."), left out. */
const ROMAN = "du Renart.";
/** The lines that close the tomes, left out. */
const CLOSINGS = ["FIN DU TOME PREMIER.", "FIN DU TOME SECOND.", "FIN DU ROMAN DU RENART."];
/** How many line numbers the margins have. */
const LINE_NUMBERS = 3048;
/** U+E030 (private use): set at the start of a line the print indents (a verse paragraph's first), and taken out again. */
const INDENT = "\uE030";
/** The stray "0" of branch 30, between the poem of one page and the next page's marker. */
const STRAY = '</div>\n0&#32;<span><span class="pagenum ws-pagenum" id="56"';
/** A line number in the margin. */
const LINE_NUMBER = /<span style="visibility:hidden"><span class="OptionText" title="Vers numérotés"><span class="memo" style="visibility:visible"><\/span><span style="position:absolute;margin-left:0"><span style="position:relative;left:-4em;font-size:smaller;color:#888888">(\d+) ?<\/span><\/span><\/span><\/span>/g;

/** The pages' HTML, ready to read (see the header), with the corrections taken counted in `met` and line numbers in `count`. */
function prepared(html, { met, count }) {
  let out = html.replace(/<span class="coquille" title="([^"]*)">([^<]*)<\/span>/g, (_, print, read) => {
    const [p, r] = [decodeEntities(print), decodeEntities(read)];
    const k = CORRECTIONS.findIndex(([a, b], i) => a === p && b === r && !met.has(i));
    if (k < 0) throw new Error(`${ID}: the transcription corrects "${p}" to "${r}", which the module has not decided (or decided once only)`);
    met.add(k);
    return read;
  });
  out = out.replace(STRAY, () => {
    count.strays += 1;
    return '</div>\n&#32;<span><span class="pagenum ws-pagenum" id="56"';
  });
  out = out.replace(LINE_NUMBER, () => {
    count.lines += 1;
    return "";
  });
  // A dot of the rows the print sets for a gap, each with its space.
  out = out.replace(/<span style="padding-right:0\.(?:3emem|8em);">\.<\/span>/g, ". ");
  // A line the print indents, the first of a verse paragraph.
  out = out.replace(/<span class="mw-poem-indented" style="display: inline-block; margin-inline-start: [12]em;">/g, `$&${INDENT}`);
  if (/OptionText|class="coquille"|padding-right:0\.[38]/.test(out)) throw new Error(`${ID}: a mark the module does not read`);
  return out;
}

/** Replaces `from` by `to` in exactly one line of `lines`, or throws. */
function fixLine(lines, from, to) {
  const at = lines.flatMap((line, i) => (line.replace(INDENT, "") === from ? [i] : []));
  if (at.length !== 1) throw new Error(`${ID}: the line "${from}" is found ${at.length} times`);
  lines[at[0]] = lines[at[0]].startsWith(INDENT) ? INDENT + to : to;
}

/**
 * The branches [{ label, lines, starts }]: each line French-spaced, `starts` the indexes of the lines the print indents,
 * from the rendered branch pages in the order of PAGES (see the header). Throws on anything it does not expect.
 */
export function branchesOf(pages) {
  if (pages.length !== PAGES.length) throw new Error(`${ID}: ${pages.length} pages, not ${PAGES.length}`);
  const met = new Set();
  const count = { lines: 0, strays: 0, colons: 0 };
  const read = pages.map((page) => renderedText(prepared(page.html, { met, count })));
  if (met.size !== CORRECTIONS.length) throw new Error(`${ID}: ${met.size} of the ${CORRECTIONS.length} corrections met`);
  if (count.lines !== LINE_NUMBERS) throw new Error(`${ID}: ${count.lines} line numbers, not ${LINE_NUMBERS}`);
  if (count.strays !== 1) throw new Error(`${ID}: ${count.strays} stray figures, not 1`);
  const branches = read.map(({ headings, paragraphs, missingPages }, p) => {
    const what = `${ID}: ${pageTitle(PAGES[p])}`;
    if (missingPages.length) throw new Error(`${what} lacks ${missingPages.join(", ")}`);
    const titles = headings.map(({ title }) => title);
    if (p === 0 ? titles[0] !== ROMAN || titles.length !== 2 : titles.length !== 1) throw new Error(`${what}: headings ${titles.join(" / ")}`);
    if (headings.some(({ index }) => index !== 0)) throw new Error(`${what}: text before the heading`);
    const lines = [];
    for (const paragraph of paragraphs) {
      if (typeof paragraph !== "string") throw new Error(`${what}: a scene break`);
      lines.push(...paragraph.split("\n").filter((line) => !CLOSINGS.includes(line)).map((line) => line.replace(/^:+/, () => ((count.colons += 1), INDENT))));
    }
    return { label: titles.at(-1).replace(/\.$/, ""), lines };
  });
  if (count.colons !== 2) throw new Error(`${ID}: ${count.colons} lines open with a wiki indent, not 2`);
  pinned(branches.map(({ label, lines }) => [label, lines]), LINES_SHA256, `${ID}: the Wikisource pages`);
  for (const [, , from, to] of ERRATA) {
    const found = branches.filter(({ lines }) => lines.some((line) => line.replace(INDENT, "") === from));
    if (found.length !== 1) throw new Error(`${ID}: the line "${from}" is found in ${found.length} branches`);
    fixLine(found[0].lines, from, to);
  }
  return branches.map(({ label, lines }) => {
    const starts = new Set(lines.flatMap((line, i) => (line.startsWith(INDENT) ? [i] : [])));
    const clean = lines.map((line) => line.replace(INDENT, "").trim());
    for (const line of clean) if (/[\uE000-\uF8FF]/.test(line) || !line.trim()) throw new Error(`${ID}: ${label}: a line "${line}"`);
    return { label, lines: clean.map(frenchSpacing), starts };
  });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Romance of Reynard the Fox",
  language: "fr",
  author: "Anonyme",
  category: "plays-epics",
  yearLabel: "c. 1175–1250 / 1826",
  description:
    "Les trente-deux branches en ancien français publiées par Méon, où Renart le goupil dupe Ysengrin le loup, Chantecler le coq, Tibert le chat et Brun l'ours, comparaît à la cour du roi Noble et se joue de tous jusqu'à sa mort feinte.",
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const [, ...pages] = await wsRenderedPages(helpers, [[ROOT[1], ROOT[0]], ...PAGES.map((page) => [page[2], pageTitle(page)])]);
        await checkQuality(helpers, [...new Set(pages.flatMap((page) => scanPages(page.html)))], { what: ID, name: `${ID}-quality` });
        return pages;
      },
      units: (pages) => {
        const units = branchesOf(pages).flatMap(({ label, lines, starts }) => laisseUnits(label, lines, { what: ID, starts }));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

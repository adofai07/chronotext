// Le Tour du monde en quatre-vingts jours, Jules Verne (Paris, J. Hetzel, 1873; first published in Le Temps, 1872).
//
// Source: Project Gutenberg #46541 (https://www.gutenberg.org/ebooks/46541, released 2 August 2014, updated 2024,
// produced by Claudine Corbasson, Hans Pieterse and the Online Distributed Proofreading Team from page images of
// The Internet Archive's Canadian Libraries), the file fetchText caches as .cache/gutenberg/46541.txt, pinned by its
// SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). It transcribes Hetzel's large illustrated edition
// ("Les Voyages extraordinaires couronnés par l'Académie", drawings by de Neuville and L. Benett, printed by
// Gauthier-Villars), which names no year. Edition: Hetzel's illustrated edition came after the small-format first
// edition of 1873 and is the last text published in Verne's lifetime, the closest to his final text; a validated
// fr.wikisource transcription of the 1873 small-format edition exists, but one pinned download of the later text
// is taken. The transcribers mended the obvious misprints (their list follows the text) and kept the printing's
// spelling (complétement, très-sérieusement, Shéridan, roi-poëte).
//
// Cleaning: everything before chapter I (the transcribers' note to the reader, the title pages, the portrait of Phileas
// Fogg) and after the closing "FIN" (the map, the table of contents, the printer's line and the transcribers' list of
// corrections) goes, and so does every [Illustration: …] caption. Verne's one footnote, on the salaries of the Indian
// civil service in chapter IX ("Le traitement des fonctionnaires civils…"), goes with its call, as the catalog leaves
// out footnotes. Typography only: the transcribers' _underscores_ for italics go; French spacing is set at load
// (frenchSpacing: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0 after
// one that opens a line or follows punctuation), paragraph by paragraph and line by line, in place of the
// transcription's unspaced marks and of the dashes it runs together with the words on either side. The telegram Fix
// sends from Suez in chapter V is printed in the old way, each of its paragraphs reopening the quotation with «; those
// three marks become the » that carries a quotation on (the guillemet de suite), as French sets it now and as the
// corpus reads it; so do the paragraphs of Fogg's notebook in chapter VII. Two quotations are put right (ERRATA):
// Fogg's last speech at the whist table ends on the "mal donne" it quotes, the print closing both with one mark, as it
// then did, and the second is put in; and his question to Speedy in chapter XXXIII, which the next two lines carry on,
// loses the closing mark the transcription gives it and the fr.wikisource text of the 1873 edition does not.
//
// Set apart, on lines of their own as on the page: the Morning-Chronicle's itinerary in chapter III (each stage a
// line, its columns one space apart, the first stage's two lines one; the rule over the total, a printer's line, goes;
// the ditto marks "——" for "jours" stay), the telegram of chapter V (each paragraph a line), Batulcar's poster in
// chapter XXII (each line), and the two dates of Fogg's itinerary in chapter XXXIII. The line before each of them ends
// there, and the text after starts a new line. So do the nine entries of Fogg's notebook in chapter VII, which the
// transcription sets flush as paragraphs of a line each. The roi-poëte's praise of Aouda in chapter XIV, an indented quotation
// in prose, is a paragraph like the others.
//
// Sections: the thirty-seven chapters, each by its number and its title, in the words of the heading set in capitals
// over the chapter and the sentence case of the table of contents ("Chapitre I. Dans lequel Phileas Fogg et
// Passepartout s'acceptent réciproquement…"); the module checks each title against its heading. The two differ once,
// in chapter XXXV, where the heading's "lui donne" is followed rather than the table's "lui a donné".
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per chapter, which groups as groupProse does after
// cutting each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short
// for a passage of its own joins a neighbour (groupProse's `fragments`). Where such a cut falls inside a quotation, the
// marks groupCut adds are given the narrow no-break spaces French sets inside « » (frenchMarks), and each unit
// records those at its start and end as `opens` and `closes` (see joinUnits in scripts/lib/repeats.mjs). A quotation
// inside another is kept whole in its passage, since groupProse closes and reopens only the outer one. Nothing of the novel
// is left out: the module throws if anything would be, and checks that every letter of each chapter arrives.

import { keepMarks, quoteDepthAfter } from "../../lib/chunker.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";

const ID = "le-tour-du-monde-en-quatre-vingts-jours";
const GUTENBERG = 46541;
const SHA256 = "98484bd1e61bae8f4b833552d6486057432d10b1a3319739344163210fbc3166";
const TITLE = "Le Tour du monde en quatre-vingts jours";

/**
 * The chapters' titles, in the table of contents' sentence case and in the words of the heading over each chapter,
 * set in capitals, which the module checks them against.
 */
export const TITLES = [
  "Dans lequel Phileas Fogg et Passepartout s'acceptent réciproquement, l'un comme maître, l'autre comme domestique",
  "Où Passepartout est convaincu qu'il a enfin trouvé son idéal",
  "Où s'engage une conversation qui pourra coûter cher à Phileas Fogg",
  "Dans lequel Phileas Fogg stupéfie Passepartout, son domestique",
  "Dans lequel une nouvelle valeur apparaît sur la place de Londres",
  "Dans lequel l'agent Fix montre une impatience bien légitime",
  "Qui témoigne une fois de plus de l'inutilité des passe-ports en matière de police",
  "Dans lequel Passepartout parle un peu plus peut-être qu'il ne conviendrait",
  "Où la mer Rouge et la mer des Indes se montrent propices aux desseins de Phileas Fogg",
  "Où Passepartout est trop heureux d'en être quitte en perdant sa chaussure",
  "Où Phileas Fogg achète une monture à un prix fabuleux",
  "Où Phileas Fogg et ses compagnons s'aventurent à travers les forêts de l'Inde, et ce qui s'ensuit",
  "Dans lequel Passepartout prouve une fois de plus que la fortune sourit aux audacieux",
  "Dans lequel Phileas Fogg descend toute l'admirable vallée du Gange sans même songer à la voir",
  "Où le sac aux bank-notes s'allége encore de quelques milliers de livres",
  "Où Fix n'a pas l'air de connaître du tout les choses dont on lui parle",
  "Où il est question de choses et d'autres pendant la traversée de Singapore à Hong-Kong",
  "Dans lequel Phileas Fogg, Passepartout, Fix, chacun de son côté, va à ses affaires",
  "Où Passepartout prend un trop vif intérêt à son maître, et ce qui s'ensuit",
  "Dans lequel Fix entre directement en relation avec Phileas Fogg",
  "Où le patron de la Tankadère risque fort de perdre une prime de deux cents livres",
  "Où Passepartout voit bien que, même aux antipodes, il est prudent d'avoir quelque argent dans sa poche",
  "Dans lequel le nez de Passepartout s'allonge démesurément",
  "Pendant lequel s'accomplit la traversée de l'océan Pacifique",
  "Où l'on donne un léger aperçu de San-Francisco, un jour de meeting",
  "Dans lequel on prend le train express du chemin de fer du Pacifique",
  "Dans lequel Passepartout suit, avec une vitesse de vingt milles à l'heure, un cours d'histoire mormone",
  "Dans lequel Passepartout ne put parvenir à faire entendre le langage de la raison",
  "Où il sera fait le récit d'incidents divers qui ne se rencontrent que sur les rail-roads de l'Union",
  "Dans lequel Phileas Fogg fait tout simplement son devoir",
  "Dans lequel l'inspecteur Fix prend très-sérieusement les intérêts de Phileas Fogg",
  "Dans lequel Phileas Fogg engage une lutte directe contre la mauvaise chance",
  "Où Phileas Fogg se montre à la hauteur des circonstances",
  "Qui procure à Passepartout l'occasion de faire un jeu de mots atroce, mais peut-être inédit",
  // The table of contents has "lui a donné"; the heading over the chapter, followed here, "lui donne".
  "Dans lequel Passepartout ne se fait pas répéter deux fois l'ordre que son maître lui donne",
  "Dans lequel Phileas Fogg fait de nouveau prime sur le marché",
  "Dans lequel il est prouvé que Phileas Fogg n'a rien gagné à faire ce tour du monde, si ce n'est le bonheur",
];

/** Verne's one footnote (chapter IX): its number, and the start of its text. */
const NOTES = [[1, "Le traitement des fonctionnaires civils"]];

/**
 * The runs of indented lines the novel sets apart, by their first line, and how each is read: `lines`, each line of
 * its own (a line indented deeper than the one before carries it on, columns one space apart, a line of dashes alone
 * a printer's rule that goes); `paragraphs`, each paragraph of the run a line, its wrapped lines joined; `prose`, one
 * paragraph of the text.
 */
const SET_APART = new Map([
  ["De Londres à Suez par le Mont-Cenis et Brindisi,", "lines"],
  ["«Suez à Londres.", "paragraphs"],
  ["«Sa luisante chevelure, régulièrement divisée en deux parts,", "prose"],
  ["TROUPE JAPONAISE ACROBATIQUE", "lines"],
  ["«21 décembre, samedi, Liverpool,»", "lines"],
  ["«80e jour, 11 h. 40 du matin,»", "lines"],
]);

/**
 * Runs of paragraphs set flush that the page gives a line each, by their first paragraph, and how many: Fogg's
 * notebook in chapter VII, read as a run set apart (`paragraphs`).
 */
const FLUSH_RUNS = new Map([["«Quitté Londres, mercredi 2 octobre, 8 heures 45 soir.", 9]]);

/**
 * How many paragraphs (or lines of a run set apart) reopen with « a quotation the paragraph before leaves open, as
 * the print sets a quotation of several paragraphs: the article, the letters and telegrams, Fogg's notebook. Each
 * becomes the guillemet de suite that carries the quotation on (carryQuotations).
 */
const REOPENED = 11;

/**
 * [as the transcription has it, as the text reads here], each found once in the novel: the quotation marks a
 * quotation's structure needs.
 */
const ERRATA = [
  // Fogg's last words in the dispute at the Reform-Club close the exchange and the "mal donne" he quotes with one
  // mark, as the 1873 edition does too, as French then did: the second is put in, so that each closes with its own.
  ["car il y a «mal donne.»", "car il y a «mal donne.»»"],
  // Fogg's question to Speedy opens a quotation the next two lines carry on, which the fr.wikisource transcription
  // of the 1873 edition does not close after it.
  ["«Maintenant ce navire m'appartient?»", "«Maintenant ce navire m'appartient?"],
];

/** Full stops that end no sentence here, besides French's own: the Mrs. of Mrs. Aouda. */
const ABBREVIATIONS = new Set(["mrs"]);

/**
 * U+2063 INVISIBLE SEPARATOR, at the end of a paragraph or a line that a line break follows on the page (before a run
 * set apart, between its lines, and after it): grouping joins the next paragraph after it with a space, and the two
 * become a line break. It keeps the sentence rules from seeing a sentence end there, so a run set apart stays whole
 * with the text that introduces it.
 */
const LINE = "\u2063";
/**
 * U+2060 WORD JOINER, between a sentence's end and the space after it inside a quotation that stands inside another,
 * while the text is grouped: groupProse closes and reopens only the outer quotation where a passage cuts it, so the one
 * inside is kept whole in its passage (the sentence rules see no sentence end there). Taken out again after grouping.
 */
const GLUE = "\u2060";
/** A passage that ends where the page breaks a line: LINE, and the » that closes a quotation it cuts, if any. */
const ENDS_LINE = /\u2063(\u202F»)?$/;

/** A text's letters and figures alone. */
const wordsOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** A heading or title folded for comparison: its letters alone, without accents, in capitals. */
const fold = (text) => wordsOf(text.normalize("NFD").replace(/\p{M}/gu, "")).toUpperCase();

/** The transcription's typography as the print's: no _underscores_ for italics. */
const typography = (text) => text.replaceAll("_", "");

/**
 * The novel's text from chapter I's numeral to the closing "FIN", without the illustrations' captions (each between
 * two paragraphs) and without the footnote and its call.
 */
export function novelText(body) {
  const start = body.search(/^I\n\nDANS LEQUEL PHILEAS FOGG/m);
  const end = body.search(/^FIN\n/m);
  if (start < 0 || end < start) throw new Error(`${ID}: the novel is not found between chapter I and "FIN"`);
  let text = body.slice(start, end);
  const captions = text.match(/\[Illustration[^\]]*\]/g) ?? [];
  text = text.replace(/\[Illustration[^\]]*\]/g, "");
  if (text.includes("[Illustration") || captions.length < 30) throw new Error(`${ID}: ${captions.length} illustrations`);
  for (const [number, opening] of NOTES) {
    const note = new RegExp(`\\n {2}\\[${number}\\] ${opening}[^\\n]*(?:\\n {2}\\S[^\\n]*)*\\n`);
    const call = new RegExp(`\\[${number}\\]`, "g");
    if (!note.test(text)) throw new Error(`${ID}: footnote ${number} not found`);
    text = text.replace(note, "\n");
    if ((text.match(call) ?? []).length !== 1) throw new Error(`${ID}: footnote ${number}'s call is not found once`);
    text = text.replace(call, "");
  }
  for (const [from, to] of ERRATA) {
    const at = text.indexOf(from);
    if (at < 0 || text.indexOf(from, at + 1) >= 0) throw new Error(`${ID}: erratum "${from}" is not found exactly once`);
    text = text.slice(0, at) + to + text.slice(at + from.length);
  }
  if (/[[\]*]/.test(text)) throw new Error(`${ID}: a mark of the transcription is left: "${text.match(/.{0,40}[[\]*].{0,40}/)[0]}"`);
  return text;
}

/** The text's paragraphs: runs of lines between blank lines, each as its lines. */
const blocksOf = (lines) => {
  const blocks = [];
  let block = [];
  for (const line of [...lines, ""]) {
    if (line.trim()) block.push(line);
    else if (block.length) {
      blocks.push(block);
      block = [];
    }
  }
  return blocks;
};

/** True when every line of a block is indented. */
const indented = (block) => block.every((line) => /^\s/.test(line));

/** The lines of a run set apart as `lines` read them (see SET_APART). */
function setLines(run) {
  const out = [];
  let indent = Infinity;
  for (const block of run) {
    for (const raw of block) {
      const depth = raw.search(/\S/);
      const line = raw.trim().replace(/\s{2,}/g, " ");
      // A line of dashes alone is the printer's rule over the itinerary's total.
      if (/^—+$/.test(line)) continue;
      // A line indented a little deeper carries the one before on (the first stage of the itinerary); the total,
      // set far to the right, is a line of its own.
      if (depth > indent && depth <= indent + 8 && out.length) out[out.length - 1] += ` ${line}`;
      else {
        out.push(line);
        indent = depth;
      }
    }
  }
  return out;
}

/**
 * One chapter's blocks as its paragraphs ({ text, apart }): the text's own, and the runs set apart as SET_APART reads
 * them (`apart`), French spacing set, and LINE where the page breaks a line.
 */
function paragraphsOf(blocks, section, seen) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const flush = FLUSH_RUNS.get(blocks[i][0].trim());
    if (flush) {
      seen.add(blocks[i][0].trim());
      const run = blocks.slice(i, i + flush);
      if (run.some(indented)) throw new Error(`${ID}: the run "${blocks[i][0]}" is not set flush`);
      i += flush - 1;
      if (out.length) out[out.length - 1].text += LINE;
      out.push({ text: run.map((block) => `${frenchSpacing(typography(block.map((line) => line.trim()).join(" ")))}${LINE}`).join(" "), apart: true });
      continue;
    }
    if (!indented(blocks[i])) {
      out.push({ text: frenchSpacing(typography(blocks[i].map((line) => line.trim()).join(" "))), apart: false });
      continue;
    }
    const run = [blocks[i]];
    while (i + 1 < blocks.length && indented(blocks[i + 1])) run.push(blocks[++i]);
    const first = run[0][0].trim();
    const mode = SET_APART.get(first);
    if (!mode) throw new Error(`${ID}: an indented run in ${section} that the module does not know: "${first}"`);
    seen.add(first);
    if (mode === "prose") {
      out.push({ text: frenchSpacing(typography(run.flat().map((line) => line.trim()).join(" "))), apart: false });
      continue;
    }
    const lines = mode === "lines" ? setLines(run) : run.map((block) => block.map((line) => line.trim()).join(" "));
    // The line before the run ends there, each line of the run ends a line, and so does the run.
    if (out.length) out[out.length - 1].text += LINE;
    out.push({ text: lines.map((line) => `${frenchSpacing(typography(line))}${LINE}`).join(" "), apart: true });
  }
  return out;
}

/**
 * A chapter's paragraphs with their quotations as the corpus reads them: a paragraph, or a line of a run set apart,
 * that reopens with « a quotation the one before leaves open carries it on with the guillemet de suite instead
 * (counted in `stats.reopened`), and every quotation opens and closes within the chapter. A paragraph of narration
 * inside an open quotation (where the print forgot a closing mark, or closed two with one; a run set apart may stand
 * inside one, as the itinerary does in Sullivan's speech), a closing mark with no quotation open, and a chapter that
 * ends inside one go to `stats.faults`. The sentences of a quotation inside another are glued together (GLUE).
 */
function carryQuotations(paragraphs, section, stats) {
  let depth = 0;
  const out = paragraphs.map(({ text: paragraph, apart }) =>
    paragraph
      .split(`${LINE} `)
      .map((line, i) => {
        let text = line;
        if (depth > 0 && text.startsWith("«\u202F")) {
          stats.reopened++;
          text = `»${text.slice(1)}`;
        } else if (depth > 0 && i === 0 && !apart && !/^[»—–]/.test(text)) stats.faults.push(`${section}: narration inside a quotation: "${text.slice(0, 60)}"`);
        let built = "";
        for (const [k, ch] of [...text].entries()) {
          if (ch === "«") depth++;
          else if (ch === "»" && !(k === 0 && depth > 0)) {
            if (depth === 0) stats.faults.push(`${section}: a closing mark with none open: "${text.slice(Math.max(0, k - 50), k + 1)}"`);
            depth = Math.max(0, depth - 1);
          }
          // Inside a quotation inside another, a sentence's end is glued to the next (see GLUE).
          built += ch === " " && depth >= 2 && /[.!?…][\u00A0\u202F]?[»”’)]*$/.test(built) ? `${GLUE} ` : ch;
        }
        return built;
      })
      .join(`${LINE} `),
  );
  if (depth !== 0) stats.faults.push(`${section}: ends inside a quotation`);
  return out;
}

/** The novel as [section, paragraphs] in reading order. */
export function sectionsOf(body) {
  const lines = novelText(body).split("\n");
  const chapters = [];
  for (const block of blocksOf(lines)) {
    const numeral = block.length === 1 && /^([IVXL]+)$/.exec(block[0]);
    if (numeral) {
      const number = romanToInt(numeral[1]);
      if (number !== chapters.length + 1) throw new Error(`${ID}: chapter ${numeral[1]} after ${chapters.length}`);
      chapters.push({ number, heading: null, blocks: [] });
    } else if (!chapters.length) throw new Error(`${ID}: text before chapter I`);
    else if (chapters.at(-1).heading === null) chapters.at(-1).heading = block.join(" ");
    else chapters.at(-1).blocks.push(block);
  }
  if (chapters.length !== TITLES.length) throw new Error(`${ID}: ${chapters.length} chapters`);
  const seen = new Set();
  const stats = { reopened: 0, faults: [] };
  const sections = chapters.map(({ number, heading, blocks }) => {
    const title = TITLES[number - 1];
    if (fold(heading) !== fold(title)) throw new Error(`${ID}: chapter ${number} is headed "${heading}", not "${title}"`);
    const section = `Chapitre ${numeral(number)}. ${frenchSpacing(title)}`;
    return [section, carryQuotations(paragraphsOf(blocks, section, seen), section, stats)];
  });
  for (const first of [...SET_APART.keys(), ...FLUSH_RUNS.keys()]) if (!seen.has(first)) throw new Error(`${ID}: the run set apart "${first}" is not found`);
  if (stats.faults.length) throw new Error(`${ID}: quotations out of order:\n${stats.faults.join("\n")}`);
  if (stats.reopened !== REOPENED) throw new Error(`${ID}: ${stats.reopened} quotations reopened with «, not ${REOPENED}`);
  return sections;
}

/** A number in Roman numerals. */
function numeral(number) {
  const digits = [[50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  let rest = number;
  for (const [value, letters] of digits) {
    while (rest >= value) {
      out += letters;
      rest -= value;
    }
  }
  return out;
}

/**
 * The marks groupCut adds where it cuts a sentence inside a quotation, with the narrow no-break space French sets
 * inside « »: it reopens the quotation with a bare « at the start of a passage (the passage's `opens`, which takes
 * the space too), and leaves the space of the » it took out before a piece that shares its passage with the piece
 * before.
 */
const frenchMarks = ({ text, opens, closes }) => ({
  text: text.replace(/^«(?!\u202F)/, "«\u202F").replace(/\u202F (?![;!?»])/g, " "),
  ...(opens ? { opens: opens === "«" ? "«\u202F" : opens } : {}),
  ...(closes ? { closes } : {}),
});

/**
 * One chapter's paragraphs as passages: each sentence longer than a card cut at its clauses and each fragment joined to
 * a neighbour; throws if groupProse would still leave anything out, or if a letter goes missing.
 */
function groupSection(paragraphs, helpers, section) {
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  const passages = groupCut(paragraphs, helpers, {
    quoteStyle: "frenchAngle",
    commas: true,
    fragments: "before",
    sentences: { abbreviations: ABBREVIATIONS },
    onDrop,
    marks: true,
  }).map(frenchMarks);
  const units = passages.map(({ text: passage, opens, closes }, i) => {
    // A passage that ends where the page breaks a line leaves the break to the next, which a merge puts back.
    const opensLine = i > 0 && ENDS_LINE.test(passages[i - 1].text);
    const text = passage.replace(ENDS_LINE, "$1").replaceAll(`${LINE} `, "\n").replaceAll(GLUE, "");
    if (text.includes(LINE)) throw new Error(`${ID}: a line mark is left in "${text.slice(0, 80)}…"`);
    // With the marks grouping added at its edges, for a merge (keepMarks).
    return { section, text, ...(opensLine ? { joinBefore: "\n" } : {}), ...keepMarks({ opens, closes }, text) };
  });
  if (wordsOf(units.map((unit) => unit.text).join(" ")) !== wordsOf(paragraphs.join(" "))) throw new Error(`${ID}: the passages of ${section} lose or change its text`);
  return units;
}

export default {
  id: ID,
  title: "Le Tour du monde en quatre-vingts jours",
  englishTitle: "Around the World in Eighty Days",
  language: "fr",
  author: "Jules Verne",
  category: "novels",
  yearLabel: "1873",
  description: "Du pari conclu au Reform-Club jusqu'au retour à Londres, le voyage de Phileas Fogg et de Passepartout autour du monde en quatre-vingts jours, poursuivis par l'inspecteur Fix.",
  books: [
    {
      title: TITLE,
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (body, helpers) => {
        const units = sectionsOf(body).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, section));
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

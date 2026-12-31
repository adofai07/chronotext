// De la Terre à la Lune (Paris, J. Hetzel, 1865; first published in the Journal des débats, 1865) and Autour de la
// Lune (Paris, J. Hetzel, 1870; first published in the Journal des débats, 1869), Jules Verne: one work in two books,
// the second continuing the first.
//
// Sources: Project Gutenberg #38674, De la Terre à la Lune, trajet direct en 97 heures 20 minutes
// (https://www.gutenberg.org/ebooks/38674, released 23 January 2012, updated 2021, produced by Claudine Corbasson and
// the Online Distributed Proofreading Team), and #46111, Autour de la Lune (https://www.gutenberg.org/ebooks/46111,
// released 26 June 2014, updated 2024, produced by Claudine Corbasson, Hans Pieterse and the Online Distributed
// Proofreading Team), the files fetchText caches as .cache/gutenberg/38674.txt and 46111.txt, each pinned by its SHA-256
// (gutenbergText in scripts/lib/sources/gutenberg.mjs), both from page images of The Internet Archive's Canadian
// Libraries. The first transcribes Hetzel's illustrated edition with Henri de Montaut's 41 drawings and map, the second
// Hetzel's illustrated edition with Émile Bayard's and Alphonse de Neuville's 44 drawings, both printed by
// Gauthier-Villars and naming no year. Edition: Hetzel's illustrated editions, the last forms of the two texts in
// Verne's lifetime; fr.wikisource has validated transcriptions of their 1868 and 1872 printings, and one pinned download
// of each is taken. The transcribers mended the obvious misprints (their lists follow the texts) and kept the
// printing's spelling (très-influent, complétement, poëte, dénoûment); the first writes the Compagnie of "J. Hetzel et
// Cie" as Cie, where the print sets the e above the C.
//
// Cleaning: in each book, everything before its first chapter (the transcribers' note, the title pages) and from its
// last line on (the closing "FIN DE LA TERRE A LA LUNE." or "FIN", the table of chapters, the printer's line and the
// transcribers' list of corrections) goes, and so does every [Illustration: …] caption. Verne's footnotes (95 in the
// first book, 4 in the second) go with their calls, and so does the NOTA he sets as a note at the end of chapter IX of
// the first, signed "J. V." (that the collodion was found by Louis Ménard), as the catalog leaves out footnotes.
// Typography only: the transcribers' _underscores_ for italics go and their "--" is the dash the print sets (—); where
// the first book's .txt writes "oe" for the ligature (coeur, oeil, manoeuvre, Phoebé), the ebook's HTML, pinned by its
// SHA-256, gives œ, and the module takes each word as the HTML spells it (restoreLigatures); French spacing is set at
// load (frenchSpacing: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a dash, U+00A0
// after one that opens a line or follows punctuation), paragraph by paragraph and line by line, in place of the
// transcription's unspaced marks and of the dashes it runs together with the words on either side. The π that Maston
// writes in chapter VII of the first book, which the transcription spells "[Grec: p]", is the letter, as the ebook's
// HTML has it. The two formulas Barbicane writes in chapter IV of the second book, which the transcription types in a
// notation of its own ("1/2(v^2 - v_{o}^2) = gr{r/x - …}"), are set as text with the print's superscripts, subscript
// zero and minus signs, as the ebook's images of them show, and square brackets for its braces, which no passage may
// keep ("1/2 (v² − v₀²) = gr [r/x − 1 + …]"). The print sets a quotation of several paragraphs in the old way, each
// paragraph reopening it with « (the Gun-Club's circular, the letters of the Observatory of Cambridge, the telegram,
// Maston's and Ardan's speeches): those marks become the » that carries a quotation on (the guillemet de suite), as
// French sets it now and as the corpus reads it (REOPENED counts them in each book). Where the print's marks leave a
// quotation open or close one twice, they are put right (ERRATA): by the fr.wikisource text of the first printing where
// it reads otherwise, else, where the print closes a speech with the mark of a quotation it ends on, as it then did, by
// putting in the speech's own.
//
// Set apart, on lines of their own as on the page (the line before each ends there, and the text after starts a new
// line): in the first book, the Gun-Club's circular in chapter II, the letter of the Observatory of Cambridge in
// chapter IV, Nicholl's five wagers and Barbicane's answer in chapter X, the account of the subscriptions in chapter
// XII (the rule over its total, a printer's line, goes), Ardan's telegram in chapter XVII and the note from
// Long's-Peak in chapter XXVIII, each paragraph and line a line of its own, columns one space apart; in the second, the
// two formulas, and the table of the Moon's mountain chains in chapter XII, each chain a line, columns one space apart
// and the print's ditto dashes kept.
//
// Sections: each book's chapters, each by its number and its title, in the words of the heading set in capitals over
// the chapter and the sentence case of the table of chapters ("Chapitre I. Le Gun-Club"; the second book opens with
// its "Chapitre préliminaire. Qui résume la première partie de cet ouvrage, pour servir de préface à la seconde"); the
// module checks each title against its heading. The heading of chapter III of the first book reads "Effet" where the
// table has "Effets", and the heading is followed.
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per chapter, which groups as groupProse does after
// cutting each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short
// for a passage of its own joins a neighbour (groupProse's `fragments`). Where such a cut falls inside a quotation, the
// marks groupCut adds are given the narrow no-break spaces French sets inside « » (frenchMarks), and each unit
// records those at its start and end as `opens` and `closes` (see joinUnits in scripts/lib/repeats.mjs). A quotation
// inside another is kept whole in its passage, since groupProse closes and reopens only the outer one. A letter set apart
// may be cut between its paragraphs; any other run set apart stays whole. Nothing of the novels is left out: the module
// throws if anything would be, and checks that every letter of each chapter arrives.

import { keepMarks } from "../../lib/chunker.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";
import { pinned } from "../../lib/sources/pin.mjs";

const ID = "de-la-terre-a-la-lune";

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

/**
 * Each book: its Gutenberg file and pin; where its text starts and ends; its chapters' titles, in the table of
 * chapters' sentence case and in the words of the heading over each chapter, set in capitals, which the module checks
 * them against (the second book's first is its "Chapitre préliminaire"); its footnotes; the runs of indented lines it
 * sets apart, by their first line, and how each is read (`lines`, each line of its own, a rule of dashes alone dropped;
 * `blocks`, each paragraph of the run a line, in one paragraph of the text, which stays whole; `letter`, each paragraph
 * a line and a paragraph of its own, which a passage may end after; `formula`, a line the module sets as text; `note`,
 * an author's note left out); the transcription's notation of a formula and the text it is set as; how many
 * paragraphs reopen with « a quotation the one before leaves open; the transcription's notation for a character it
 * spells out, and the character; and the errata.
 */
export const BOOKS = [
  {
    title: "De la Terre à la Lune",
    gutenberg: 38674,
    sha256: "d439aeb99c3227f569210ec8d8cc456229a638c5b0ebe2a1e1474d6b2860019f",
    // The ebook's HTML, for the ligature the .txt writes as "oe".
    html: {
      url: "https://gutenberg.pglaf.org/cache/epub/38674/pg38674-images.html",
      name: "fr/gutenberg/pg38674-images.html",
      sha256: "23913d3a3c81e6183f73df6eb6294ea97fce273a922bd2582920730115e3a2c4",
      // How many words of the novel take œ from it.
      restored: 73,
    },
    start: /^CHAPITRE PREMIER\n\nLE GUN-CLUB\.$/m,
    end: /^_FIN DE LA TERRE A LA LUNE\._$/m,
    preliminary: false,
    titles: [
      "Le Gun-Club",
      "Communication du président Barbicane",
      "Effet de la communication Barbicane",
      "Réponse de l'Observatoire de Cambridge",
      "Le roman de la Lune",
      "Ce qu'il n'est pas possible d'ignorer et ce qu'il n'est plus permis de croire dans les États-Unis",
      "L'hymne du boulet",
      "Histoire du canon",
      "La question des poudres",
      "Un ennemi sur vingt-cinq millions d'amis",
      "Floride et Texas",
      "Urbi et Orbi",
      "Stone's-Hill",
      "Pioche et truelle",
      "La fête de la fonte",
      "La Columbiad",
      "Une dépêche télégraphique",
      "Le passager de l'Atlanta",
      "Un meeting",
      "Attaque et riposte",
      "Comment un Français arrange une affaire",
      "Le nouveau citoyen des États-Unis",
      "Le wagon-projectile",
      "Le télescope des montagnes Rocheuses",
      "Derniers détails",
      "Feu!",
      "Temps couvert",
      "Un nouvel astre",
    ],
    notes: 95,
    setApart: new Map([
      ["Baltimore, 3 octobre.", "blocks"],
      ["_Le Directeur de l'Observatoire de Cambridge au Président du Gun-Club, à", "letter"],
      ["NOTA.--Dans cette discussion, le président Barbicane revendique pour", "note"],
      ["1º Que les fonds nécessaires à l'entreprise", "blocks"],
      ["«Baltimore, 18 octobre.", "blocks"],
      ["Souscription des États-Unis                4,000,000 dollars.", "lines"],
      ["«FRANCE, PARIS.", "blocks"],
      ["«Long's-Peak, 12 décembre.", "letter"],
    ]),
    formulas: new Map(),
    // The Greek letter the transcription spells out in brackets, as the ebook's HTML gives it.
    notation: [["[Grec: p]", "π"]],
    reopened: 49,
    errata: [
      // Ardan's maxim at the meeting closes before the cheers, as in the 1868 printing.
      ["pénétrera tous: «La distance est un vain mot, la distance n'existe pas!\n\n--Bien dit!", "pénétrera tous: «La distance est un vain mot, la distance n'existe pas!»\n\n--Bien dit!"],
      // Arago's answer, which Ardan quotes, ends his speech: the print closes both with one mark, as it then did, and
      // the second is put in.
      ["Plutarque:--«C'est peut-être parce que\nça n'est pas vrai!»", "Plutarque:--«C'est peut-être parce que\nça n'est pas vrai!»»"],
      // The cheers answer Ardan's speech, which is still open, as a line of the dialogue, as in the 1868 printing.
      ["«Hurrah! hurrah! pour Michel Ardan! s'écrièrent", "--Hurrah! hurrah! pour Michel Ardan! s'écrièrent"],
      // Ardan's wish to Nicholl closes at the end of the chapter, as in the 1868 printing.
      ["de ne pas rester en route!\n", "de ne pas rester en route!»\n"],
    ],
  },
  {
    title: "Autour de la Lune",
    gutenberg: 46111,
    sha256: "9e3a848f665c261aabf6bf321d0fadee6fb756ada89b5246dd480658ae378709",
    html: null,
    start: /^CHAPITRE PRÉLIMINAIRE\n\nQUI RÉSUME LA PREMIÈRE PARTIE DE CET OUVRAGE,$/m,
    end: /^FIN\n/m,
    preliminary: true,
    titles: [
      "Qui résume la première partie de cet ouvrage, pour servir de préface à la seconde",
      "De dix heures vingt à dix heures quarante-sept minutes du soir",
      "La première demi-heure",
      "Où l'on s'installe",
      "Un peu d'algèbre",
      "Les froids de l'espace",
      "Demandes et réponses",
      "Un moment d'ivresse",
      "A soixante-dix-huit mille cent quatorze lieues",
      "Conséquences d'une déviation",
      "Les observateurs de la Lune",
      "Fantaisie et Réalisme",
      "Détails orographiques",
      "Paysages lunaires",
      "La nuit de trois cent cinquante-quatre heures et demie",
      "Hyperbole ou Parabole",
      "L'hémisphère méridional",
      "Tycho",
      "Questions graves",
      "Lutte contre l'impossible",
      "Les sondages de la Susquehanna",
      "J.-T. Maston rappelé",
      "Le sauvetage",
      "Pour finir",
    ],
    notes: 4,
    setApart: new Map([
      ["1/2(v^2 - v_{o}^2) = gr{r/x - 1 + m'/m(r/(d - x) - r/(d - r))}", "formula"],
      ["v_{o}^2 = 2gr{1 - 10r/9d - 1/81(10r/d - r/(d - r))}", "formula"],
      ["Monts Dœrfel        84°   —     latitude S.    7603 mètres.", "lines"],
    ]),
    formulas: new Map([
      ["1/2(v^2 - v_{o}^2) = gr{r/x - 1 + m'/m(r/(d - x) - r/(d - r))}", "1/2 (v² − v₀²) = gr [r/x − 1 + m′/m (r/(d − x) − r/(d − r))]"],
      ["v_{o}^2 = 2gr{1 - 10r/9d - 1/81(10r/d - r/(d - r))}", "v₀² = 2gr [1 − 10r/9d − 1/81 (10r/d − r/(d − r))]"],
    ]),
    notation: [],
    reopened: 0,
    errata: [
      // Barbicane's cry, which both printings leave open, closes before his companions' cheer opens its own.
      ["impénétrable obscurité qui s'amasse entre la Terre et nous!\n", "impénétrable obscurité qui s'amasse entre la Terre et nous!»\n"],
      // Toussenel's saying, which Ardan quotes, closes before Ardan calls Diane again, as in the 1872 printing.
      ["Toussenel: «Au commencement, Dieu créa l'homme, et, le\nvoyant si faible, il lui donna le chien! «Viens, Diane! viens ici!»", "Toussenel: «Au commencement, Dieu créa l'homme, et, le\nvoyant si faible, il lui donna le chien!» Viens, Diane! viens ici!»"],
      // The dialogue on algebra closes before Ardan's definition of addition, as in the 1872 printing.
      ["—C'est déjà beau! répondit Michel Ardan", "—C'est déjà beau!» répondit Michel Ardan"],
      // The name of the Sea of Nectar closes, as in the 1872 printing.
      ["C'est «la Mer du Nectar, avec", "C'est «la Mer du Nectar», avec"],
      // A dialogue whose first line the print closes before saying who speaks, and carries on with dashes to a closing
      // mark: the first mark goes, so that the quotation runs to that mark, as Verne's dialogues do.
      ["«Les chiens! Ce sont les chiens!» s'écria", "«Les chiens! Ce sont les chiens! s'écria"],
      ["«Avez-vous jamais vu la Lune?» demandait", "«Avez-vous jamais vu la Lune? demandait"],
      // The fall closes after Ardan's "Diable!", as in the 1872 printing, not after Barbicane's line before it.
      ["—Vers la Terre!» répondit Barbicane.", "—Vers la Terre! répondit Barbicane."],
      // Maston's discovery, the words he stresses, ends his speech: the print closes both with one mark, as it then
      // did, and the second is put in.
      ["par conséquent, «_il surnage!_»", "par conséquent, «_il surnage!_»»"],
    ],
  },
];

/** A text's letters and figures alone. */
const wordsOf = (text) => text.replace(/[^\p{L}\p{N}]/gu, "");
/** A heading or title folded for comparison: its letters alone, without accents, in capitals. */
const fold = (text) => wordsOf(text.normalize("NFD").replace(/\p{M}/gu, "")).toUpperCase();

/** The transcription's typography as the print's: no _underscores_ for italics, and the dash for its "--". */
const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—");

/** Replaces the one occurrence of `from` in `text`, or throws. */
function once(text, from, to, what) {
  const at = text.indexOf(from);
  if (at < 0 || text.indexOf(from, at + 1) >= 0) throw new Error(`${ID}: ${what} "${from}" is not found exactly once`);
  return text.slice(0, at) + to + text.slice(at + from.length);
}

/**
 * `text` with each word the .txt spells with "oe" spelt as the ebook's HTML spells it with œ: a word whose œ form
 * the HTML has and whose "oe" form it has not (moelle and Doerfel keep theirs). Throws for a word the HTML has both
 * ways, and unless `expected` words change.
 */
export function restoreLigatures(text, html, expected) {
  const words = new Set(decodeEntities(html.replace(/<[^>]+>/g, " ")).normalize("NFC").match(/[\p{L}]+/gu));
  let restored = 0;
  const out = text.replace(/[\p{L}]*[Oo][Ee][\p{L}]*/gu, (word) => {
    const ligature = word.replace(/oe/g, "œ").replace(/Oe/g, "Œ").replace(/OE/g, "Œ");
    if (!words.has(ligature)) return word;
    if (words.has(word)) throw new Error(`${ID}: the HTML spells "${word}" both ways`);
    restored++;
    return ligature;
  });
  if (restored !== expected) throw new Error(`${ID}: ${restored} words take œ from the HTML, not ${expected}`);
  return out;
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
/** A footnote's block: indented, opening with its number in brackets. */
const NOTE = /^\s+\[(\d+)\] /;

/**
 * One chapter's blocks as its paragraphs ({ text, apart }): the text's own, and the runs set apart as the book reads
 * them (`apart`), French spacing set, and LINE where the page breaks a line; the footnotes left out (their numbers
 * collected in `notes`).
 */
function paragraphsOf(book, blocks, section, seen, notes) {
  const out = [];
  const spaced = (text) => frenchSpacing(typography(text));
  const join = (block) => block.map((line) => line.trim()).join(" ");
  for (let i = 0; i < blocks.length; i++) {
    const note = NOTE.exec(blocks[i][0]);
    if (note) {
      if (Number(note[1]) !== notes.length + 1 || !indented(blocks[i])) throw new Error(`${ID}: footnote ${note[1]} in ${section}`);
      notes.push(Number(note[1]));
      continue;
    }
    if (!indented(blocks[i])) {
      out.push({ text: spaced(join(blocks[i])), apart: false });
      continue;
    }
    const run = [blocks[i]];
    while (i + 1 < blocks.length && indented(blocks[i + 1]) && !NOTE.test(blocks[i + 1][0])) run.push(blocks[++i]);
    const first = run[0][0].trim();
    const mode = book.setApart.get(first);
    if (!mode) throw new Error(`${ID}: an indented run in ${section} that the module does not know: "${first}"`);
    seen.add(first);
    if (mode === "note") continue;
    // The line before the run ends there, each line of the run ends a line, and so does the run.
    if (out.length) out[out.length - 1].text += LINE;
    if (mode === "letter") {
      for (const block of run) out.push({ text: `${spaced(join(block))}${LINE}`, apart: true });
      continue;
    }
    let lines;
    if (mode === "formula") {
      if (run.length !== 1 || run[0].length !== 1) throw new Error(`${ID}: the formula "${first}" is not a line of its own`);
      lines = [book.formulas.get(first)];
    } else if (mode === "lines") lines = run.flat().map((line) => line.trim().replace(/\s{2,}/g, " ")).filter((line) => !/^-+$/.test(line));
    else lines = run.map((block) => join(block).replace(/\s{2,}/g, " "));
    out.push({ text: lines.map((line) => `${spaced(line)}${LINE}`).join(" "), apart: true });
  }
  return out;
}

/**
 * A chapter's paragraphs with their quotations as the corpus reads them: a paragraph, or a line of a run set apart,
 * that reopens with « a quotation the one before leaves open carries it on with the guillemet de suite instead
 * (counted in `stats.reopened`), and every quotation opens and closes within the chapter. A paragraph of narration
 * inside an open quotation (where the print forgot a closing mark, or closed two with one; a run set apart may stand
 * inside one), a closing mark with no quotation open, and a chapter that ends inside one go to `stats.faults`. The
 * sentences of a quotation inside another are glued together (GLUE).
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

/** The ebook's HTML a book takes its ligatures from, pinned (null for a book whose .txt has them). */
export async function bookHtml(helpers, book) {
  if (!book.html) return null;
  return pinned(await helpers.fetchWeb(book.html.url, book.html.name), book.html.sha256, `${ID}: the HTML of Gutenberg #${book.gutenberg}`);
}

/**
 * Book `index` (0 or 1) as [section, paragraphs] in reading order, from its Gutenberg text without boilerplate and, for
 * the first book, the ebook's HTML.
 */
export function sectionsOf(index, body, html = null) {
  const book = BOOKS[index];
  const start = body.search(book.start);
  const end = body.search(book.end);
  if (start < 0 || end < start) throw new Error(`${ID}: ${book.title} is not found between its first chapter and its end`);
  let text = body.slice(start, end);
  const captions = text.match(/\[Illustration[^\]]*\]/g) ?? [];
  text = text.replace(/\[Illustration[^\]]*\]/g, "");
  if (text.includes("[Illustration") || captions.length < 30) throw new Error(`${ID}: ${captions.length} illustrations in ${book.title}`);
  for (const [from, to] of book.notation) text = once(text, from, to, "notation");
  for (const [from, to] of book.errata) text = once(text, from, to, "erratum");
  if (book.html) text = restoreLigatures(text, html, book.html.restored);
  const chapters = [];
  for (const block of blocksOf(text.split("\n"))) {
    const heading = block.length === 1 && /^CHAPITRE (PRÉLIMINAIRE|PREMIER|[IVXL]+)$/.exec(block[0]);
    if (heading) {
      const number = heading[1] === "PRÉLIMINAIRE" ? 0 : heading[1] === "PREMIER" ? 1 : romanToInt(heading[1]);
      if (number !== chapters.length + (book.preliminary ? 0 : 1)) throw new Error(`${ID}: chapter ${heading[1]} after ${chapters.length} in ${book.title}`);
      chapters.push({ number, heading: null, blocks: [] });
    } else if (!chapters.length) throw new Error(`${ID}: text before the first chapter of ${book.title}`);
    else if (chapters.at(-1).heading === null) chapters.at(-1).heading = block.join(" ");
    else chapters.at(-1).blocks.push(block);
  }
  if (chapters.length !== book.titles.length) throw new Error(`${ID}: ${chapters.length} chapters in ${book.title}`);
  const seen = new Set();
  const notes = [];
  const stats = { reopened: 0, faults: [] };
  const sections = chapters.map(({ number, heading, blocks }, i) => {
    const title = book.titles[i];
    if (fold(heading) !== fold(title)) throw new Error(`${ID}: chapter ${number} of ${book.title} is headed "${heading}", not "${title}"`);
    const section = `${number === 0 ? "Chapitre préliminaire" : `Chapitre ${numeral(number)}`}. ${frenchSpacing(title)}`;
    return [section, carryQuotations(paragraphsOf(book, blocks, section, seen, notes), section, stats)];
  });
  for (const first of book.setApart.keys()) if (!seen.has(first)) throw new Error(`${ID}: the run set apart "${first}" is not found in ${book.title}`);
  if (notes.length !== book.notes) throw new Error(`${ID}: ${notes.length} footnotes in ${book.title}`);
  const joined = sections.flatMap(([, paragraphs]) => paragraphs).join(" ");
  for (let n = 1; n <= book.notes; n++) {
    const calls = joined.split(`[${n}]`).length - 1;
    if (calls !== 1) throw new Error(`${ID}: footnote ${n} of ${book.title} is called ${calls} times`);
  }
  // The calls go with their notes.
  const out = sections.map(([section, paragraphs]) => [section, paragraphs.map((paragraph) => paragraph.replace(/\[\d+\]/g, ""))]);
  // The formulas set as text keep their brackets.
  const plain = [...book.formulas.values()].reduce((all, formula) => all.replace(formula, ""), out.flatMap(([, paragraphs]) => paragraphs).join(" "));
  if (/[[\]*^{}]|--/.test(plain)) throw new Error(`${ID}: a mark of the transcription is left in ${book.title}`);
  if (stats.faults.length) throw new Error(`${ID}: quotations out of order in ${book.title}:\n${stats.faults.join("\n")}`);
  if (stats.reopened !== book.reopened) throw new Error(`${ID}: ${stats.reopened} quotations reopened with « in ${book.title}, not ${book.reopened}`);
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
  const passages = groupCut(paragraphs, helpers, { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop, marks: true }).map(frenchMarks);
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
  title: "De la Terre à la Lune et Autour de la Lune",
  englishTitle: "From the Earth to the Moon and Around the Moon",
  language: "fr",
  author: "Jules Verne",
  category: "novels",
  yearLabel: "1865 / 1870",
  description: "Du projet du Gun-Club de Baltimore jusqu'au retour des trois voyageurs dans le Pacifique, le boulet tiré de Floride vers la Lune avec Barbicane, Nicholl et Michel Ardan à son bord.",
  books: BOOKS.map((book, index) => ({
    title: book.title,
    load: async (helpers) => ({ body: await gutenbergText(helpers, book.gutenberg, book.sha256), html: await bookHtml(helpers, book) }),
    units: ({ body, html }, helpers) => {
      const units = sectionsOf(index, body, html).flatMap(([section, paragraphs]) => groupSection(paragraphs, helpers, section));
      console.log(`${ID}: ${book.title}: ${units.length} passages`);
      return units;
    },
  })),
};

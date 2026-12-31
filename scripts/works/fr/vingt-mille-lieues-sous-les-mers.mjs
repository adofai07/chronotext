// Vingt mille lieues sous les mers, Jules Verne (Paris, J. Hetzel, 1869–1870, in two volumes; first published in the
// Magasin d'éducation et de récréation, 1869–1870).
//
// Source: Project Gutenberg #54873 (https://www.gutenberg.org/ebooks/54873, released 9 June 2017, updated 2024,
// produced by Claudine Corbasson, Hans Pieterse and the Online Distributed Proofreading Team), the file fetchText caches
// as .cache/gutenberg/54873.txt, pinned by its SHA-256 (gutenbergText in scripts/lib/sources/gutenberg.mjs). It
// transcribes Hetzel's large illustrated edition (Bibliothèque d'éducation et de récréation, "111 dessins par de
// Neuville et Riou gravés par Hildibrand"), which names no year; its line "Ouvrage couronné par l'Académie française"
// puts the printing in 1872 or later. Edition: a later printing of Hetzel's illustrated edition, the last form of the
// text in Verne's lifetime, so the closest to his final text; fr.wikisource has a validated transcription of the
// edition's 1870 printing, which differs from this one in a few words, and one pinned download of the later text is
// taken. The transcribers mended the obvious misprints (their list follows the text) and kept the printing's spelling
// (très-sérieux, cortége, poëte, Norvége).
//
// Cleaning: everything before chapter I (the transcribers' note, the title pages) and from "FIN DE LA SECONDE PARTIE."
// on (the table of contents, the printer's line, the transcribers' list of corrections) goes, and so do the line "FIN
// DE LA PREMIÈRE PARTIE.", the heading "DEUXIÈME PARTIE" (the parts are in the citations) and every [Illustration: …]
// caption, the map's among them. Verne's seven footnotes go with their calls (the sixth, signed "J. V.", with its
// signature), as the catalog leaves out footnotes. Typography only: the transcribers' _underscores_ for italics go;
// French spacing is set at load (frenchSpacing: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each
// side of a dash, U+00A0 after one that opens a line or follows punctuation), paragraph by paragraph and line by line,
// in place of the transcription's unspaced marks and of the dashes it runs together with the words on either side. The
// print sets a quotation of several paragraphs in the old way, each paragraph reopening it with « (Aronnax's article in
// chapter II, Hobson's letter, Nemo's account of the Nautilus, his note and his talk): those marks become the » that
// carries a quotation on (the guillemet de suite), as French sets it now and as the corpus reads it (REOPENED counts
// them). Where the print's marks leave a quotation open or close one twice, they are put right (ERRATA; so is a
// paragraph of Nemo's account of the battle of Vigo that the transcription breaks in the middle of a sentence): by the
// fr.wikisource text of the 1870 printing where it reads otherwise, else, where the print closes a speech with the mark
// of a quotation it ends on, as it then did, by putting in the speech's own.
//
// Set apart, on lines of their own as on the page: Hobson's letter in chapter II and Nemo's note in chapter XV of the
// first part (a new line at each paragraph and at each line the print opens with a guillemet: the address, the date,
// the greeting, the signature), the device on Nemo's tableware ("MOBILIS IN MOBILI" over its N), the name on the sunken
// ship's stern ("Florida, Sunderland."), the rhyme on the Red Sea's name, the line of Virgil on Carpathos and the word
// Nemo writes on the rock of Atlantis ("ATLANTIDE."). The line before each of them ends there, and the text after starts
// a new line. Maury's account of the Sargasso Sea, an indented quotation in prose, is a paragraph like the others.
//
// Sections: the two parts' forty-seven chapters, each by its part, its number and its title, in the words of the heading
// set in capitals over the chapter and the sentence case of the table of contents ("Première partie, chapitre I. Un
// écueil fuyant"); the module checks each title against its heading.
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per chapter, which groups as groupProse does after
// cutting each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short
// for a passage of its own joins a neighbour (groupProse's `fragments`). Where such a cut falls inside a quotation, the
// marks groupCut adds are given the narrow no-break spaces French sets inside « » (frenchMarks), and each unit
// records those at its start and end as `opens` and `closes` (see joinUnits in scripts/lib/repeats.mjs). A quotation
// inside another is kept whole in its passage, since groupProse closes and reopens only the outer one. Nothing of the novel
// is left out: the module throws if anything would be, and checks that every letter of each chapter arrives.

import { keepMarks } from "../../lib/chunker.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { romanToInt } from "../../lib/parsers.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";

const ID = "vingt-mille-lieues-sous-les-mers";
const GUTENBERG = 54873;
const SHA256 = "9a45746fc442d732d8385a0325bac3151275db8bcba0c9c5c2752d3503ce7fdf";
const TITLE = "Vingt mille lieues sous les mers";

/**
 * The two parts and their chapters' titles, in the table of contents' sentence case and in the words of the heading
 * over each chapter, set in capitals, which the module checks them against.
 */
export const PARTS = [
  [
    "Première partie",
    [
      "Un écueil fuyant",
      "Le pour et le contre",
      "Comme il plaira à Monsieur",
      "Ned Land",
      "A l'aventure!",
      "A toute vapeur",
      "Une baleine d'espèce inconnue",
      "Mobilis in mobile",
      "Les colères de Ned Land",
      "L'homme des eaux",
      "Le Nautilus",
      "Tout par l'électricité",
      "Quelques chiffres",
      "Le Fleuve-Noir",
      "Une invitation par lettre",
      "Promenade en plaine",
      "Une forêt sous-marine",
      "Quatre mille lieues sous le Pacifique",
      "Vanikoro",
      "Le détroit de Torrès",
      "Quelques jours à terre",
      "La foudre du capitaine Nemo",
      "Ægri somnia",
      "Le royaume du corail",
    ],
  ],
  [
    "Deuxième partie",
    [
      "L'Océan Indien",
      "Une nouvelle proposition du capitaine Nemo",
      "Une Perle de dix millions",
      "La Mer Rouge",
      "Arabian-Tunnel",
      "L'Archipel grec",
      "La Méditerranée en quarante-huit heures",
      "La Baie de Vigo",
      "Un Continent disparu",
      "Les Houillères sous-marines",
      "La Mer de Sargasses",
      "Cachalots et Baleines",
      "La Banquise",
      "Le Pôle Sud",
      // The table of contents ends it with a full stop, the heading with the question mark kept here.
      "Accident ou Incident?",
      "Faute d'air",
      "Du Cap Horn à l'Amazone",
      "Les Poulpes",
      "Le Gulf-Stream",
      "Par 47° 24′ de latitude et 17° 28′ de longitude",
      "Une Hécatombe",
      "Les dernières paroles du capitaine Nemo",
      "Conclusion",
    ],
  ],
];

/** How many footnotes Verne gives the novel, numbered through both parts. */
const NOTES = 7;
/** The signature under the sixth note, in a block of its own. */
const NOTE_SIGNATURE = "J. V.";

/**
 * The runs of indented lines the novel sets apart, by their first line, and how each is read: `lines`, each line of
 * its own; `guillemets`, a line at each paragraph and at each line the print opens with a guillemet, the wrapped lines
 * of a paragraph joined (a letter's address, date, greeting and signature); `prose`, one paragraph of the text.
 */
const SET_APART = new Map([
  ["«Monsieur Aronnax, professeur au Muséum de Paris,", "guillemets"],
  ["MOBILIS IN MOBILI", "lines"],
  ["«Monsieur le professeur Aronnax, à bord du _Nautilus_.", "guillemets"],
  ["_Florida, Sunderland._", "lines"],
  ["En signe de cette merveille,", "lines"],
  ["Est in Carpathio Neptuni gurgite vates", "lines"],
  ["ATLANTIDE.", "lines"],
  ["«L'explication qu'on en peut donner, dit-il, me semble résulter", "prose"],
]);

/**
 * How many paragraphs (or lines of a run set apart) reopen with « a quotation the paragraph before leaves open, as the
 * print sets a quotation of several paragraphs. Each becomes the guillemet de suite that carries the quotation on
 * (carryQuotations).
 */
const REOPENED = 32;

/**
 * [as the transcription has it, as the text reads here], each found once in the novel: the quotation marks a
 * quotation's structure needs (see the header).
 */
const ERRATA = [
  // Nemo's account of the battle of Vigo goes on in one paragraph, as in the 1870 printing: the transcription breaks it
  // in the middle of a sentence.
  ["l'argent ne lui manquait\npas,\n\nà la condition", "l'argent ne lui manquait\npas,\nà la condition"],
  // Farragut's order closes the dialogue: the 1870 printing sets no guillemet before it.
  ["—«Go ahead,» cria le commandant Farragut.", "—Go ahead,» cria le commandant Farragut."],
  // The helmsmen's cry that Conseil reports closes before his next line, as in the 1870 printing.
  ["sont brisés...\n", "sont brisés...»\n"],
  // Conseil's classification of the torpedo opens the exchange the next lines carry on, which closes after "En le
  // mangeant."; the mark that closes it after the classification is one too many.
  ["genre des\ntorpilles!»", "genre des\ntorpilles!"],
  // Ned Land's speech ends on "cela", and a later one on the second of the two sayings he sets against each other: the
  // print closes each speech with the mark of the quotation it ends on, as it then did, and the speech's own is put in.
  ["je n'ai\njamais tué de «cela».", "je n'ai\njamais tué de «cela».»"],
  ["parle au présent: «Nous sommes ici, et il faut en profiter.»", "parle au présent: «Nous sommes ici, et il faut en profiter.»»"],
];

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

/** Replaces the one occurrence of `from` in `text`, or throws. */
function once(text, from, to, what) {
  const at = text.indexOf(from);
  if (at < 0 || text.indexOf(from, at + 1) >= 0) throw new Error(`${ID}: ${what} "${from}" is not found exactly once`);
  return text.slice(0, at) + to + text.slice(at + from.length);
}

/**
 * The novel's text from chapter I to "FIN DE LA SECONDE PARTIE.", without the illustrations' captions (each between
 * two paragraphs), with the errata put right.
 */
export function novelText(body) {
  const start = body.search(/^CHAPITRE PREMIER\n\nUN ÉCUEIL FUYANT\.$/m);
  const end = body.search(/^FIN DE LA SECONDE PARTIE\.$/m);
  if (start < 0 || end < start) throw new Error(`${ID}: the novel is not found between chapter I and its end`);
  let text = body.slice(start, end);
  const captions = text.match(/\[Illustration[^\]]*\]/g) ?? [];
  text = text.replace(/\[Illustration[^\]]*\]/g, "");
  if (text.includes("[Illustration") || captions.length < 100) throw new Error(`${ID}: ${captions.length} illustrations`);
  for (const [from, to] of ERRATA) text = once(text, from, to, "erratum");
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

/** The lines of a run set apart, as its mode reads them (see SET_APART). */
function setLines(run, mode) {
  const out = [];
  for (const block of run) {
    block.forEach((raw, i) => {
      const line = raw.trim().replace(/\s{2,}/g, " ");
      if (mode === "guillemets" && i > 0 && !/^[«»]/.test(line)) out[out.length - 1] += ` ${line}`;
      else out.push(line);
    });
  }
  return out;
}

/**
 * One chapter's blocks as its paragraphs ({ text, apart }): the text's own, and the runs set apart as SET_APART reads
 * them (`apart`), French spacing set, and LINE where the page breaks a line; the footnotes left out.
 */
function paragraphsOf(blocks, section, seen, notes) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const note = /^\s+\[(\d+)\] /.exec(blocks[i][0]);
    if (note) {
      if (Number(note[1]) !== notes.length + 1 || !indented(blocks[i])) throw new Error(`${ID}: footnote ${note[1]} in ${section}`);
      notes.push(Number(note[1]));
      if (blocks[i + 1]?.length === 1 && blocks[i + 1][0].trim() === NOTE_SIGNATURE) i++;
      continue;
    }
    if (!indented(blocks[i])) {
      out.push({ text: frenchSpacing(typography(blocks[i].map((line) => line.trim()).join(" "))), apart: false });
      continue;
    }
    const run = [blocks[i]];
    while (i + 1 < blocks.length && indented(blocks[i + 1]) && !/^\s+\[\d+\] /.test(blocks[i + 1][0])) run.push(blocks[++i]);
    const first = run[0][0].trim();
    const mode = SET_APART.get(first);
    if (!mode) throw new Error(`${ID}: an indented run in ${section} that the module does not know: "${first}"`);
    seen.add(first);
    if (mode === "prose") {
      out.push({ text: frenchSpacing(typography(run.flat().map((line) => line.trim()).join(" "))), apart: false });
      continue;
    }
    // The line before the run ends there, each line of the run ends a line, and so does the run.
    if (out.length) out[out.length - 1].text += LINE;
    out.push({ text: setLines(run, mode).map((line) => `${frenchSpacing(typography(line))}${LINE}`).join(" "), apart: true });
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

/** The novel as [section, paragraphs] in reading order. */
export function sectionsOf(body) {
  const lines = novelText(body).split("\n");
  const chapters = [];
  let part = 0;
  for (const block of blocksOf(lines)) {
    const heading = block.length === 1 && /^CHAPITRE (PREMIER|[IVXL]+)$/.exec(block[0]);
    if (block.length === 1 && block[0] === "FIN DE LA PREMIÈRE PARTIE.") continue;
    if (block.length === 1 && block[0] === "DEUXIÈME PARTIE") {
      if (part !== 0 || chapters.length !== PARTS[0][1].length) throw new Error(`${ID}: the second part opens after ${chapters.length} chapters`);
      part = 1;
      continue;
    }
    if (heading) {
      const number = heading[1] === "PREMIER" ? 1 : romanToInt(heading[1]);
      const inPart = chapters.filter((chapter) => chapter.part === part).length;
      if (number !== inPart + 1) throw new Error(`${ID}: chapter ${heading[1]} after ${inPart} in part ${part + 1}`);
      chapters.push({ part, number, heading: null, blocks: [] });
    } else if (!chapters.length) throw new Error(`${ID}: text before chapter I`);
    else if (chapters.at(-1).heading === null) chapters.at(-1).heading = block.join(" ");
    else chapters.at(-1).blocks.push(block);
  }
  if (chapters.length !== PARTS[0][1].length + PARTS[1][1].length) throw new Error(`${ID}: ${chapters.length} chapters`);
  const seen = new Set();
  const notes = [];
  const stats = { reopened: 0, faults: [] };
  const sections = chapters.map(({ part: p, number, heading, blocks }) => {
    const [partName, titles] = PARTS[p];
    const title = titles[number - 1];
    if (fold(heading) !== fold(title)) throw new Error(`${ID}: chapter ${number} of part ${p + 1} is headed "${heading}", not "${title}"`);
    const section = `${partName}, chapitre ${numeral(number)}. ${frenchSpacing(title)}`;
    return [section, carryQuotations(paragraphsOf(blocks, section, seen, notes), section, stats)];
  });
  for (const first of SET_APART.keys()) if (!seen.has(first)) throw new Error(`${ID}: the run set apart "${first}" is not found`);
  if (notes.length !== NOTES) throw new Error(`${ID}: ${notes.length} footnotes`);
  for (let n = 1; n <= NOTES; n++) {
    const calls = sections.flatMap(([, paragraphs]) => paragraphs).join(" ").split(`[${n}]`).length - 1;
    if (calls !== 1) throw new Error(`${ID}: footnote ${n} is called ${calls} times`);
  }
  // The calls go with their notes.
  const out = sections.map(([section, paragraphs]) => [section, paragraphs.map((paragraph) => paragraph.replace(/\[\d\]/g, ""))]);
  if (/[[\]*]/.test(out.flatMap(([, paragraphs]) => paragraphs).join(" "))) throw new Error(`${ID}: a mark of the transcription is left`);
  if (stats.faults.length) throw new Error(`${ID}: quotations out of order:\n${stats.faults.join("\n")}`);
  if (stats.reopened !== REOPENED) throw new Error(`${ID}: ${stats.reopened} quotations reopened with «, not ${REOPENED}`);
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
  title: "Vingt mille lieues sous les mers",
  englishTitle: "Twenty Thousand Leagues Under the Seas",
  language: "fr",
  author: "Jules Verne",
  category: "novels",
  yearLabel: "1869–1870",
  description: "De la chasse au prétendu narwal jusqu'au Maelstrom, le professeur Aronnax, Conseil et Ned Land prisonniers du capitaine Nemo à bord du Nautilus, autour du monde sous les mers.",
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

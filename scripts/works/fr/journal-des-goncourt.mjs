// Journal des Goncourt: mémoires de la vie littéraire, Edmond and Jules de Goncourt (Paris, G. Charpentier, then G.
// Charpentier et E. Fasquelle, 1887–1896, nine volumes), the journal kept from 2 December 1851, in Jules's hand until
// his death in 1870 and in Edmond's after it, as Edmond published it in his lifetime.
//
// Source: Project Gutenberg #14799 (tome premier, 1851–1861), #14803 (tome deuxième, 1862–1865), #17123 (tome
// troisième, 1866–1870), #17238 (tome quatrième, 1870–1871), #17420 (tome cinquième, 1872–1877), #17505 (tome
// sixième, 1878–1884), #17746 (tome septième, 1885–1888), #17947 (tome huitième, 1889–1891) and #18055 (tome
// neuvième, 1892–1895), produced by Carlo Traverso, Mireille Harmelin and Distributed Proofreaders Europe from the
// images of the printing the Bibliothèque nationale de France makes available, the files fetchText caches as
// .cache/gutenberg/<id>.txt, each pinned by its SHA-256 (VOLUMES; gutenbergText in
// scripts/lib/sources/gutenberg.mjs). The title pages read "Journal des Goncourt, mémoires de la vie littéraire …
// Paris, G. Charpentier et Cie, éditeurs" (later "Bibliothèque Charpentier, G. Charpentier et E. Fasquelle"; 1887,
// 1888, 1888, 1890, 1891, 1892, 1894, 1895, 1896). Edition: the one Edmond made and published, leaving out what he
// thought could not be printed in his lifetime; it is the text the Goncourts published themselves, free in the United
// States as in France. The full text Robert Ricatte established in 1956 from the manuscript is still protected in the
// United States, and is not used. The transcription is proofread.
//
// What is taken: Edmond's prefaces (to the first volume, 1872 and 1887; to the fourth, fifth, sixth and ninth), and
// the journal, from its first entry ("2 Décembre 1851") to the last of the ninth volume. Left out: the title pages,
// the half-titles ("JOURNAL DES GONCOURT" over the first year of a volume), the lines that close the volumes ("FIN DU
// PREMIER VOLUME"), the tables of names that follow them, and the Goncourts' footnotes, as the catalog leaves out
// footnotes ("[Note 1: …]", after the paragraph that calls them, with their calls: dropNotes).
//
// Cleaning, typography only: the transcribers' _underscores_ for italics go, and their "--" is the dash the print sets
// (—); French spacing is set on every paragraph and line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs: U+202F before ; ! ? » and after «, U+00A0 before :, and a space on each side of a
// dash). The transcription of seven volumes writes "oe" for the print's œ (the fourth and fifth have it): the words the
// print sets with œ are given it from a list (LIGATURES: cœur, œil, œuvre, sœur, mœurs, bœuf, chœur, œuf, nœud,
// manœuvre, œillet, vœu, écœurer, fœtus, the names Lebœuf and Bobœuf), and every other word with "oe" must be one the
// print spells so (OE_KEPT: Goethe, Poe, moelle, Roederer, Schoelcher as the transcription has it, Latin words), or
// the build throws. Each volume's ERRATA, applied to the text with its footnotes gone, put right the transcription's
// misreadings ("chez un pécheur de l'île Saint-Denis", "allait trouyer Isnard", "l'œuvre de Garvani"), each where the
// OCR of two scans of this printing on archive.org reads the word the sense calls for, the dash it types with a hyphen
// too many five times ("_23 avril_.---Je dînais"), the long rule that opens an undated entry, which it types with
// eight hyphens (four dashes) but seven times with seven or nine, where the scan shows the rule of the entries around
// it (1878–1884), and quotation marks the print leaves unpaired (the words of the princess's mother inside hers, 1866).
//
// Lines set apart, as the print sets them: every block the transcription indents and sets in short lines (verse, a
// letter's salutation or signature, a menu), every block that runs a line on into such lines, and every short block in
// capitals (a title the journal sets over the sayings it gathers, "GAVARNIANA."; the signature of a preface), each line
// a line of its own (setApartOf in scripts/works/fr/journal-de-delacroix.mjs). An indented block of long lines is a
// letter or a page the print sets in smaller type, read as prose. The closing lines of the two actresses' letters over
// Diaz's picture (1853) are one block each, salutation and signature, and the guillemet that would carry the letter on
// before the signature the print leaves blank ("«***»") goes, since one before asterisks reads as a closing mark.
//
// Quotations: as in Delacroix's journal (pairQuotations in scripts/works/fr/journal-de-delacroix.mjs): a paragraph or
// line that reopens with « a quotation the one before leaves open carries it on with the guillemet de suite instead
// (`reopened`, and `dashReopened` for a reply that opens with a dash and «); where the print leaves a quotation open
// and the journal's own text takes up again, or an entry ends inside one, the quotation is closed at the end of the
// paragraph before (`closed`; the print often closes two quotations with one mark); and a closing mark the print sets
// with none open (the end of a reply it opens with the dash alone) is given its opening mark at the start of its
// paragraph (`opened`).
//
// Sections: the books are the nine volumes ("Tome premier" … "Tome neuvième", as the later volumes number them), and
// the sections the prefaces ("Préface") and the years the print sets as headings ("Année 1851" … "Année 1895"; the
// transcription heads the ninth volume's first year "ANNEE 1892"); 1870 runs over the third and fourth volumes, as
// printed.
//
// Grouping: as for Delacroix's journal (journalUnits in scripts/works/fr/journal-de-delacroix.mjs): per year, and per
// entry inside it, the print parting two entries with a row of asterisks; no passage runs across one, and the passage
// after it opens after a hard break (`breakBefore`), which no merge crosses. The journal gives one note twice, as an
// entry of its own (the homeopathic pharmacy, 1863 and 1866): the second time, the row after it is not read as a
// break, so that the note shares a passage with the entry after it and no passage repeats another. Each entry's date
// opens its first passage with the sentence after it; each sentence longer than a card is cut at its clauses, after a
// comma where no ; or : will do; a fragment too short for a passage of its own joins a neighbour. Nothing of the
// journal is left out: the module throws if anything would be, and each passage is read back against the text,
// character by character. The only characters a passage may add are the guillemets grouping sets where it cuts a
// quotation, with their narrow no-break space, recorded as its `opens` and `closes`.

import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { applyErrata, journalUnits, readJournal } from "./journal-de-delacroix.mjs";

const ID = "journal-des-goncourt";
const TITLE = "Journal des Goncourt";

/**
 * The nine volumes: the Gutenberg file, where the work starts (the first preface or year) and the line it ends before,
 * and how many footnotes, words with œ, scene breaks, guillemets de suite and quotations left open each has.
 */
export const VOLUMES = [
  {
    title: "Tome premier",
    gutenberg: 14799,
    sha256: "3f047bfd182b52eade8cad12383f587683cd7923d3dc88fd05f2b2ffcaa166f0",
    start: "\nPRÉFACE\n",
    end: "\nFIN DU PREMIER VOLUME\n",
    notes: 12,
    ligatures: 180,
    breaks: 419,
    reopened: 8,
    dashReopened: 1,
    closed: 20,
    opened: 9,
    errata: [
      // The transcription's misreadings, each where the OCR of two scans of this printing (archive.org
      // journaldesgoncou01goncuoft and journaldesgonco01gonc) reads the word the sense calls for.
      ["chez un pécheur de l'île", "chez un pêcheur de l'île", 1],
      ["Sous l'enveloppe grossières", "Sous l'enveloppe grossière", 1],
      // The closing lines of the two letters of the actresses over Diaz's picture (1853), each its salutation and its
      // signature left blank, on lines of their own, set as one block so that a passage ends after the signature; the
      // guillemet that carries the letter on before the asterisks goes, since one before asterisks reads as a closing
      // mark (continuesAngle in scripts/lib/chunker.mjs knows a guillemet de suite only before a word, a mark that
      // opens one, or dots).
      ["votre dévouée camarade.\n\n«***»", "votre dévouée camarade.\n***»", 1],
      ["«Votre très dévouée,\n\n«***»", "«Votre très dévouée,\n***»", 1],
    ],
    setApart: [
      ["«Mille remerciements quand même, et croyez-moi votre dévouée camarade.", "lines"],
      ["«Votre très dévouée,", "lines"],
    ],
    continues: [],
  },
  {
    title: "Tome deuxième",
    gutenberg: 14803,
    sha256: "50ac5a3555e1ccfbcde730635a0a785a654c7153ebd5bbb2a3eac90eb8d3c4ce",
    start: "\nANNÉE 1862\n",
    end: "\nFIN DU DEUXIÈME VOLUME\n",
    notes: 6,
    ligatures: 125,
    breaks: 431,
    reopened: 7,
    dashReopened: 1,
    closed: 25,
    opened: 8,
    errata: [
      // The transcription's misreadings, each where the OCR of two scans of this printing (archive.org
      // journaldesgoncou02goncuoft and journaldesgonco02gonc) reads the word the sense calls for.
      ["allait trouyer Isnard", "allait trouver Isnard", 1],
      ["un étourdissemeht,\ndit-il", "un étourdissement,\ndit-il", 1],
      ["Gautier... ll se trouve", "Gautier... Il se trouve", 1],
      // The title of Mme de Girardin's play, which the transcription misreads (Les Deux Sœurs, 1865).
      ["DEUX SOEUBS", "DEUX SOEURS", 1],
    ],
    continues: [],
  },
  {
    title: "Tome troisième",
    gutenberg: 17123,
    sha256: "e6348f4ed58086feb58ad28636e2e23dab1da77508445a9648e52d4f18efe434",
    start: "\nANNÉE 1866\n",
    end: "\nFIN DU TROISIÈME ET DERNIER VOLUME.\n",
    notes: 12,
    ligatures: 126,
    breaks: 612,
    reopened: 5,
    dashReopened: 0,
    closed: 13,
    opened: 4,
    errata: [
      // The note on homeopathy, which the journal gives twice, as an entry of its own (1863 and 1866): the second time,
      // the row of asterisks after it is not read as a break, so that it shares a passage with the entry after it and
      // no passage repeats another.
      ["le protestantisme de\nla médecine.\n\n       *       *       *       *       *\n\n_9 avril_.--Chez Magny.", "le protestantisme de\nla médecine.\n\n_9 avril_.--Chez Magny.", 1],
      // The princess's mother's words, which the print leaves open inside the princess's (1866).
      ["un doigt de _Fifi_...\n_Fifi_, c'était mon père", "un doigt de _Fifi_...»\n_Fifi_, c'était mon père", 1],
      // The dash after an entry's date, or inside a sentence, that the transcription types with a hyphen too many.
      ["_23 avril_.---Je dînais", "_23 avril_.--Je dînais", 1],
    ],
    continues: [],
  },
  {
    title: "Tome quatrième",
    gutenberg: 17238,
    sha256: "8a3ed8cbfd011d42b49b90f24c8c6ce0a517c1b0a1c337bf150d67d9bffdc56c",
    start: "\nPRÉFACE\n",
    end: "\nFIN\n",
    notes: 2,
    ligatures: 0,
    breaks: 295,
    reopened: 2,
    dashReopened: 0,
    closed: 5,
    opened: 2,
    errata: [
      // The transcription's misreadings, each where the OCR of two scans of this printing (archive.org
      // journaldesgoncou04goncuoft and journaldesgonco04gonc) reads the word the sense calls for.
      ["aux pochés festonnées", "aux poches festonnées", 1],
    ],
    continues: [],
  },
  {
    title: "Tome cinquième",
    gutenberg: 17420,
    sha256: "2aa7978978013eebc9b0fb211f59184a8ccd5b0faea540de9537691f403abb8c",
    start: "\nPRÉFACE\n",
    end: "\nFIN DU JOURNAL DES GONCOURT\n",
    notes: 3,
    ligatures: 0,
    breaks: 401,
    reopened: 14,
    dashReopened: 0,
    closed: 15,
    opened: 5,
    errata: [
      // The transcription's misreadings, each where the OCR of two scans of this printing (archive.org
      // journaldesgoncou05goncuoft and journaldesgonco05gonc) reads the word the sense calls for.
      ["bout de la traîne de sa vie", "bout de la trame de sa vie", 1],
      ["je te passerai le sené", "je te passerai le séné", 1],
    ],
    continues: [],
  },
  {
    title: "Tome sixième",
    gutenberg: 17505,
    sha256: "6f1c71906a9fcbfe99b0f7f297700b32d31950ef3b591a87cdf9706c2fc7cda7",
    start: "\nPRÉFACE\n",
    end: "\nFIN DU SIXIÈME ET DERNIER VOLUME\n",
    notes: 1,
    ligatures: 85,
    breaks: 649,
    reopened: 1,
    dashReopened: 0,
    closed: 19,
    opened: 2,
    errata: [
      // The transcription's misreadings, each where the OCR of two scans of this printing (archive.org
      // journaldesgoncou06goncuoft and journaldesgonco06gonc) reads the word the sense calls for.
      ["marchand d'huitres de Marennes", "marchand d'huîtres de Marennes", 1],
      // The dash after an entry's date, or inside a sentence, that the transcription types with a hyphen too many.
      ["_Mercredi 25 août_.---Bonvin", "_Mercredi 25 août_.--Bonvin", 1],
      // The long rule that opens an undated entry, which the transcription types with eight hyphens everywhere else and
      // with seven or nine here: on the scan of this printing (archive.org journaldesgoncou06goncuoft, pp. 50, 81, 158,
      // 163, 184, 215 and 320) it is the rule of the entries around it, as long as theirs.
      ["\n-------Dans ce roman des", "\n--------Dans ce roman des", 1],
      ["\n---------J'entendais, l'autre jour", "\n--------J'entendais, l'autre jour", 1],
      ["\n---------Au fond, Racine et Corneille", "\n--------Au fond, Racine et Corneille", 1],
      ["\n-------Cette première scène de LA FAUSTIN", "\n--------Cette première scène de LA FAUSTIN", 1],
      ["\n---------La _Revue des Deux Mondes_", "\n--------La _Revue des Deux Mondes_", 1],
      ["\n-------En ce moment, les «Alphonses»", "\n--------En ce moment, les «Alphonses»", 1],
      ["\n---------Ces épouvantables chaleurs", "\n--------Ces épouvantables chaleurs", 1],
    ],
    continues: [],
  },
  {
    title: "Tome septième",
    gutenberg: 17746,
    sha256: "0749f7e6d343b9dd795e7d488ecd4681cb45a89b4021e841981ada20596ef0bc",
    start: "\nANNÉE 1885\n",
    end: "\nFIN DU SEPTIÈME VOLUME\n",
    notes: 7,
    ligatures: 95,
    breaks: 468,
    reopened: 1,
    dashReopened: 0,
    closed: 23,
    opened: 5,
    errata: [],
    continues: [],
  },
  {
    title: "Tome huitième",
    gutenberg: 17947,
    sha256: "b928a25f08e98050396162554c3ffc80646f39972ede3fcc5d10eb3151b79afb",
    start: "\nANNÉE 1889\n",
    end: "\nFIN DU HUITIÈME VOLUME\n",
    notes: 0,
    ligatures: 94,
    breaks: 390,
    reopened: 1,
    dashReopened: 0,
    closed: 9,
    opened: 0,
    errata: [
      // The transcription's misreadings, each where the OCR of two scans of this printing (archive.org
      // journaldesgoncou08goncuoft and journaldesgonco08gonc) reads the word the sense calls for.
      ["que les répétition de la", "que les répétitions de la", 1],
      ["trop une boite à émotions", "trop une boîte à émotions", 1],
      ["d'une voix caline", "d'une voix câline", 1],
      ["chairs aux ambres noirâtres", "chairs aux ombres noirâtres", 1],
    ],
    continues: [],
  },
  {
    title: "Tome neuvième",
    gutenberg: 18055,
    sha256: "de250464d88f496b3f49e4be96ac3f31d69f0d58a10c4f5cc0e710830a082e8e",
    start: "\nPRÉFACE\n",
    end: "\nFIN DU NEUVIÈME ET DERNIER VOLUME.\n",
    notes: 0,
    ligatures: 117,
    breaks: 481,
    reopened: 26,
    dashReopened: 0,
    closed: 20,
    opened: 8,
    errata: [
      // The transcription's misreadings, each where the OCR of two scans of this printing (archive.org
      // journaldesgoncou09goncuoft and journaldesgonco09gonc) reads the word the sense calls for.
      ["tous\nles brocards de la fête", "tous\nles brocarts de la fête", 1],
      ["aimable tête fripée", "aimable tête frisée", 1],
      ["et trés\nintelligemment", "et très\nintelligemment", 1],
      ["par Laphaël Collin", "par Raphaël Collin", 1],
      ["C'est la correspondant de mon frère", "C'est la correspondance de mon frère", 1],
      ["de retranchement\nsur elle-même", "de retranchements\nsur elle-même", 1],
      ["l'oeuvre de\nGarvani", "l'oeuvre de\nGavarni", 1],
      // The dash after an entry's date, or inside a sentence, that the transcription types with a hyphen too many.
      ["_Mercredi 1er juin_.---Le baron", "_Mercredi 1er juin_.--Le baron", 1],
      ["_Samedi 17 décembre_.---Ce soir", "_Samedi 17 décembre_.--Ce soir", 1],
      ["d'une cassette---pour me", "d'une cassette--pour me", 1],
    ],
    continues: [],
  },
];

/**
 * The words the print sets with œ, which the transcription of seven volumes spells with "oe" (in lower case; a word in
 * capitals or with a capital takes them so too).
 */
const LIGATURES = new Set([
  "coeur", "coeurs", "oeil", "oeils", "oeuvre", "oeuvres", "soeur", "soeurs", "moeurs", "boeuf", "boeufs", "choeur", "choeurs",
  "oeuf", "oeufs", "noeud", "noeuds", "manoeuvre", "manoeuvres", "manoeuvré", "oeillet", "oeillets", "oeillade", "oeillères",
  "voeu", "voeux", "écoeurement", "écoeurante", "écoeurantes", "écoeurés", "foetus", "leboeuf", "boboeuf",
]);
/** The words with "oe" the print spells so: names, Latin, and French words with no ligature. */
const OE_KEPT = new Set([
  "goethe", "poe", "moelle", "moelles", "moelleux", "moelleuse", "moellon", "moellons", "roederer", "froehner", "boerhave",
  "schoelcher", "phoebe", "coelumque", "coecal", "oeconomies", "musoeo", "poeris",
]);

/** `text` with œ in each word LIGATURES lists; throws on a word with "oe" that neither list knows. Returns the count too. */
export function restoreLigatures(text, what) {
  let restored = 0;
  const out = text.replace(/\p{L}*(?:oe|Oe|OE)\p{L}*/gu, (word) => {
    const lower = word.toLowerCase();
    if (OE_KEPT.has(lower)) return word;
    if (!LIGATURES.has(lower)) throw new Error(`${what}: "${word}" has "oe", and the module does not know how the print spells it`);
    restored++;
    return word.replace(/oe/g, "œ").replace(/Oe/g, "Œ").replace(/OE/g, "Œ");
  });
  return { text: out, restored };
}

/**
 * `text` without the Goncourts' footnotes ("[Note 1: …]", a block or several, to the one that closes the bracket) and
 * their calls ("[1]"), each call with the space before it. Returns the text and how many footnotes and calls went.
 */
export function dropNotes(text, what) {
  const blocks = text.split(/(\n(?:[ \t]*\n)+)/);
  const kept = [];
  let notes = 0;
  for (let i = 0; i < blocks.length; i += 2) {
    if (!/^[ \t]*\[Note \d+:/.test(blocks[i])) {
      kept.push(blocks[i], blocks[i + 1] ?? "");
      continue;
    }
    notes++;
    let depth = 0;
    for (;;) {
      for (const ch of blocks[i]) depth += ch === "[" ? 1 : ch === "]" ? -1 : 0;
      if (depth <= 0) break;
      i += 2;
      if (i >= blocks.length) throw new Error(`${what}: a footnote that never closes`);
    }
  }
  let calls = 0;
  const body = kept.join("").replace(/[ \t]*\n?[ \t]*\[\d+\]/g, () => {
    calls++;
    return "";
  });
  if (calls !== notes) throw new Error(`${what}: ${notes} footnotes and ${calls} calls`);
  if (/\[Note/.test(body)) throw new Error(`${what}: a footnote is left`);
  return { text: body, notes };
}

/** The headings the journal is cut at: a preface or a year; the half-title over a volume's first year opens nothing. */
const headingLabel = (line) => {
  if (line === "PRÉFACE") return "Préface";
  // The transcription of the ninth volume heads its first year "ANNEE 1892".
  const year = /^ANN[ÉE]E (1[89]\d\d)$/.exec(line);
  if (year) return `Année ${year[1]}`;
  return /^JOURNAL DES GON[CG]OURT$/.test(line) ? null : undefined;
};

/** One volume's work: the text from its first heading to its last line, its footnotes gone, œ restored, errata applied. */
export function volumeBody(text, volume) {
  const raw = text.replace(/\r\n?/g, "\n");
  const start = raw.indexOf(volume.start);
  const end = raw.indexOf(volume.end, start);
  const what = `${ID}: Gutenberg #${volume.gutenberg}`;
  if (start < 0 || end < 0) throw new Error(`${what}: the work's start or end is not found`);
  const { text: noted, notes } = dropNotes(raw.slice(start + 1, end + 1), what);
  if (notes !== volume.notes) throw new Error(`${what} has ${notes} footnotes, not ${volume.notes}`);
  const { text: body, restored } = restoreLigatures(applyErrata(noted, volume.errata, what), what);
  if (restored !== volume.ligatures) throw new Error(`${what}: ${restored} words take œ, not ${volume.ligatures}`);
  return body;
}

/** One volume's sections [{ label, book, paragraphs }]. */
export function volumeSections(text, volume) {
  const body = volumeBody(text, volume);
  const headings = [];
  for (const block of body.split(/\n[ \t]*\n/)) {
    const line = block.trim();
    if (line.includes("\n")) continue;
    const label = headingLabel(line);
    if (label !== undefined) headings.push({ line, label });
  }
  return readJournal(body, { id: ID, volume: `Gutenberg #${volume.gutenberg}`, book: volume.title, headings, breaks: volume.breaks, closed: volume.closed, opened: volume.opened, continues: volume.continues, setApart: volume.setApart });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "The Goncourt Journals",
  language: "fr",
  author: "Edmond et Jules de Goncourt",
  category: "memoirs-letters",
  yearLabel: "1887–1896",
  description: "De 1851 à 1895, les deux frères puis Edmond seul notent les dîners Magny et chez Brébant, les mots de Gavarni, de Flaubert, de Sainte-Beuve et de Daudet, le siège de Paris et la Commune, et la vie littéraire de leur temps.",
  books: VOLUMES.map((volume) => ({
    title: volume.title,
    load: (helpers) => gutenbergText(helpers, volume.gutenberg, volume.sha256),
    units: (text, helpers) => {
      const sections = volumeSections(text, volume);
      const units = journalUnits(sections, helpers, { id: ID, reopened: volume.reopened, dashReopened: volume.dashReopened, books: [volume.title], continues: volume.continues }).map(({ book, ...unit }) => unit);
      console.log(`${ID}: ${volume.title}, ${units.length} passages`);
      return units;
    },
  })),
};

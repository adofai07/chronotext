// Jean-Christophe, Romain Rolland: the novel in ten parts (Cahiers de la Quinzaine, 1904–1912), in the definitive
// edition Rolland arranged in four volumes (Paris, Ollendorff, "nouvelle édition", 1921).
//
// Source: Project Gutenberg #61868, #61876, #61970 and #62021 (https://www.gutenberg.org/ebooks/61868 …, released
// April–May 2020, produced by Laura Natal Rodrigues at Free Literature from the page images of HathiTrust), the files
// fetchText caches as .cache/gutenberg/<id>.txt, each pinned by its SHA-256 (gutenbergText in
// scripts/lib/sources/gutenberg.mjs). Their title pages read "Jean-Christophe, nouvelle édition, I–IV" (Paris, Société
// d'éditions littéraires et artistiques, Librairie Ollendorff): the definitive edition in four volumes of 1921 (tome I
// in April, tome II in November), with Rolland's note of 1 January 1921 on its new division. Edition: the author's
// final text that is free in the United States too: the later Albin Michel "édition définitive" in five volumes
// (1931–1934) was published after 1930. Romain Rolland died in 1944, so his work has been free in France since 2015.
// The volumes keep the ten parts in their order: L'Aube, Le Matin, L'Adolescent (tome I); La Révolte, La Foire sur la
// Place (tome II); Antoinette, Dans la Maison, Les Amies (tome III); Le Buisson Ardent, La Nouvelle Journée (tome IV).
//
// Kept: the whole novel with Rolland's own matter: the dedication "Aux âmes libres…" and his note on the definitive
// edition (signed and dated Paris, 1er janvier 1921) before L'Aube; the prefaces he wrote for the first editions of La
// Révolte, of La Foire sur la Place (the "Dialogue de l'auteur avec son ombre") and of Dans la Maison ("Aux amis de
// Jean-Christophe"), and his "Préface au dernier volume" before La Nouvelle Journée, each with its signature and date;
// the dedication of Antoinette ("À ma mère"); the epigraphs from Dante over L'Aube and its parts, with their references
// ("Purg. IX"); and the inscription on St Christopher that closes L'Adolescent and precedes the last pages of La
// Nouvelle Journée. Left out: the title pages, each volume's table and the notes on first publication after it
// ("L'Aube, Le Matin et L'Adolescent ont été publiés d'abord…", not part of the novel), the line "FIN DU DEUXIÈME
// VOLUME", Rolland's sixteen footnotes with their calls (references to other parts, a translation, "Copie textuelle"),
// as the catalog leaves out footnotes, and the six pages of music the print sets as figures (the transcription's
// [Illustration] lines), with, in the Dialogue, the speaker's name over the song he sings there.
//
// Cleaning, typography only: the transcriber's _underscores_ for italics go (whole letters, prefaces and quotations are
// in italics), and her "--" is the dash the print sets (—); the transcription has œ throughout. French spacing is set
// at load (frenchSpacing: U+202F before ; ! ? » and after «, U+00A0 before :), paragraph by paragraph and line by line.
// A quotation of several paragraphs that reopens each with «, as the print does, carries on with the » French sets now
// (the guillemet de suite), as the corpus reads it (each volume's `reopened` counts them); the lines of a letter that
// carry its quotation on without reopening it (a signature, a formula set apart) stand on lines of their own
// (LETTER_LINES). The transcription's slips are put right (each volume's `errata`): an asterisk typed for a space,
// three spaces typed twice, three curly marks among its straight apostrophes, capitals set for j' and l' in the italic
// preface and in a letter, a letter misread, and the inscription that closes L'Adolescent, "Christofori fadem", which
// Rolland's note and tome IV read "faciem"; and the quotation marks where they do not pair: a quotation the print leaves
// open at the end of its paragraph is closed there, a closing mark with none open goes, and a verse Christophe reads in
// Dans la Maison gets the opening mark its close has.
//
// Caution (`unproofread`): the transcription was not made by Distributed Proofreaders, and nothing in it says it was
// proofread against the print; it keeps slips of a reading machine ("À quelque temp de là, un événement musical
// surexcitas les pensées", "parce quel'Europe meurt"). HathiTrust's scans of the 1921 printing cannot be reached by a
// script, so it was measured against the same text in a later printing whose scans can be: the Albin Michel edition in
// five volumes with Frans Masereel's woodcuts (1925–1927; archive.org, jean-christophe-tome-1-romain-rolland-frans-
// masereel and its four siblings). Eight passages drawn at random from the built book, one from each of eight parts,
// were found on those scans and the whole page around each read against the transcription, 3,083 words: where the two
// differ, the first edition (fr.wikisource, Livre:Rolland - Jean-Christophe, tome 1–10.djvu, its pages proofread) told
// a revision of Rolland's (the 1925 text sets "pointe de sabre" where 1912 and 1921 have "du sabre") from a slip of the
// transcription, which the two printings agree against. Five slips were found ("pour Le plaisir", "a ce moment", "avaient
// h jouer", "Da, F, a, Fa, R" for the print's "Da. F, a, Fa. R", two marks), 1.6 in 1,000 words, within the bar of 2;
// capitals the transcription accents where the print sets none ("À quoi") are not counted. The work ships with the
// caution, its slips found put right (`errata`, with the three maitre and maitresse the transcription spells without the
// circumflex it gives the word 218 times).
//
// Lines set apart, each on a line of its own and the prose after them starting a line again: the verse quoted in the
// text (the Dante epigraphs, Paul Gerhardt's hymn with its French version, Keller, Schiller, the poets Olivier and
// Christophe read in Dans la Maison, the songs), the closing formula of Christophe's letter to the Grand Duke, the
// signatures and dates, the speakers' names of the Dialogue (MOI, CHRISTOPHE, each over the speech he makes), and the
// dedications. A block of prose the print sets in a shape of its own (Pierre de l'Estoile's sentence in Dans la Maison)
// runs on as prose.
//
// Books and sections: one book for each of the ten parts, titled as the general table of tome IV titles them (L'Aube …
// La Nouvelle Journée; its "Les Amis" is the misprint for the heading's Les Amies). Sections: the parts of each, as the
// print heads them ("Première partie", "Deuxième partie. Otto"), the prefaces by their headings ("Préface à la première
// édition", "Préface au dernier volume"), "Dédicace" and "Note de l'édition définitive" before L'Aube, and the book's
// own title for a book with no parts (Antoinette, Les Amies) and for the invocation to music that opens La Nouvelle
// Journée before its first part. The print parts the scenes of a chapter with a blank, which the transcription keeps as
// a gap of two or more blank lines between paragraphs (one parts two paragraphs), and in a few places with a row of
// asterisks. A gap of three lines or more is a scene break, and so is one of two between two paragraphs of narration; a
// gap of two that sets apart a quotation, a passage in italics or verse is none, and the text after it starts a line.
// Nor does a gap part a dedication or a part's epigraphs from the text below them. No passage runs across a scene
// break, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses (reviewable in
// scripts/lib/review.mjs). One sentence longer than a card that groupCut cannot cut, the list of aphorisms in La Foire
// sur la Place, set between dashes and quoted, is parted before its first quotation (CUTS).
//
// Grouping: groupCut (scripts/lib/sources/long-sentences.mjs) per scene, which groups as groupProse does after cutting
// each sentence longer than a card at its clauses, after a comma where no ; or : will do; a fragment too short for a
// passage of its own joins a neighbour (groupProse's `fragments`). No sentence ends inside a line of verse (GLUE), so a
// passage ends only at a line's end there. A quotation inside another is kept whole in its passage, since groupProse
// closes and reopens only the outer one. Each passage is then read back against the text, character by character
// (readBack), which proves that nothing is lost, repeated or changed, and gives it the text's own whitespace: the only
// characters a passage may add are the guillemets grouping sets where it cuts a quotation, with their narrow no-break
// space, recorded as its `opens` and `closes`. Nothing of the novel is left out: the module throws if anything would
// be.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { groupCut } from "../../lib/sources/long-sentences.mjs";

const ID = "jean-christophe";

/** The ten parts, the heading over each, and the volume it is in. */
export const BOOKS = [
  { title: "L'Aube", heading: "L'AUBE" },
  { title: "Le Matin", heading: "LE MATIN" },
  { title: "L'Adolescent", heading: "L'ADOLESCENT" },
  { title: "La Révolte", heading: "LA RÉVOLTE" },
  { title: "La Foire sur la Place", heading: "LA FOIRE SUR LA PLACE" },
  { title: "Antoinette", heading: "ANTOINETTE" },
  { title: "Dans la Maison", heading: "DANS LA MAISON" },
  { title: "Les Amies", heading: "LES AMIES" },
  { title: "Le Buisson Ardent", heading: "LE BUISSON ARDENT" },
  { title: "La Nouvelle Journée", heading: "LA NOUVELLE JOURNÉE" },
];

/**
 * The four volumes: the Gutenberg file and its pin, the books it holds (indexes into BOOKS), how many paragraphs in it
 * reopen with « a quotation the one before leaves open (see carryQuotations) and how many pages of music it sets as
 * figures, the line its text ends before, the footnotes it numbers, whether the dedication and note come first, and
 * the transcription's slips ([text, text read, times]).
 */
export const VOLUMES = [
  {
    gutenberg: 61868,
    sha256: "34e1c0579679f82dcdaae4ac612002b0d2a908ebb0cd49df138a356269a2bee6",
    books: [0, 1, 2],
    reopened: 15,
    figures: 0,
    end: /^_L'Aube, Le Matin_ et/,
    notes: [],
    front: true,
    errata: [
      // Curly marks the transcription has for its straight apostrophe, and a stray one.
      ["l’ère de tourmentes", "l'ère de tourmentes", 1],
      ["la ‘pauvre petite", "la pauvre petite", 1],
      // The inscription that closes L'Adolescent, as Rolland's note and the end of tome IV give it ("ci" misread "d").
      ["Christofori fadem", "Christofori faciem", 1],
      // A space typed twice.
      ["obscur de  la cuisine", "obscur de la cuisine", 1],
      // Slips of the reading the transcription was made from (see the header).
      ["À quelque temp de là, un événement musical surexcitas les pensées", "À quelque temps de là, un événement musical surexcita les pensées", 1],
    ],
  },
  {
    gutenberg: 61876,
    sha256: "fc7f34d52e9111fac8a8c3c755ec083d321b462783264d3f6a4c504efcd5dd97",
    books: [3, 4],
    reopened: 6,
    figures: 1,
    end: /^FIN DU DEUXIÈME VOLUME$/,
    notes: ["1", "2", "3"],
    front: false,
    errata: [
      // An asterisk typed for a space.
      ["des*mots", "des mots", 1],
      // Slips of the reading the transcription was made from, each read on the 1925 printing and the first edition (see
      // the header): a capital, and two commas for the full stops that part the syllables Christophe's two friends spell.
      ["pour\nLe plaisir de faire du bruit", "pour\nle plaisir de faire du bruit", 1],
      ["--_D, a, Da, F, a, Fa, R, a, Ra...", "--_D, a, Da. F, a, Fa. R, a, Ra...", 1],
      ["de souper et de\nmaitresse.", "de souper et de\nmaîtresse.", 1],
      ["la*vie", "la vie", 1],
      // A quotation the print leaves open at its paragraph's end, the next being another's words.
      ["qu'est-ce qui restera de vous?\n", "qu'est-ce qui restera de vous?»\n", 1],
    ],
  },
  {
    gutenberg: 61970,
    sha256: "1c98664cce584ee85c631ce886c3f4c7e80b761b09e9b8913c0bf25117fddceb",
    books: [5, 6, 7],
    reopened: 0,
    figures: 2,
    end: /^_La Révolte_ et _La Foire/,
    notes: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
    front: false,
    errata: [
      ["il n‘en voulait", "il n'en voulait", 1],
      // Spaces typed twice.
      ["lui,  M. Jeannin", "lui, M. Jeannin", 1],
      ["a  de la chance", "a de la chance", 1],
      // Slips of the reading the transcription was made from (see the header); the last two read on the 1925 printing
      // and the first edition.
      ["parce quel'Europe meurt", "parce que l'Europe meurt", 1],
      ["Tôt ou tard, le maitre\n", "Tôt ou tard, le maître\n", 1],
      ["moindre chose, a ce moment, pour", "moindre chose, à ce moment, pour", 1],
      ["avaient h jouer", "avaient à jouer", 1],
      // Capitals the transcription set for j' and l' in the italic preface.
      ["J'ai si bien pris L'habitude", "j'ai si bien pris l'habitude", 1],
      ["que J'éprouve", "que j'éprouve", 1],
      // The verse of the Gita Olivier reads closes where Christophe snatches the book; the verse Christophe reads then
      // opens with the mark its close has.
      ["combats de toutes tes forces..._\n", "combats de toutes tes forces..._»\n", 1],
      ["--... _Je n'ai rien au monde", "--«... _Je n'ai rien au monde", 1],
    ],
  },
  {
    gutenberg: 62021,
    sha256: "ddbf177a5503c59fba2c3de859b5367d3a2e5fa942d50010db003824aa2320fa",
    books: [8, 9],
    reopened: 26,
    figures: 3,
    end: /^_Le Buisson Ardent_ a été publié/,
    notes: ["1", "2", "3", "4"],
    front: false,
    errata: [
      // A quotation the print leaves open at its paragraph's end.
      ["le poing au gouvernail.\n", "le poing au gouvernail.»\n", 1],
      // In Christophe's letter in italics: a letter misread, and a capital set for j'.
      ["je tes regarde travailler", "je les regarde travailler", 1],
      ["maisons; J'ai besoin", "maisons; j'ai besoin", 1],
      // The circumflex the transcription gives maître everywhere else (see the header).
      ["complaire au maitre allemand", "complaire au maître allemand", 1],
      // A closing mark with none open, after a line in italics opened with a dash.
      ["de moi?..._»", "de moi?..._", 1],
      // One closing mark too many.
      ["«on dit ça »?»", "«on dit ça »?", 1],
    ],
  },
];

/** The dedication's three blocks before Rolland's note, and the sections the two are cited as. */
const DEDICATION = ["AUX AMES LIBRES, DE TOUTES LES NATIONS,", "QUI SOUFFRENT, QUI LUTTENT,", "ET QUI VAINCRONT"];
const DEDICATION_LABEL = "Dédicace";
const NOTE_LABEL = "Note de l'édition définitive";
/** Antoinette's dedication, a line of its own over the text. */
const DEDICATION_LINES = ["À MA MÈRE"];
/** The prefaces: the book they open, the blocks of their heading, the section they are cited as, and the Dialogue. */
const PREFACES = [
  { book: 3, heading: ["PRÉFACE A LA PREMIÈRE ÉDITION"], label: "Préface à la première édition" },
  { book: 4, heading: ["PRÉFACE A LA PREMIÈRE ÉDITION", "DIALOGUE DE L'AUTEUR\nAVEC SON OMBRE"], label: "Préface à la première édition. Dialogue de l'auteur avec son ombre", dialogue: true },
  { book: 6, heading: ["PRÉFACE\nÀ LA PREMIÈRE ÉDITION"], label: "Préface à la première édition" },
  { book: 9, heading: ["PRÉFACE AU DERNIER VOLUME"], label: "Préface au dernier volume" },
];
/** The speakers of the Dialogue. */
const SPEAKERS = new Set(["MOI", "CHRISTOPHE"]);
/** The parts' ordinals as headed. */
const ORDINALS = ["PREMIÈRE", "DEUXIÈME", "TROISIÈME", "QUATRIÈME"];
/** The parts' titles as headed, and as cited. */
const PART_TITLES = new Map([
  ["LA MORT DE JEAN-MICHEL", "La Mort de Jean-Michel"],
  ["OTTO", "Otto"],
  ["MINNA", "Minna"],
  ["LA MAISON EULER", "La Maison Euler"],
  ["SABINE", "Sabine"],
  ["ADA", "Ada"],
  ["SABLES MOUVANTS", "Sables mouvants"],
  ["L'ENLISEMENT", "L'Enlisement"],
  ["LA DÉLIVRANCE", "La Délivrance"],
]);
/** A signature, an epigraph's reference and a date, each a line of its own. */
const SIGNATURE = /^(?:_R\. R\._|R\. R\.|ROMAIN ROLLAND\.)$/;
const ATTRIBUTION = /^(?:Purg\. [IVXL]+|INF\. [IVXL]+\.)$/;
const DATE_LINE = /^(?:Paris, 1er janvier 1921|(?:Novembre 1906|Mars 1908|Janvier 1909|Octobre 1912))\.$/;
/** The blocks of verse whose lines are long, set as lines; and the blocks of prose a short line does not make verse. */
const LINE_BLOCKS = ["_Wer über den Partein", "(« Qui fièrement se flatte", "_I will come again", "_Nessun maggior dolore"];
const PROSE_SHAPED = ["Mais Olivier, haussant doucement", "_Il est aussi peu en la puissance"];
/**
 * The paragraphs and lines of a letter that carry its quotation on without reopening it, each set on a line of its
 * own: a block whose text is one of these, or opens with one of the longer ones.
 */
const LETTER_LINES = [
  // Christophe's letter to the Grand Duke, Otto's and Christophe's letters (tome I).
  "_ô Très Sublime Altesse!_", "aurai-je la téméraire audace", "jeter les yeux sur eux et sur leur jeune auteur", "_De Sa Hautement Digne", "_Jean-Christophe Krafft._»", "Otto Diener.", "Christophe.»",
  // The last stanza of Gerhardt's hymn in French, and Louisa's letter (tome II).
  "Ce qu'il a décidé,", "Maman.",
  // The letters of Olivier's mother, of Christophe and of Colette (tome III).
  "_Maman._»", "Christophe.", "_Mes respects à madame Jeannin._»",
  // Christophe's letters to Grazia and hers (tome IV).
  "_Ce n'est pas que beaucoup de choses ne me déplaisent ici", "CHRISTOPHE.»", "_Votre amie G._»",
];
/**
 * Where a sentence longer than a card is parted, the text before the cut (as read, with French spacing): the list of
 * aphorisms in La Foire sur la Place, set between dashes and quoted, which groupCut cannot cut.
 */
const CUTS = ["des aphorismes de ce genre\u00A0:"];
/** True when a block's text, as transcribed, is a line of a letter (LETTER_LINES). */
const letterLine = (raw) => LETTER_LINES.some((entry) => raw === entry || (entry.length > 15 && raw.startsWith(entry)));

/** A scene break, among a section's paragraphs. */
const BREAK = Symbol("break");
/**
 * U+2060 WORD JOINER, between a sentence's end and the space after it inside a quotation that stands inside another
 * and inside a line of verse, while the text is grouped: groupProse closes and reopens only the outer quotation where a
 * passage cuts it, so the one inside is kept whole in its passage, and a passage ends only at a line's end (the
 * sentence rules see no sentence end there). Taken out again after grouping.
 */
const GLUE = "\u2060";
/** U+001F UNIT SEPARATOR, where two paragraphs meet in the text the passages are read back against. */
const SEAM = "\u001F";
/** A stop inside a line of verse, with any closing marks, before the space and more of the line. */
const STOP_IN_LINE = /([.!?…]+(?:[\u00A0\u202F]?[»”’)\]])*) (?=\S)/g;

/** The transcription's typography as the print's: no _underscores_ for italics, and the dash for its "--". */
const typography = (text) => text.replaceAll("_", "").replaceAll("--", "—");

/** The text's blocks, runs of lines between blank lines: [{ gap (the blank lines before it), lines }]. */
function blocksWithGaps(lines) {
  const blocks = [];
  let gap = 0;
  let block = null;
  for (const line of lines) {
    if (!line.trim()) {
      block = null;
      gap++;
    } else if (block) block.lines.push(line);
    else {
      blocks.push((block = { gap, lines: [line] }));
      gap = 0;
    }
  }
  return blocks;
}

/**
 * A section's paragraphs ({ text, before }) with their quotations as the corpus reads them: a paragraph that reopens
 * with « a quotation the one before leaves open carries it on with the guillemet de suite instead (counted in
 * `stats.reopened`), and every quotation opens and closes within the section. A paragraph of narration inside an open
 * quotation (but a line of a letter set apart, `line`), a closing mark with none open, and a section that ends inside a
 * quotation go to `stats.faults`. The sentences of a quotation inside another are glued together (GLUE); so is a
 * paragraph that leaves a quotation open to the next where that one does not reopen it (a letter's closing lines), or
 * that ends on a quotation inside another, the outer one going on: groupSection groups it as one with the next; and so
 * is the space right after a quotation inside another closes, the outer one still open; so that no passage ends on two
 * closing marks (French spacing reads » » as one mark too many: see frenchSpacing).
 */
function carryQuotations(paragraphs, section, stats) {
  let depth = 0;
  const out = paragraphs.map((paragraph, p) => {
    if (paragraph === BREAK) {
      if (depth) stats.faults.push(`${section}: a scene break inside a quotation`);
      return paragraph;
    }
    let text = paragraph.text;
    if (depth > 0 && text.startsWith("«\u202F")) {
      stats.reopened++;
      text = `»${text.slice(1)}`;
    } else if (depth > 0 && !paragraph.line && !/^[»—]/.test(text)) stats.faults.push(`${section}: narration inside a quotation: "${text.slice(0, 60)}"`);
    let built = "";
    // Set after a » that closes a quotation inside another, the outer one still open.
    let closedInner = false;
    for (const [k, ch] of [...text].entries()) {
      const before = depth;
      if (ch === "«") depth++;
      else if (ch === "»" && !(k === 0 && depth > 0)) {
        if (depth === 0) stats.faults.push(`${section}: a closing mark with none open: "${text.slice(Math.max(0, k - 50), k + 1)}"`);
        depth = Math.max(0, depth - 1);
      }
      // No sentence or clause ends inside a quotation inside another (where a cut would close only the outer one), nor
      // right after one closes inside the outer one, where a passage would end on two closing marks.
      built += ch === " " && (closedInner || (depth >= 2 && /[.!?…;:,][\u00A0\u202F]?[»”’)]*$/.test(built))) ? `${GLUE} ` : ch;
      if (ch === "»" && before >= 2) closedInner = true;
      else if (ch !== "\u202F" && ch !== "\u00A0") closedInner = false;
    }
    const next = paragraphs[p + 1];
    if (depth > 0 && (/»$/.test(built) || next?.line)) built += GLUE;
    return { ...paragraph, text: built };
  });
  if (depth !== 0) stats.faults.push(`${section}: ends inside a quotation`);
  return out;
}

/**
 * One volume of the novel as books [{ title, sections: [{ label, paragraphs }] }], each paragraph { text, before }
 * (prose on one line, or lines set apart joined by "\n", with French spacing set; `before`, what parts it from the
 * paragraph before it: " ", or "\n" for one that starts a line) or BREAK, from the Gutenberg text without its
 * boilerplate. `stats` collects the quotation faults, the guillemets de suite and the paragraphs read as lines.
 */
export function volumeBooks(v, body, stats = { reopened: 0, faults: [] }) {
  const volume = VOLUMES[v];
  let text = body.replace(/\r\n?/g, "\n");
  for (const [printed, read, times] of volume.errata) {
    const found = text.split(printed).length - 1;
    if (found !== times) throw new Error(`${ID}: "${printed}" ${found} times in tome ${v + 1}, not ${times}`);
    text = text.replaceAll(printed, read);
  }
  // Rolland's footnotes, gathered after each book's last part, and their calls.
  const notes = [];
  text = text.replace(/\n\[Footnote (\d+): [^\]]*\]\n/g, (_, n) => (notes.push(n), "\n"));
  const calls = [];
  text = text.replace(/\[(\d+)\]/g, (_, n) => (calls.push(n), ""));
  if (notes.join() !== volume.notes.join() || calls.join() !== volume.notes.join()) throw new Error(`${ID}: tome ${v + 1}'s notes ${notes} and calls ${calls}`);
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line.trim() === "Tous droits réservés.");
  const end = lines.findIndex((line, i) => i > start && volume.end.test(line));
  if (start < 0 || end < 0) throw new Error(`${ID}: tome ${v + 1} has no "Tous droits réservés." or end`);
  const blocks = blocksWithGaps(lines.slice(start + 1, end));
  const books = [];
  let section = null;
  /** The paragraph read before, as { kind }: "prose", "lines" (lines set apart), "line" (a line of its own). */
  let previous = null;
  const titles = volume.books.map((b) => BOOKS[b]);
  const open = (label) => {
    section = { label, paragraphs: [] };
    books.at(-1).sections.push(section);
    previous = null;
  };
  const push = (paragraph, kind, gap) => {
    if (!section) open(books.at(-1).title);
    const last = section.paragraphs.at(-1);
    if (previous && gap >= 2) {
      // A wider gap is a scene break; the narrower one sets a quotation apart, or parts two scenes of narration; and
      // a dedication runs on into the text below it.
      const prose = kind === "prose" && previous.kind === "prose" && !paragraph.quoted && !last.quoted;
      const dedication = last.text.endsWith(GLUE);
      // Nor does a gap break off the epigraphs that open a part from its text.
      const lead = section.paragraphs.every((p) => p !== BREAK && (p.kind !== "prose" || p.quoted));
      if (!dedication && !lead && (gap >= 3 || (prose && !/[:;,—]$/.test(last.text) && !/^\p{Ll}/u.test(paragraph.text)))) {
        if (/:$/.test(last.text)) throw new Error(`${ID}: a scene break after "${last.text.slice(-60)}"`);
        section.paragraphs.push(BREAK);
        previous = null;
      } else paragraph.before = "\n";
    }
    if (previous && (previous.kind !== "prose" || kind !== "prose")) paragraph.before = "\n";
    section.paragraphs.push({ ...paragraph, kind });
    previous = { kind };
  };
  for (let b = 0; b < blocks.length; b++) {
    let { gap } = blocks[b];
    const { lines: blockLines } = blocks[b];
    const first = blockLines[0].trim();
    const joined = blockLines.map((line) => line.trim()).join(" ");
    const next = titles[books.length];
    if (blockLines.length === 1 && next && first === next.heading) {
      books.push({ title: next.title, sections: [] });
      section = null;
      previous = null;
      continue;
    }
    if (!books.length) {
      // Before the first book: the dedication and Rolland's note on the definitive edition (tome I only).
      if (!volume.front) throw new Error(`${ID}: text before the first book of tome ${v + 1}: "${first}"`);
      books.push({ title: titles[0].title, sections: [], front: true });
    }
    const book = books.at(-1);
    if (book.front && blockLines.length === 1 && first === titles[0].heading) {
      // The heading of the first book, after the note.
      delete book.front;
      section = null;
      previous = null;
      continue;
    }
    if (book.front) {
      if (b < DEDICATION.length) {
        if (joined !== DEDICATION[b]) throw new Error(`${ID}: the dedication reads "${joined}"`);
        if (b === 0) open(DEDICATION_LABEL);
        push({ text: frenchSpacing(typography(joined)), before: " " }, "line", 0);
        continue;
      }
      if (b === DEDICATION.length) open(NOTE_LABEL);
    }
    const preface = PREFACES.find((p) => BOOKS[p.book].title === book.title && p.heading.every((h, k) => blocks[b + k]?.lines.map((l) => l.trim()).join("\n") === h));
    if (preface) {
      b += preface.heading.length - 1;
      open(preface.label);
      continue;
    }
    const part = /^_?(PREMIÈRE|DEUXIÈME|TROISIÈME|QUATRIÈME) PARTIE_?$/.exec(joined);
    if (part) {
      const number = ORDINALS.indexOf(part[1]) + 1;
      const parts = book.sections.filter(({ label }) => /partie/.test(label)).length;
      if (number !== parts + 1) throw new Error(`${ID}: ${joined} in ${book.title}`);
      const title = blocks[b + 1] && PART_TITLES.get(blocks[b + 1].lines.join(" ").trim());
      if (title) b++;
      const label = `${ORDINALS[number - 1][0]}${ORDINALS[number - 1].slice(1).toLowerCase()} partie${title ? `. ${title}` : ""}`;
      // The epigraph over a book goes with its first part.
      if (number === 1 && section?.label === book.title && section.paragraphs.every((p) => p !== BREAK && p.kind !== "prose")) section.label = label;
      else open(label);
      continue;
    }
    if (/^\[Illustration[^\]]*\]$/.test(joined)) {
      // After the last preface, the page of music opens the invocation to music that begins the book.
      if (PREFACES.some((p) => p.label === section?.label && BOOKS[p.book].title === book.title && !p.dialogue)) {
        stats.figures = (stats.figures ?? 0) + 1;
        open(book.title);
        continue;
      }
      // A page of music: the notes are left out, with the speaker's name over the song in the dialogue.
      if (section?.paragraphs.at(-1)?.speaker) {
        section.paragraphs.pop();
        stats.droppedSpeakers = (stats.droppedSpeakers ?? 0) + 1;
      }
      stats.figures = (stats.figures ?? 0) + 1;
      previous = section?.paragraphs.length ? { kind: "lines" } : null;
      continue;
    }
    if (blockLines.length === 2 && first === "*" && blockLines[1].trim() === "* *") {
      section.paragraphs.push(BREAK);
      previous = null;
      continue;
    }
    if (blockLines.length === 1 && SPEAKERS.has(first) && section?.label === PREFACES.find((p) => p.dialogue).label) {
      push({ text: first, before: "\n", speaker: true }, "line", gap);
      continue;
    }
    if (blockLines.length === 1 && (SIGNATURE.test(first) || ATTRIBUTION.test(first) || DATE_LINE.test(first) || DEDICATION_LINES.includes(first))) {
      // An epigraph runs on into its reference (GLUE: grouped as one with it), so that no passage parts them.
      if (ATTRIBUTION.test(first) && section?.paragraphs.at(-1)?.text) section.paragraphs.at(-1).text += GLUE;
      // A dedication over a book runs on into its text (GLUE: grouped as one with it), so that it opens the first passage.
      push({ text: frenchSpacing(typography(first)) + (DEDICATION_LINES.includes(first) ? GLUE : ""), before: "\n" }, "line", gap);
      continue;
    }
    const shortLines = blockLines.length > 1 && blockLines.slice(0, -1).some((line) => line.trim().length < 50);
    if ((shortLines && !PROSE_SHAPED.some((p) => first.startsWith(p))) || LINE_BLOCKS.some((p) => first.startsWith(p))) {
      stats.lineBlocks = (stats.lineBlocks ?? 0) + 1;
      push({ text: blockLines.map((line) => frenchSpacing(typography(line.trim())).replace(STOP_IN_LINE, `$1${GLUE} `)).join("\n"), before: "\n", ...(letterLine(joined) ? { line: true } : {}) }, "lines", gap);
      continue;
    }
    if (blockLines.some((line) => /^\s/.test(line))) throw new Error(`${ID}: an indented block in ${book.title}: "${first}"`);
    if (letterLine(joined)) push({ text: frenchSpacing(typography(joined)), before: "\n", line: true }, "line", gap);
    else {
      // A sentence longer than a card that has no clause to cut it at outside its dashes and quotations is parted where
      // CUTS says, the second piece grouped as a paragraph of its own.
      let prose = frenchSpacing(typography(joined));
      // A quotation or a passage in italics, which the narrower gap sets apart (`quoted`, dropped after grouping).
      const quoted = /^(?:_|«|\(|--«|\.\.\.|\. \.)/.test(joined) ? { quoted: true } : {};
      for (const cut of CUTS) {
        const at = prose.indexOf(cut);
        if (at < 0) continue;
        stats.cuts = (stats.cuts ?? 0) + 1;
        push({ text: prose.slice(0, at + cut.length), before: " ", ...quoted }, "prose", gap);
        prose = prose.slice(at + cut.length + 1);
        gap = 0;
      }
      push({ text: prose, before: " ", ...quoted }, "prose", gap);
    }
  }
  if (books.map(({ title }) => title).join("|") !== titles.map(({ title }) => title).join("|")) throw new Error(`${ID}: tome ${v + 1} has the books ${books.map(({ title }) => title)}`);
  for (const book of books) {
    for (const s of book.sections) {
      while (s.paragraphs[0] === BREAK) s.paragraphs.shift();
      while (s.paragraphs.at(-1) === BREAK) s.paragraphs.pop();
      if (!s.paragraphs.length) throw new Error(`${ID}: ${book.title}, ${s.label} is empty`);
      s.paragraphs[0] = { ...s.paragraphs[0], before: " " };
      for (let i = 1; i < s.paragraphs.length; i++) if (s.paragraphs[i - 1] === BREAK) s.paragraphs[i] = { ...s.paragraphs[i], before: " " };
      s.paragraphs = carryQuotations(s.paragraphs, `${book.title}, ${s.label}`, stats);
    }
  }
  const left = books.flatMap(({ sections }) => sections.flatMap(({ paragraphs }) => paragraphs.filter((p) => p !== BREAK).map(({ text }) => text))).join("\n").match(/[[\]{}_=#<>*]|--/);
  if (left) throw new Error(`${ID}: a mark of the transcription is left in tome ${v + 1}: "${left[0]}"`);
  return books;
}

/**
 * The passages of one scene read back against its paragraphs, character by character, whitespace aside: every
 * character of the text must arrive, in order, once, or it throws. Each passage gets the text's own whitespace between
 * its characters (a paragraph's `before` where two meet, and inside a paragraph its own spaces, no-break spaces and
 * line breaks), and the whitespace before it as `joinBefore` where that is not a space. The only characters a passage
 * may add are the guillemets grouping sets where it cuts a quotation: a « at its start (before the text's own «, or
 * where the text has none) and a » at its end (where the text has a » only past the paragraph's end, the guillemet de
 * suite that opens the next), given the narrow no-break space French sets inside them and recorded as `opens` and
 * `closes`, and inside it a » closing a quotation before a paragraph that carries it on with a guillemet de suite,
 * where grouping joins a fragment to the passage; the » « grouping sets between a fragment and the passage it joins
 * inside a quotation go. GLUE is taken out.
 */
function readBack(passages, paragraphs, section) {
  const source = paragraphs.map(({ text }) => text).join(SEAM);
  const befores = paragraphs.map(({ before }) => before);
  let s = 0; // where the rest of the text starts in `source`
  let seams = 0; // paragraphs met so far
  /** The text's whitespace from `s` to its next character (a paragraph's `before` where two meet), and that character's place. */
  const gap = () => {
    let i = s;
    let space = "";
    let met = 0;
    for (; i < source.length && (source[i] === SEAM || /\s/.test(source[i])); i++) {
      if (source[i] === SEAM) {
        met += 1;
        space = befores[seams + met];
      } else if (!met) space += source[i];
    }
    return { space, next: i, met };
  };
  const units = passages.map((passage, p) => {
    let text = "";
    let joinBefore = " ";
    let started = false;
    let opens = "";
    let closes = "";
    const chars = [...passage];
    const last = chars.findLastIndex((ch) => !/\s/.test(ch));
    // Where grouping joins a fragment inside a quotation to the passage before, it closes the quotation and reopens it
    // between the two (» «); the passage reads on without them, and they go.
    let skipOpen = false;
    for (const [k, ch] of chars.entries()) {
      if (/\s/.test(ch)) continue;
      const found = gap();
      if (skipOpen) {
        skipOpen = false;
        if (ch === "«" && source[found.next] !== "«") continue;
        throw new Error(`${ID}: a » added inside a passage of ${section} is not followed by a « added: "${chars.slice(Math.max(0, k - 30), k + 10).join("")}"`);
      }
      if (ch === "»" && started && k !== last && source[found.next] !== "»" && source[found.next] !== "«" && chars.slice(k + 1).find((c) => !/\s/.test(c)) === "«") {
        skipOpen = true;
        continue;
      }
      const addedOpen = !started && ch === "«" && chars.slice(k + 1).find((c) => !/\s/.test(c)) === "«";
      if (source[found.next] === ch && !closes && !addedOpen && !(ch === "»" && found.met && (k === last || chars.slice(k + 1).find((c) => !/\s/.test(c)) === "»"))) {
        if (started) text += found.space;
        else if (p > 0) joinBefore = found.space;
        text += ch;
        s = found.next + 1;
        seams += found.met;
        started = true;
      } else if (ch === "»" && started && !closes && found.met && source[found.next] === "»" && chars.slice(k + 1).find((c) => !/\s/.test(c)) === "»") {
        // A » grouping set to close the quotation where a fragment joins the passage, before the paragraph that carries
        // it on with a guillemet de suite.
        text += "\u202F»";
      } else if (ch === "«" && !started && !opens) {
        opens = "«\u202F";
        text += opens;
      } else if (ch === "»" && started && !closes) {
        closes = "\u202F»";
        text += closes;
      } else {
        throw new Error(`${ID}: passage ${p + 1} of ${section} does not follow the text at "${chars.slice(Math.max(0, k - 30), k + 10).join("")}" (the text goes on "${source.slice(found.next, found.next + 30)}")`);
      }
    }
    if (!started) throw new Error(`${ID}: a passage of ${section} holds none of the text: "${passage}"`);
    return { text: text.replaceAll(GLUE, ""), ...(joinBefore !== " " ? { joinBefore } : {}), ...(opens ? { opens } : {}), ...(closes ? { closes } : {}) };
  });
  const rest = source.slice(s).replace(/[\s\u001F]/g, "");
  if (rest) throw new Error(`${ID}: the passages of ${section} leave out "${rest.slice(0, 60)}…"`);
  return units;
}

/**
 * One section's paragraphs as units, scene by scene (no passage runs across a BREAK, and the first of each scene after
 * the first opens after a hard break): each sentence longer than a card cut at its clauses and each fragment joined to
 * a neighbour; throws if anything would be left out, and reads the passages back against the text.
 */
export function groupSection(paragraphs, helpers, section) {
  const scenes = [[]];
  for (const paragraph of paragraphs) {
    if (paragraph === BREAK) scenes.push([]);
    else scenes.at(-1).push(paragraph);
  }
  const onDrop = (text) => {
    throw new Error(`${ID}: "${text.slice(0, 80)}…" in ${section} would be left out`);
  };
  return scenes.flatMap((scene, k) => {
    // A paragraph that runs on (GLUE at its end, see carryQuotations) is grouped as one with the next.
    const grouped = scene.reduce((out, { text }) => (out.length && out.at(-1).endsWith(GLUE) ? out.push(`${out.pop()} ${text}`) : out.push(text), out), []);
    const passages = groupCut(grouped, helpers, { quoteStyle: "frenchAngle", commas: true, fragments: "before", onDrop });
    return readBack(passages, scene, section).map((unit, i) => ({ section, ...unit, ...(k > 0 && i === 0 ? { breakBefore: true } : {}) }));
  });
}

/** Each volume's books, from the last text read of it (the books of a volume read the same file). */
const parsed = new Map();
const booksFor = (v, body) => {
  if (parsed.get(v)?.body !== body) {
    const stats = { reopened: 0, faults: [] };
    const books = volumeBooks(v, body, stats);
    if (stats.faults.length) throw new Error(`${ID}: quotations out of order in tome ${v + 1}:\n${stats.faults.join("\n")}`);
    const { reopened, figures } = VOLUMES[v];
    if (stats.reopened !== reopened || (stats.figures ?? 0) !== figures) throw new Error(`${ID}: tome ${v + 1} reopens ${stats.reopened} quotations and sets ${stats.figures ?? 0} figures, not ${reopened} and ${figures}`);
    if (v === 1 && (stats.droppedSpeakers !== 1 || stats.cuts !== CUTS.length)) throw new Error(`${ID}: tome 2 drops ${stats.droppedSpeakers} speakers and makes ${stats.cuts} cuts`);
    parsed.set(v, { body, books, stats });
  }
  return parsed.get(v).books;
};

export default {
  id: ID,
  title: "Jean-Christophe",
  englishTitle: "Jean-Christophe",
  language: "fr",
  author: "Romain Rolland",
  category: "novels",
  yearLabel: "1904–1912",
  // A transcription not proofread against its printing, measured within the bar (see the header).
  caution: "unproofread",
  description: "Du berceau rhénan où il naît au bord du fleuve jusqu'à sa mort à Paris, la vie du musicien Jean-Christophe Krafft, ses révoltes, ses amitiés et ses amours, en dix livres.",
  books: BOOKS.map(({ title }, b) => {
    const v = VOLUMES.findIndex((volume) => volume.books.includes(b));
    const { gutenberg, sha256 } = VOLUMES[v];
    return {
      title,
      load: (helpers) => gutenbergText(helpers, gutenberg, sha256),
      units: (body, helpers) => {
        const book = booksFor(v, body)[VOLUMES[v].books.indexOf(b)];
        if (book.title !== title) throw new Error(`${ID}: book ${title} reads ${book.title}`);
        return book.sections.flatMap(({ label, paragraphs }) => groupSection(paragraphs, helpers, label));
      },
    };
  }),
};

// Arrêts de la Cour de cassation: eight of the judgments that made the Cour de cassation's case law, from the
// liability of the keeper of a thing (chambres réunies, 13 February 1930) to the assemblée plénière's judgment of 28 June
// 2019 on the courts' jurisdiction over the State's refusal to keep a patient's treatment going.
//
// Source: the DILA's open-data base CASS (the decisions of the Cour de cassation published in its Bulletin, and older
// ones), its full stock Freemium_cass_global_20261108-140000.tar.gz of 8 November 2026
// (https://echanges.dila.gouv.fr/OPENDATA/CASS/, 263,702,285 bytes, 145,421 decisions, SHA-256 STOCK_SHA256). The
// judgments' XML files were taken out of it once, unchanged, into
// scripts/sources/arrets-de-la-cour-de-cassation/cass.tar.gz (ARCHIVE, pinned by SHA-256, its manifest naming the
// stock and the stock's SHA-256, which the module checks; `node scripts/works/fr/_dila-juri.mjs extract` with the ids
// of DECISIONS makes it again), and the module reads that archive (loadDecisions). The Licence Ouverte 2.0 under which
// the DILA publishes the base asks for its name, the file's name and date and a link to it: the work's `credit`
// (dilaCredit). Decisions of a court are official acts, free of copyright in France, and edicts of government that the
// US does not protect either. The base gives them as the DILA pseudonymised them (M. X..., Mme K... S..., an address
// as [...]), and so does the work.
//
// Which judgments: landmarks of the Court's case law, as far as the full stock holds them cleanly, cited here by their
// formation and date, as the work cites them (the case law names most of them after a party the base leaves out, and
// the work does not undo the base's pseudonyms): the chambres réunies' judgments of 13 February 1930, on the keeper of a
// thing, and of 2 December 1941, on the keeper of a stolen car; the assemblée plénière's of 29 March 1991, on liability
// for the persons one has charge of; the chambre commerciale's of 22 October 1996, on the clause limiting the liability
// of a carrier that breaks its essential obligation (Chronopost); the assemblée plénière's of 25 February 2000, on the
// liability of an agent who keeps within his mission, and of 17 November 2000, on the child born with a handicap a
// doctor's fault kept from being detected; its judgment of 15 April 2011 on the lawyer in police custody (n° 10-17.049),
// and that of 28 June 2019. Left out:
//   - not in the stock, none of whose dates it holds for any chamber: the judgments of 16 June 1896 (civ., on the keeper
//     of a thing), 6 March 1876 (civ., Canal de Craponne) and 3 August 1915 (requêtes, on the abuse of a right);
//   - the chambre mixte's of 24 May 1975 (Cafés Jacques Vabre, JURITEXT000006994625): its record is set in capitals
//     without accents and has lost characters, a full stop standing where a space, an "er" or a "re" stood
//     ("MAL.FONDE", "JUGE FISCAL.D'APPRECIER", "ALINEA 1.", "(1. CHAMBRE)"), so that its text is not the Bulletin's, and
//     no open copy of the Bulletin's text could put it right;
//   - the deuxième chambre civile's of 21 July 1982 (n° 81-12.850, JURITEXT000007010831), on the victim's fault: the
//     judgment opens, as the Court then wrote them, on the moyen it answers, quoted whole with the cour d'appel's reasons
//     quoted inside it, and the record leaves four of those quotations open (le choc "ne pouvait se situer qu'au niveau
//     du passage réservé aux piétons ou à proximité immédiate de celui-ci est hypothétique…), so that its quotation marks
//     cannot be set as the Bulletin sets them, nor a passage cut inside them be balanced, without guessing where each
//     closed;
//   - of the four judgments the assemblée plénière gave on police custody on 15 April 2011, the three on the appeals
//     of the procureur général of Rennes (n° 10-30.242, 10-30.313 and 10-30.316, JURITEXT000023908699 to 701), which
//     repeat the reasons of n° 10-17.049, the one the case law cites, and each other's nearly word for word (10-30.313
//     and 10-30.316 share 966 of their some 1,050 words), so that their passages could not be told apart.
// The work is short (some 5,700 words, 102 passages as cut) and has its judgments for parts: a short work.
//
// Edition: the judgments as the base gives them, keyed from the Bulletin for the older ones. No second witness of the
// Court's text can be read here (Légifrance and Judilibre are not open to scripts): the text was read whole, and
// checked word by word against the words of the corpus's French works for slips. Two slips of the record are put right
// (ERRATA): a full stop left after the dots of a name the base leaves out, "Mme X....a soutenu", "Mme X.... n'avait".
// The record's own forms stay ("traumatisés crânien", "soeur" beside "œuvre").
//
// What is taken: each judgment's text, the base's BLOC_TEXTUEL/CONTENU, from where the Court speaks ("LA COUR, …", "LA
// COUR DE CASSATION, siégeant en ASSEMBLÉE PLÉNIÈRE, a rendu l'arrêt suivant :", or, as the base gives the judgments of
// 1991–2000, the "Sur le moyen…" or "Joint les pourvois…" they open on) to its last line, "Ainsi fait et jugé…" where it
// has one; the judgment of 1930 ends on "Par ces motifs, / CASSE," where the base's record stops, and that of 29 March
// 1991 on "REJETTE le pourvoi", unpunctuated. Left out: the headings the record sets over a judgment (`head` and `drop` in
// DECISIONS: the Bulletin's line on the outcome, "CASSATION, sur le pourvoi de …", with "ARRÊT" and its date; the
// judgment's number with the Court's marks of where it is published, "Arrêt n° 589 P+B+R+I", the pourvoi's number,
// and the minute's masthead in 2019), which the section label replaces; the moyens annexés (`annex`: "MOYENS ANNEXES
// …"), the parties' grounds of appeal their counsel wrote, which the base appends after the judgment; the Court's
// titles and abstracts (SOMMAIRE) and cross-references, which the base keeps apart. The 2019 judgment keeps the
// formula it is given under, "RÉPUBLIQUE FRANÇAISE / AU NOM DU PEUPLE FRANÇAIS".
//
// Cleaning, typography only (decisionLines in decisions-du-conseil-constitutionnel.mjs): French spacing on every line;
// the straight quotation marks the base types as the guillemets the Bulletin sets; "R É P U B L I Q U E F R A N Ç A I
// S E", in spaced capitals, as "RÉPUBLIQUE FRANÇAISE" (TYPOGRAPHY).
//
// Sections: one per judgment, in the order of their dates, cited by the formation, the date and the pourvois' numbers
// as the Court writes them: "Assemblée plénière, 29 mars 1991, n° 89-15.231" (cassLabel).
//
// Grouping: as the Conseil constitutionnel's decisions are grouped (decisionUnits in
// decisions-du-conseil-constitutionnel.mjs): every line of the judgment starts a line, a line that ends neither a
// sentence nor a clause ("LA COUR,", "Par ces motifs,", the lines of the parties in 2019) stays with the line after it,
// a passage may end after an attendu or a clause that ends on a semicolon as after a sentence, a line longer than a
// card is given to grouping in its clauses, the dots of a name left out (M. Z... V...) end no sentence, and each passage
// is read back against the text character by character. A passage ends on a sentence or a clause, but where the record
// ends unpunctuated or a sentence longer than a card was cut at a comma (CUT_LIMIT).

import { fileURLToPath } from "node:url";
import { CASS_STOCK, loadDecisions } from "./_dila-juri.mjs";
import { dilaCredit, frenchDate, loadVendored } from "./_dila.mjs";
import { decisionLines, decisionUnits } from "./decisions-du-conseil-constitutionnel.mjs";

const ID = "arrets-de-la-cour-de-cassation";
const TITLE = "Arrêts de la Cour de cassation";

/** The SHA-256 of the CASS stock the archive was taken from (CASS_STOCK in _dila-juri.mjs pins none yet). */
export const STOCK_SHA256 = "313d5d9e69a35f55d02eca7b521c4c8d2be0e194cb5121a492702bbad6409262";

/** The vendored judgments (see the header): the archive and its SHA-256. */
export const ARCHIVE = {
  file: fileURLToPath(new URL("../../sources/arrets-de-la-cour-de-cassation/cass.tar.gz", import.meta.url)),
  sha256: "b56a4b60a8576ea9bac8bfaea4788fa244803629238f99327decd201a7076cff",
};

/** The formations as the Court names them, by the base's FORMATION. */
export const FORMATIONS = {
  CHAMBRES_REUNIES: "Chambres réunies",
  CHAMBRE_CIVILE_2: "Deuxième chambre civile",
  ASSEMBLEE_PLENIERE: "Assemblée plénière",
  CHAMBRE_COMMERCIALE: "Chambre commerciale",
};

/**
 * A judgment's section label: its formation, its date and its pourvois' numbers as the Court writes them ("89-15.231"),
 * "Assemblée plénière, 25 février 2000, n° 97-17.378 et 97-20.152"; the older ones have none (the base writes "N" for
 * the 1941 one's).
 */
export function cassLabel(decision) {
  const formation = FORMATIONS[decision.formation];
  if (!formation) throw new Error(`${ID}: no name for the formation ${decision.formation}`);
  const cases = decision.cases.filter((number) => number !== "N").map((number) => {
    const m = /^(\d\d)-(\d\d)(\d{3})$/.exec(number);
    if (!m) throw new Error(`${ID}: a bad pourvoi number ${number}`);
    return `${m[1]}-${m[2]}.${m[3]}`;
  });
  return `${formation}, ${frenchDate(decision.date)}${cases.length ? `, n°\u00A0${cases.join(" et ")}` : ""}`;
}

/**
 * The judgments, in order: the base's id; its label (cassLabel); `head`, the record's first lines that head the
 * judgment and are left out, and `drop`, such lines further down; `annex`, the line the moyens annexés open with, the
 * judgment's text ending before it.
 */
export const DECISIONS = [
  {
    id: "JURITEXT000006952821",
    label: "Chambres réunies, 13 février 1930",
    head: [
      'CASSATION, sur le pourvoi de la dame veuve X..., d\'un arrêt rendu, le 7 juillet 1927, par la cour d\'appel de Lyon, au profit de la Société anonyme "Aux Galeries Belfortaises".',
      "ARRET.",
      "Du 13 Février 1930.",
    ],
  },
  {
    id: "JURITEXT000006953144",
    label: "Chambres réunies, 2 décembre 1941",
    head: [
      "CASSATION, sur le pourvoi des consorts X..., d'un arrêt rendu, le 25 février 1937, par la cour d'appel de Besançon, au profit du docteur Y....",
      "ARRET",
      "du 2 décembre 1941.",
    ],
  },
  { id: "JURITEXT000007026394", label: "Assemblée plénière, 29 mars 1991, n°\u00A089-15.231", annex: "MOYEN ANNEXE" },
  { id: "JURITEXT000007035966", label: "Chambre commerciale, 22 octobre 1996, n°\u00A093-18.632" },
  { id: "JURITEXT000007043704", label: "Assemblée plénière, 25 février 2000, n°\u00A097-17.378 et 97-20.152", annex: "MOYENS ANNEXES" },
  { id: "JURITEXT000007041543", label: "Assemblée plénière, 17 novembre 2000, n°\u00A099-13.701", annex: "MOYENS ANNEXES" },
  {
    id: "JURITEXT000023908698",
    label: "Assemblée plénière, 15 avril 2011, n°\u00A010-17.049",
    drop: ["Arrêt n° 589 P+B+R+I", "Pourvoi n° P 10-17.049"],
    annex: "MOYEN ANNEXE au présent arrêt.",
  },
  {
    id: "JURITEXT000038734348",
    label: "Assemblée plénière, 28 juin 2019, n°\u00A019-17.330 et 19-17.342",
    // The base's own first line, which the judgment repeats after the masthead, and the masthead (the clerk's initials,
    // the formation, the hearing, the outcome, the presiding judge, the judgment's and the pourvois' numbers); the
    // judgment keeps the formula it is given under, "RÉPUBLIQUE FRANÇAISE / AU NOM DU PEUPLE FRANÇAIS".
    head: [
      "LA COUR DE CASSATION, siégeant en ASSEMBLÉE PLÉNIÈRE, a rendu l'arrêt suivant :",
      "COUR DE CASSATION LM",
      "ASSEMBLÉE PLÉNIÈRE",
      "Audience publique du 28 juin 2019",
      "Cassation sans renvoi",
      "M. LOUVEL, premier président",
      "Arrêt n° 647 P+B+R+I",
      "Pourvois n° E 19-17.330",
      "et T 19-17.342 JONCTION",
    ],
    annex: "MOYENS ANNEXES au présent arrêt :",
  },
];

/**
 * Slips of the records, put right on their HTML, each found once (see the header): the judgment of 15 April 2011 leaves
 * a full stop after the dots of the name it leaves out, twice, once with the space after them lost.
 */
export const ERRATA = {
  JURITEXT000023908698: [
    ["la demande, Mme X....a soutenu", "la demande, Mme X... a soutenu"],
    ["alors que Mme X.... n'avait eu", "alors que Mme X... n'avait eu"],
  ],
};

/** Lines set in spaced capitals, set as words, by judgment. */
export const TYPOGRAPHY = { JURITEXT000038734348: { "R É P U B L I Q U E F R A N Ç A I S E": "RÉPUBLIQUE FRANÇAISE" } };

/** How many paragraphs open with « a quotation the one before leaves open, each carried on with the guillemet de suite. */
export const REOPENED = 0;

/**
 * The share of the work's passages that may end inside a sentence, for the corpus tests and `node
 * scripts/check-book.mjs arrets-de-la-cour-de-cassation --lang=fr --short --cut-limit=0.06`: the judgment of 1930
 * ends on "CASSE," where the base's record stops, that of 29 March 1991 on "REJETTE le pourvoi", unpunctuated, and
 * four sentences longer than a card with no semicolon or colon to cut at are cut at a comma (the account of the first
 * judgment in that of 17 November 2000, the 2019 judgment's statement of the voie de fait and its reasons). 6 of the
 * 102 passages as cut (5.88%).
 */
export const CUT_LIMIT = 0.06;

/**
 * The share of the work's passages that may open in lower case, for the corpus tests: an attendu is one sentence of
 * clauses after semicolons ("Attendu que …; que …;"), and one longer than a card is grouped in its clauses, so that the
 * passage after a cut opens on the clause ("que …", "qu'il …"). 12 of the 102 passages as cut (11.76%).
 */
export const START_LIMIT = 0.12;

/**
 * The judgments, read from the archive, checked against its manifest (the stock it was taken from) and DECISIONS: each
 * one's lines from where the Court speaks to the end of the judgment (head, drop and annex taken off, each found as
 * DECISIONS says), with its label.
 */
export function loadCass(archive = ARCHIVE) {
  const { manifest } = loadVendored(archive.file, archive.sha256);
  if (manifest.stock !== CASS_STOCK.file || manifest.stockSha256 !== STOCK_SHA256) throw new Error(`${ID}: the archive was not taken from the pinned stock`);
  const records = loadDecisions(archive.file, archive.sha256, { errata: ERRATA });
  if (records.map((d) => d.id).join() !== DECISIONS.map((d) => d.id).join()) throw new Error(`${ID}: the archive's judgments are not DECISIONS`);
  return records.map((record, k) => {
    const { label, head = [], drop = [], annex = null } = DECISIONS[k];
    const where = `${ID}: ${label}`;
    if (cassLabel(record) !== label) throw new Error(`${where}: the record reads ${cassLabel(record)}`);
    let lines = record.lines;
    if (lines.slice(0, head.length).join("\n") !== head.join("\n")) throw new Error(`${where}: the record does not open on its head`);
    lines = lines.slice(head.length);
    for (const line of drop) {
      if (lines.filter((l) => l === line).length !== 1) throw new Error(`${where}: "${line}" is not there once`);
      lines = lines.filter((l) => l !== line);
    }
    const annexes = lines.flatMap((line, i) => (/^MOYENS? ANNEXES?\b/.test(line) ? [i] : []));
    if (annex === null ? annexes.length : annexes.length !== 1 || lines[annexes[0]] !== annex) throw new Error(`${where}: the moyens annexés are not where DECISIONS says`);
    if (annex !== null) lines = lines.slice(0, annexes[0]);
    return { ...record, label, lines };
  });
}

/** The judgments as sections [{ label, paragraphs }] (decisionLines), with what the typography set. */
export function cassSections(decisions) {
  return decisions.map((decision) => {
    const { paragraphs, stats } = decisionLines(decision.lines, {
      where: `${ID}: ${decision.label}`,
      typography: TYPOGRAPHY[decision.id],
    });
    return { label: decision.label, paragraphs, stats };
  });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Judgments of the French Court of Cassation",
  language: "fr",
  author: "Cour de cassation",
  category: "history-documents",
  yearLabel: "1930–2019",
  description:
    "Huit arrêts qui ont fait la jurisprudence de la Cour de cassation, de la responsabilité du gardien de la chose en 1930 à l'arrêt de 2019 sur l'arrêt des traitements d'un patient, en passant par la clause limitative de responsabilité, le préjudice de l'enfant né handicapé et l'avocat en garde à vue.",
  credit: dilaCredit("CASS", CASS_STOCK.file),
  books: [
    {
      title: TITLE,
      load: () => loadCass(),
      units: (decisions, helpers) => {
        const units = decisionUnits(cassSections(decisions), helpers, { id: ID, reopened: REOPENED });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

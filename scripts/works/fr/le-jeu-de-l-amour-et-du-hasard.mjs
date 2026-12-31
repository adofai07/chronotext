// Le Jeu de l'amour et du hasard, Marivaux (Pierre Carlet de Chamblain de Marivaux, 1688–1763): the comedy in three
// acts, first played by the Comédiens italiens on 23 January 1730 and printed that year. Its year is the first
// performance's and printing's: "1730".
//
// Printing: Marivaux, Théâtre, tome I, with an introduction by Émile Faguet, Londres, Paris, Nelson, [1915], pp.
// 351–436 (the three acts; the title and the list of characters, pp. 349–350, and Faguet's introduction are not read).
//
// Scan: the University of Toronto's copy, scanned by archive.org (thtreparmari01mariuoft, the item's PDF, SHA-256
// 724bc58f35680fe074a607000241454a382d7293a0c4e70a1145a9b01c6daf6a), PDF pages 353–438, read with Surya OCR by
// scripts/ocr/ocr.py (job le-jeu-de-l-amour-et-du-hasard in scripts/ocr/queue.json) and corrected by the French rules
// of scripts/ocr/correct.mjs. The corrected text and its page index are vendored as
// scripts/sources/le-jeu-de-l-amour-et-du-hasard/nelson-1915-ocr.zip, read with ocrSources
// (scripts/lib/sources/ocr.mjs) and pinned by its SHA-256 (SHA256 below).
//
// Witnesses of the same printing that the correction lined Surya's reading up with: archive.org's OCR of the same scan
// (thtreparmari01mariuoft_djvu.txt, SHA-256 e0f06c480c2beb79fa076db1928856aedaf37634289f09399fad259c4a2d0203), and the
// fr.wikisource transcription of this printing ("Le Jeu de l'amour et du hasard/Acte I", "/Acte II", "/Acte III" at
// revisions 11826311, 9084292 and 11510346, transcluding "Marivaux - Théâtre, vol. I.djvu"/353–438; the witness text
// made of them has SHA-256 d34d2de10b545fe0a0653ebac71929a3fd5a320f37a336e32c30d2dd513ce34c). The transcription was
// left out of the catalog for departing from its print (about 18 in 1,000 words on two pages, mostly commas it drops),
// so it decides nothing alone. Of the 618 places where a witness read otherwise than Surya, the rules took 135 (letters
// OCR confuses, "ARLEOUIN", "Ie", "sovons"; marks two witnesses agree on), kept 245 as Surya read them, and left 231
// to be read on the page images. Every one of the 231 was read on the scan, and what the print has is in ERRATA:
// Surya's "Te" and "Ie" for the print's "Je", "STLVIA" and "ORGAN" for SILVIA and ORGON, the hyphens it lost where a
// line breaks a word that keeps one ("moi-même", "mariage-là", "sur-le-champ", "beau-père", "retirons-nous"), a
// speaker's name it lost ("ARLEQUIN.", "LISETTE.", "DORANTE. Vous m'aimez donc ?", which ocr.py set apart as a note),
// words it lost ("que mon orgueil tînt", "sort qui ne m'a mis qu'au"), and the pencil marks of the Toronto copy's
// reader, in the margins and between the lines, that it read as words or figures ("Note Out", "The street is the",
// "1. June 4- 7%", "9", "5"); where the print has what Surya read (most of the places, the transcription's commas,
// "dans", "ces", "mon intime", "pas" against the print's "devant", "ses", "intime", "point"), nothing is changed. The
// ERRATA also hold the places outside that list that the module found: the pencil marks beside the running heads,
// the signature lines ("I. (1) 14 a", "I. 4864"), and two words a page break split ("ré-" / "pondre", "retirez-" /
// "vous"). Each erratum is found exactly once, on its page, or the build throws.
//
// Measured after the errata, against the page images: ten runs of four passages drawn at random from the book as cut
// (passages 6–9, 17–20, 97–100, 105–108, 122–125, 278–281, 291–294, 305–308, 338–341 and 375–378; 1,605 words), each
// found through the page index on its pages (PDF pp. 354–357, 373–378, 413–417, 420–421, 427–428 and 436–437) and read
// there word by word and mark by mark: no wrong word, accent or mark, against the bar of about 2 in 1,000.
//
// Cleaning, by rule after the errata: the running heads ("374 LE JEU DE L'AMOUR ET DU HASARD", with the pencil marks
// Surya read beside them, and "ACTE II — SCÈNE III" on the odd pages) go (RUNNING_HEAD, 43, counted); a paragraph a
// page break or Surya cut in two, the second opening in lower case, is joined again; a speaker's name Surya ran into
// the end of the speech before it ("Je te l'ordonne. SILVIA.", six) or read in one block with the lines around it is
// set on its own; each speech is one paragraph, as the print sets every speech of this play (the transcription has no
// speech in two paragraphs either), so the eleven breaks Surya's layout pass set inside a speech are spaces; a space
// goes after a ! that Surya set against the next word ("Ah!ah!ah!ah!", eight, counted); the print's apostrophe is set
// as ’, its three points stay ("..."), and French spacing is set on every line (frenchSpacing in
// scripts/lib/french-spacing.mjs). The print's spelling and accents stay as they are ("A la fin", "dénoûment",
// "finera", "Mlle").
//
// Left out, as in the other plays of the catalog: the act and scene headings (their labels instead), the cast line
// under each scene's heading, the stage directions after a speaker's name ("SILVIA, à part.", "ARLEQUIN se met à
// genoux.") and those in parentheses inside a speech ("(Haut.)", "(A part.)", "(Il se jette à genoux. …)": 24,
// counted). The footnote on p. 385 ("L'acteur qui joue Dorante donne un coup de pied …"), which ocr.py set apart, is not
// in the ZIP, and its call is not in the text.
//
// Speakers: in capitals, as the print names them (SILVIA, LISETTE, MONSIEUR ORGON, MARIO, DORANTE, ARLEQUIN, UN
// VALET). The monologue of Acte deuxième, scène VIII has no name over it; its cast line names Silvia (SPEC.sole).
//
// Sections: one for each scene, labelled with the act and the scene as the print heads them: "Acte premier, scène
// première" to "Acte troisième, scène IX" (ten, thirteen and nine scenes).
//
// Passages: groupPlayLines (scripts/lib/chunker.mjs, bound to French) groups each scene's speeches, a paragraph of
// prose cut at its sentences and clauses into pieces about a line of the print long (PLAY_LINE_MAX) and joined with a
// space on the card, each passage opening with its speaker's name; a passage that carries on the speech the one before
// it ends with names its speaker again and records what a merge needs to join the two (speechSeams,
// scripts/lib/repeats.mjs). Nothing is left out.
//
// Caution: the words are the OCR's as corrected and settled on the scans, not a proofread text (`caution: "ocr"`).
//
// The reader of these OCR texts (pageErrata, playParagraphs, ocrScenes, ocrPlayUnits) is exported for the other plays
// read from scans: le-barbier-de-seville.

import { fileURLToPath } from "node:url";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { ocrSources } from "../../lib/sources/ocr.mjs";

// ── Plays read from scans (shared with le-barbier-de-seville) ────────────────────────────────────────────────────

/**
 * The text of an OCR source with its errata ([page, as read, as printed]) put right: each found exactly once in the
 * text as vendored and starting on its page (from the page's start to the next page's), or it throws.
 */
export function pageErrata({ text, pages }, errata, id) {
  const found = errata.map(([page, wrong, right]) => {
    const at = text.indexOf(wrong);
    if (at < 0 || text.indexOf(wrong, at + 1) >= 0) throw new Error(`${id}: the erratum ${JSON.stringify(wrong)} is not found exactly once`);
    const p = pages.findIndex((q) => q.page === page);
    const next = pages[p + 1]?.start ?? text.length;
    if (p < 0 || at < pages[p].start || at >= next) throw new Error(`${id}: the erratum ${JSON.stringify(wrong)} is not on page ${page}`);
    return { at, end: at + wrong.length, right };
  });
  found.sort((x, y) => x.at - y.at);
  let out = "";
  let pos = 0;
  for (const f of found) {
    if (f.at < pos) throw new Error(`${id}: two errata overlap at ${JSON.stringify(text.slice(f.at, f.end))}`);
    out += text.slice(pos, f.at) + f.right;
    pos = f.end;
  }
  return out + text.slice(pos);
}

/**
 * The paragraphs of a play's OCR text, errata applied: the running heads (`heads`, a pattern for a whole paragraph)
 * taken out, `headCount` of them; a paragraph that opens in lower case joined to the one before it (a page break, or
 * Surya, cut it); a speaker's name run into the end of the paragraph before it set on its own (`names`, the speakers;
 * `tails` of them); the apostrophe set as ’, and a space after a ! or ? that Surya set against the next word
 * ("Ah!ah!ah!"; `runIn` of them). A paragraph keeps its line breaks.
 */
export function playParagraphs(text, { id, heads, headCount, names, tails, runIn }) {
  let removed = 0;
  let spaced = 0;
  const kept = [];
  const marked = text.replace(/'/g, "’").replace(/(?<=[!?])(?=\p{L})/gu, () => {
    spaced++;
    return " ";
  });
  if (spaced !== runIn) throw new Error(`${id}: ${spaced} marks set against the next word, not ${runIn}`);
  for (const paragraph of marked.split(/\n{2,}/)) {
    const p = paragraph.trim();
    if (!p) continue;
    if (heads.test(p)) {
      removed++;
      continue;
    }
    if (/^\p{Ll}/u.test(p) && kept.length) kept[kept.length - 1] += ` ${p}`;
    else kept.push(p);
  }
  if (removed !== headCount) throw new Error(`${id}: ${removed} running heads, not ${headCount}`);
  const tail = new RegExp(`^([\\s\\S]*?[.!?…]) (${names.map((n) => n.replace(/ /g, " ")).join("|")})\\.$`, "u");
  let split = 0;
  const out = [];
  for (const p of kept) {
    const m = tail.exec(p);
    if (m) {
      out.push(m[1], `${m[2]}.`);
      split++;
    } else out.push(p);
  }
  if (split !== tails) throw new Error(`${id}: ${split} speakers' names run into a speech, not ${tails}`);
  return out;
}

const tidy = (text) => text.replace(/\s+/g, " ").trim();

/**
 * A play's scenes from its paragraphs: [{ label, speeches: [{ speaker, lines }] }], each line French-spaced, and what
 * was left out (`left`: headings, cast lines, the directions after a name and those in parentheses).
 *
 * `spec`: `id`; `acts`, the act headings as the print sets them and their labels; `scene`, the pattern of a scene's
 * heading (its number, then any cast set on the same line); `sceneLabel(act, number)`; `scenes`, how many each act has;
 * `names`, the speakers; `sole`, { label: speaker } for a scene whose speech has no name over it; `directions`, how
 * many directions in parentheses the speeches hold; `oneParagraph`, every speech is one paragraph of prose; with
 * `keepLines`, every line of a paragraph is a line of the speech (verse, and prose whose breaks are the print's);
 * `first` and `last`, the words the print numbers an act's first scene and, if it does, its last with ("PREMIÈRE",
 * "DERNIERE"); `drop`, the lines that are directions set as text, each [line, times]; `ends`, the lines that close an
 * act ("FIN DU PREMIER ACTE.").
 */
export function ocrScenes(paragraphs, spec) {
  const { id, acts, scene: SCENE, sceneLabel, scenes: counts, names, sole = {}, directions, oneParagraph = false, keepLines = false } = spec;
  const { first = "PREMIÈRE", last = null, drop = [], ends = /^$/, smallCaps = 0, notNames = [] } = spec;
  // A name in small capitals that Surya read in lower case ("Rosine, surprise."), `smallCaps` of them, set in capitals;
  // `notNames`, the lines of a speech that read like one ("Figaro ne vient point.").
  const titled = (name) => name.toLocaleLowerCase("fr").replace(/(^|[ ’'])(\p{L})/gu, (all, sep, ch) => sep + ch.toLocaleUpperCase("fr"));
  const TITLED = new RegExp(`^(${names.map(titled).join("|")})(?=(?:,? ?[\\p{Ll}(][^\\n]*?)? ?[.:]$)`, "u");
  let titledCount = 0;
  paragraphs = paragraphs.map((p) =>
    p
      .split("\n")
      .map((line) =>
        !smallCaps || notNames.includes(line) || /[;!?]/.test(line) || line.length > 120 ? line : line.replace(TITLED, (name) => {
          titledCount++;
          return name.toLocaleUpperCase("fr");
        }),
      )
      .join("\n"),
  );
  if (titledCount !== smallCaps) throw new Error(`${id}: ${titledCount} names in small capitals read in lower case, not ${smallCaps}`);
  // A name, then any direction after it (", à part", " sort de la maison", " (le papier lui échappe)"), then its stop.
  const NAME = new RegExp(`^(${names.join("|")})(?:,? ?([\\p{Ll}(][^\\n]*?))? ?[.:](?:\\n([\\s\\S]*))?$`, "u");
  const left = { headings: [], cast: [], directions: [], ends: [] };
  const scenes = [];
  let act = -1;
  let number = 0;
  let scene = null;
  let speech = null;
  let cast = null;
  // A speaker's name that Surya read in one block with the lines around it opens a paragraph of its own.
  const NAME_LINE = new RegExp(`^(?:${names.join("|")})(?:,? ?[\\p{Ll}(][^\\n]*?)? ?[.:]$`, "u");
  const split = paragraphs.flatMap((p) => {
    const out = [];
    for (const line of p.split("\n")) {
      if (NAME_LINE.test(line) || !out.length || keepLines) out.push(line);
      else if (NAME_LINE.test(out.at(-1))) out[out.length - 1] += `\n${line}`;
      else out[out.length - 1] += ` ${line}`;
    }
    return out;
  });
  const dropped = new Map();
  let parenthesized = 0;
  for (const p of split) {
    const listed = drop.find(([line]) => line === p);
    if (listed) {
      dropped.set(listed, (dropped.get(listed) ?? 0) + 1);
      left.directions.push(p);
      continue;
    }
    if (ends.test(p)) {
      left.ends.push(p);
      continue;
    }
    const actAt = acts.findIndex(([heading]) => heading === p);
    if (actAt >= 0) {
      if (actAt !== act + 1) throw new Error(`${id}: "${p}" after act ${act + 1}`);
      act = actAt;
      number = 0;
      scene = null;
      left.headings.push(p);
      continue;
    }
    const s = SCENE.exec(p);
    if (s) {
      number += 1;
      const isLast = last !== null && s.groups.number === last && number === counts[act];
      const label = sceneLabel(acts[act][1], number, isLast);
      if (!isLast && s.groups.number !== (number === 1 ? first : ROMAN[number - 1])) throw new Error(`${id}: ${label} is headed "${p}"`);
      scenes.push((scene = { label, speeches: [] }));
      speech = null;
      left.headings.push(p);
      // The cast line, on the heading's line or the next, carried over the lines that end with a comma.
      cast = s.groups.cast ?? null;
      if (cast) left.cast.push(cast);
      continue;
    }
    if (!scene) throw new Error(`${id}: text before the first scene: ${p.slice(0, 60)}`);
    if (cast === null || /,$/.test(cast)) {
      if (!scene.speeches.length && (cast === null || /,$/.test(cast))) {
        cast = cast === null ? p : `${cast} ${p}`;
        left.cast.push(p);
        continue;
      }
    }
    const n = NAME.exec(p);
    if (n) {
      speech = { speaker: n[1], lines: [] };
      scene.speeches.push(speech);
      if (n[2]) left.directions.push(n[2]);
      if (n[3]) speech.lines.push(tidy(n[3]));
      continue;
    }
    // A direction in parentheses set as a paragraph of its own, before any speech, goes with the others below.
    if (!speech && /^\([^()]*\)\.?$/.test(p) && !sole[scene.label]) {
      left.directions.push(p);
      parenthesized++;
      continue;
    }
    if (!speech && sole[scene.label]) scene.speeches.push((speech = { speaker: sole[scene.label], lines: [] }));
    if (!speech) throw new Error(`${id}: ${scene.label} has words with no speaker: ${p.slice(0, 60)}`);
    speech.lines.push(tidy(p));
  }
  // The directions in parentheses inside the speeches, and the speeches left with nothing but a direction.
  let found = parenthesized;
  for (const s of scenes) {
    for (const sp of s.speeches) {
      sp.lines = sp.lines
        .map((line) =>
          tidy(
            line.replace(/ ?\(([^()]*)\)/g, (all, inner) => {
              found++;
              left.directions.push(inner);
              return "";
            }),
          ),
        )
        .filter(Boolean);
    }
    // A speech is one paragraph of prose in these prints: the line breaks Surya set inside it, where its layout
    // pass cut a block in two, are spaces.
    if (oneParagraph) for (const sp of s.speeches) if (sp.lines.length > 1) sp.lines = [sp.lines.join(" ")];
    s.speeches = s.speeches.filter((sp) => sp.lines.length);
    if (!s.speeches.length) throw new Error(`${id}: ${s.label} has no speech`);
    for (const sp of s.speeches) sp.lines = sp.lines.map(frenchSpacing);
  }
  if (found !== directions) throw new Error(`${id}: ${found} directions in parentheses, not ${directions}`);
  for (const entry of drop) if ((dropped.get(entry) ?? 0) !== entry[1]) throw new Error(`${id}: the direction "${entry[0]}" is met ${dropped.get(entry) ?? 0} times, not ${entry[1]}`);
  const perAct = acts.map((_, i) => scenes.filter((s) => s.label.startsWith(`${acts[i][1]},`)).length);
  if (JSON.stringify(perAct) !== JSON.stringify(counts)) throw new Error(`${id}: ${perAct.join(", ")} scenes, not ${counts.join(", ")}`);
  return { scenes, left };
}

/** A play's units: each scene's speeches grouped by groupPlayLines, with the seams speechSeams records. */
export function ocrPlayUnits(scenes, { groupPlayLines }, id) {
  return scenes.flatMap(({ label, speeches }) => {
    const passages = groupPlayLines(speeches, { proseWidth: PLAY_LINE_MAX });
    const seams = speechSeams(passages, speeches, { what: `${id}: ${label}` });
    return passages.map((text, i) => ({ section: label, text, ...seams[i] }));
  });
}

/** Roman numerals as the prints number their scenes. */
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];

// ── Le Jeu de l'amour et du hasard ───────────────────────────────────────────────────────────────────────────────

const ID = "le-jeu-de-l-amour-et-du-hasard";
const SOURCE = fileURLToPath(new URL(`../../sources/${ID}/nelson-1915-ocr.zip`, import.meta.url));
export const SHA256 = "5a763c2c3ef5630464572e5e351e9b3b86d6300290b344ba1ec4344b25f2ce3b";

/** The speakers, as the print names them. */
export const SPEAKERS = ["MONSIEUR ORGON", "UN VALET", "SILVIA", "LISETTE", "MARIO", "DORANTE", "ARLEQUIN"];

/**
 * The running heads: the page number and the title on the even pages (Surya reads "IEU", "DÛ", "HASAR", "300" for
 * 390), with the pencil marks it read beside them, and the act and scene on the odd pages, where it kept them.
 */
const RUNNING_HEAD = /^(?:[^\n]*\s)?\d{3} LE [IJ]EU DE L’AMOUR ET D[UÛ] HASARD?(?:\s[^\n]*)?$|^ACTE I{1,3} — SCÈNE [IVX]+$/;

export const SPEC = {
  id: ID,
  acts: [
    ["ACTE PREMIER", "Acte premier"],
    ["ACTE DEUXIÈME", "Acte deuxième"],
    ["ACTE TROISIÈME", "Acte troisième"],
  ],
  scene: /^SCÈNE (?<number>PREMIÈRE|[IVX]+)(?: (?<cast>.+))?$/,
  sceneLabel: (act, n) => `${act}, scène ${n === 1 ? "première" : ROMAN[n - 1]}`,
  scenes: [10, 13, 9],
  names: SPEAKERS,
  sole: { "Acte deuxième, scène VIII": "SILVIA" },
  directions: 24,
  oneParagraph: true,
};

/** [page, as the vendored text has it, as the page prints it]: see the header. */
export const ERRATA = [
  [353, "SILVIA.\n\nNote Out\n\nLe", "SILVIA.\n\nLe"],
  [354, "mariée?\n\nSTLVIA.\n\nPremièrement", "mariée?\n\nSILVIA.\n\nPremièrement"],
  [354, "LISETTE.\n\n0 Cela", "LISETTE.\n\nCela"],
  [355, "presque tant pis. 9\n\nLISETTE.", "presque tant pis.\n\nLISETTE."],
  [355, "bien nétéroclite! 5\n\nSILVIA", "bien hétéroclite !\n\nSILVIA"],
  [355, "Volontiers s in bel", "Volontiers un bel"],
  [356, "ce superflulà sera", "ce superflu-là sera"],
  [356, "avec // lui", "avec lui"],
  [356, "l'ai répondu moimême; sa", "l'ai répondu moi-même ; sa"],
  [357, "l'en- 4 vironne. N'est-ce", "l’environne. N'est-ce"],
  [357, "s'em- 5 porter contre", "s’emporter contre"],
  [357, "qu'un mari.\n\n8 4 --- - 4 200 ·\n\ngrin ", "qu'un mari.\n\ngrin "],
  [358, "réflexions.\n\n131 ....\n\nLISETTE", "réflexions.\n\nLISETTE"],
  [359, "ce mariagelà avec", "ce mariage-là avec"],
  [361, "à 1, toute", "à toute"],
  [361, "plaît.\n\n-SILVIA", "plaît.\n\nSILVIA"],
  [362, "ORGON.\n\n/ Ne", "ORGON.\n\nNe"],
  [362, "MARIO.\n\nTe suivrai vos", "MARIO.\n\nJe suivrai vos"],
  [363, "qu'ils valent. 3\n\n\"At", "qu'ils valent.\n\n\"At"],
  [364, "362 LE IEU DE L'AMOUR", "362 LE JEU DE L'AMOUR"],
  [364, "ET DÛ HASARD", "ET DU HASARD"],
  [365, "\nMONSIEUR ORGAN.\nEt", "\nMONSIEUR ORGON.\nEt"],
  [365, " Lisette? STEVIA.\n\nLisette", " Lisette? SILVIA.\n\nLisette"],
  [366, "cœur ⊱n'a", "cœur n'a"],
  [367, "plus commodé- ment. Tu", "plus commodément. Tu"],
  [367, "serviteur\n\nMARIO", "serviteur.\n\nMARIO"],
  [367, "sur-lechamp à", "sur-le-champ à"],
  [368, "j'en\n\n9 veux", "j'en veux"],
  [368, "procès; retironsnous. Dorante", "procès ; retirons-nous. Dorante"],
  [368, "d'honneur.\n\nSCÈNE VII : be and founds\n\nSILVIA,", "d'honneur.\n\nSCÈNE VII\n\nSILVIA,"],
  [370, "pas?\n\nSTLVIA.\n\nNon", "pas?\n\nSILVIA.\n\nNon"],
  [371, "c'est un homme 2 de condition", "c'est un homme de condition"],
  [371, "va L à", "va à"],
  [371, "je te l'ai 5 souhaitée d'abord", "je te l'ai souhaitée d'abord"],
  [371, "te fallait 6 encore cette", "te fallait encore cette"],
  [372, "part.\n\n3 A", "part.\n\nA"],
  [372, "devrais // déjà", "devrais déjà"],
  [372, "fait.\n\nThe street is the\n\nDORANTE", "fait.\n\nDORANTE"],
  [373, "maîtresse /\nte", "maîtresse te"],
  [373, "SILVIA.\n\nLe bien, ", "SILVIA.\n\nEh bien, "],
  [373, "comment il se tion and realization of the\n\n7 ", "comment il se\n\n7 "],
  [374, ", SILVIA, ARLEOUIN.\n\nARLEQUIN.\n\nZ. Ah! te voilà, Bourguignon", ", SILVIA, ARLEQUIN.\n\nARLEQUIN.\n\nAh! te voilà, Bourguignon"],
  [374, "avec 4)\n\nSILVIA", "avec ma femme.\n\nSILVIA"],
  [375, "femme, autant 1 vaut. Je", "femme, autant vaut. Je"],
  [375, "qu'on ?\ny", "qu'on y"],
  [376, "DU HASARD\n\nThe Arlequin.\n\nPardi! voilà", "DU HASARD\n\nARLEQUIN.\n\nPardi! voilà"],
  [376, "un beaupère de", "un beau-père de"],
  [376, "SILVIA\n\nEn", "SILVIA.\n\nEn"],
  [376, "votre beaupère de", "votre beau-père de"],
  [376, "ARLEQUIN.\n\n3\n\nBon", "ARLEQUIN.\n\nBon"],
  [377, "toi.\n\nJe", "toi.\n\nARLEQUIN.\n\nJe"],
  [377, "du mélan- 4 colique; je", "du mélancolique ; je"],
  [377, "aventure-ci 🦽 m'étourdit", "aventure-ci m'étourdit"],
  [377, "fasse?\n\n6\n\nARLEQUIN", "fasse ?\n\nARLEQUIN"],
  [377, "demande mille 4\n\nrent ", "demande mille\n\nrent "],
  [378, "ORGON.\n\nTe suis, ", "ORGON.\n\nJe suis, "],
  [378, "personne.\n\n1\n\nMONSIEUR", "personne.\n\nMONSIEUR"],
  [378, "pas.\n\nand the second ACTE", "pas.\n\nACTE"],
  [379, "De quot s'agit-il", "De quoi s'agit-il"],
  [379, "de Mile Silvia", "de Mlle Silvia"],
  [379, "modestie, il ate Marganiana wing more\n\n378 LE", "modestie, il\n\n378 LE"],
  [380, "fille. Îl est ", "fille. Il est "],
  [380, "ORGON.\n\nTe vous en", "ORGON.\n\nJe vous en"],
  [380, "Lisette, (Il", "Lisette. (Il"],
  [380, "ne laissera 5 pas que", "ne laissera pas que"],
  [381, "le rebuter. 2\n\nMONSIEUR ", "le rebuter.\n\nMONSIEUR "],
  [381, "se gouvernet-il", "se gouverne-t-il"],
  [381, "qu'il fait 1\n\n380 ", "qu'il fait\n\n380 "],
  [382, "cher beaupère, ou", "cher beau-père, ou"],
  [382, "marier.\n\n1. June 4- 7%\n\nACTE", "marier.\n\nACTE"],
  [383, "II — SCÈNE III\n\nARLEOUIN.\n\nJe ", "II — SCÈNE III\n\nARLEQUIN.\n\nJe "],
  [384, "valet.\n\nm 1\n\nSCÈNE", "valet.\n\nSCÈNE"],
  [385, "DORANTE.\nTe n'ai ", "DORANTE.\nJe n'ai "],
  [385, "mots, cela... (A\n\nLisette.) Ma reine, excusez", "mots, cela... (A Lisette.) Ma reine, excusez"],
  [385, "pas, et retirezvous.\n\n384", "pas, et retirez-vous.\n\n384"],
  [387, "choisir encore.\n\nI. 4864\n\nC ", "choisir encore.\n\nC "],
  [388, "LISETTE\n\nPuissent", "LISETTE.\n\nPuissent"],
  [389, "le renvoyer complete weeking a server\n\n388 ", "le renvoyer\n\n388 "],
  [390, "j'ordonne.\n\nSTLVIA.\n\nFort", "j'ordonne.\n\nSILVIA.\n\nFort"],
  [390, "plus, écoutez- moi comme votre ", "plus, écoutez-moi comme votre "],
  [391, "rebutant?\n\nSH.VIA.\n\nIl", "rebutant?\n\nSILVIA.\n\nIl"],
  [392, "cela vousmême? Qu'entendez-vous", "cela vous-même ? Qu'entendez-vous"],
  [392, "larmes.\n\nEn", "larmes.\n\nLISETTE.\n\nEn"],
  [393, "finesse entendezvous à", "finesse entendez-vous à"],
  [393, "qui parlezvous? Qui", "qui parlez-vous ? Qui"],
  [395, "m'ôtes peutêtre tout", "m'ôtes peut-être tout"],
  [397, " il lui vient là !-\n\n396", " il lui vient là !\n\n396"],
  [399, "bien, Bourguignon?\n\nthe reserve to\n\n398 LE", "bien, Bourguignon?\n\n398 LE"],
  [400, "DORANTE.\nTe ne ", "DORANTE.\nJe ne "],
  [400, "fois\n\nSCÈNE", "fois.\n\nSCÈNE"],
  [401, "tu 🙏 t'emportes", "tu t'emportes"],
  [403, "pas tranquille.\n\nken, Mr. A. J.\n\n402 ", "pas tranquille.\n\n402 "],
  [404, "encore? Îe suis ", "encore? Je suis "],
  [404, "pas? 4 500 - 10 B\n\nSILVIA", "pas ?\n\nSILVIA"],
  [405, "SILVIA\n\nPourquoi", "SILVIA.\n\nPourquoi"],
  [409, "y ajoutestu encore", "y ajoutes-tu encore"],
  [409, "DORANTE.\n\nTe suivrai tes", "DORANTE.\n\nJe suivrai tes"],
  [409, "d'autres nouvelles! Vi to / - - - - ...\n\n408 ", "d'autres nouvelles!\n\n408 "],
  [410, "pas.\n\n11.70 in the state of the state of Description of ACTE TROISIÈME g ( )\n\nSCÈNE PREMIÈRE ", "pas.\n\nACTE TROISIÈME\n\nSCÈNE PREMIÈRE "],
  [412, "nom? Ecoute; si", "nom? Écoute; si"],
  [412, "nous brouil- lera ensemble", "nous brouillera ensemble"],
  [412, " en dépit du s buffet.\n\nSCÈNE", " en dépit du sort qui ne m'a mis qu'au buffet.\n\nSCÈNE"],
  [413, "moi-même, est încroyable... Je", "moi-même, est incroyable... Je"],
  [413, "Lisette out du", "Lisette eût du"],
  [414, "petites délicatesseslà que", "petites délicatesses-là que"],
  [416, "Lisette?\n\nSTLVIA:\n\nQu'avez-vous, monsieur", "Lisette?\n\nSILVIA.\n\nQu'avez-vous, monsieur"],
  [416, "paraissez émii\n\nMARIO.", "paraissez ému.\n\nMARIO."],
  [417, "se fâche.\n218-1-61\nA Contract\n\n416 ", "se fâche.\n\n416 "],
  [419, "voilà?\n\nSTLVIA.\n\nOui", "voilà?\n\nSILVIA.\n\nOui"],
  [419, "inquiétude.\n\nMONSIÉUR ORGON.\n", "inquiétude.\n\nMONSIEUR ORGON.\n"],
  [421, "unis.\n\n2 cc.\n\nSCÈNE", "unis.\n\nSCÈNE"],
  [421, "SILVIA, MARIO,\n\nLISETTE\n\nMONSIEUR ORGON.\n\nPaix", "SILVIA, MARIO, LISETTE.\n\nMONSIEUR ORGON.\n\nPaix"],
  [421, "rien?\n\nSTLVIA.\n\nNon", "rien?\n\nSILVIA.\n\nNon"],
  [422, "ne soutiendrat-elle", "ne soutiendra-t-elle"],
  [423, "petits motslà, et", "petits mots-là, et"],
  [423, "de vous ré-\n\nوالمراجع والمحارات\n\n422 LE JEU DE L'AMOUR ET DU HASARD\n\npondre; je", "de vous répondre; je"],
  [424, "LISETTE.\n\nTe regarde pourtant", "LISETTE.\n\nJe regarde pourtant"],
  [424, "jour.\n\nPar\n\nLISETTE.\n\nNous ne sauriez", "jour.\n\nLISETTE.\n\nVous ne sauriez"],
  [425, "connais.\n\n'ARLEQUIN", "connais.\n\nARLEQUIN"],
  [425, " n'aj pas", " n'ai pas"],
  [425, "cela?\n\nARLEQUIN. Eh! voilà où git le", "cela?\n\nARLEQUIN.\n\nEh! voilà où gît le"],
  [426, "C'est iui qui", "C'est lui qui"],
  [426, "\nLISETTE.\nFaguin!\n\nARLEQUIN", "\nLISETTE.\nFaquin!\n\nARLEQUIN"],
  [427, "part.\nTe n'ai ", "part.\nJe n'ai "],
  [427, "! ah! je ne", "! ah ! ah ! je ne"],
  [427, "ce partilà à", "ce parti-là à"],
  [427, "madame.\n\n1000\n\nARLEQUIN", "madame.\n\nARLEQUIN"],
  [427, "ou l'équivalent.\nI. (1) 14 a\n\n426 ", "ou l'équivalent.\n\n426 "],
  [428, "Prends to revanche", "Prends ta revanche"],
  [428, "ah I\n\nSCÈNE", "ah!\n\nSCÈNE"],
  [429, "DORANTE.\n\nOuelle sorte d'histoire", "DORANTE.\n\nQuelle sorte d'histoire"],
  [429, "la casague sur", "la casaque sur"],
  [431, "parler moi- même, et je ne", "parler moi-même, et je ne"],
  [432, "cela?\n\nSTLVIA.\n\nIl", "cela?\n\nSILVIA.\n\nIl"],
  [432, "Lisette.\n\nSTLVIA.\n\nPrenez", "Lisette.\n\nSILVIA.\n\nPrenez"],
  [433, "bien làdessus.\n\nDORANTE", "bien là-dessus.\n\nDORANTE"],
  [435, "honte encore", "honte que mon orgueil tînt encore"],
  [435, "et croyezvous que", "et croyez-vous que"],
  [435, "puisse durer?\n\n434 LE JEU DE", "puisse durer?\n\nDORANTE.\n\nVous m'aimez donc ?\n\n434 LE JEU DE"],
  [436, "ferez.\n8\n\nDORANTE", "ferez.\n\nDORANTE"],
  [438, "notre_connaissance", "notre connaissance"],
  [438, "saute, marquis!\n\nfrage we\n", "saute, marquis!\n"],
];

/** The scenes of the play from the vendored source. */
export function sceneList(source) {
  const text = pageErrata(source, ERRATA, ID);
  const paragraphs = playParagraphs(text, { id: ID, heads: RUNNING_HEAD, headCount: 43, names: SPEAKERS, tails: 6, runIn: 8 });
  return ocrScenes(paragraphs, SPEC).scenes;
}

export default {
  id: ID,
  title: "Le Jeu de l'amour et du hasard",
  englishTitle: "The Game of Love and Chance",
  language: "fr",
  author: "Marivaux",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1730",
  description:
    "Promise à Dorante, qu'elle ne connaît pas, Silvia prend la place de sa suivante Lisette pour l'observer, sans savoir qu'il a eu la même idée et vient chez monsieur Orgon déguisé en valet sous le nom de Bourguignon, la comédie en trois actes de Marivaux.",
  caution: "ocr",
  // The lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Le Jeu de l'amour et du hasard",
      load: () => ocrSources(SOURCE, SHA256)[0],
      units: (source, helpers) => ocrPlayUnits(sceneList(source), helpers, ID),
    },
  ],
};

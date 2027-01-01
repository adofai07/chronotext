// Le Tartuffe, ou l'Imposteur, Molière (1622–1673): the comedy in five acts and in verse, played in its final form at
// the Palais-Royal on 5 February 1669 and printed that year (achevé d'imprimer of 23 March 1669), with the preface
// Molière wrote for it and the three placets to the king that the Œuvres of 1682 print before it.
//
// Printing: Œuvres complètes de Molière, edited by Charles Louandre (1812–1882), Paris, Charpentier, [1910], tome II,
// pp. 374–462 of the scan (printed pp. 564–652). Louandre follows the original editions and keeps their spelling of
// the seventeenth century as he prints it ("étoit", "connoître", "ame", "grace"), with the accents of his type, which
// are not always the modern ones ("pere", "dignites", "déja", "piéges", "l'héure", a misprint). His type is worn: a
// circumflex often shows as one stroke, like a grave or an acute, in "Peut-être" and "mêmes" (p. 433) as in "honnête"
// and "fête", and there the word keeps its circumflex, as the print sets it everywhere else ("même" 32 times).
//
// Scan and pins: the University of Toronto's copy, scanned by archive.org (uvrescompltesd02moliuoft, the item's PDF,
// SHA-256 44e97610…), read with Surya OCR by scripts/ocr/ocr.py (job "le-tartuffe" of scripts/ocr/queue.json) and
// corrected by scripts/ocr/correct.mjs against the witnesses of the same printing (see "French" in
// scripts/ocr/README.md). The corrected text and its page index are vendored as
// scripts/sources/le-tartuffe/louandre-1910-ocr.zip, read with ocrSources and pinned by its SHA-256 (SHA256 below).
//
// Witnesses: archive.org's own OCR of the same scan (uvrescompltesd02moliuoft_djvu.txt, SHA-256 1566fa28…), and the
// fr.wikisource transcription of this printing ("Tartuffe ou l'Imposteur/Édition Louandre, 1910", its Préface, three
// Placets and five acts at revisions 13165041–13165059), which was not used as the text: it modernises the print's
// spelling ("était", "âme", "À") and leaves out many of its commas. correct.mjs cut the notes Surya ran into the text
// (Louandre's notes at the foot of 17 pages, and "(Aimé Martin.)" on p. 448), took what the witnesses settle (442
// places: letters OCR confuses, a missing cedilla, a stop read for a comma where both witnesses read the comma) and
// listed the rest, 689 places, with 24 note calls.
//
// What was settled: every listed place and every note call (713 in all) was read on the page images, and what the
// print has there is put in by ERRATA (each found exactly once, or the build throws), generated in the text's order
// from those readings: 404 of the 713 places differ from Surya's reading. Most are Surya's misreadings ("hypotrites",
// "your" for vous, "DOBINE"), Louandre's note calls it read as figures or marks ("Corneille'", "cœur 2.", "touche*"),
// commas the print sets where Surya read a stop at a line's end, and the running heads it kept ("ACTE II. SCENE
// III."). The print's own forms stay where the witnesses read otherwise: its accents and their lack ("grace",
// "desirs", "precises", "dépensière" as "depensière", "méprise" as "meprise", "déja", "piéges"), "crioient",
// "parcequ'il", "poëme", the stop it leaves out ("de privilégiés Celui-ci est"), and the "Hé? que veux-tu" it prints
// for "Hé!". A few lines Surya lost are put back as the page prints them: Tartuffe's "Mon dessein…." in Act IV, scene
// 7, the name CLÉANTE in Act IV, scene 1, the "A" that opens "A votre nez, mon frère" in Act I, scene 1, and a junk line
// of the scene heading of Act V, scene 6 goes. The guillemets the print sets at the start of each line of the Prince de
// Condé's words quoted in the preface go, the paragraph being joined. Read beyond the listed places, and put right at
// the end of ERRATA: the parentheses Surya lost around a few directions, four lines of verse it set in lower case or
// read a name in ("il", "fort", "orgon"), the speck the print sets for the "été" it drops in the preface's first line
// ("qui a · longtemps persécutée", kept without the speck), and "siége", found while measuring. A later reading of
// the accents against the rest of the edition found nine circumflexes read as a grave, left as Surya read them ("une
// visite honnète", "une honnète misère", "s'arrète", "effort extrème", "m'ètre permis", "lui-mème", "équité suprème")
// or set so after the place was read ("la fète", "une honnète retraite"): each has its circumflex back.
//
// Verse: Surya ran 78 lines of verse into the line before (where both were full lines of the print); VERSE_LINES gives
// each such line's opening words, and the line is set apart again. They were found by Surya's own line boxes: each is
// a line of the print that opens with a capital, as every line of the play's verse does.
//
// Left out: the editor's apparatus (Louandre's Notice, pp. 364–373, his notes and their calls); the list of
// characters and the line on the setting; the headings (their labels instead); as in the other plays of the catalog,
// the stage directions, those set in parentheses as lines of their own or in a line of verse, and those after a
// speaker's name ("ORGON, à Cléante.", "TARTUFFE, parlant haut à son valet, qui est dans la maison, dès qu'il aperçoit
// Dorine."); and the lines that close an act ("FIN DU PREMIER ACTE.") and the play ("FIN DU TARTUFFE").
//
// Stops: the print drops the stop at the end of 16 speeches ("Adieu", "Sortez", "Fort bien"); it is put back as the
// transcription of this printing reads it (SPEC.stops), as Le Malade imaginaire takes the transcription's correction of
// the same misprint in this edition, so that no passage ends without one.
//
// Caution: the words are the OCR's as corrected and settled on the scans, but the text has not been proofread
// against the scan as a whole, so a few may still be wrong, which the reader is told (`caution: "ocr"`). Measured on
// the page images, word by word, on passages of the built book drawn at random and located through the page index: ten
// passages (1,361 words) kept 5 faults ("siège" and "Ètes" twice for the print's "siége" and "Êtes", a "!" for its
// "?", a space before "..."), all put right since with their causes (the space before the dots and stops, a mark taken
// from the transcription where both OCR readings agreed); eleven more drawn afterwards (1,187 words) kept none, and
// four more runs (about 640 words, pp. 374, 418, 433, 444–445) none: about 1.6 in 1,000 over the three samples.
//
// Typography: French spacing is set on every line (frenchSpacing in scripts/lib/french-spacing.mjs); the print's
// straight apostrophe stays, a run of spaces becomes one, and none is left before a stop, a comma or the dots after a
// word, where Surya set one or a note's call was taken out.
//
// Sections: "Préface", "Premier placet", "Second placet", "Troisième placet", then one for each scene, labelled with
// the act and the scene as the print heads them ("ACTE PREMIER.", "SCÈNE I."), as the other plays of this edition are:
// "Acte premier, scène I" to "Acte cinquième, scène VIII" (six scenes in Act I, four in Act II, seven in Act III, eight
// in Acts IV and V). The preface's paragraphs are prose; each placet keeps its title lines ("PRÉSENTÉ AU ROI" and
// what the print sets under it) and its "SIRE," on lines of their own before its paragraphs. In the play, each speech
// opens with its speaker's name in capitals, as the print sets it in small capitals; an alexandrine shared by several
// speakers keeps each part on its speaker's line, without the indent the print gives the parts after the first.
//
// Passages: groupPlayLines (scripts/lib/chunker.mjs, bound to French) groups the lines of a scene, two to six of a
// speech or a short exchange of several, each speech opening with its speaker's name, and keeps going to the end of
// the speaker's sentence; a passage that carries on the speech the one before it ends with names its speaker again,
// and records that name, what parted the two and the marks the cut added (speechSeams, through playUnits in
// le-malade-imaginaire.mjs), so that a merge of the two reads as one speech. The preface and the placets are grouped
// with groupBlocks (scripts/lib/sources/prose-verse.mjs), which reads every passage back against the text.
//
// The reader of Louandre's Molière from these OCR texts (applyErrata, restoreLines, readLouandre, louandreUnits) is
// exported for the other play of tome II read so (Le Misanthrope; Dom Juan uses the tome III reader).

import { fileURLToPath } from "node:url";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { ocrSources } from "../../lib/sources/ocr.mjs";
import { groupBlocks, proseBlock } from "../../lib/sources/prose-verse.mjs";
import { ACTS, playUnits } from "./le-malade-imaginaire.mjs";

const ID = "le-tartuffe";
const TITLE = "Le Tartuffe";
const SOURCE = fileURLToPath(new URL("../../sources/le-tartuffe/louandre-1910-ocr.zip", import.meta.url));
export const SHA256 = "7ffcf3660c44b1cfc5596bc7670978c8d56b9ea056c03a4ae0bc661bb554b65b";

// ── Louandre's Molière, read from the OCR ────────────────────────────────────────────────────────────────────────

/** The acts as the print heads them (their labels are ACTS: "Acte premier" …), and the scenes' numbers. */
const ACT_HEADINGS = ["ACTE PREMIER.", "ACTE SECOND.", "ACTE TROISIÈME.", "ACTE QUATRIÈME.", "ACTE CINQUIÈME."];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
/** A scene's heading as Surya reads it: "SCÈNE III. — ELMIRE, TARTUFFE.", with or without its accent and stop. */
const SCENE = /^SC[ÈE]NE ([IVX]+)\.? ?(?:-{1,2}|—) /;
/** The line that closes an act or the play. */
const END = /^FIN D/;

/** Letters without their marks, in capitals: how a speaker's name is matched ("CLEANTE" is CLÉANTE). */
const folded = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();
const tidy = (text) => text.replace(/\s+/g, " ").trim();

/** Applies errata [as the text has it, as the page prints it], each of which must be found exactly once, in order. */
export function applyErrata(text, errata, what) {
  let out = text;
  for (const [from, to] of errata) {
    const found = out.split(from).length - 1;
    if (found !== 1) throw new Error(`${what}: erratum ${JSON.stringify(from)} found ${found} times`);
    out = out.replace(from, () => to);
  }
  return out;
}

/** Sets apart again the lines of verse Surya ran on: each opening, found exactly once after a space, opens a line. */
export function restoreLines(text, openings, what) {
  let out = text;
  for (const opening of openings) {
    const found = out.split(` ${opening}`).length - 1;
    if (found !== 1) throw new Error(`${what}: the line "${opening}" found ${found} times after a space`);
    out = out.replace(` ${opening}`, () => `\n${opening}`);
  }
  return out;
}

/**
 * A play of Louandre's edition from its OCR text (errata applied, lines restored): { front, scenes, left }.
 *
 * `spec`:
 * - `id`; `speakers`, the names as the print sets them (matched without their accents: Surya's "CLEANTE" is CLÉANTE);
 * - `scenes`, how many scenes each act has; `verse`, true for a play in verse (each line a line of its own), false for
 *   one in prose (each paragraph of a speech a line);
 * - `start`, the line the play opens with (its first act's heading), `end`, the line that closes it;
 * - `front`, the parts before the play, [{ heading, label, title? }] in order, each from its heading to the next (or to
 *   `cast`): `title`, how many lines after the heading are its title, kept as lines of their own, the paragraphs after
 *   them being prose (a line that ends in a comma, the placets' "SIRE,", keeps a line of its own too);
 * - `cast`, the line the list of characters opens with, and `castEnd`, its last line (the setting): left out;
 * - `sole`: { scene label → speaker } for a scene whose speech opens with no name.
 *
 * `front`: [{ label, blocks }] (blocks as groupBlocks takes them); `scenes`: [{ label, speeches: [{ speaker, lines }] }],
 * each line French-spaced; `left`: what was left out (the headings, the directions, the lines that close the acts).
 */
export function readLouandre(text, spec) {
  const { id, speakers, scenes: counts, verse, start, end, front = [], cast, castEnd, sole = {}, stops = [] } = spec;
  const lines = text.split("\n").map(tidy);
  const at = (line, from = 0) => {
    const found = lines.indexOf(line, from);
    if (found < 0) throw new Error(`${id}: no line "${line}"`);
    return found;
  };
  const left = { headings: [], stages: [], ends: [], names: [] };
  // French spacing, one space for a run of them, and none before a stop, a comma or the dots after a word, where a
  // note's call was taken out or Surya set one ("démon .", "Monsieur ...").
  const spaced = (line) => frenchSpacing(line.replace(/(?<=[\p{L}\p{N}]) +(?=[.,])/gu, "")).replace(/ {2,}/g, " ");

  // The parts before the play: each from its heading to the next part's, its title lines apart, then paragraphs.
  const playAt = at(start);
  const frontParts = [];
  for (const [i, part] of front.entries()) {
    const from = at(part.heading);
    const to = i + 1 < front.length ? at(front[i + 1].heading, from) : cast ? at(cast, from) : playAt;
    left.headings.push(part.heading);
    const blocks = [];
    let paragraph = [];
    let title = part.title ?? 0;
    // A paragraph opens a line where it opens the part or follows a line set apart.
    let apart = true;
    const flush = () => {
      if (paragraph.length) blocks.push(proseBlock(spaced(paragraph.join(" ")), apart ? "\n" : " "));
      if (paragraph.length) apart = false;
      paragraph = [];
    };
    for (let k = from + 1; k < to; k++) {
      const line = lines[k];
      if (!line) {
        flush();
        continue;
      }
      if (title > 0 || /,$/.test(line)) {
        flush();
        blocks.push(proseBlock(spaced(line), "\n"));
        apart = true;
        if (title > 0) title -= 1;
        continue;
      }
      paragraph.push(line);
    }
    flush();
    if (!blocks.length) throw new Error(`${id}: ${part.label} is empty`);
    frontParts.push({ label: part.label, blocks });
  }
  if (cast) {
    const from = at(cast);
    const to = at(castEnd, from);
    if (to > playAt) throw new Error(`${id}: the list of characters runs into the play`);
    left.cast = lines.slice(from, to + 1).filter(Boolean);
  }

  // The play.
  const known = [...speakers].sort((a, b) => b.length - a.length).map((name) => [folded(name), name]);
  /** A speaker's heading: the name, then nothing, a stop, or a direction after a comma, a semicolon or a space. */
  const heading = (line) => {
    for (const [key, name] of known) {
      const head = line.slice(0, key.length);
      if (folded(head) !== key || head !== head.toUpperCase()) continue;
      const rest = line.slice(key.length);
      if (rest === "" || /^[.:]$/.test(rest)) return { name, direction: "" };
      const m = /^[,;.]? (\S.*)$/.exec(rest);
      if (m && !/^\p{Lu}/u.test(m[1].replace(/^[(]/, ""))) return { name, direction: m[1] };
      if (m && /^\(/.test(m[1])) return { name, direction: m[1] };
    }
    return null;
  };
  const scenes = [];
  let act = -1;
  let scene = null;
  let speech = null;
  let seen = counts.map(() => 0);
  let depth = 0;
  let stage = "";
  /** How a scene heading's line ends: "," or "word" where its cast may run on to the next line. */
  const castOf = (line) => (/,$/.test(line) ? "," : /\p{L}$/u.test(line) ? "word" : null);
  let castLine = null;
  let direction = false;
  let blank = true;
  for (let k = playAt; k < lines.length; k++) {
    const line = lines[k];
    if (!line) {
      blank = true;
      continue;
    }
    if (line === end) {
      left.ends.push(line);
      if (lines.slice(k + 1).some(Boolean)) throw new Error(`${id}: text after "${end}"`);
      break;
    }
    // A direction after a speaker's name that runs on to the next line, up to its stop.
    if (direction) {
      left.stages[left.stages.length - 1] += ` ${line}`;
      direction = !/[.)]$/.test(line);
      continue;
    }
    // A scene heading's cast that runs on to the next line: after a comma, or a name the line end broke ("MADAME
    // PER" / "NELLE, ORGON, …"), a line that lists names.
    if (castLine === "," || (castLine === "word" && /,/.test(line) && !/\p{Ll}/u.test(line))) {
      left.headings[left.headings.length - 1] += ` ${line}`;
      castLine = castOf(line);
      continue;
    }
    castLine = null;
    if (depth === 0) {
      const actAt = ACT_HEADINGS.findIndex((h) => folded(h) === folded(line));
      if (actAt >= 0) {
        if (actAt !== act + 1) throw new Error(`${id}: "${line}" out of order`);
        act = actAt;
        scene = speech = null;
        left.headings.push(line);
        continue;
      }
      const sceneAt = SCENE.exec(line);
      if (sceneAt) {
        if (act < 0) throw new Error(`${id}: a scene before the first act`);
        seen[act] += 1;
        if (sceneAt[1] !== ROMAN[seen[act] - 1]) throw new Error(`${id}: ${ACTS[act]} heads its scene ${seen[act]} "${line}"`);
        scenes.push((scene = { label: `${ACTS[act]}, scène ${ROMAN[seen[act] - 1]}`, speeches: [] }));
        speech = null;
        left.headings.push(line);
        castLine = castOf(line);
        continue;
      }
      if (END.test(line)) {
        left.ends.push(line);
        continue;
      }
      const named = heading(line);
      if (named) {
        if (!scene) throw new Error(`${id}: a speaker before the first scene: "${line}"`);
        scene.speeches.push((speech = { speaker: named.name, lines: [] }));
        left.names.push(line);
        if (named.direction) {
          left.stages.push(named.direction);
          direction = !/[.)]$/.test(named.direction);
        }
        blank = true;
        continue;
      }
    }
    // Words, with the directions set in parentheses taken out (they may run over several lines).
    let kept = "";
    for (const ch of line) {
      if (ch === "(") {
        if (depth === 0) stage = "";
        depth += 1;
      }
      if (depth > 0) stage += ch;
      else kept += ch;
      if (ch === ")") {
        if (depth === 0) throw new Error(`${id}: a ")" with no "(" in "${line}"`);
        depth -= 1;
        if (depth === 0) left.stages.push(tidy(stage));
      }
    }
    if (depth > 0) stage += " ";
    kept = tidy(kept);
    if (!kept) continue;
    if (!scene) throw new Error(`${id}: words outside a scene: "${line}"`);
    if (!speech && sole[scene.label]) scene.speeches.push((speech = { speaker: sole[scene.label], lines: [] }));
    if (!speech) throw new Error(`${id}: ${scene.label} has words before its first speaker: "${line}"`);
    if (verse || blank || !speech.lines.length) speech.lines.push(kept);
    else speech.lines[speech.lines.length - 1] += ` ${kept}`;
    blank = false;
  }
  if (depth > 0) throw new Error(`${id}: a direction never closes`);
  seen.forEach((n, i) => {
    if (n !== counts[i]) throw new Error(`${id}: ${ACTS[i]} has ${n} scenes, not ${counts[i]}`);
  });
  // The stop the print drops at the end of a speech, put back (`stops`: [the speech's last words, the mark, and how
  // many speeches end so, if more than one]).
  for (const [ending, mark, times = 1] of stops) {
    const found = scenes.flatMap((s) => s.speeches).filter((sp) => sp.lines.at(-1)?.endsWith(ending));
    if (found.length !== times) throw new Error(`${id}: a speech ending "${ending}" found ${found.length} times, not ${times}`);
    for (const sp of found) sp.lines[sp.lines.length - 1] += mark;
  }
  for (const s of scenes) {
    if (!s.speeches.length) throw new Error(`${id}: ${s.label} has no speech`);
    const open = s.speeches.find((sp) => /[\p{L}\p{N}]$/u.test(sp.lines.at(-1) ?? ""));
    if (open) throw new Error(`${id}: ${s.label} has a speech that ends without a mark: "${open.lines.at(-1)}"`);
    for (const [i, sp] of s.speeches.entries()) {
      if (!sp.lines.length) throw new Error(`${id}: ${s.label} has a speech of ${sp.speaker} with no words, after "${s.speeches[i - 1]?.lines.at(-1)}"`);
      sp.lines = sp.lines.map(spaced);
    }
  }
  return { front: frontParts, scenes, left };
}

/** A play's units: the parts before it grouped as prose (groupBlocks), then its scenes (playUnits). */
export function louandreUnits({ front, scenes }, helpers, { id }) {
  const prose = front.flatMap(({ label, blocks }) =>
    groupBlocks(blocks, helpers, { what: `${id}: ${label}`, commas: true }).map((unit, i) => ({
      section: label,
      ...unit,
      ...(i > 0 && unit.joinBefore === undefined ? { joinBefore: " " } : {}),
    })),
  );
  return [...prose, ...playUnits(scenes, helpers, { id })];
}

// ── Le Tartuffe ──────────────────────────────────────────────────────────────────────────────────────────────────

/** The speakers, as the print names them. */
export const SPEAKERS = ["MADAME PERNELLE", "ORGON", "ELMIRE", "DAMIS", "MARIANE", "VALÈRE", "CLÉANTE", "TARTUFFE", "DORINE", "MONSIEUR LOYAL", "L'EXEMPT"];

export const SPEC = {
  id: ID,
  speakers: SPEAKERS,
  scenes: [6, 4, 7, 8, 8],
  verse: true,
  start: "ACTE PREMIER.",
  end: "FIN DU TARTUFFE",
  front: [
    { heading: "PRÉFACE.", label: "Préface" },
    { heading: "PREMIER PLACET", label: "Premier placet", title: 2 },
    { heading: "SECOND PLACET", label: "Second placet", title: 2 },
    { heading: "TROISIEME PLACET", label: "Troisième placet", title: 1 },
  ],
  cast: "PERSONNAGES.",
  castEnd: "La scène est à Paris, dans la maison d'Orgon.",
  // The stops the print drops at the end of a speech (read on the page images, pp. 400–457), put back as the
  // transcription of this printing reads them.
  stops: [
    ["Adieu", "."],
    ["Comme ceux qui n'y vont que pour être aperçus", "?"],
    ["Oui, c'est un beau museau", "!"],
    ["Certes, je t'y guettois", "."],
    ["N'a jamais eu pour moi de véritable ardeur", "."],
    ["Fort bien", "."],
    ["tirez de l'autre", "."],
    ["Sortez", "."],
    ["Que toute votre peau ne me tenteroit pas", "."],
    ["et je vous laisse ensemble", "."],
    ["Pour confondre l'orgueil de toute ma famille", "."],
    ["Et remettez le fils en grace avec le père", "."],
    ["Pour le pouvoir, sous main, au silence engager", "."],
    ["Oui", ".", 2],
    ["Je m'y tiens, et n'en veux, pour moi, pas davantage", "."],
    ["Et je doute qu'il puisse à présent voir quelqu'un", "."],
  ],
};

/** The play read from its OCR text: errata applied, the lines of verse set apart again, then read (readLouandre). */
export function readTartuffe(source) {
  return readLouandre(restoreLines(applyErrata(source.text, ERRATA, ID), VERSE_LINES, ID), SPEC);
}

// ── Errata and lines ─────────────────────────────────────────────────────────────────────────────────────────────

/** [as the OCR text has it, as the page prints it], each found exactly once, in the text's order (see the header). */
export const ERRATA = [
  // p. 374
  ["hypotrites", "hypocrites"],
  ["d'ail", "d'œil"],
  ["gene", "gens"],
  // p. 375 (printed 565)
  ["a' employé", "ai employé"],
  ["Corneille', qui", "Corneille, qui"],
  ["Etat", "État"],
  // p. 376 (printed 566)
  ["voulons ouir", "voulons ouïr"],
  ["saresse", "sagesse"],
  ["cricient", "crioient"],
  ["veilles an", "veilles au"],
  ["l'ara", "l'art"],
  // p. 377 (printed 367)
  ["bommes", "hommes"],
  ["composer cux", "composer eux"],
  ["dédaigne", "dédaigné"],
  ["composées, one", "composées, que"],
  ["gtorieux", "glorieux"],
  ["elle à voulu", "elle a voulu"],
  ["hoporer", "honorer"],
  ["verfu", "vertu"],
  ["nourtant", "pourtant"],
  ["ont au un rapport", "ont aucun rapport"],
  // p. 378 (printed 568)
  ["comdamner", "condamner"],
  ["blamer", "blâmer"],
  ["prince' sur", "prince sur"],
  ["représenta de vant la", "représenta devant la"],
  ["Je voudrois n bien", "Je voudrois bien"],
  ["de le n conédie de", "de la comédie de"],
  ["Scaramouche; n à", "Scaramouche; » à"],
  ["la con médie de", "la comédie de"],
  ["ces mesp sieurs-là", "ces messieurs-là"],
  ["joue peux", "joue eux"],
  // p. 379
  ["public '.\n\nSIRE", "public.\n\nSIRE"],
  ["trouve 1, je", "trouve, je"],
  ["décriàt", "décriât"],
  ["ces fauxmonnoveurs en", "ces faux-monnoyeurs en"],
  ["comedie", "comédie"],
  ["profité. Sire", "profité, Sire"],
  // p. 380 (printed 570)
  ["de... ' qui", "de... qui"],
  ["comédie. sans", "comédie, sans"],
  // p. 381
  ["AU ROL", "AU ROI"],
  ["Moligae", "MOLIÈRE"],
  ["VOTRE MA-JESTÉ. En", "VOTRE MAJESTÉ. En"],
  ["habit. mettre", "habit, mettre"],
  ["tempète", "tempête"],
  ["Votre Ma-JESTÉ, et", "Votre MAJESTÉ, et"],
  // p. 382 (printed 572)
  ["iniérêt", "intérêt"],
  ["Dieu, aui", "Dieu, qui"],
  ["a faite, que", "a fait, que"],
  // p. 383
  ["médecin', dont", "médecin, dont"],
  ["obligeat", "obligeât"],
  ["Oserois je", "Oserois-je"],
  ["mais peutêtre n", "mais peut-être n"],
  // p. 384 (printed 574)
  ["Pétaud 1.\n\nDORINE", "Pétaud.\n\nDORINE"],
  ["Si. .\n\nMADAME PERTELLE", "Si...\n\nMADAME PERNELLE"],
  // p. 385 (printed 375)
  ["chape 1, un train", "chape, un train"],
  ["humeur. Et", "humeur, Et"],
  ["cœur 2.\n\nDAMIS", "cœur.\n\nDAMIS"],
  // p. 386 (printed 576)
  ["vous 1.\n\nDAMIS", "vous.\n\nDAMIS"],
  ["crifique", "critique"],
  ["ceans", "céans"],
  // p. 387 (printed 577)
  ["visite honnète", "visite honnête"],
  ["jaloux 1.\n\nMADAME", "jaloux.\n\nMADAME"],
  // p. 388 (printed 578)
  ["chargés 1.\n\nMADAME", "chargés.\n\nMADAME"],
  ["Urante", "Orante"],
  ["gens.\nQu", "gens,\nQu"],
  ["MORINE", "DORINE"],
  ["baisser.\nAu", "baisser,\nAu"],
  // p. 389 (printed 57)
  ["rien 1.\nHautement", "rien.\nHautement"],
  ["desirs 2.\n\nMADAME", "desirs.\n\nMADAME"],
  ["borme", "bonne"],
  ["part.\nEt", "part,\nEt"],
  ["de Babylone 3,\nCar", "de Babylone,\nCar"],
  ["aune 4;\nEt", "aune ;\nEt"],
  // p. 390 (printed 380)
  ["rien dira", "rien dire"],
  ["moitié.\nEt", "moitié,\nEt"],
  ["marchons 1.\n\nSCÈNE", "marchons.\n\nSCÈNE"],
  ["aller.\nDe", "aller,\nDe"],
  ["ne vint", "ne vînt"],
  ["bon.\nEt", "bon,\nEt"],
  ["donner & som!\n\nCLÉANTE", "donner ce nom !\n\nCLÉANTE"],
  ["paroit", "paroît"],
  ["pie ?\nNos", "pis !\nNos"],
  ["d'nomme", "d'homme"],
  // p. 391 (printed 581)
  ["courage 1.\nMais", "courage.\nMais"],
  ["homine", "homme"],
  ["Devuis", "Depuis"],
  ["aide 2\nEnfin", "aide.\nEnfin"],
  // p. 392 (printed 382)
  ["faire !ccon", "faire leçon"],
  ["mélions", "mêlions"],
  ["chère;\nLt", "chère;\nEt"],
  // p. 393 (printed 383)
  ["CLUANTE.\nle", "CLÉANTE.\nJe"],
  ["homme!!\n\nDORINE", "homme !\n\nDORINE"],
  ["dégoût.\nEt", "dégoût,\nEt"],
  ["cruelle l\n\nORGON", "cruelle !\n\nORGON"],
  ["hachis.\n\nOBGON", "hachis.\n\nORGON"],
  // p. 394 (printed 594)
  ["empéchoient", "empêchoient"],
  ["DORINE\n\nPressé", "DORINE.\n\nPressé"],
  ["gagnée\nElle", "gagnée,\nElle"],
  // p. 395 (printed 385)
  ["A your", "A vous"],
  ["aviez va", "aviez vu"],
  // p. 396 (printed 386)
  ["modestie.\nIl", "modestie,\nIl"],
  ["moitié:\nJe", "moitié;\nJe"],
  ["zèle;\nIl", "zèle :\nIl"],
  ["colère,\n\nCLÉANTE", "colère.\n\nCLÉANTE"],
  ["discours, your", "discours, vous"],
  ["faconniers", "façonniers"],
  // p. 397 (printed 387)
  ["révéré.\nEt", "révéré,\nEt"],
  ["place 1, De", "place, De"],
  // p. 398 (printed 588)
  ["tronneuse", "trompeuse"],
  ["sacré; ٠ Ces", "sacré ; Ces"],
  ["vices.\nSont", "vices,\nSont"],
  ["actant", "autant"],
  ["assessiner", "assassiner"],
  ["vertu.\nOn", "vertu,\nOn"],
  ["autres.\nC", "autres,\nC"],
  ["appui.\nEt", "appui,\nEt"],
  // p. 399 (printed 389)
  ["dit?\n\nCLEANTE", "dit?\n\nCLÉANTE"],
  ["ORGON, Sen allant", "ORGON, s'en allant"],
  ["valet.\nCLEANTE", "valet.\nCLÉANTE"],
  ["être.\nCLUANTE", "être.\nCLÉANTE"],
  // p. 400 (printed 590)
  ["plaira.\nCLEANTE", "plaira.\nCLÉANTE"],
  ["Mariane I\nMARIANE", "Mariane !\nMARIANE"],
  // p. 401 (printed 391)
  ["répondres", "répondrez"],
  ["voudres", "voudrez"],
  // p. 402 (printed 592)
  ["Quoi done", "Quoi donc"],
  // p. 403 (printed 393)
  ["on your", "on vous"],
  ["your Quoi", "vous. Quoi"],
  ["Écoutes", "Écoutez"],
  ["rien.\nSachez", "rien,\nSachez"],
  ["une honnète misère", "une honnête misère"],
  // p. 404 (printed 394)
  ["fiels", "fiefs"],
  ["ennui.\nD", "ennui,\nD"],
  ["bienséances.\nEt", "bienséances,\nEt"],
  // p. 405 (printed 205)
  ["assure 1.\n\nORGON\nQuais! quels", "assure.\n\nORGON.\nOuais! quels"],
  ["Ah1\nDORING", "Ah !\nDORINE"],
  // p. 406 (printed 395)
  ["souffrie", "souffrir"],
  ["offriz-\n\nORGON", "offrir.\n\nORGON"],
  ["conscience!\nQue", "conscience\nQue"],
  ["OBCON", "ORGON"],
  ["que lu te", "que tu te"],
  ["files\nA", "files.)\nA"],
  ["museau?\nORGON", "museau\nORGON"],
  ["lotie!\nOrgon", "lotie !\n(Orgon"],
  // p. 407 (printed 397)
  ["fète,\nOu", "fête,\nQu"],
  ["parler.)\nla", "parler.)\nMa"],
  ["mot.\n\nDORING", "mot.\n\nDORINE"],
  ["me plait", "me plaît"],
  ["pas, mei", "pas, moi"],
  ["tel épous 1.\n\nORGON", "tel époux.\n\nORGON"],
  ["Dorine\nVous", "Dorine.\nVous"],
  // p. 408 (printed 398)
  ["fasse!\n\nDORINE", "fasse ?\n\nDORINE"],
  ["your your", "vous vous"],
  ["pour your, non", "pour vous, non"],
  ["Ah: qu", "Ah ! qu"],
  ["demande?\nTai-je", "demande?\nT'ai-je"],
  // p. 409 (printed 599)
  ["la bouche,\nI t si", "la bouche,\nEt si"],
  ["touche*\n\nMARIANE", "touche ?\n\nMARIANE"],
  // p. 410 (printed 400)
  ["mangue", "manque"],
  ["Etre", "Être"],
  ["ce rieu", "ce rien"],
  ["votre amé", "votre ame"],
  ["entretenir.\n\nACTE II. SCENE III.\n\nD", "entretenir.\n\nD"],
  // p. 411 (printed 503)
  ["assavoir i, deux musetten,\nEt", "assavoir, deux musettes,\nEt"],
  // p. 412 (printed 402)
  ["s'arrète", "s'arrête"],
  // p. 413 (printed 403)
  ["Sans don!c.\nLe", "Sans doute.\nLe"],
  ["a aurez", "n'aurez"],
  // p. 414 (printed 467)
  ["dit.\n\nVALÈBE", "dit.\n\nVALÈRE"],
  ["Ahi je", "Ah ! je"],
  ["pardonne.\nDe", "pardonne,\nDe"],
  // p. 415 (printed 405)
  ["VALURE", "VALÈRE"],
  ["Oui\nVALÈRE", "Oui.\nVALÈRE"],
  ["aller,\nMARIANE", "aller.)\nMARIANE"],
  ["bien\nVALERE", "bien\nVALÈRE"],
  ["effort extrème", "effort extrême"],
  ["Oui.\nVALERE", "Oui.\nVALÈRE"],
  ["heure.\nVALERE", "heure.\nVALÈRE"],
  ["Quoi?\nVALÈBE", "Quoi?\nVALÈRE"],
  ["Moil Vous", "Moi! Vous"],
  // p. 416 (printed 406)
  ["moi, ie", "moi, je"],
  ["bras.\n\nVALERE", "bras.)\n\nVALÈRE"],
  ["Arrêtez.\n\nVALERE", "Arrêtez.\n\nVALÈRE"],
  ["Aht\n\nMARIANE", "Ah !\n\nMARIANE"],
  ["part-\nIl", "part.\nIl"],
  ["courant après Marison.\n▲ l", "courant après Mariane.\nA l"],
  ["cevenir", "revenir"],
  ["Non; non", "Non, non"],
  // p. 417 (printed 407)
  ["ramène.)\nVALERE", "ramène.)\nVALÈRE"],
  ["Valere.)\nÉtes", "Valere.)\nÊtes"],
  ["Mariane.\nÉtes", "Mariane.\nÊtes"],
  ["conseil?\n\nVALERE", "conseil?\n\nVALÈRE"],
  ["pensez!. (Valère", "pensez. (Valère"],
  // p. 418 (printed 408)
  ["regarder.)\n\nVALERE", "regarder.)\n\nVALÈRE"],
  ["haine. 1\n\n(Mariane", "haine. (Mariane"],
  ["fous!\n\nVALERE", "fous!\n\nVALÈRE"],
  ["çà l n", "çà ! n"],
  ["rous", "vous"],
  ["usage,\n\nDORINE", "usage.\n\nDORINE"],
  ["prétiez", "prêtiez"],
  ["ensemble\n\n(A", "ensemble.\n\n(A"],
  // p. 419 (printed 400)
  ["Valère.\n\nVALÈBE", "Valère.\n\nVALÈRE"],
  ["Tires", "Tirez"],
  // p. 420 (printed 410)
  ["belle1", "belle"],
  ["descendre.\n„Sortez", "descendre.\nSortez"],
  ["ne kui", "ne lui"],
  // p. 421 (printed 144)
  ["Dorine '.\nLaurent", "Dorine.\nLaurent"],
  ["aumones", "aumônes"],
  // p. 422 (printed 112)
  ["instance\n\nACTE III, SCENE III.\n\nQui", "instance\n\n\n\nQui"],
  // p. 423 (printed 413)
  ["convalescence.\n\nFIMIRE", "convalescence.\n\nELMIRE"],
  ["bontés.\n\nTARTEFFE", "bontés.\n\nTARTUFFE"],
  ["TARTHEFE", "TARTUFFE"],
  ["mouvement...\n\nFIMIRE", "mouvement...\n\nELMIRE"],
  ["doigta\nOui", "doigta.\nOui"],
  // p. 424 (printed 416)
  ["elle-TARTUFFE", "elle.)\n\nTARTUFFE"],
  ["faire!.\n\nELMIRE", "faire.\n\nELMIRE"],
  ["TABTUFFE", "TARTUFFE"],
  ["vrai due", "vrai dire"],
  ["mervelleux", "merveilleux"],
  ["éterneres", "éternelles"],
  // p. 425
  ["connus, à", "connus, ô"],
  ["vous plait.\n\nELMIRE", "vous plaît.\n\nELMIRE"],
  // p. 426 (printed 416)
  ["l'aven", "l'aveu"],
  ["jeunes", "jeûnes"],
  ["bénigne. Les", "bénigne, Les"],
  ["ravaler,\nFaurai toujours", "ravaler,\nJ'aurai toujours"],
  // p. 427 (printed 417)
  ["chair-\n\nELMIRE", "chair.\n\nELMIRE"],
  ["nous,\nLe", "nous.\nLe"],
  // p. 428 (printed 418)
  ["la vint", "la vînt"],
  ["DAMIS.\n\nNou", "DAMIS.\n\nNous"],
  ["propoz", "propos"],
  // p. 429 (printed 419)
  ["TARTUFUE", "TARTUFFE"],
  ["ordures;\nLt", "ordures;\nEt"],
  ["punifica", "punition"],
  ["hypocrite!\nVous", "hypocrite\nVous"],
  ["quoi 2", "quoi je"],
  ["extérieur?\nIt", "extérieur?\nEt"],
  // p. 430 (printed 420)
  ["houte", "honte"],
  ["vie.\n\nOBGON.\n\n(A son fils.)\n(A Tartuffe.)\nMon", "vie.\n\nORGON.\n\n(A son fils.)\n(A Tartuffe.)\n\nMon"],
  ["point,\nTr rel\n\nDAMIS", "point,\nTraître !\n\nDAMIS"],
  ["grace?\n\n(A", "grace !\n\n(A"],
  ["bros", "bras"],
  ["Ingrati\n\nTARTUFFE", "Ingrat !\n\nTARTUFFE"],
  ["genoux.\nVous", "genoux,\nVous"],
  ["Hélas I yous moquez-yous", "Hélas ! vous moquez-vous"],
  // p. 431 (printed 421)
  ["Quoil je", "Quoi ! je"],
  ["ie :\nJe", "je ;\nJe"],
  ["déchaînes", "déchaînés"],
  ["ORGGN", "ORGON"],
  ["enrager\nAh", "enrager.\nAh"],
  ["pas,\n\n(A", "pas.\n\n(A"],
  // p. 432 (printed 422)
  ["pardonne 4.\n\n(A", "pardonne.\n\n(A"],
  ["Hélast", "Hélas"],
  ["TARTHERE", "TARTUFFE"],
  // p. 433 (printed 423)
  ["ici.\nLeur", "ici,\nLeur"],
  ["TARTUFFE.\nHe", "TARTUFFE.\nHé"],
  ["ORGON.\n\nAh I\n\nTARTUFFE", "ORGON.\n\nAh !\n\nTARTUFFE"],
  ["tous.\nJe", "tous,\nJe"],
  ["parenta N", "parents. N"],
  ["TARTEFEE", "TARTUFFE"],
  // p. 434 (printed 424)
  ["dépit!\n\nFIR", "dépit!\n\nFIN"],
  // p. 435 (printed 24)
  ["Quand your", "Quand vous"],
  // p. 436 (printed 426)
  ["voufoir", "vouloir"],
  ["rien,\nOu", "rien,\nQu"],
  ["tôt1", "tôt"],
  ["Aht\nSCÈNE", "Ah!\n\nSCÈNE"],
  ["CLÉANTE, DORINE.\n\n٠\n\nDORINE, à Cléante.\n\nDe", "CLÉANTE, DORINE.\n\nDORINE, à Cléante.\n\nDe"],
  // p. 437 (printed 427)
  ["savez deja", "savez déja"],
  ["qui connoît ma", "qui connoit ma"],
  ["Relachez", "Relâchez"],
  ["obeissance", "obéissance"],
  ["tormer", "former"],
  ["bontes", "bontés"],
  ["foiblesse humains", "foiblesse humaine"],
  ["a con, ités.\n\nORGON", "a comptés.\n\nORGON"],
  ["leurs 1 flammes", "leurs  flammes"],
  ["accepte\nPlus", "accepter,\nPlus"],
  // p. 438 (printed 428)
  ["écot?\nJe", "écot\nJe"],
  // p. 439 (printed 199)
  ["ELMIRE.\nl", "ELMIRE.\nJ"],
  ["On your", "On vous"],
  ["adressi\nEt", "adresse.\nEt"],
  // p. 440 (printed 430)
  ["fairo", "faire"],
  ["ELMHRE", "ELMIRE"],
  ["m'ètre permis", "m'être permis"],
  ["confonder Que", "confondre, Que"],
  ["répondre,\nl", "répondre,\nJ"],
  ["insensée.\nQuand", "insensée,\nQuand"],
  // p. 441 (printed 139)
  ["Et., L", "Et... L"],
  ["assurement", "assurément"],
  ["ardean\n\nTARTUFFE", "ardeur.\n\nTARTUFFE"],
  ["moments.\nCe", "moments,\nCe"],
  // p. 442 (printed 452)
  ["defend", "défend"],
  ["Qu à", "Qu'à"],
  ["attachée.\nAurois-ie, je", "attachée,\nAurois-je, je"],
  ["faire.\nSi", "faire,\nSi"],
  ["on savise de", "on s'avise de"],
  ["Vint", "Vînt"],
  ["longs traite", "longs traits"],
  ["quavité", "suavité"],
  // p. 443 (printed 453)
  ["Qu aux", "Qu'aux"],
  ["gloirs", "gloire"],
  ["pressants1", "pressants"],
  ["peur ?\n\nTARTUFFE", "peur !\n\nTARTUFFE"],
  ["accommodements2", "accommodements"],
  // p. 444 (printed 454)
  ["intention 1.\nDe", "intention.\nDe"],
  // p. 445 (printed 455)
  ["silence 1.\n\nELMIRE, apres", "silence.\n\nELMIRE, apres"],
  ["table\nEnfin", "table.\nEnfin"],
  ["céder;\nOu", "céder;\nQu"],
  ["prétendre\nOu", "prétendre\nQu"],
  ["offense2", "offense"],
  ["FEMILE", "ELMIRE"],
  ["ELWIRE", "ELMIRE"],
  // p. 446 (printed 436)
  ["Quei | vous", "Quoi ! vous"],
  ["légec", "léger"],
  ["méprendre.\nElmire", "méprendre.\n(Elmire"],
  ["doux! your", "doux! vous"],
  // p. 447 (printed 457)
  ["cérémonie.\n\nTARTUFFE.\n\nORGON", "cérémonie.\n\nTARTUFFE.\nMon dessein....\n\nORGON"],
  // p. 448 (printed 438)
  ["attachés 1.\nCLÉANTE.\nPourquoi", "attachés.\n\nCLÉANTE.\nPourquoi"],
  ["enquête.\nFeusse d", "enquête,\nJ'eusse d"],
  // p. 449 (printed 439)
  ["vérité!.\n\nCLÉANTE", "vérité.\n\nCLÉANTE"],
  ["voilà mat", "voilà mal"],
  ["rien...\nCon est", "rien...\nC'en est"],
  ["bien;\nl", "bien;\nJ"],
  ["at m,en", "Et m'en"],
  ["CLÉANTE.\nCh", "CLÉANTE.\nEh"],
  ["grande.\nEt", "grande,\nEt"],
  ["Bémèlez", "Démêlez"],
  ["apparences,\nSe", "apparences,\nNe"],
  // p. 450 (printed 440)
  ["vous plait, ces", "vous plaît, ces"],
  ["affaires,\n\nSCÈNE", "affaires.\n\nSCÈNE"],
  ["essais,\nI", "essais,\nIl"],
  // p. 451 (printed 484)
  ["envie 1.\n\nORGON", "envie.\n\nORGON"],
  // p. 452 (printed 442)
  ["ORGON.\n'est", "ORGON.\nC'est"],
  ["besoin.\nPour", "besoin,\nPour"],
  ["Il eut", "Il eût"],
  ["pas,\n\nCLÉANTE", "pas.\n\nCLÉANTE"],
  ["Quoi i son", "Quoi ! son"],
  // p. 453 (printed 445)
  ["Pour mol", "Pour moi"],
  ["nænds", "nœuds"],
  // p. 454 (printed 444)
  ["Dont your", "Dont vous"],
  ["paroître!?\n\nCLÉANTE", "paroître ?\n\nCLÉANTE"],
  ["desire2", "desire"],
  // p. 455 (printed 443)
  ["Moi L sortir", "Moi ! sortir"],
  ["Loyal-\nCertes", "Loyal.\nCertes"],
  ["Mais\n\nMONSIEUR", "Mais...\n\nMONSIEUR"],
  ["déloyal-\n\nMONSIEUR LOYAU", "déloyal.\n\nMONSIEUR LOYAL"],
  // p. 456 (printed 446)
  ["tendresses.\nEt", "tendresses,\nEt"],
  ["par la le", "par là le"],
  ["nult", "nuit"],
  ["vous plait, qu", "vous plaît, qu"],
  ["apport. Avant", "apporte, Avant"],
  ["repos.\nEt", "repos,\nEt"],
  // p. 457 (printed 447)
  ["par la sont", "par là sont"],
  ["sauver1", "sauver"],
  // p. 458 (printed 448)
  ["procedé", "procédé"],
  ["délovauté", "déloyauté"],
  ["DORINE.\n\n..... V 3. 0.73.\n\nVALÈRE", "DORINE.\n\nVALÈRE"],
  ["donne1", "donne"],
  // p. 459 (printed 439)
  ["temps:\nEt", "temps ;\nEt"],
  ["tôt.\nous", "tôt.\nNous"],
  ["gite", "gîte"],
  // p. 460 (printed 450)
  ["vou- ne", "vous ne"],
  ["distraire 1, Du", "distraire, Du"],
  ["TARTIFFE", "TARTUFFE"],
  // p. 461 (printed 451)
  ["vous.\n\nTARTEFFE", "vous.\n\nTARTUFFE"],
  ["Pourquoi done", "Pourquoi donc"],
  ["EXEMPT.\n🕹 n", "EXEMPT.\nCe n"],
  ["zèle,\nLt", "zèle,\nEt"],
  ["lui-mème", "lui-même"],
  ["équité suprème", "équité suprême"],
  ["bout.\nEt", "bout,\nEt"],
  ["tout.\nOur", "tout.\nOui"],
  ["maître.\nIl", "maître,\nIl"],
  ["secrète\nDù", "secrète\nOù"],
  // p. 462 (printed 452)
  ["déplois", "déploie"],
  // Read on the page images beyond the places listed (see the header).
  ["qui a . longtemps", "qui a longtemps"],
  ["CLÉANTE 1.\n\nvotre nez", "CLÉANTE.\n\nA votre nez"],
  ["la chose seroit belle.\nEnfin", "la chose seroit belle,\nEnfin"],
  ["(Elmire att mettre Orgon derrière elle\n", "(Elmire fait mettre Orgon derrière elle.)\n"],
  ["\n\norgon.\nMon frère, ce discours", "\n\nORGON.\nMon frère, ce discours"],
  ["\nil le peut épouser", "\nIl le peut épouser"],
  ["assise.\nfort bien;", "assise.\nFort bien;"],
  ["\nil a sur votre face", "\nIl a sur votre face"],
  ["un siège pliant", "un siége pliant"],
];

/** The opening words of each line of verse Surya ran into the line before (see the header). */
export const VERSE_LINES = [
  "Et j'ai prédit",
  "Et ne lui",
  "Et vous n'y",
  "Mais il n'est,",
  "Et vous menez,",
  "Je vous estime",
  "Sans cesse vous",
  "Et je ne mâche",
  "Et dont l'habit",
  "Il n'est pas",
  "Qui suit bien",
  "Les vrais braves",
  "Les bons et",
  "Ne sont pas",
  "Égaler l'artifice à",
  "Dans la juste",
  "Tout le savoir",
  "Et près de",
  "Ces gens qui, par",
  "Par le chemin",
  "Quoi! se peut-il,",
  "Sortirai-je pour lui,",
  "Être à monsieur Tartuffe;",
  "Tort de vous",
  "Certes, monsieur Tartuffe,",
  "N'est pas un",
  "Et ce n'est",
  "Vous irez par",
  "De vous plaire",
  "D'un doux consentement",
  "Afin qu'en cas",
  "Cassé quelque miroir,",
  "Enfin, le bon",
  "On ne vous",
  "Avant que de",
  "Mais, madame, après",
  "Et, si vous",
  "Des que j'en",
  "De mon intérieur",
  "Mes yeux et",
  "Et, pour mieux",
  "Que si vous",
  "Les tribulations de",
  "Et n'a nulle",
  "Sont bruyants dans",
  "De leurs progrès",
  "Ils n'ont point",
  "Et leur langue",
  "Déshonore l'autel où",
  "Avec qui, pour",
  "De l'amour sans",
  "A dire à",
  "N'accepterez-vous pas ce que",
  "L'éclat que fait",
  "Que mon ame à",
  "Une suavité qu'on",
  "MARIANE, CLÉANTE, DAMIS,",
  "Avant que se coucher,",
  "ELMIRE, CLÉANTE, MARIANE, DAMIS,",
  "Un ami, qui",
  "Et qui sait",
  "A violé pour",
  "D'un criminel d'État",
  "De vos biens",
  "Avec mille louis",
  "Et ce sont",
  "Et veux accompagner,",
  "NELLE, ORGON, ELMIRE,",
  "Et que vous",
  "Je ne vous parle point,",
  "Du don de tout",
  "Mais, le voulant",
  "Votre bouche à",
  "Et, sans avoir dessein",
  "Que la sainte ferveur",
  "De qui la sacrilége",
  "Qu'on ne vous trouve point tous",
  "On trouve à l'avouer",
];

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Tartuffe",
  language: "fr",
  author: "Molière",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1669",
  description:
    "Orgon, entiché du faux dévot Tartuffe, lui promet sa fille Mariane et lui donne tous ses biens, jusqu'à ce qu'Elmire le cache sous une table pour qu'il entende l'imposteur la séduire, la comédie en cinq actes avec la préface et les trois placets au roi.",
  caution: "ocr",
  // Lines of verse and of speeches stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: TITLE,
      load: () => ocrSources(SOURCE, SHA256)[0],
      units: (source, helpers) => louandreUnits(readTartuffe(source), helpers, { id: ID }),
    },
  ],
};

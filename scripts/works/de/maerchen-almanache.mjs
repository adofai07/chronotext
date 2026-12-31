// Märchen-Almanache, Wilhelm Hauff (1802–1827): the three almanacs of fairy tales Hauff published with Metzler,
// Stuttgart, "Märchen-Almanach auf das Jahr 1826 für Söhne und Töchter gebildeter Stände" (out in November 1825), "…
// auf das Jahr 1827" (autumn 1826) and "… auf das Jahr 1828" (autumn 1827), Hauff's own pieces: the frame stories
// "Die Karawane", "Der Scheik von Alessandria und seine Sklaven" and "Das Wirtshaus im Spessart" with the tales told in
// them, and "Märchen als Almanach", which opens the first. One book for each year.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed texts of the three almanacs (the editions
// textgrid:pkd2.0, pkfc.0, pkgf.0 and pkd7.0, their texts listed in TEXTS), fetched once from TextGrid's public tgcrud
// endpoint and pinned by SHA-256 (scripts/works/de/_textgrid.mjs). Their header names the printing they were keyed
// from: Wilhelm Hauff, Sämtliche Werke in drei Bänden, "Nach den Originaldrucken und Handschriften. Textredaktion und
// Anmerkungen Sibylle von Steinsdorff", München: Winkler, 1970, an edition of the author's text published before 2002,
// which the German works may take (editionCheck): its right as a scholarly edition ran out at the end of 1995, and the
// US does not protect editing that is not original. Their markup is CC BY 3.0 DE, credited (`credit`); the texts
// themselves are in the public domain.
//
// Edition: no proofread transcription of the almanacs exists (Project Gutenberg's are Weichert's popular edition "in
// neuester Rechtschreibung" and texts from Projekt Gutenberg-DE; de.wikisource's is Mendheim's edition of 1891–1909),
// and they are set in Fraktur, which the corpus does not read by OCR. Winkler's edition gives the text of the first
// prints, the spelling modernised ("Teil", "Tür", "sei") and Hauff's forms kept ("eilfte", "zehen", "Käfigt",
// "Drometar", "Hülfe", "zu Ruhe"). Directmedia keyed it as it keyed Winkler's Lichtenstein, which was measured against
// its print of 1826 at about one departure in 1,000 words (lichtenstein.mjs). No open scan of the almanacs themselves
// was found, so the keyed text was read against the earliest print that is open, the reprint in Hauff's Sämmtliche
// Schriften, Stuttgart: Brodhag, 1830 (the Bavarian State Library's copies of vols. 26 and 28, archive.org 10110488bsb
// and 10110490bsb): four pages read word by word and mark by mark (vol. 26, pp. 41, 91; vol. 28, pp. 51, 101; about 600
// words), the spelling folded away. Their words are the keyed text's, but one the reprint changes ("auswählen" for
// "auserwählen", which Mendheim's edition has as the keyed text does); their punctuation departs from the keyed text
// both ways, the reprint setting commas where the keyed text has none and leaving out commas it has, as the later
// editions repunctuate Lichtenstein against its first print, so it does not measure the keyed text's marks. The text was then collated word by word with Mendheim's and with Weichert's (Project Gutenberg #61957):
// where the keyed text makes no word or no sense there, it is put right (ERRATA); where the two later editions agree
// against the keyed text and the print of 1830 sides with it ("zu Ruhe"), or no print settles it, the keyed text stands.
//
// Cleaning: Directmedia's additions go (the "Erstdruck" lines, its page numbers, milestones and anchors), and so do the
// edition's bracketed lines that stand for the pieces by other hands the almanac of 1827 printed (Schöll's "Der arme
// Stephan", Morier's "Der gebackene Kopf", Wilhelm Grimm's "Das Fest der Unterirdischen" and "Schneeweißchen und
// Rosenrot"), and the numeral the edition supplies in brackets over the first part of "Die Geschichte von Kalif Storch"
// ("[I]"). The keyed text's marks are the edition's: its »…« and ›…‹, its spaced dash (–); its straight apostrophe is
// set curved (’).
//
// Left out: the title pages, the pieces by other hands (which the edition does not print), the edition's notes, and the
// subtitles over two tales, which the labels leave out ("Das kalte Herz. Ein Märchen", "Die Höhle von Steenfoll. Eine
// schottländische Sage"). Hauff's frame text around the pieces by other hands is his, and stays; the passage after each
// piece left out opens after a hard break (`breakBefore`).
//
// Sections: the pieces as the edition heads them, in the almanacs' order; the frame story goes on after each tale under
// the tale's heading, as the edition prints it. "Die Geschichte von Kalif Storch" is parted into numbered parts, which
// are labelled with their numerals ("Die Geschichte von Kalif Storch, II" …); "Das kalte Herz" is in two parts, "Erste
// Abteilung" and "Zweite Abteilung", labelled so. A line the edition sets apart (a letter's signature) is a line of its
// own, after the letter it closes.
//
// Passages: grouped piece by piece with guillemetUnits (der-untertan.mjs: groupBlocks, which cuts a sentence longer
// than a card at its clauses, joins a fragment too short for a passage to a neighbour, closes and reopens a »…« a
// passage cuts, a ›…‹ inside one too, and reads every passage back against the text, so that nothing is left out). The
// songs and spells are verse, each line on a line of its own.

import { guillemetUnits } from "./der-untertan.mjs";
import { BREAK, errataFor, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { textgridData } from "./_textgrid.mjs";
import { GLUE, unglue } from "./die-waffen-nieder.mjs";
import { hauffTypography, keyedRuns } from "./lichtenstein.mjs";

const ID = "maerchen-almanache";

/**
 * The keyed texts in the TextGrid Repository, each with the SHA-256 of its TEI as served, by almanac: the editions
 * (aggregations) and the texts they hold, in the almanac's order, the pieces they head, and the errata to them, [as
 * keyed, as meant, how many times (1 if not given)]: words the keying splits where a line of the edition broke them
 * ("sei nen"), or makes into no word or no sense ("enflohen", "über die Anlage" for "Anklage"), where Mendheim's and
 * Weichert's editions both have the word.
 */
export const ALMANACS = [
  {
    title: "Märchen-Almanach auf das Jahr 1826",
    editions: ["textgrid:pkd2.0", "textgrid:pkfc.0"],
    texts: [
      { uri: "textgrid:pkd3.0", sha256: "4199b449772ac07a103b59f506afc58630d677a49cd1edbb7b83771147f57d03" },
      { uri: "textgrid:pkdz.0", sha256: "1e5722fbda9538d97a0b553f0b1e057be2ad06e261a511cfc945fde69ca2f9d7" },
      { uri: "textgrid:pkg3.0", sha256: "00161b5447728fbd340a00b776780d6f556492b5f2d6b23c0c8ccedb6932780c" },
      { uri: "textgrid:pkfp.0", sha256: "6c4b913dfe9762bf9c28d3855efc7eed35349ab05a7cdedc46c049f36a92b219" },
      { uri: "textgrid:pkf5.0", sha256: "faa735cd9137c07a69edcddeb8d1d9354ccd7976b2e6c9730b0dd562998f41a0" },
      { uri: "textgrid:pkdr.0", sha256: "8d9d6c61a3596e119114f8207ce82223554e59c00c775909c7f3ea552e8a66a0" },
      { uri: "textgrid:pkdc.0", sha256: "ffa9e0e184a6442e5b2b16cfbc5246f6ab318511cab33452ddc01a16ce5ec5cf" },
    ],
    errata: [
      ["und wen den mir altklug", "und wenden mir altklug"],
      ["erstaunt über die Anlage,", "erstaunt über die Anklage,"],
      ["wogten in Zaleukos', Brust", "wogten in Zaleukos' Brust"],
    ],
    pieces: [
      "Märchen als Almanach",
      "Die Karawane",
      "Die Geschichte von Kalif Storch",
      "Die Geschichte von dem Gespensterschiff",
      "Die Geschichte von der abgehauenen Hand",
      "Die Errettung Fatmes",
      "Die Geschichte von dem kleinen Muck",
      "Das Märchen vom falschen Prinzen",
    ],
  },
  {
    title: "Märchen-Almanach auf das Jahr 1827",
    editions: ["textgrid:pkgf.0"],
    texts: [
      { uri: "textgrid:pkgq.0", sha256: "7da90ba1a97d818a2043ee381f269f5012328d71ca86d24f43f9ffdb4d880372" },
      { uri: "textgrid:pkcw.0", sha256: "ac71d4c3d4f38dd01b870847d4a91561467efe04e997d9a54be93e1933c43876" },
      { uri: "textgrid:pkgn.0", sha256: "e1006d810baa83d965f377b4ba66b9fcade2228aa0b52ff55a4911814d419675" },
      { uri: "textgrid:pkf0.0", sha256: "d46eba9f893b5adf913f9fd57be7b3abeb7451a4501fa3977a3bec567962392e" },
    ],
    errata: [
      ["tüchtigen Biß hin ein", "tüchtigen Biß hinein"],
      ["gute Geschäfte ge macht", "gute Geschäfte gemacht"],
      ["angenehmern Zeit vertreib", "angenehmern Zeitvertreib"],
    ],
    pieces: ["Der Scheik von Alessandria und seine Sklaven", "Der Zwerg Nase", "Abner, der Jude, der nichts gesehen hat", "Der Affe als Mensch", "Die Geschichte Almansors"],
  },
  {
    title: "Märchen-Almanach auf das Jahr 1828",
    editions: ["textgrid:pkd7.0"],
    texts: [
      { uri: "textgrid:pkgk.0", sha256: "cd7882f3eebb4f09adf1bdb95da6cd1fb79893451e7da46576edb4af547f7ea6" },
      { uri: "textgrid:pkcz.0", sha256: "b65cac99066d7a2cf51d17acee04767678de8dce23b5dfec6871b98eab31feda" },
      { uri: "textgrid:pkg9.0", sha256: "b34fd861ab08c846c81d08249837ed0c04164bdb2232c7715f2b7be9c9370ad3" },
      { uri: "textgrid:pkfg.0", sha256: "6a305c58d72b4649e85184236a6cda04efe7c0f00b206dd25759bdb7a80997c7" },
      { uri: "textgrid:pkfh.0", sha256: "d54d243f310176604d3b86374dde1e338c7da1ae5cdb2d4f61ce7acf7469c194" },
    ],
    errata: [
      ["wie man che Sage", "wie manche Sage"],
      ["und er schöpft in die Kniee", "und erschöpft in die Kniee"],
      ["auch sei nen Geist", "auch seinen Geist"],
      ["traut sei nem Großkämmerer", "traut seinem Großkämmerer"],
      ["von seinem Vater land", "von seinem Vaterland"],
      ["nicht unter wegs töten", "nicht unterwegs töten"],
      ["bestohlen und ist enflohen", "bestohlen und ist entflohen"],
      ["keinen Barbier mehr gebrauche,", "keinen Barbier mehr gebraucht,"],
      ["bis der Wider stand", "bis der Widerstand"],
      ["nicht an ders willst", "nicht anders willst"],
      ["Gesellen ist ent schlossen", "Gesellen ist entschlossen"],
    ],
    pieces: ["Das Wirtshaus im Spessart", "Die Sage vom Hirschgulden", "Das kalte Herz", "Saids Schicksale", "Die Höhle von Steenfoll", "Das kalte Herz"],
  },
];

/**
 * What a piece's first blocks hold besides its text, which the labels take: the subtitles under its heading, and the
 * label it is cited by; by the piece's place in its almanac ([almanac, piece]).
 */
export const HEADS = {
  "0,2": { drop: ["[I]"], label: "Die Geschichte von Kalif Storch" },
  "2,2": { drop: ["Ein Märchen", "Erste Abteilung"], label: "Das kalte Herz, Erste Abteilung" },
  "2,4": { drop: ["Eine schottländische Sage"], label: "Die Höhle von Steenfoll" },
  "2,5": { drop: ["Zweite Abteilung"], label: "Das kalte Herz, Zweite Abteilung" },
};

/** The numerals that head the later parts of "Die Geschichte von Kalif Storch", each a paragraph of its own. */
export const STORCH_PARTS = ["II", "III", "IV", "V"];

/** The edition's lines that stand for a piece by another hand, which the text leaves out (see the header). */
export const OTHER_HANDS = [
  "[Es folgt das Märchen »Der arme Stephan« von Gustav Adolf Schöll (1805–1882).]",
  "[Es folgt die Erzählung »Der gebackene Kopf« von James Justinian Morier (1780–1849).]",
  "[Es folgen die Märchen »Das Fest der Unterirdischen« und »Schneeweißchen und Rosenrot« von Wilhelm Grimm (1786–1859).]",
];

/**
 * The lines the edition sets apart (right-aligned), a letter's signature: each a line of its own, glued to the letter it
 * closes (GLUE, die-waffen-nieder.mjs) so that no passage parts them, a line break again after grouping (unglue).
 */
export const SET_APART = ["König Sadi.‹", "Gemahlin.«"];

/** How often hauffTypography sets each mark in each almanac. */
const EXPECTED = [{ apostrophes: 9 }, { apostrophes: 8 }, { apostrophes: 43 }];

/**
 * One almanac's pieces as sections [{ label, scenes }] for guillemetUnits, from its keyed texts (in order): each run of
 * blocks under a heading is a piece, checked against `pieces`; its subtitles go (HEADS), the parts of Kalif Storch are
 * sections of their own, the edition's lines for pieces by other hands part the scenes (OTHER_HANDS), and the lines set
 * apart are lines of their own.
 */
export function almanacSections(teis, a, made, counts) {
  const almanac = ALMANACS[a];
  const what = `${ID}: ${almanac.title}`;
  const runs = teis.flatMap((tei) => keyedRuns(tei, what));
  if (JSON.stringify(runs.map((run) => run.path.join(" / "))) !== JSON.stringify(almanac.pieces)) throw new Error(`${what}: the pieces are ${JSON.stringify(runs.map((run) => run.path))}`);
  const read = (text) => hauffTypography(made.apply(text), counts);
  const out = [];
  runs.forEach((run, p) => {
    const head = HEADS[`${a},${p}`];
    const blocks = [...run.blocks];
    for (const subtitle of head?.drop ?? []) {
      const block = blocks.shift();
      if (block?.kind !== "p" || block.text !== subtitle) throw new Error(`${what}: "${run.path}" opens with ${JSON.stringify(block)}, not "${subtitle}"`);
    }
    // Kalif Storch's parts: a paragraph that holds a numeral alone starts the next.
    const parts = [{ label: head?.label ?? run.path[0], blocks: [] }];
    for (const block of blocks) {
      if (a === 0 && p === 2 && block.kind === "p" && STORCH_PARTS.includes(block.text)) parts.push({ label: `${parts[0].label}, ${block.text}`, blocks: [] });
      else parts.at(-1).blocks.push(block);
    }
    if (a === 0 && p === 2 && parts.length !== STORCH_PARTS.length + 1) throw new Error(`${what}: Kalif Storch has ${parts.length} parts`);
    for (const part of parts) {
      const kept = [];
      for (const block of part.blocks) {
        if (block.kind === "p" && OTHER_HANDS.includes(block.text)) kept.push({ kind: "other" });
        else if (block.kind === "p" && SET_APART.includes(block.text)) {
          const letter = kept.at(-1);
          if (letter?.kind !== "p") throw new Error(`${what}: the line "${block.text}" after no paragraph`);
          kept[kept.length - 1] = { ...letter, text: letter.text + GLUE + block.text, signed: true };
        } else kept.push(block);
      }
      const scenes = scenesOf(
        kept,
        (block) => {
          if (block.kind === "other") return BREAK;
          if (block.kind === "lg") return { lines: block.lines.map(read) };
          if (block.kind !== "p") throw new Error(`${what}: a ${block.kind} block in "${part.label}"`);
          // A letter with its signature: what follows starts a line of its own.
          return block.signed ? { text: read(block.text), line: true } : { text: read(block.text) };
        },
        what,
      );
      out.push({ label: part.label, scenes });
    }
  });
  return out;
}

/** One almanac's units: its pieces grouped by guillemetUnits (der-untertan.mjs). */
export function almanacUnits(teis, a, helpers) {
  const made = errataFor(ALMANACS[a].errata, `${ID}: ${ALMANACS[a].title}`);
  const counts = {};
  const sections = almanacSections(teis, a, made, counts);
  made.check();
  if (JSON.stringify(counts) !== JSON.stringify(EXPECTED[a])) throw new Error(`${ID}: ${ALMANACS[a].title}: the marks set were ${JSON.stringify(counts)}, not ${JSON.stringify(EXPECTED[a])}`);
  return unglue(guillemetUnits(sections, helpers, { what: ID }));
}

/**
 * The share of the passages that may open in lower case: Hauff's long periods, cut at their clauses after a ; or : (or
 * a comma where neither serves), open the next passage on the clause: 10 of the 2,738 as cut (0.37%).
 */
export const START_LIMIT = 0.004;

export default {
  id: ID,
  title: "Märchen-Almanache",
  englishTitle: "Hauff's Fairy Tales (Fairy-Tale Almanacs: The Caravan, The Sheik of Alexandria, The Inn in the Spessart)",
  language: "de",
  author: "Wilhelm Hauff",
  category: "fairy-tales-kids",
  yearLabel: "1825–1827",
  description:
    "In drei Rahmenerzählungen, einer Karawane in der Wüste, den Sklaven eines trauernden Scheiks in Alessandria und Reisenden, die nachts in einem Wirtshaus im Spessart Räuber erwarten, erzählen sich die Figuren Märchen und Geschichten, darunter die vom Kalifen Storch, vom kleinen Muck, vom Zwerg Nase und vom kalten Herz.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:pkd2.0" },
  books: ALMANACS.map((almanac, a) => ({
    title: almanac.title,
    load: () => Promise.all(almanac.texts.map((text) => textgridData(text.uri, { sha256: text.sha256 }))),
    units: (teis, helpers) => {
      const units = almanacUnits(teis, a, helpers);
      console.log(`${ID}: ${almanac.title}: ${units.length} passages`);
      return units;
    },
  })),
};

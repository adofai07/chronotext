// Lebens-Ansichten des Katers Murr, E. T. A. Hoffmann (1776–1822): "Lebens-Ansichten des Katers Murr nebst
// fragmentarischer Biographie des Kapellmeisters Johannes Kreisler in zufälligen Makulaturblättern", Berlin: Ferdinand
// Dümmler, in two volumes, out in December 1819 and December 1821 (dated 1820 and 1822), the novel's only edition in
// Hoffmann's lifetime; the third volume it announces never appeared.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Lebensansichten des Katers Murr"
// (textgrid:q5t3.0), fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (_textgrid.mjs). Its
// header names the printing it was keyed from: E. T. A. Hoffmann, Poetische Werke in sechs Bänden, Band 5, Berlin:
// Aufbau, 1963, the first edition's text in modernised spelling, an edition of the author's text published before 2002,
// which the German works may take (editionCheck); its markup is CC BY 3.0 DE, credited (`credit`), the text itself in
// the public domain. Edition: no proofread transcription of an old printing exists (the DTA, de.wikisource and
// Gutenberg have none; Gutenberg's #38780 is a 1912 popular edition, Hamburg: Janssen, which leaves phrases out, and is
// not used), and the old printings are in Fraktur, which the German works do not read by OCR.
//
// Measured against the scans: the keyed text was collated word by word with the OCR of a later printing of the novel by
// the same publisher (Berlin: Dümmler, 1855; the Bayerische Staatsbibliothek's copy, volume 1 read by the Internet
// Archive, archive.org 11720842bsb, volume 2 by the MDZ, bsb11720843), the 1963 edition's modern spelling folded away,
// and with Gutenberg's #38780 as a third reading; and seven pages of the Serapions-Ausgabe (E. T. A. Hoffmanns
// sämmtliche Werke, ed. Leopold Hirschberg, Bd. 8, Berlin and Leipzig: de Gruyter, 1922, which reprints the first
// edition in its own spelling; archive.org E.T.A.HoffmannsSmmtlicheWerke.Serapions-ausgabeBd08) were read word by word
// against the keyed text (pp. 27, 47, 51, 224, 259, 292, 330; about 2,850 words). The 1855 printing and Gutenberg's
// text edit the first edition's wording in places ("Jahreszahl" for its "Jahrzahl", a repeated "nimmermehr" left out),
// so a reading of theirs is taken only where the reprint of 1922 shows it to be the first edition's. As keyed, the text
// departs from the first edition about 2.5 times in 1,000 words, over the corpus's bar of 2, in two kinds of slip,
// which the collation finds throughout and which are put right (ERRATA): words the 1963 printing broke at a line's end,
// which the keyed text parts with a blank ("säuseln der Atem", "Melo die", "er schrak", "wer den", 28 in all), and the
// particles hin- and her- swapped ("Der Meister trat hinein" for "herein", "sprang herauf auf den Tisch" for "hinauf",
// 29, and two words of the same kind, "heimziehenden" for "hereinziehenden" and "hineintreten" for "hintreten"), with
// "unmutigsten" for "anmutigsten" (four times); two dashes keyed as a hyphen ("Wasser- Hilfe", and "Murr!« - ." after
// a speech) are put right with them. After them the pages read show one departure ("der Namen des Meisters" for "der
// Name"), and three readings the reprint and the 1855 printing do not agree on, which stay as keyed ("in einem
// echten, tiefen Dichtergemüt", "finstren", "Sieh da"): under 1.5 in 1,000. The 1963 printing itself is not open to
// scripts, so the keyed text's marks could not be read against it.
//
// Cleaning: as in nussknacker-und-mausekoenig.mjs (keyedTypography): Directmedia's additions go, the footnotes among
// them (which the keyed text gathers after the Nachschrift; the German works leave every footnote out); the edition's
// spelling, punctuation and marks stay as keyed (»…«, ›…‹); the apostrophe, keyed straight, is the curved one, and the
// dash the long dash of Hoffmann's prints. The book title Murr's master quotes inside a speech, keyed in straight marks
// (Kochs "musikalischem Lexikon"), is set in the edition's single guillemets, as it sets a quotation inside a speech
// (`singles`). The funeral speech's title, which the keyed text sets as a speaker's name in capitals ("TRAUERREDE"), is
// set as the old printings set it, "Trauerrede", over the lines of its dedication.
//
// Left out: the title, the volumes' headings, and the footnotes. Kept: all of the novel, its fictional editor's pieces
// among them (the Vorwort des Herausgebers, the Nachschrift and the note "N. S." under the suppressed preface), with
// their datelines and signatures on lines of their own, joined to the paragraph before them.
//
// Books and sections: the two volumes are the two books, "Erster Band" (the three prefaces, the first and second
// Abschnitt) and "Zweiter Band" (the third and fourth Abschnitt, the Nachschrift). Each preface and each Abschnitt is a
// section, labelled with its heading and the titles the print sets under it ("Vorwort, Unterdrücktes des Autors";
// "Erster Abschnitt, Gefühle des Daseins. Die Monate der Jugend"). The novel interleaves Murr's memoirs with the leaves
// of Kreisler's biography that Murr tore up for blotting paper, each broken off in mid-sentence and marked "(Mak. Bl.)"
// or "(M. f. f.)" (Murr fährt fort) where the other takes up: each such seam is a scene break, so that the passage
// after it opens after a hard break (`breakBefore`), which no merge crosses, and the passage before it ends where the
// print breaks off. Murr's poems and the songs of the cats are verse.
//
// Passages: each section grouped scene by scene with keyedUnits (nussknacker-und-mausekoenig.mjs: groupBlocks, which
// cuts a sentence longer than a card at its clauses, joins a fragment too short for a passage to a neighbour, closes
// and reopens a quotation a passage cuts, a ›…‹ inside one too, and reads every passage back against the text, so that
// nothing is left out), with the abbreviations the novel uses besides German's own (ABBREVIATIONS) ending no sentence.

import { textgridData } from "./_textgrid.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";
import { withAbbreviations } from "./der-untertan.mjs";
import { GLUE, unglue } from "./die-waffen-nieder.mjs";
import { keyedRuns, keyedScenes, keyedTypography, keyedUnits } from "./nussknacker-und-mausekoenig.mjs";

const ID = "lebens-ansichten-des-katers-murr";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:q5t3.0", sha256: "df1ea161046c1c7cb6ede5e382e54faad30778efafdcdc243051b7cd99fd3d6a" };

/**
 * The sections, in order: each heading as the keyed text sets it, the titles under it (the paragraphs it opens with,
 * which the label takes), its book, and its lines of their own (datelines, signatures) that join the paragraph before.
 */
export const SECTIONS = [
  { heading: "Vorwort des Herausgebers", titles: [], book: 0, closing: ["Berlin, im November 1819", "E. T. A. Hoffmann"] },
  { heading: "Vorrede des Autors", titles: [], book: 0, closing: ["Berlin, im Mai (18 – )", "Murr (Étudiant en belles lettres)"] },
  { heading: "Vorwort", titles: ["Unterdrücktes des Autors"], book: 0, closing: ["Berlin, im Mai (18-)", "Murr", "(Homme de lettres très renommé)", "d.H."] },
  { heading: "Erster Abschnitt", titles: ["Gefühle des Daseins", "Die Monate der Jugend"], book: 0, closing: [] },
  { heading: "Zweiter Abschnitt", titles: ["Lebenserfahrungen des Jünglings", "Auch ich war in Arkadien"], book: 0, closing: [] },
  { heading: "Dritter Abschnitt", titles: ["Die Lehrmonate", "Launisches Spiel des Zufalls"], book: 1, closing: [] },
  { heading: "Vierter Abschnitt", titles: ["Erspriessliche Folgen höherer Kultur", "Die reiferen Monate des Mannes"], book: 1, closing: [] },
  { heading: "Nachschrift des Herausgebers", titles: [], book: 1, closing: [] },
];
export const BOOKS = ["Erster Band", "Zweiter Band"];

/** A section's label: its heading, and the titles under it as one, each closed by a full stop as the print sets them. */
export const labelOf = ({ heading, titles }) => (titles.length ? `${heading}, ${titles.map((t) => fixTitle(t)).join(". ")}` : heading);
/** The one title the keyed text misspells ("Erspriessliche" for the edition's "Ersprießliche"; see ERRATA). */
const fixTitle = (title) => title.replace("Erspriessliche", "Ersprießliche");

/** Where the print breaks Murr's memoirs off for a leaf of Kreisler's biography, or takes them up again. */
export const SEAM = /^\((?:Mak\. Bl\.|M\. f\. f\.)\)/;
/** How many paragraphs open at a seam (SEAM), all sections together. */
const SEAMS = 30;

/** Abbreviations the novel uses that German's own list lacks: no sentence ends after them. */
export const ABBREVIATIONS = new Set(["mak", "bl", "phil", "gesch", "befliss", "poes", "bereds"]);

/**
 * Errata, [as keyed, as the 1855 print has it], each read on the page images (archive.org 11720842bsb, MDZ
 * bsb11720843; the print's volume and page).
 */
export const ERRATA = [
  // The mark that opens a speech at a seam, keyed against the seam's mark and apart from the dash after it (the keyed
  // text sets the others "(Mak. Bl.) »– ganz unvermutet").
  ["(Mak. Bl.)» – – ebenso gut", "(Mak. Bl.) »– – ebenso gut"],
  ["(Mak. Bl.)» – großes Unrecht", "(Mak. Bl.) »– großes Unrecht"],
  ["(Mak. Bl.)» – – mit diesem", "(Mak. Bl.) »– – mit diesem"],
  // Words the keyed text parts with a blank, where the 1963 printing broke them at a line's end.
  ["geheimnisvoll säuseln der Atem!", "geheimnisvoll säuselnder Atem!"],
  ["sich über kugelte.", "sich überkugelte."],
  ["eine Melo die nach", "eine Melodie nach"],
  ["konnte, wie er woll te.", "konnte, wie er wollte."],
  ["und er schrak beinahe", "und erschrak beinahe"],
  ["aussöhnen wer den.«", "aussöhnen werden.«"],
  ["angebracht, wer den Sie,", "angebracht, werden Sie,"],
  ["weiß, die selbe auch", "weiß, dieselbe auch"],
  ["muß zu erst abgeholfen", "muß zuerst abgeholfen"],
  ["als Jo hannes noch", "als Johannes noch"],
  ["Ponto gerade zu auf", "Ponto geradezu auf"],
  ["ist kein Zwei fel‹ –", "ist kein Zweifel‹ –"],
  ["ich hinauf lief und", "ich hinauflief und"],
  ["und er zählte alles,", "und erzählte alles,"],
  ["nicht daran den ken, daß", "nicht daran denken, daß"],
  ["zweifelt durch aus mit", "zweifelt durchaus mit"],
  ["der Sehn sucht der", "der Sehnsucht der"],
  ["Spiegel vorüber spazierte,", "Spiegel vorüberspazierte,"],
  ["hinab zu transportieren", "hinabzutransportieren"],
  ["Rock hinein vexieren?", "Rock hineinvexieren?"],
  ["Gleich hinter her folgte", "Gleich hinterher folgte"],
  ["nicht hin gehört und", "nicht hingehört und"],
  ["ich er staunte nicht", "ich erstaunte nicht"],
  ["sich zu er geben, damit", "sich zu ergeben, damit"],
  ["Prinzen erblick te,", "Prinzen erblickte,"],
  ["Tod dahin gerafft mitten", "Tod dahingerafft mitten"],
  ["seltsam nen nen möchte", "seltsam nennen möchte"],
  ["recht wacker aus zuführen", "recht wacker auszuführen"],
  // Dashes keyed as a hyphen: one glued to the word before it (the 1855 print, vol. 1: "Wasser — Wasser — Hülfe!"),
  // and one keyed with a stray stop after the speech it follows (vol. 2, p. 87: "Monsieur Murr? —"; Gutenberg's text
  // has "Murr! --").
  ["Wasser – Wasser- Hilfe, rettet!«", "Wasser – Wasser – Hilfe, rettet!«"],
  ["vortrefflicher Monsieur Murr!« - .", "vortrefflicher Monsieur Murr!« –"],
  // "unmutig" for "anmutig", four times.
  ["den unmutigsten Fleck", "den anmutigsten Fleck"],
  ["die unmutigste Weise.", "die anmutigste Weise."],
  ["die unmutigsten Spiele,", "die anmutigsten Spiele,"],
  ["den unmutigsten Faxen", "den anmutigsten Faxen"],
  // The particles hin- and her- the keyed text swaps, against both readings ("Der Meister trat hinein" for the print's
  // "herein", "sprang herauf auf den Tisch" for "hinauf"; vol. 1, p. 27 of the 1922 reprint), and two words of the same
  // kind ("heimziehenden" for "hereinziehenden", "hineintreten" for "hintreten").
  ["Meister trat hinein, sah,", "Meister trat herein, sah,"],
  ["mich herausjagen wollte.", "mich hinausjagen wollte."],
  ["und sprang herauf auf den", "und sprang hinauf auf den"],
  ["die Türe, und Julia trat hinein.", "die Türe, und Julia trat herein."],
  ["Geist hinanzulocken,", "Geist heranzulocken,"],
  ["links herausspringt aus", "links hinausspringt aus"],
  ["zur Türe heraus, die", "zur Türe hinaus, die"],
  ["zu ihm hinein, als", "zu ihm herein, als"],
  ["zu dir herab und prügelte", "zu dir hinab und prügelte"],
  ["stürzt Ihr hinein, außer", "stürzt Ihr herein, außer"],
  ["Nachtwind hinabschüttelte.", "Nachtwind herabschüttelte."],
  ["meine Seele hinein-, aus", "meine Seele herein-, aus"],
  ["die Treppe herauf. Als", "die Treppe hinauf. Als"],
  ["Benzon hineintrat.", "Benzon hereintrat."],
  ["die heimziehenden Sänger", "die hereinziehenden Sänger"],
  ["vom Dache herab, wollen", "vom Dache hinab, wollen"],
  ["schlich ich herab zu meinem", "schlich ich hinab zu meinem"],
  ["zum Tempel heraus.«", "zum Tempel hinaus.«"],
  ["Fenster heraus auf", "Fenster hinaus auf"],
  ["Schlafgemachs heraus,", "Schlafgemachs hinaus,"],
  ["Chirurgus trat hinein mit einem", "Chirurgus trat herein mit einem"],
  ["keck hineintreten vor", "keck hintreten vor"],
  ["sprang Ponto hinein.", "sprang Ponto herein."],
  ["Ob Er heraus will!«", "Ob Er hinaus will!«"],
  ["Fenster hineinströme,", "Fenster hereinströme,"],
  ["Er rannte herauf in sein", "Er rannte hinauf in sein"],
  ["Stubenmädchen hineintrat und", "Stubenmädchen hereintrat und"],
  ["nicht hineingelassen,", "nicht hereingelassen,"],
  ["Er sich herab, der", "Er sich hinab, der"],
  ["Fenster heraus nicht", "Fenster hinaus nicht"],
  ["Prinz Hektor hinein, in", "Prinz Hektor herein, in"],
];

/** The keyed text's typography set as the German works set it (keyedTypography and `singles`), as often as the text has each. */
const EXPECTED = { apostrophes: 362, dashes: 2467, hyphens: 3, singles: 2 };

/** The funeral speech's title, which the keyed text sets as a speaker's name (see the header). */
const SPEECH = "TRAUERREDE";

/**
 * Blocks of a section with the funeral speech's heading read as lines (its title and dedication, then the greeting),
 * one stanza of lines, so that no passage parts the greeting from the title.
 */
function withSpeech(blocks) {
  return blocks.flatMap((block) => {
    if (block.kind !== "sp") return [block];
    if (block.speaker !== SPEECH || block.parts.length !== 2 || block.parts.some((part) => part.kind !== "lg")) throw new Error(`${ID}: a speech block: ${JSON.stringify(block).slice(0, 80)}`);
    return [{ kind: "lg", lines: ["Trauerrede", ...block.parts[0].lines, ...block.parts[1].lines] }];
  });
}

/** The novel as books, each [{ label, scenes }] (keyedScenes), its errata and typography made. */
export function novel(tei) {
  const runs = keyedRuns(tei, ID).filter((run) => run.blocks.length);
  const headings = runs.map((run) => run.path.join(" / "));
  if (JSON.stringify(headings) !== JSON.stringify(SECTIONS.map((s) => s.heading)) || runs.some((run) => run.part !== "body")) {
    throw new Error(`${ID}: the keyed text reads ${JSON.stringify(headings)}`);
  }
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const read = (text) =>
    keyedTypography(made.apply(text), counts).replace(/"([^"]+)"/g, (_, title) => {
      counts.singles = (counts.singles ?? 0) + 2;
      return `›${title}‹`;
    });
  let seams = 0;
  const books = BOOKS.map(() => []);
  for (const [i, section] of SECTIONS.entries()) {
    const what = `${ID}: ${section.heading}`;
    const blocks = withSpeech(runs[i].blocks);
    const titles = blocks.slice(0, section.titles.length).map((block) => block.text);
    if (JSON.stringify(titles) !== JSON.stringify(section.titles)) throw new Error(`${what}: the titles read ${JSON.stringify(titles)}`);
    // The lines of their own join the paragraph before them, each on a line of its own (GLUE, unglue).
    const body = [];
    const found = section.closing.map(() => 0);
    for (const block of blocks.slice(section.titles.length)) {
      const k = block.kind === "p" ? section.closing.indexOf(block.text) : -1;
      if (k < 0) {
        body.push(block);
        continue;
      }
      found[k] += 1;
      const previous = body.at(-1);
      if (previous?.kind !== "p") throw new Error(`${what}: the line "${block.text}" after no paragraph`);
      body[body.length - 1] = { ...previous, text: `${previous.text}${GLUE}${block.text}` };
    }
    if (found.some((n) => n !== 1)) throw new Error(`${what}: the lines of their own found ${found.join(", ")} times`);
    seams += body.filter((block) => block.kind === "p" && SEAM.test(block.text)).length;
    // A paragraph after lines of their own starts a line of its own (the editor's note under the suppressed preface).
    const scenes = splitAtSeams(keyedScenes(body, read, { what })).map((scene) =>
      scene.map((block, k) => (k > 0 && !block.verse && scene[k - 1].text.includes(GLUE) ? { ...block, before: "\n" } : block)),
    );
    books[section.book].push({ label: labelOf(section), scenes });
  }
  made.check();
  if (seams !== SEAMS) throw new Error(`${ID}: ${seams} seams, not ${SEAMS}`);
  for (const key of new Set([...Object.keys(counts), ...Object.keys(EXPECTED)])) {
    if ((counts[key] ?? 0) !== (EXPECTED[key] ?? 0)) throw new Error(`${ID}: typography "${key}" set ${counts[key] ?? 0} times, not ${EXPECTED[key] ?? 0}`);
  }
  return books;
}

/** Scenes parted again before each paragraph that opens at a seam (SEAM): a scene break there. */
function splitAtSeams(scenes) {
  return scenes.flatMap((scene) => {
    const out = [[]];
    for (const block of scene) {
      if (!block.verse && SEAM.test(block.text) && out.at(-1).length) out.push([]);
      out.at(-1).push(out.at(-1).length ? block : { ...block, before: " " });
    }
    return out;
  });
}

const bookUnits = (tei, helpers, b) => {
  const units = novel(tei)[b].flatMap(({ label, scenes }) => unglue(keyedUnits([{ label, scenes }], withAbbreviations(helpers, ABBREVIATIONS), { what: ID })));
  console.log(`${ID}: ${BOOKS[b]}: ${units.length} passages`);
  return units;
};

export default {
  id: ID,
  title: "Lebens-Ansichten des Katers Murr",
  englishTitle: "The Life and Opinions of the Tomcat Murr",
  language: "de",
  author: "E. T. A. Hoffmann",
  category: "novels",
  yearLabel: "1819–1821",
  description:
    "Der gelehrte Kater Murr schreibt seine selbstgefällige Lebensgeschichte vom Dachboden bis zum Katzenburschen und benutzt dazu als Löschblätter die zerrissene Biographie des Kapellmeisters Johannes Kreisler, deren Fragmente der Drucker mitten im Satz zwischen Murrs Kapitel gesetzt hat, sodass das Leben des zerrissenen Musikers am Duodezhof des Fürsten Irenäus und das des Katers ineinanderlaufen.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:q5t3.0" },
  books: BOOKS.map((title, b) => ({
    title,
    load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
    units: (tei, helpers) => bookUnits(tei, helpers, b),
  })),
};

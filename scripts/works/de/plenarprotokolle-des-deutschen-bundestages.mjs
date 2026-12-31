// Plenarprotokolle des Deutschen Bundestages: eight sittings of the Bundestag in the words of its Stenographische
// Berichte, from the first sitting, opened by the Alterspräsident Paul Löbe in Bonn on 7 September 1949, through
// Adenauer's first Regierungserklärung (20 September 1949) and Schumacher's reply (21 September), the amendment of the
// Grundgesetz for the armed forces and the Soldatengesetz (6 March 1956), the konstruktives Misstrauensvotum against
// Willy Brandt (27 April 1972) and the vote on the Ostverträge (17 May 1972), to the first all-German sitting in the
// Reichstag building in Berlin (4 October 1990) and the debate that chose Berlin as the seat of parliament and
// government (20 June 1991).
//
// Rights: the Bundestag states that its Plenarprotokolle, as amtliche Werke, have no copyright (§ 5 UrhG, subject to
// § 62's ban on changes and § 63's duty to name the source), and § 48 Abs. 1 Nr. 2 UrhG frees speeches made in public
// parliamentary proceedings at home. Whether a speech of 1949 to 1991 was its speaker's work when the US restored
// foreign copyrights in 1996 is unsettled, so the sittings are served as an exception, as scripts/works/README.md
// records it under "Public domain", and taken down if a rights holder objects. The work's `credit` names the source,
// as § 63 asks.
//
// Source: the Bundestag's open data (https://www.bundestag.de/services/opendata), one XML file per sitting in a ZIP per
// electoral period, read with scripts/works/de/_bundestag.mjs, which pins each ZIP and each sitting's file by SHA-256
// (BUNDESTAG_ZIPS, SESSIONS: 01001.xml, 01005.xml, 01006.xml, 02132.xml, 06183.xml, 06187.xml, 11228.xml,
// 12034.xml). Each is the printed report as the Bundestag retro-digitised it in 2011 and 2012: read from the pages by
// machine (its PDFs name OmniPage 17), the print's line breaks, page heads and running heads left in.
//
// Edition and measurement: the Stenographische Bericht as printed. The record was read against the page images of the
// sittings' PDFs (https://dserver.bundestag.de/btp/<period>/<period><number>.pdf, used for the checks only), page
// samples first: 1/1 p. 3, 1/6 p. 8, 2/132 p. 30, 6/183 p. 12 and 12/34 p. 60 when the work was proposed, and 1/5
// p. 23, 6/187 p. 10932 and 11/228 p. 18042 when it was built, about 2,800 words with 2 misreadings ("Funkte",
// "Allier-ten"), 0.7 in 1,000. A screen of the whole spoken text for words the German corpus does not know but holds
// one letter away, and of stray letters, brackets and marks, then found the places where the type of 1949 to 1956 is
// broken or a margin letter, (A) to (D), was read into a line; each was read on its page. The print's own slips stay
// ("numehr", "anzuküpfen", "verantwortren", "Reealitäten", "Zunkunft", "Dasch, (CDU/CSU)", the stray hyphen in
// "zwischen unseren- beiden Völkern"); where the page reads otherwise, the record is put right (ERRATA, 83 entries):
// misread words ("Bundepräsident", "Desnotie", "GrundBesetz", "Tolleginnen"), margin letters ("der I Wehrpflichtige",
// "und l Finanzen"), the words the print letter-spaces, which the record reads letter by letter ("S p r e t i", "G i 11
// e", "Miß -trauen" where such a word breaks at a line's end), specks read as marks, a label misspelt ("Labe") or run
// into the line before or over two lines, two notes' lost closing brackets (one the print's own), footnotes set
// inside the word they fall in, and a compound the record parts where the print breaks it at its hyphen ("Alles-
// oder-Nichts"). Rule by rule besides: the hyphen the record drops where the print broke a compound at
// its hyphen ("MüllerHermann", 37, LOST_HYPHENS), and the "ck" of the old spelling the print breaks as "k-k" at a
// line's end ("Schrekken", 18, CK_BREAKS). Misreadings that make a real word can remain, so the reader is told the
// source was machine-read: `caution: "machine-read"`.
//
// What is kept, as the reader gives it: each sitting's spoken part, from its opening ("Beginn: 10.00 Uhr", "Die
// Sitzung wird um 16 Uhr 5 Minuten eingeleitet mit der Ouvertüre …") to the closing "(Schluß der Sitzung …)", every
// turn under its speaker's label as printed and every interjection and note on the room. Left out: the table of
// contents and the Anlagen (the lists of members on leave, the written statements, the speeches given to the record:
// Hans Wallow's of 1991, of which he spoke only the first and last sentences), the page heads, the running heads and
// the footnotes with their calls (256, 302 and 35, as the reader lists them), and the results of the roll calls of
// 1972 and 1991, the box and the lists of the members who voted by party that the record prints in the body after the
// chair has read the result out (withoutRollCalls: three in the 187th sitting of 1972, three in 1991, 2,298 lines of
// names); the chair's words stay.
//
// Speakers: every turn's label is checked against the sitting's table of contents (speakerCheck): each speaker the
// contents list has a turn, and every speaker but the chair is listed, but those SPEAKERS names (the Schriftführer of
// 1949, the ministers who took their oath one by one, the members of 1972 who put a question to a speaker). A label
// the reader cannot tell from speech opens its turn by LABELS ("Hans Wallow (SPD) (überreicht dem Präsidenten sein
// Redemanuskript)").
//
// Typography (printedTypography): the closing mark the record types straight after the print's „ is set as the
// print's “ (347), the „ it reads as two commas as „ (3), an apostrophe inside a word as ’ (6), "CDU/ CSU" closed up
// where the print broke the line after the slash (14), and the letter-spaced "(V o r s i t z : …)" as "(Vorsitz: …)"
// (10).
//
// Layout and sections: one section per sitting, labelled as the print's page head names it ("6. Wahlperiode, 183.
// Sitzung, Bonn, 27. April 1972"). Every turn opens a line with its label, a colon and its first paragraph ("Präsident
// Dr. Köhler: Meine Damen und Herren! …"); each further paragraph and each note is a line of its own. A passage that
// goes on with a long turn has no label, as in the record.
//
// Grouping (sittingUnits): groupBlocks (scripts/lib/sources/prose-verse.mjs) bound to German with the abbreviations of
// the record (ABBREVIATIONS: Abg., Dr.-Ing., Frhr. …), every line starting a line of its passage, a sentence longer
// than a card cut at its clauses, or after a comma where none will do; a note is given as a line of verse, so that no
// passage parts one; a passage that would repeat another is joined to a neighbour or cut again with it (uniqueUnits of
// entscheidungen-des-bundesverfassungsgerichts.mjs).

import { groupBlocks, proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";
import { applyErrata } from "../ko/_ko-text.mjs";
import { midLineLabels, parseProtocol, sessionTurns, sessionXml, speakerLabel, spokenPart } from "./_bundestag.mjs";
import { withAbbreviations } from "./der-untertan.mjs";
import { uniqueUnits } from "./entscheidungen-des-bundesverfassungsgerichts.mjs";

const ID = "plenarprotokolle-des-deutschen-bundestages";

/** The sittings, in date order: the reader's key ("period/number") and the section's label. */
export const SITTINGS = [
  { id: "1/1", label: "1. Wahlperiode, 1. Sitzung, Bonn, 7. September 1949" },
  { id: "1/5", label: "1. Wahlperiode, 5. Sitzung, Bonn, 20. September 1949" },
  { id: "1/6", label: "1. Wahlperiode, 6. Sitzung, Bonn, 21. September 1949" },
  { id: "2/132", label: "2. Wahlperiode, 132. Sitzung, Bonn, 6. März 1956" },
  { id: "6/183", label: "6. Wahlperiode, 183. Sitzung, Bonn, 27. April 1972" },
  { id: "6/187", label: "6. Wahlperiode, 187. Sitzung, Bonn, 17. Mai 1972" },
  { id: "11/228", label: "11. Wahlperiode, 228. Sitzung, Berlin, 4. Oktober 1990" },
  { id: "12/34", label: "12. Wahlperiode, 34. Sitzung, Bonn, 20. Juni 1991" },
];

/**
 * The record's misreadings, put right on the XML's text before it is read, by sitting: [from, to] or [from, to,
 * count], each found exactly so often (applyErrata in scripts/works/ko/_ko-text.mjs). Each was read on the page images
 * of the sitting's PDF (https://dserver.bundestag.de/btp/<period>/<period><number>.pdf), where the print reads
 * otherwise; the print's own slips stay ("numehr", "anzuküpfen", "Reealitäten", "Zunkunft", "Dasch, (CDU/CSU)",
 * "unseren- beiden").
 */
export const ERRATA = {
  "1/1": [
    // The Alterspräsident's first label, misread (his running head and his other labels read "Löbe").
    ["Alterspräsident Labe:", "Alterspräsident Löbe:"],
    // The President's thanks, which the print sets as a turn of its own, run into the line before.
    ["Ich nehme die Wahl an. Präsident Dr. Köhler: Danke schön!", "Ich nehme die Wahl an.\nPräsident Dr. Köhler: Danke schön!"],
    ["diese beiden Funkte miteinander", "diese beiden Punkte miteinander"],
    ["von Recht unid Gerechtigkeit", "von Recht und Gerechtigkeit"],
    ["der bitonalen Institutionen", "der bizonalen Institutionen"],
    // Letter-spaced in the print.
    ["Bei der W a h 1 haben erhalten", "Bei der Wahl haben erhalten"],
    // Specks read as apostrophes.
    ["daß d'as Haus", "daß das Haus"],
    ["am Beginn 'unserer", "am Beginn unserer"],
  ],
  "1/5": [
    // The note's closing bracket.
    ["(Zuruf von der KPD.\nMeine Damen und Herren! Ich komme", "(Zuruf von der KPD.)\nMeine Damen und Herren! Ich komme"],
    ["von der Hohen Allier-ten Kommission", "von der Hohen Alliierten Kommission"],
    ["die internationalen Ereignise", "die internationalen Ereignisse"],
    // A word the print breaks at a line's end, its hyphen kept.
    ["möglichst rasch wie- der zu normalen", "möglichst rasch wieder zu normalen"],
    // A line of broken type.
    ["eine absohite NotwendickPit für uns Sein.", "eine absolute Notwendigkeit für uns sein."],
    ["Herrn Anton St o r c h zum", "Herrn Anton Storch zum"],
    // A margin letter read into the line.
    ["von der gesetzlichen g) Mitgliederzahl", "von der gesetzlichen Mitgliederzahl"],
    ["Beschränkungen ' seiner", "Beschränkungen seiner"],
  ],
  "1/6": [
    ["Steuerzahlers n das deutsche Volk", "Steuerzahlers an das deutsche Volk"],
    ["ähneln wie tin Ei", "ähneln wie ein Ei"],
    ["sich in inem Abriß", "sich in einem Abriß"],
    ["daß die Substenz christlichen", "daß die Substanz christlichen"],
    ["unser Bundepräsident hier", "unser Bundespräsident hier"],
    ["von der Desnotie zu", "von der Despotie zu"],
    ["Hier. meire Damen und Herren.", "Hier. meine Damen und Herren."],
    ["in drei Sätzen allés zu sagen", "in drei Sätzen alles zu sagen"],
    ["die für diejenigen malgebend gewesen", "die für diejenigen maßgebend gewesen"],
    // A margin letter, (B), read into the line.
    ["Zwiesprache und l ihrer Fähigkeit", "Zwiesprache und ihrer Fähigkeit"],
    // Letter-spaced in the print.
    ["— Verzeihung, S i e waren", "— Verzeihung, Sie waren"],
    ["zu schaffen. D i e soziale Frage", "zu schaffen. Die soziale Frage"],
  ],
  "2/132": [
    ["Zurufe von den\nRegierungparteien.", "Zurufe von den\nRegierungsparteien."],
    ["in diesem Fall Pine Ausnahme", "in diesem Fall eine Ausnahme"],
    ["der Zugehörigkeit zuni aktiven Heer", "der Zugehörigkeit zum aktiven Heer"],
    ["während der Soldat verteidgen soll", "während der Soldat verteidigen soll"],
    ["„das GrundBesetz für die", "„das Grundgesetz für die"],
    ["noch die Berner-kung, daß", "noch die Bemerkung, daß"],
    ["\nnack § 36 der Geschäftsordnung", "\nnach § 36 der Geschäftsordnung"],
    ["außerordentlich bedeutungsund machtvollen", "außerordentlich bedeutungs- und machtvollen"],
    ["Schutz der burger- liehen Rechtsstellung", "Schutz der bürgerlichen Rechtsstellung"],
    // The footnotes' text the record sets inside the word it falls in ("Ange- / *) Siehe Anlage 13. / sichts").
    ["Ange*) Siehe Anlage 13.\nsichts der vorgeschrittenen", "Angesichts der vorgeschrittenen"],
    ["Grenzen der poli*) Siehe Anlage 10.\ntischen Tätigkeit", "Grenzen der politischen Tätigkeit"],
    ["unserer Ver*) Stehe Anlage 6. **) Siehe Anlage 9. \nfassungsgeschichte", "unserer Verfassungsgeschichte"],
    // „ read as a full stop and a comma.
    ["das Wort .,Reichswehr\"", "das Wort „Reichswehr\""],
    // Margin letters, (A) to (D), read into the text.
    ["\nEll nicht abgeschlossenen Diskussionen", "\nnicht abgeschlossenen Diskussionen"],
    ["und zwar der I Wehrpflichtige", "und zwar der Wehrpflichtige"],
    ["in der Armee mehr Menschen g stehen", "in der Armee mehr Menschen stehen"],
    ["Dinge, die\nB) in der Vergangenheit", "Dinge, die\nin der Vergangenheit"],
    ["der Soldaten die ) Rede.", "der Soldaten die Rede."],
    ["in der wir unsere ) Jugend", "in der wir unsere Jugend"],
    ["Zweidrittelmehrheit gebilligt ) sowie", "Zweidrittelmehrheit gebilligt sowie"],
    // A footnote's text whose mark the record reads as "S)", which goes as the others do.
    ["der SPD.)\nS) Siehe Anlage 6.\n", "der SPD.)\n"],
    // Letter-spaced in the print.
    ["Graf von S p r e t i sein Mandat", "Graf von Spreti sein Mandat"],
    ["hielt aber zur Z e i t eine", "hielt aber zur Zeit eine"],
    ["Kollegen Dr. G i 11 e , daß", "Kollegen Dr. Gille, daß"],
    ["den Eid für a 11 e Soldaten", "den Eid für alle Soldaten", 2],
    ["daß Wehrpflichtige g e g en ihren Willen", "daß Wehrpflichtige gegen ihren Willen"],
    // A letter-spaced word the print breaks at a line's end ("M i ß - / t r a u e n").
    ["nur das Miß -trauen ausgesprochen", "nur das Mißtrauen ausgesprochen"],
    ["die Herr D r. Dehler", "die Herr Dr. Dehler"],
    // The single marks of a quotation inside another, read as a comma and an apostrophe.
    ["ohne die Worte ,so wahr mir Gott helfe' . . .", "ohne die Worte ‚so wahr mir Gott helfe‘ . . ."],
    // A space read as an underscore, and a speck as a grave accent.
    ["im ersten_und im zweiten", "im ersten und im zweiten"],
    ["aber keine` Politik", "aber keine Politik"],
    // Specks read as apostrophes.
    ["gemäß alter 'deutscher", "gemäß alter deutscher"],
    ["Bedeutung 'der Frage", "Bedeutung der Frage"],
    ["recht gehabt 'hat.", "recht gehabt hat."],
  ],
  "6/183": [
    // The label of the Parlamentarischer Staatssekretär Haar, which the record runs over two lines.
    ["Post- und\nFernmeldewesen: ", "Post- und Fernmeldewesen: ", 2],
    // A speck before a label, and the margin letter (C) read into one.
    ["Vizepräsident 'Dr. Schmitt-Vockenhausen:", "Vizepräsident Dr. Schmitt-Vockenhausen:"],
    ["Bundesminister für Wirtschaft und l Finanzen:", "Bundesminister für Wirtschaft und Finanzen:"],
    ["Meinungen um Iden besten Weg", "Meinungen um den besten Weg"],
  ],
  "6/187": [
    ["Vizepräsident Frau Funcke; Wird das Wort", "Vizepräsident Frau Funcke: Wird das Wort"],
    // The margin letter (B) read into the line.
    ["die Voraussetzung für den\nI Übergang", "die Voraussetzung für den\nÜbergang"],
  ],
  "11/228": [
    ["\nFur die gesamte Bundesrepublik", "\nFür die gesamte Bundesrepublik"],
    ["Mir geht es nicht damm, über", "Mir geht es nicht darum, über"],
    // A speck read as a bullet.
    ["interveniert, • aber", "interveniert, aber"],
    // Letter-spaced in the print.
    ["als d i e Chance", "als die Chance"],
    ["Einheit u n d Freiheit, Einheit u n d Grundrechte", "Einheit und Freiheit, Einheit und Grundrechte"],
  ],
  "12/34": [
    // The print leaves the interjection without its closing bracket.
    ["(Ingrid Matthäus-Maier [SPD]: Es ist aber\nso!\n", "(Ingrid Matthäus-Maier [SPD]: Es ist aber\nso!)\n"],
    // The margin letter (A) at the start of a line.
    ["(A)\tIch schließe die Abstimmung.", "Ich schließe die Abstimmung."],
    ["Meine lieben Tolleginnen und Kollegen!", "Meine lieben Kolleginnen und Kollegen!"],
    ["einer demokratischen Verf as-sung", "einer demokratischen Verfassung"],
    // Two footnote calls the record sets with a space inside ("* )"), which go with their notes as the others do.
    ["im Bundestagsprotokoll.* )\n", "im Bundestagsprotokoll.\n"],
    ["2 Enthaltungen. * )\n", "2 Enthaltungen.\n"],
    // Specks read as apostrophes.
    ["(Beifall' bei", "(Beifall bei"],
    ["kann das' Werk", "kann das Werk"],
    ["Berlin ist mit' seiner", "Berlin ist mit seiner"],
    // A compound the print breaks at a line's end at its hyphen ("Alles- / oder-Nichts"), which the record parts there.
    ["mit einem Alles- \noder-Nichts?", "mit einem Alles-oder-Nichts?"],
  ],
};

/**
 * Words the record joined where the print broke a compound at its hyphen at a line's end, which the hyphen is put back
 * into ("Müller-/Hermann", "Stalin-/Ära"): a capital inside a word, which German writes only after a hyphen. Each is
 * found as joined, as often as given.
 */
export const LOST_HYPHENS = {
  "1/5": [["SowjetRußland", "Sowjet-Rußland", 2]],
  "1/6": [["Oder-NeißeLinie", "Oder-Neiße-Linie", 3], ["OderNeiße-Linie", "Oder-Neiße-Linie"]],
  "6/183": [["Alles-oder-NichtsThese", "Alles-oder-Nichts-These"], ["OstWest-Verhältnis", "Ost-West-Verhältnis"], ["MüllerHermann", "Müller-Hermann", 8]],
  "11/228": [
    ["StalinÄra", "Stalin-Ära"], ["SemperOper", "Semper-Oper"], ["OhRufe", "Oh-Rufe"], ["Nord-SüdThema", "Nord-Süd-Thema"],
    ["OstWest-Beziehungen", "Ost-West-Beziehungen"], ["JesajaWort", "Jesaja-Wort"], ["EhegattenSplitting", "Ehegatten-Splitting"],
    ["OstMark", "Ost-Mark"], ["MatthäusMaier", "Matthäus-Maier"], ["SozialismusModelle", "Sozialismus-Modelle"],
    ["AltBundesrepublik", "Alt-Bundesrepublik"], ["OstBerlin", "Ost-Berlin"],
  ],
  "12/34": [
    ["BerlinAntrag", "Berlin-Antrag"], ["KlausDieter", "Klaus-Dieter", 2], ["BerlinBekenntnis", "Berlin-Bekenntnis"],
    ["BerlinBefürworter", "Berlin-Befürworter"], ["EntwederOder", "Entweder-Oder"], ["NordrheinWestfalen", "Nordrhein-Westfalen"],
    ["GeißlerAntrag", "Geißler-Antrag"], ["HansJochen", "Hans-Jochen"],
  ],
};

/**
 * Words the record spells with "kk" where the print, which spells "ck" inside its lines, broke them as "k-k" at a
 * line's end ("Schrek-/ken"): set as the print spells them inside a line ("Schrecken"). Each is found as given.
 */
export const CK_BREAKS = {
  "1/6": [["rükken", "rücken"]],
  "6/183": [["Schrekken", "Schrecken"]],
  "11/228": [["entwikkeln", "entwickeln", 2], ["Unterdrükkung", "Unterdrückung"], ["Blokkade", "Blockade"], ["beeindrukkend", "beeindruckend"]],
  "12/34": [
    ["Unterdrükkung", "Unterdrückung"], ["entwikkelt", "entwickelt", 2], ["Rükken", "Rücken", 2], ["Strekkung", "Streckung"],
    ["erschrekkend", "erschreckend"], ["Mogelpakkung", "Mogelpackung"], ["Brükkenlage", "Brückenlage"], ["Brükkenfunktion", "Brückenfunktion", 2],
  ],
};

/**
 * The record's typography set as the print's, on the spoken part (printedTypography): "CDU/ CSU", where the print
 * broke the line after the slash, closed up; the "(V o r s i t z : …)" notes, letter-spaced in the print, as
 * "(Vorsitz: …)"; the „ the record reads as two commas; the closing mark it types straight (") as the print's “; and
 * an apostrophe between two letters as ’ ("man's", "d'Hondt"). Returns { text, stats }.
 */
export function printedTypography(text, where = ID) {
  const stats = { slashes: 0, chairs: 0, openings: 0, closings: 0, apostrophes: 0 };
  let out = text.replace(/(?<=[\p{L}\d])\/ (?=\p{L})/gu, () => (stats.slashes++, "/"));
  out = out.replace(/\(V ?o ?r ?s ?i ?t ?z ?: /g, () => (stats.chairs++, "(Vorsitz: "));
  out = out.replace(/(?<=^|[\s(:—-]),,(?=\S)/gmu, () => (stats.openings++, "„"));
  let depth = 0;
  out = out.replace(/[„"]/g, (mark, i) => {
    if (mark === "„") {
      depth++;
      return mark;
    }
    if (depth === 0) throw new Error(`${where}: a closing mark with no „ open: "${out.slice(Math.max(0, i - 60), i + 20)}"`);
    depth--;
    stats.closings++;
    return "“";
  });
  if (depth) throw new Error(`${where}: ${depth} „ left open`);
  out = out.replace(/(?<=\p{L})'(?=\p{L})/gu, () => (stats.apostrophes++, "’"));
  const stray = /'/.exec(out);
  if (stray) throw new Error(`${where}: an apostrophe that is not inside a word: "${out.slice(Math.max(0, stray.index - 40), stray.index + 20)}"`);
  return { text: out, stats };
}

/** A sitting's record: its text with the errata applied, its table of contents and its spoken part, as turns. */
export async function readSitting(id) {
  const protocol = parseProtocol(await sessionXml(id));
  let text = applyErrata(protocol.text, ERRATA[id] ?? [], `${ID} ${id}`);
  text = applyErrata(text, LOST_HYPHENS[id] ?? [], `${ID} ${id} (hyphens)`);
  text = applyErrata(text, CK_BREAKS[id] ?? [], `${ID} ${id} (ck)`);
  const raw = spokenPart(text);
  const contents = text.slice(0, text.indexOf(raw));
  const { text: spoken, stats } = printedTypography(raw, `${ID} ${id}`);
  const { opening, turns, dropped } = sessionTurns(spoken);
  return { id, protocol, contents, spoken, opening, turns, dropped, stats, midLine: midLineLabels(spoken) };
}

// ── The speakers against the table of contents ─────────────────────────────────────────────────────────────────

/** The parties and groups a speaker is listed with, 1949 to 1991. */
const PARTIES = "CDU\\/CSU|CDU\\/\\s?CSU|CDU|CSU|SPD|FDP|KPD|DP|BP|WAV|DRP|Z|GB\\/BHE|GRÜNE|DIE GRÜNEN|PDS\\/Linke Liste|PDS|Bündnis 90\\/GRÜNE|fraktionslos";
/** The offices a speaker is listed with after a comma. */
const OFFICES = "Bundeskanzler|Bundesminister(?:in)?|Staatsminister(?:in)?|Staatssekretär|Parl\\.\\s+Staatssekretär|Parlamentarischer\\s+Staatssekretär|Ministerpräsident|Regierender Bürgermeister|Präsident(?:in)?|Vizepräsident(?:in)?|Berichterstatter(?:in)?|Schriftführer";
/** A name as the contents list it: titles, initials, particles and capitalised words, a place in brackets after it. */
const NAME = "(?:(?:Frau|Dr\\.|Prof\\.|D\\.|h\\. ?c\\.|Dr\\.-Ing\\.|Freiherr|Graf|von|van|de|zu)\\s+)*\\p{Lu}[\\p{L}'’-]+(?:\\s+(?:von|van|de|zu|\\p{Lu}[\\p{L}'’-]+|\\p{Lu}\\.))*";

/**
 * The surnames of the speakers a sitting's table of contents lists, from its entries that name a speaker by party
 * ("Dr. Adenauer (CDU)", "Dr. Schröder (Düsseldorf) (CDU/CSU)", and from 1990 "Brandt SPD", "Dr. Gysi PDS/Linke Liste")
 * or by office ("Dr. Adenauer, Bundeskanzler", "Scheel, Bundesminister", "Frau Funcke, Vizepräsident"), leaving out
 * the entries of the Anlagen (the written answers to questions, the lists). A surname is the last word of the name
 * before any place in brackets.
 */
export function contentsSpeakers(contents) {
  const names = new Set();
  const body = contents.split("\n").filter((line) => !/^\s*Anlage\b|Schriftliche (?:Antwort|Erklärung)|Mündliche Frage|betr\./.test(line)).join("\n");
  const entry = new RegExp(`(${NAME})(?:\\s*\\((?!${PARTIES}\\))[\\p{L} .-]+\\))?\\s*(?:\\((?:${PARTIES})\\)|\\s(?:${PARTIES})(?=[\\s.\\t]*\\d)|,\\s*(?:${OFFICES}))`, "gu");
  for (const m of body.matchAll(entry)) {
    const words = m[1].split(/\s+/).filter((w) => /^\p{Lu}[\p{L}'’-]+$/u.test(w) && !/^(?:Frau|Dr|Prof|Freiherr|Graf)$/.test(w));
    if (words.length) names.add(words.at(-1));
  }
  return names;
}

/** The surname a turn's label gives (speakerLabel in _bundestag.mjs). */
export const labelSurname = (label) => speakerLabel(`${label.replace(/\s*\((?:überreicht)[^()]*\)$/, "")}: x`)?.surname ?? null;

/**
 * A sitting's speakers checked against its table of contents: { unlisted, silent }, the surnames of the turns the
 * contents do not list (besides the chair: Präsident, Vizepräsident, Alterspräsident), and those the contents list
 * that no turn has.
 */
export function speakerCheck(sitting) {
  const listed = contentsSpeakers(sitting.contents);
  const spoken = new Set();
  const unlisted = new Set();
  for (const turn of sitting.turns) {
    const surname = labelSurname(turn.speaker);
    spoken.add(surname);
    if (!listed.has(surname) && !/^(?:Alters|Vize)?[Pp]räsident/.test(turn.speaker)) unlisted.add(surname ?? turn.speaker);
  }
  return { unlisted: [...unlisted], silent: [...listed].filter((name) => !spoken.has(name)) };
}

// ── The record as the book's lines ─────────────────────────────────────────────────────────────────────────────

/**
 * Labels the reader cannot tell from a line of speech, by sitting, which open a turn of their own: a speaker's label
 * with the record's note on what he did after it (speakerLabel in _bundestag.mjs reads only a note on applause there).
 */
export const LABELS = { "12/34": ["Hans Wallow (SPD) (überreicht dem Präsidenten sein Redemanuskript)"] };

/** The turns with each of `labels` that stands as a paragraph of its own ("Label:") opening a turn there. */
export function splitLabels(turns, labels = [], where = ID) {
  const out = turns.map((turn) => ({ ...turn, paragraphs: [...turn.paragraphs] }));
  for (const label of labels) {
    const at = out.findIndex((turn) => turn.paragraphs.some((p) => p.kind === "speech" && p.text === `${label}:`));
    if (at < 0) throw new Error(`${where}: no paragraph "${label}:"`);
    const k = out[at].paragraphs.findIndex((p) => p.kind === "speech" && p.text === `${label}:`);
    const rest = out[at].paragraphs.splice(k);
    out.splice(at + 1, 0, { speaker: label, name: label, paragraphs: rest.slice(1) });
  }
  return out;
}

/** Lower-case words a line of a roll-call list may hold: particles of names, "Dr. sc.", the headings' "ja", "davon" … */
const LIST_WORDS = new Set(["von", "van", "de", "der", "den", "zu", "und", "sc.", "h.", "c.", "h.c.", "ja", "nein", "enthalten", "davon", "für", "auf", "dem"]);
/**
 * A line of a roll-call list: the box's lines ("Abgegebene Stimmen 496 …", "Nein: 10 Abgeordnete", "Enthalten: …"), or
 * names, a place in brackets on a line of its own ("(Gräfenhainichen)"), party headings, "Ja", "Nein",
 * "Enthaltungen": no more than two lower-case words besides LIST_WORDS, and no sentence's end.
 */
const isListLine = (p) =>
  (p.kind === "speech" && /^(?:Abgegebene Stimmen|Davon|Ja:|Nein:|Enthalten:|Ungültig)/.test(p.text)) ||
  ((p.kind === "speech" || /^\(\p{Lu}[\p{L}.-]*(?: \p{Lu}[\p{L}.-]*){0,2}\)$/u.test(p.text)) &&
    (p.text.match(/(?<![\p{L}.])\p{Ll}[\p{L}.]*/gu) ?? []).filter((w) => !LIST_WORDS.has(w)).length < 3 &&
    !/(?<!\b(?:Dr|Prof|Frhr|sc|h|c))[.!?]$/.test(p.text));

/**
 * The turns without the results of the roll calls (namentliche Abstimmungen) the record prints in the body: from the
 * box that opens one ("Ergebnis:" or "Endgültiges Ergebnis …") through the lists of the members who voted, by party,
 * to the line where the chair speaks again. They are lists, not speech; the chair reads the result out in the line
 * before them, and that stays. Returns { turns, lists: [{ speaker, lines }] }.
 */
export function withoutRollCalls(turns) {
  const lists = [];
  const out = turns.map((turn) => {
    const paragraphs = [];
    for (let i = 0; i < turn.paragraphs.length; i++) {
      const p = turn.paragraphs[i];
      if (p.kind === "speech" && /^(?:Ergebnis:$|Endgültiges Ergebnis)/.test(p.text)) {
        let j = i + 1;
        while (j < turn.paragraphs.length && isListLine(turn.paragraphs[j])) j++;
        lists.push({ speaker: turn.speaker, lines: j - i, first: p.text, last: turn.paragraphs[j - 1].text, next: turn.paragraphs[j]?.text ?? null });
        i = j - 1;
        continue;
      }
      paragraphs.push(p);
    }
    return { ...turn, paragraphs };
  });
  return { turns: out, lists };
}

/**
 * A sitting's lines, [{ text, note }], each a line of its own: the opening ("Beginn: 10.00 Uhr", "Die Sitzung wird um
 * 14 Uhr 13 Minuten durch den Präsidenten Dr. Köhler eröffnet."), then every turn, its first line its label as the
 * record prints it, a colon and the first paragraph ("Präsident Dr. Köhler: Meine Damen und Herren! …"), each further
 * paragraph and each note on the room a line (`note`: the record's note, in brackets).
 */
export function sittingLines(sitting) {
  const line = (p) => ({ text: p.text, note: p.kind === "note" });
  const lines = sitting.opening.map(line);
  for (const turn of sitting.turns) {
    const [first, ...rest] = turn.paragraphs;
    if (first?.kind === "speech") lines.push({ text: `${turn.speaker}: ${first.text}`, note: false }, ...rest.map(line));
    else lines.push({ text: `${turn.speaker}:`, note: false }, ...turn.paragraphs.map(line));
  }
  return lines;
}

// ── Grouping ───────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Words whose full stop ends no sentence in the record, beyond those the German rules know (Dr., Prof., Nr., Abs., Art.
 * and Kap. before a figure, vgl., bzw., ca., a single letter as in "z. B." or an initial): Abg. before a member's name
 * ("Abg. Reimann: …"), Dr.-Ing., Dr. sc. and Dr. h. c. (also printed "Dr. hc."), Frhr., betr., Drucks., Parl. and
 * Bundesgesetzbl.
 */
export const ABBREVIATIONS = ["abg", "ing", "sc", "hc", "frhr", "betr", "drucks", "parl", "bundesgesetzbl"];

/** A passage that ends on one of ABBREVIATIONS or the German rules' own, for the tests. */
export const ABBREVIATION_END = new RegExp(`(?<![\\p{L}.])(?:${[...ABBREVIATIONS, "dr", "prof", "nr", "abs", "art", "vgl", "bzw", "ca", "st"].join("|")})\\.$`, "iu");

/**
 * A sitting read and set out for its section: { id, label, lines, stats }, the turns split where a label the reader
 * cannot tell opens one (LABELS), the roll-call lists left out (withoutRollCalls), the speakers checked against the
 * table of contents (speakerCheck, recorded in SPEAKERS).
 */
export async function sittingSection(id) {
  const sitting = await readSitting(id);
  const split = splitLabels(sitting.turns, LABELS[id], `${ID} ${id}`);
  const { turns, lists } = withoutRollCalls(split);
  const read = { ...sitting, turns };
  const check = speakerCheck(read);
  if (JSON.stringify(check) !== JSON.stringify(SPEAKERS[id])) throw new Error(`${ID} ${id}: the speakers against the contents are ${JSON.stringify(check)}, not ${JSON.stringify(SPEAKERS[id])}`);
  const { label } = SITTINGS.find((s) => s.id === id);
  return { id, label, lines: sittingLines(read), turns: turns.length, lists: lists.map((l) => l.lines), dropped: sitting.dropped, stats: sitting.stats };
}

/**
 * What the speaker check gives for each sitting, each read on the page: `unlisted`, the speakers the table of contents
 * does not name, and `silent`, those it names that no turn has. The 1949 contents name no Schriftführer (Zawadil,
 * Matthes) and none of the ministers who took their oath one by one after the Chancellor (5th sitting); those of
 * 1972 none of the members who put a question to a speaker (Jenninger, Leicht, Frerichs, Reddemann).
 */
export const SPEAKERS = {
  "1/1": { unlisted: [], silent: [] },
  "1/5": { unlisted: ["Zawadil", "Blücher", "Heinemann", "Dehler", "Schäffer", "Erhard", "Nicklas", "Storch", "Seebohm", "Schuberth", "Wildermuth", "Lukaschek", "Kaiser", "Hellwege"], silent: [] },
  "1/6": { unlisted: ["Matthes"], silent: [] },
  "2/132": { unlisted: [], silent: [] },
  "6/183": { unlisted: ["Jenninger", "Leicht", "Frerichs", "Reddemann"], silent: [] },
  "6/187": { unlisted: [], silent: [] },
  "11/228": { unlisted: [], silent: [] },
  "12/34": { unlisted: [], silent: [] },
};

/**
 * A sitting's units: its lines grouped by groupBlocks (scripts/lib/sources/prose-verse.mjs) bound to German with
 * ABBREVIATIONS, each line starting a line of its passage, a sentence longer than a card cut at its clauses (or at a
 * comma where none will do), a fragment too short to stand alone joined to a neighbour, and nothing left out. A note
 * on the room is given as a line of verse, which no passage ends inside, so that a passage never parts a note's
 * interjections ("(Dr. Bötsch [CDU/CSU]: Das ist, mit Verlaub, dummes Zeug! — Weitere Zurufe)").
 */
export function sittingUnits(section, helpers) {
  const bound = withAbbreviations(helpers, new Set(ABBREVIATIONS));
  return groupBlocks(
    section.lines.map(({ text, note }) => (note ? verseBlock([text], "\n") : proseBlock(text, "\n"))),
    bound,
    { what: `${ID} ${section.id}`, commas: true, fragments: "before" },
  ).map((unit) => ({ section: section.label, ...unit }));
}

export default {
  id: ID,
  title: "Plenarprotokolle des Deutschen Bundestages",
  englishTitle: "Plenary Records of the German Bundestag",
  language: "de",
  author: "Deutscher Bundestag",
  category: "history-documents",
  yearLabel: "1949–1991",
  description:
    "Acht Sitzungen des Bundestages im Wortlaut des Stenographischen Berichts, von der Eröffnung durch Paul Löbe und Adenauers erster Regierungserklärung über die Wehrverfassung, das Misstrauensvotum gegen Willy Brandt und die Ostverträge bis zur ersten gesamtdeutschen Sitzung im Reichstag und der Entscheidung für Berlin.",
  credit: { text: "Deutscher Bundestag, Plenarprotokolle (Stenographische Berichte)", url: "https://www.bundestag.de/services/opendata" },
  caution: "machine-read",
  books: [
    {
      title: "Plenarprotokolle des Deutschen Bundestages",
      load: () => Promise.all(SITTINGS.map(({ id }) => sittingSection(id))),
      units: (sections, helpers) => {
        const bound = withAbbreviations(helpers, new Set(ABBREVIATIONS));
        const units = uniqueUnits(
          sections.flatMap((section) => sittingUnits(section, helpers)),
          { splitSentences: bound.splitSentences, what: ID },
        );
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

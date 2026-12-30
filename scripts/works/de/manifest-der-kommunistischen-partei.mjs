// Manifest der Kommunistischen Partei, Karl Marx (1818–1883) and Friedrich Engels (1820–1895): the first edition, London,
// February 1848 ("Gedruckt in der Office der „Bildungs-Gesellschaft für Arbeiter“"), 23 pages, published without the
// authors' names.
//
// Source: German Wikisource's transcription of the 1848 print (scan on Commons: "Manifest der kom Partei 1848-1.djvu"),
// read from the Wikimedia dump of 1 December 2026 (wsdump.mjs; de.wikisource resets connections from the build
// machine): the page "Manifest der Kommunistischen Partei (1848)" at the revision the dump holds (PAGE), with the 23
// Seite: pages it transcludes, every one proofread twice ("fertig", quality 4); the digest of every page's revision is
// pinned (PAGE's `revisions`). The DTA's copy (marx_manifestws_1848) imports this same transcription, and is in none
// of the DTA's ZIPs the build reads.
// Edition: the 1848 original, which is also the final text: the authors never revised it, and their prefaces of 1872,
// 1883 and 1890 call it a historical document they no longer had the right to change. Those prefaces are not part of
// this print.
//
// Cleaning: de.wikisource's markup goes (the header box and the wiki's note on the editions before the text, the
// letter-spacing the print uses for emphasis, the type sizes), by the reader of de.wikisource texts in
// die-waffen-nieder.mjs (wsWikitext, wsParagraphs). The print's spelling and punctuation stay ("Thatsache",
// "Mährchen", "Socialismus", "reaktionaire", "Czar", "Kolonisirung"). The print has no notes, and the transcription
// adds none. The print sets its dash long ("Europa—das Gespenst", p. 3), and the transcription keys it as an en dash,
// as the wiki's rules have it, or once as a hyphen between blanks: each is the em dash (printedDashes, DASHES).
// Errata (ERRATA): the transcription was collated with the scan, every page (pp. 3–23), word by word and mark by mark,
// on the page images Commons renders from the DjVu (1280 pixels wide), and it reads otherwise than the print in 66
// places, each set as the print has it. Most are a later edition's readings: commas the print does not set ("Wir sehen
// also wie", "Von allen Klassen welche") and one it does ("das Recht, erhielten sich"); the spelling of later printings
// ("gesehn" and "zugrunde" for the print's "gesehen" and "zu Grunde", "eigenen" for "eignen", "andre" and "andere" the
// other way about, "Entwickelung" and "Entwicklung", "Kampfe", "Gebiete"); words ("der Nation" for "der Nationen",
// "zwischen" for "von", "Er verliert" for "Es verliert", "Willensäußerungen", "Massenhaftes" for "Massenhafteres"); the
// print's capitals ("mit Einem Wort", "Proletarischen"); its commas inside the quotation marks ("„Philosophie der
// That,“"); and the transcription's own slips ("Wie reden", "Wiederspruch", "Orginal", "der herrschende Klasse"). Its
// silent corrections of the print's slips are kept: turned and dropped letters ("nnd", "Indnstrie", "Julirevoluion",
// "Konkurenz", "selst"), "das" for "daß", a doubled comma (p. 23), the umlaut the closing line's display type lacks
// ("Lander") and the accent its Fraktur lacks ("misere"), and the closing mark the print leaves out after the last of
// four titles (p. 19). Two slips the transcription keeps stay as printed: "Der heitige Socialismus" (p. 17) and "auf
// der Seite der Proletariats" (p. 21). Abbreviations are spaced as the transcription has them ("d. h.", twice "d.h.").
//
// Left out: the title page ("Manifest der Kommunistischen Partei. Veröffentlicht im Februar 1848. London. Gedruckt in
// der Office …") and the rule under the heading over the text. Nothing of the text is left out.
//
// Sections: the four chapters as the print heads them, their number and title ("I. Bourgeois und Proletarier"), the
// third by its parts and their sections, the levels joined with a comma as German cites them ("III. Socialistische und
// kommunistische Literatur, 1) Der reaktionaire Socialismus, a) Der feudale Socialismus"); the opening, which the
// print sets under the heading of the whole ("Manifest der Kommunistischen Partei."), is labelled by that heading.
// The call that closes the Manifest, which the print centres under the last paragraph ("Proletarier aller Länder
// vereinigt Euch!"), is a line of its own, joined to that paragraph. The reference that closes a paragraph of the
// third chapter ("…die wir oben dargestellt haben. (S. Bourgeoisie und Proletariat.)") stays with the sentence it
// refers from (KEPT, keepBlanks).
//
// Passages: each section grouped with storyUnits (bunte-steine.mjs), which cuts a sentence longer than a card at its
// clauses, joins a fragment too short for a passage to a neighbour, and reads every passage back against the text, so
// that nothing is left out.

import { storyUnits } from "./bunte-steine.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";
import { keepBlanks, keptOnce, printedDashes, sceneBlocks, unglue, wsParagraphs, wsWikitext } from "./die-waffen-nieder.mjs";

const ID = "manifest-der-kommunistischen-partei";

/** The page at the revision the dump holds, and the digest of the revisions of the pages it transcludes. */
export const PAGE = {
  page: "Manifest der Kommunistischen Partei (1848)",
  revid: 4424371,
  revisions: "072142d3cf857ba3cc64b50f8d6bdfc59b410517edadc225cc748668c6e56c17",
};

/** The title page as the transcription sets it, its lines in order: left out. */
const TITLE_PAGE = [
  "Manifest",
  "der",
  "Kommunistischen Partei.",
  "__________",
  "Veröffentlicht im Februar 1848.",
  "__________",
  "London.",
  "Gedruckt in der Office der „Bildungs-Gesellschaft für Arbeiter“",
  "von I. E. Burghard.",
  "46, LIVERPOOL STREET, BISHOPSGATE.",
];
/** The heading over the whole text, which opens it: the opening's label. */
const HEADING = "Manifest der Kommunistischen Partei.";
/** The call the print centres under the last paragraph. */
const CLOSING = ["Proletarier aller Länder vereinigt Euch!"];

/**
 * Errata, [as transcribed, as printed], each read on the scan (see the header), by the print's page: words, commas, a
 * stop and quotation marks the transcription sets otherwise than the print.
 */
export const ERRATA = [
  // p. 4
  ["die Umschiffung Afrika’s, schufen", "die Umschiffung Afrika’s schufen"],
  ["Wir sehen also, wie die moderne", "Wir sehen also wie die moderne"],
  // p. 5
  ["hat enthüllt, wie die brutale", "hat enthüllt wie die brutale"],
  ["hat bewiesen, was die Thätigkeit der Menschen zustande bringen", "hat bewiesen was die Thätigkeit der Menschen zu Stande bringen"],
  ["Wunderwerke vollbracht, als egyptische", "Wunderwerke vollbracht als egyptische"],
  ["kann nicht existiren, ohne die Produktionsinstrumente", "kann nicht existiren ohne die Produktionsinstrumente"],
  // p. 6
  ["wenn sie nicht zugrunde gehen wollen", "wenn sie nicht zu Grunde gehen wollen"],
  ["Produktionskräfte geschaffen, als alle vergangenen", "Produktionskräfte geschaffen als alle vergangenen"],
  ["Wir haben aber gesehn:", "Wir haben aber gesehen:"],
  // p. 7
  ["die nur so lange leben, als sie Arbeit finden", "die nur so lange leben als sie Arbeit finden"],
  ["wie jeder andere Handelsartikel", "wie jeder andre Handelsartikel"],
  ["Die Kosten, die der Arbeiter verursacht", "Die Kosten die der Arbeiter verursacht"],
  // p. 8
  ["Massenhaftes Zusammenhalten der Arbeiter", "Massenhafteres Zusammenhalten der Arbeiter"],
  // p. 9
  ["in fortwährendem Kampfe;", "in fortwährendem Kampf;"],
  ["in Wiederspruch gerathen", "in Widerspruch gerathen"],
  ["ein kleiner Theil der herrschende Klasse", "ein kleiner Theil der herrschenden Klasse"],
  ["Von allen Klassen, welche heutzutage", "Von allen Klassen welche heutzutage"],
  // p. 10
  ["wie wir gesehn haben, auf dem Gegensatz", "wie wir gesehen haben, auf dem Gegensatz"],
  ["gesichert sein innerhalb derer sie", "gesichert sein innerhalb deren sie"],
  ["Der Leibeigene hat sich zum Mitglied", "Der Leibeigne hat sich zum Mitglied"],
  ["unfähig ist, noch länger die herrschende Klasse", "unfähig ist noch länger die herrschende Klasse"],
  // p. 11
  ["willenloser und wiederstandsloser Träger", "willenloser und widerstandsloser Träger"],
  ["ihre eigenen Todtengräber", "ihre eignen Todtengräber"],
  ["Resultate der proletarischen Bewegung voraus", "Resultate der Proletarischen Bewegung voraus"],
  ["Die Französische Revolution z. B.", "Die französische Revolution z. B."],
  ["das Feudal-Eigenthum zugunsten des bürgerlichen", "das Feudal-Eigenthum zu Gunsten des bürgerlichen"],
  // p. 12
  ["Thätigkeit und Selbständigkeit bilde", "Thätigkeit und Selbstständigkeit bilde"],
  ["die Entwickelung der Industrie hat es abgeschafft", "die Entwicklung der Industrie hat es abgeschafft"],
  ["Er verliert seinen Klassen-Charakter.", "Es verliert seinen Klassen-Charakter."],
  ["die keinen Reinertrag übrigläßt", "die keinen Reinertrag übrig läßt"],
  // p. 13
  ["Ihr werft uns mit einem Wort vor", "Ihr werft uns mit Einem Wort vor"],
  ["Produktions- und Eigenthums-Verhältnisse aus geschichtlichen", "Produktions- und Eigenthumsverhältnisse aus geschichtlichen"],
  ["Was ihr für das antike Eigenthum", "Was Ihr für das antike Eigenthum"],
  // p. 14
  ["innerhalb derer Ihr erzieht", "innerhalb deren Ihr erzieht"],
  ["kann sich natürlich nichts anders denken", "kann sich natürlich nicht anders denken"],
  ["Unsre Bourgeois, nicht zufrieden damit", "Unsre Bourgeois nicht zufrieden damit"],
  ["ein Hauptvergnügen darin, ihre Ehefrauen", "ein Hauptvergnügen darin ihre Ehefrauen"],
  ["die officielle und nichtofficielle Prostitution", "die officielle und nicht officielle Prostitution"],
  ["einer Nation durch die andere aufgehoben", "einer Nation durch die andre aufgehoben"],
  // p. 15
  ["im Innern der Nation fällt", "im Innern der Nationen fällt"],
  ["Bedarf es tiefer Einsicht, um zu begreifen", "Bedarf es tiefer Einsicht um zu begreifen"],
  ["auf dem Gebiete des Gewissens aus", "auf dem Gebiet des Gewissens aus"],
  ["die Politik, das Recht erhielten sich", "die Politik, das Recht, erhielten sich"],
  ["ewige Wahrheiten, wie Freiheit", "ewige Wahrheiten wie Freiheit"],
  ["allen bisherigen geschichtlichen Entwicklungen", "allen bisherigen geschichtlichen Entwickelungen"],
  ["aller Jahrhunderte, aller Mannigfaltigkeit", "aller Jahrhunderte aller Mannigfaltigkeit"],
  // p. 16
  ["Oeffentliche und unentgeltliche Erziehung", "Oeffentliche und unentgeldliche Erziehung"],
  // p. 17
  ["Nichts leichter, als dem christlichen", "Nichts leichter als dem christlichen"],
  // p. 18
  ["der literarische Ausdruck des Kampfes gegen", "der literarische Ausdruck des Kampfs gegen"],
  ["wo die Bourgeoisie soeben ihren Kampf", "wo die Bourgeoisie so eben ihren Kampf"],
  // p. 19
  ["und die Willensäußerungen der revolutionären", "und die Willensäußerung der revolutionären"],
  ["Es ist bekannt, wie die Mönche", "Es ist bekannt wie die Mönche"],
  ["das französische Orginal.", "das französische Original."],
  [
    "„Philosophie der That“, „wahrer Socialismus“, „Deutsche Wissenschaft des Socialismus“, „Philosophische",
    "„Philosophie der That,“ „wahrer Socialismus,“ „Deutsche Wissenschaft des Socialismus,“ „Philosophische",
  ],
  ["einer Klasse gegen die andre auszudrücken", "einer Klasse gegen die andere auszudrücken"],
  ["war so die erwünschte Gelegenheit geboten", "war so erwünschte Gelegenheit geboten"],
  // p. 20
  ["unmittelbar ein reaktionäres Interesse", "unmittelbar ein reactionäres Interesse"],
  // p. 21
  ["Wie reden hier nicht", "Wir reden hier nicht"],
  ["Proletariats aussprach. (Schriften Babeufs u. s. w.)", "Proletariats aussprach (Schriften Babeufs u. s. w.)."],
  ["direkt sein eigenes Klasseninteresse", "direkt sein eignes Klasseninteresse"],
  ["die Systeme St. Simons, Fouriers, Owens", "die Systeme St. Simons, Fourriers, Owens"],
  ["der allmählich vor sich gehenden Organisation", "der allmählig vor sich gehenden Organisation"],
  ["Sie sind sich zwar bewußt, in ihren Plänen", "Sie sind sich zwar bewußt in ihren Plänen"],
  // p. 22
  ["ihre Schüler jedesmal reaktionäre Sekten", "ihre Schüler jedes Mal reaktionäre Sekten"],
  ["Die Owenisten in England, die Fourieristen", "Die Owenisten in England, die Fourrieristen"],
  // p. 23
  ["den feindlichen Gegensatz zwischen Bourgeoisie und Proletariat", "den feindlichen Gegensatz von Bourgeoisie und Proletariat"],
];

/** The print's dashes the transcription keys as en dashes and as a hyphen between blanks (printedDashes). */
const DASHES = { dashes: 9, hyphens: 1 };

/** A blank no passage is cut at (keepBlanks): before the reference that closes its paragraph (p. 21). */
const KEPT = [["die wir oben dargestellt haben.", "(S. Bourgeoisie und Proletariat.)"]];

/** The level of a heading by its number: a chapter's Roman numeral, a part's figure, a section's letter. */
const LEVELS = [/^[IVX]+\. /, /^\d\) /, /^[a-z]\) /];

/** A heading's lines as a label: on one line, without its final full stop. */
const headingLabel = (text) => text.replace(/\s+/g, " ").trim().replace(/\.$/, "");

/**
 * The Manifest as sections [{ label, paragraphs }] in reading order (see the header): the text after the title page,
 * each heading opening a section whose label is its own and those of the headings it stands under.
 */
export function manifest(wikitext) {
  const start = wikitext.indexOf("== Text ==");
  const end = wikitext.indexOf("{{BlockSatzEnd}}");
  if (start < 0 || end < start) throw new Error(`${ID}: no text between "== Text ==" and the block's end`);
  const [title, heading, ...body] = wsParagraphs(wikitext.slice(start + "== Text ==".length, end), { what: ID });
  if (title?.kind !== "line" || title.text !== TITLE_PAGE.join("\n")) throw new Error(`${ID}: the title page is "${title?.text}"`);
  if (heading?.kind !== "line" || headingLabel(heading.text) !== headingLabel(HEADING)) throw new Error(`${ID}: the heading is "${heading?.text}"`);
  if (body[0]?.kind !== "break") throw new Error(`${ID}: no rule under the heading`);
  const sections = [{ label: headingLabel(HEADING), paragraphs: [] }];
  const stack = [];
  for (const paragraph of body.slice(1)) {
    const level = paragraph.kind === "line" ? LEVELS.findIndex((re) => re.test(paragraph.text.replace(/\s+/g, " "))) : -1;
    if (paragraph.kind === "break") throw new Error(`${ID}: a rule inside the text`);
    if (level < 0) {
      sections.at(-1).paragraphs.push(paragraph);
      continue;
    }
    if (level > stack.length) throw new Error(`${ID}: the heading "${paragraph.text}" skips a level`);
    stack.length = level;
    stack.push(headingLabel(paragraph.text));
    const label = stack.join(", ");
    // A heading with no text under it (a chapter's title over its first part) is part of the label of the next.
    if (!sections.at(-1).paragraphs.length && sections.length > 1) sections.pop();
    sections.push({ label, paragraphs: [] });
  }
  for (const section of sections) if (!section.paragraphs.length) throw new Error(`${ID}: the section "${section.label}" is empty`);
  return sections;
}

export default {
  id: ID,
  title: "Manifest der Kommunistischen Partei",
  englishTitle: "The Communist Manifesto",
  language: "de",
  author: "Karl Marx und Friedrich Engels",
  category: "history-documents",
  yearLabel: "1848",
  description:
    "Vom Gespenst des Kommunismus, das in Europa umgeht, über die Geschichte als Geschichte von Klassenkämpfen und die Abrechnung mit dem reaktionären, dem Bourgeois- und dem utopistischen Sozialismus bis zum Ruf „Proletarier aller Länder vereinigt Euch!“",
  books: [
    {
      title: "Manifest der Kommunistischen Partei",
      load: () => wsWikitext(PAGE.page, PAGE),
      units: (wikitext, helpers) => {
        const errata = errataFor(ERRATA, ID);
        const dashes = {};
        const used = [];
        const read = (text) => keepBlanks(printedDashes(errata.apply(text), dashes), KEPT, used);
        const units = manifest(wikitext).flatMap(({ label, paragraphs }) =>
          unglue(storyUnits(sceneBlocks(paragraphs, read, { closing: label.startsWith("IV.") ? CLOSING : [], what: `${ID}: ${label}` }), helpers, { section: label, what: ID })),
        );
        errata.check();
        keptOnce(KEPT, used, ID);
        for (const key of Object.keys(DASHES)) {
          if ((dashes[key] ?? 0) !== DASHES[key]) throw new Error(`${ID}: ${dashes[key] ?? 0} ${key} set as the print's dash, not ${DASHES[key]}`);
        }
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

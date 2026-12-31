// Jürg Jenatsch, Conrad Ferdinand Meyer (1825–1898): "Eine Bündnergeschichte", the novel of the Grisons pastor and
// colonel Georg (Jürg) Jenatsch in the Thirty Years' War, first printed in the Leipzig review Die Literatur (1874) and
// as a book by H. Haessel, Leipzig, in 1876 ("Georg Jenatsch. Eine alte Bündnergeschichte"), revised by Meyer for the
// edition of 1882 and printed in that text, under its final title, for the rest of his life.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Jürg Jenatsch" (textgrid:sd2m.0),
// fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256 (scripts/works/de/_textgrid.mjs). Its
// header names the printing it was keyed from, Conrad Ferdinand Meyer, Sämtliche Werke in zwei Bänden, "Vollständiger
// Text nach den Ausgaben letzter Hand", München: Winkler, 1968, an edition of the author's text published before 2002,
// which the German works may take (editionCheck); its markup is CC BY 3.0 DE, credited (`credit`), the text itself in
// the public domain. Edition: Meyer's final text, the one read since; the Haessel printings are in Fraktur and no
// proofread transcription of them exists, so the modern printing is the source (the Deutsches Textarchiv holds only the
// first edition of 1876, the earlier text). Erwin Laaths's afterword to the edition is not in the keyed text. The
// Winkler edition prints Meyer's words in the spelling of its day ("Tier", "Rathaus", "venezianisch", "Szene",
// "Intrigen", "verfemt", "Mailand") and the punctuation of its day (a comma after a speech's closing mark, »…«, sagte
// er), and corrects the print's misprints ("Wie könntet Ihr", where the 1888 printing has "Wir könntet", p. 221); all
// that is the edition's, and stays.
//
// Measurement: the keyed text was collated word by word, and mark by mark, with archive.org's OCR of three Haessel
// printings of the final text, each in Fraktur and used only to find the places where they differ, 1888 (11839680bsb,
// from the Bayerische Staatsbibliothek), 1901 (jrgjenatscheine00meyegoog) and 1905 (jurgjenatscheine00meye), and with
// the Deutsches Textarchiv's transcription of the 1876 edition (meyer_jenatsch_1876). Wherever the three printings read
// otherwise than the keyed text, the place was judged, and read on the page images of the 1888 printing where the
// readings left a doubt. The keyed text keeps about one slip in a thousand words that its readers missed: letters
// misread ("Krad" for "Kraft", "Mordheil" for "Mordbeil", "Malland" for "Mailand", "Ferne" for "Feme", "fahr" for
// "fuhr"), a word dropped or added ("das er bezeichnete", "Ende nehmen zu lassen"), words broken ("wor den", "Augen
// blick"), a hyphen read as quotation marks ("»Während der Sommer« und Herbstmonate"), a dash read as a hyphen ("mit
// Jubel- und fluchte") and commas the print sets and the edition keeps that it leaves out ("Kurz sie hat"). Each is put
// right (ERRATA), in the edition's spelling, so that the text reads as the print it was keyed from: 101 errata. Twenty
// passages drawn at random afterwards, 1,046 words, read against the 1888 printing by its OCR and, where it differed,
// on its page images, showed none of the keyed text's slips.
//
// Cleaning (keyedTypography, der-gruene-heinrich.mjs): the keyed text's straight apostrophe as the curved one (’), as
// the German works set it, its three dots, set together or spaced (". . ."), as the ellipsis, its dash, keyed as an en
// dash, as the long dash (—) the old printings set, and the space it leaves out after a hyphen before "und" or "oder"
// set again. The edition's guillemets (»…«, ›…‹) stay, as printed.
//
// Left out: Directmedia's note on the novel ("Erstdruck unter dem Titel …"), which _textgrid.mjs drops; the author's
// name, the title and the subtitle over the novel.
//
// Sections: one book, the novel; each chapter a section, cited by its book and its number as the keyed text heads them
// ("Erstes Buch, Erstes Kapitel" … "Drittes Buch, Letztes Kapitel"; the Haessel printings title the books, "Die Reise
// des Herrn Waser", "Lucretia", "Der gute Herzog", which the keyed text does not). The blank lines the edition leaves
// inside a chapter (BREAKS) are scene breaks: the passage after one opens after a hard break (`breakBefore`), which no
// merge crosses. The salutation of Pancraz's letter and the line "So zog er über das Gebirge." are lines of their own
// (LINES); the letter's signature, and the title of Serbelloni's paper ("Progetto ossia Idea"), which the print sets on
// lines of their own inside a sentence, are read with the sentence (JOINS), so that no passage ends inside it. Verse is
// verse.
//
// Passages: grouped by keyedUnits (der-gruene-heinrich.mjs).

import { textgridData } from "./_textgrid.mjs";
import { checkCounts, keyedEvents, keyedTypography, keyedUnits, readKeyed } from "./der-gruene-heinrich.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";

const ID = "juerg-jenatsch";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:sd2m.0", sha256: "15f72d7c92475b21a2fcd4a3fc5e1c83eb21a3a478cd3841cd7447e880f3a710" };
/** The headings over the novel: the author's name, the title and the subtitle, as keyed. */
export const FRONT_HEADS = ["Conrad Ferdinand Meyer", "Jürg Jenatsch", "Eine Bündnergeschichte"];
/** The three books, as the keyed text's divisions name them. */
export const BOOKS = ["Erstes Buch", "Zweites Buch", "Drittes Buch"];
/** Openings of the paragraphs (as keyed) the edition sets after a blank line inside a chapter: scene breaks. */
export const BREAKS = [
  "Hier verjagte der sausende Sturm",
  "Waser wandte sich zwischen den Mauern der Weinberge",
  "In dem sichern Wohnraume angelangt",
  "Da Jenatsch kein anderes Mittel kannte",
  "Auf dem Heimritte erging sich Waser",
  "Als der junge Zürcher erwachte, stand Jenatsch",
  "Hier näherte sich Wertmüller",
  "Damit erhob sich der feine bleiche Mann",
  "Waser blieb zögernd stehen",
  "Grimani verbeugte sich",
  "»Betrachtet, edler Herzog",
  "Am Abende des Tages, der den Hauptmann",
  "Der Herzog sah dem Scheidenden sorgenvoll nach",
  "So durchjagte Jenatsch das Reich",
  "Aber er, der zu ihnen geredet",
  "Wenige Minuten waren verstrichen",
  "Eine Stunde später war es in den äußern Gemächern",
  "Da sprengte ein Reitertrupp aus dem Tor",
  "Es war kühl geworden und das Fenster",
  "Lucretias Fahrt nach Mailand",
  "So war der März gekommen",
  "Als wenige Wochen später der Verrat",
  "Der Eindruck seiner Gegenwart war für Lucretia",
  "Hoher Schnee bedeckte das stille Tal",
  "In den ersten Tagen des Februar",
  "Jetzt war Lucretia allein",
  "Erst gegen Mittag klopfte der verspätete Pater",
  "Als der Bürgermeister von einem Diener geleitet",
  "Die Zimmertür flog auf",
  "Unterdessen hatten sich alle Lichter entzündet",
  "Verwirrung füllte den Saal",
  "Der Pater verschwieg seine Hauptsorge",
  "Und Lucretia war es gewesen",
];
/** Paragraphs (as keyed) set on a line of their own: the salutation of Pancraz's letter, and a line closing a scene. */
export const LINES = ["»Hochmögender Herr Oberst,", "So zog er über das Gebirge."];
/**
 * Paragraphs read as one with those after them (readKeyed's `joins`): the closing words of Pancraz's letter with his
 * signature, and the sentence the print breaks to set the title "Progetto ossia Idea" on a line of its own.
 */
export const JOINS = [
  ["Der für meines Herrn Obersten zeitliches und ewiges Heil täglich betende", 1],
  ["Der eine, in Scharlach gekleidet und von gewaltigem Wuchs", 2],
];
/** The marks keyedTypography sets, by kind, as often as it sets each. */
const EXPECTED = { dots: 108, apostrophes: 27, dashes: 480, hyphens: 2 };

/**
 * Errata, [as keyed, as printed], each a place where the keyed text departs from the edition it was keyed from: found
 * by collating it with three Haessel printings and judged, or read on the page images of the 1888 printing (see the
 * header); in the edition's spelling and punctuation, in the order of the text, under the chapters they fall in.
 */
export const ERRATA = [
  // Erstes Buch, Erstes Kapitel
  ["dem einen flachen Ende, wo", "dem einen flachern Ende, wo"],
  ["sich selbst als stiege", "sich selbst, als stiege"],
  ["ihr Zürcher«, fahr Planta fort,", "ihr Zürcher«, fuhr Planta fort,"],
  ["sich Euch Gelegen heit, bei", "sich Euch Gelegenheit, bei"],
  // Erstes Buch, Zweites Kapitel
  ["ihr euch beigeben laßt über", "ihr euch beigehen laßt über"],
  ["Felde. Kurz sie hat", "Felde. Kurz, sie hat"],
  // Erstes Buch, Drittes Kapitel
  ["Hitze Italiens hinunterführte. Dort", "Hitze Italiens hinunterführt. Dort"],
  ["an ihm vorüber schoß und auf", "an ihm vorüberschoß und auf"],
  ["fragte er in unangenehmer", "fragte er, in unangenehmer"],
  ["in dieser Ode und in", "in dieser Öde und in"],
  ["es, Santissima,«", "es, Santissima!«"],
  ["in Ardenn mitzunehmen hast,", "in Ardenn, mitzunehmen hast,"],
  ["»Den Georgio Jenatsch!« lachte", "»Den Giorgio Jenatsch!« lachte"],
  // Erstes Buch, Viertes Kapitel
  ["dessen braunem, bärtigem Haupte ein", "dessen braunem, bärtigen Haupte ein"],
  ["als ich wenigstens was", "als ich, wenigstens was"],
  ["an die Schwelles unseres Landes", "an die Schwelle unseres Landes"],
  ["hilfst mir. Waser.« –", "hilfst mir, Waser.« –"],
  // Erstes Buch, Fünftes Kapitel
  ["ihrer wilden Krad seltsam anziehenden", "ihrer wilden Kraft seltsam anziehenden"],
  // Erstes Buch, Sechstes Kapitel
  ["Gebärde entgegen als bedeute", "Gebärde entgegen, als bedeute"],
  ["ohne Verwunderung aber mißbilligend", "ohne Verwunderung, aber mißbilligend"],
  ["die Stimme: »Zweifelt nicht,", "die Stimme. »Zweifelt nicht,"],
  ["Wein den kalten ruhigen Blick seines Auges im mindesten belebt, oder sein farbloses Gesicht gerötet hätte.", "Wein den kalt ruhigen Blick seines Auges im mindesten belebt, oder sein farbloses Angesicht gerötet hätte."],
  ["standhaft den Augen blick erwartet, wo", "standhaft den Augenblick erwartet, wo"],
  ["und es enstand eine unbeschreibliche", "und es entstand eine unbeschreibliche"],
  // Erstes Buch, Siebentes Kapitel
  ["Todesruhe. Das Mordheil habe der", "Todesruhe. Das Mordbeil habe der"],
  // Zweites Buch, Erstes Kapitel
  ["aber höchst orginelles Gesicht zu", "aber höchst originelles Gesicht zu"],
  ["und schäumenden Bachen. Noch", "und schäumenden Bächen. Noch"],
  ["der Franzosen will kommen sei; ich", "der Franzosen willkommen sei; ich"],
  ["uns lieber die Brust", "uns lieber, die Brust"],
  ["Weltgeschichte kenne Vater Lorenz,", "Weltgeschichte kenne, Vater Lorenz,"],
  // Zweites Buch, Zweites Kapitel
  ["von goldnen stauchen durchspielter Sonnenstrahl", "von goldnen Stäubchen durchspielter Sonnenstrahl"],
  ["nicht aus Vendig, ich", "nicht aus Venedig, ich"],
  ["entschied, einen wunder baren Einfluß auf", "entschied, einen wunderbaren Einfluß auf"],
  // Zweites Buch, Drittes Kapitel
  ["in gedämpftem singendem Tone der", "in gedämpftem singenden Tone der"],
  // Zweites Buch, Viertes Kapitel
  ["Euch, Wertmüller ... müßt", "Euch, Wertmüller, ... müßt"],
  ["der in Malland trotz seines", "der in Mailand trotz seines"],
  // Zweites Buch, Fünftes Kapitel
  ["Eurer christlichen Hilfsleistung und Eures", "Eurer christlichen Hilfeleistung und Eures"],
  ["Rudolf Planta der bis", "Rudolf Planta, der bis"],
  // Zweites Buch, Sechstes Kapitel
  ["Disziplinarfehler gerügt hatte.", "Disziplinarfehler gerügt hätte."],
  ["die von Niccoló Machiavelli euch vorausgesagte", "die von Niccolò Machiavelli euch vorausgesagte"],
  ["das er bezeichnete, sogleich", "das er ihm bezeichnete, sogleich"],
  ["Erziehung und Schatz befohlenen unschuldigen", "Erziehung und Schutz befohlenen unschuldigen"],
  ["Schimpf bedeckt, er großherzige Hauptmann", "Schimpf bedeckt, der großherzige Hauptmann"],
  ["am bequemsten Ruinell, den", "am bequemsten Ruinelli, den"],
  // Zweites Buch, Siebentes Kapitel
  ["zu wollen aber er", "zu wollen; aber er"],
  ["Provveditore Grimani der den", "Provveditore Grimani, der den"],
  // Drittes Buch, Erstes Kapitel
  ["den beweglichen Kiesloden des Flußbettes", "den beweglichen Kiesboden des Flußbettes"],
  ["Da endlich nahe dem", "Da endlich, nahe dem"],
  ["sich hütete mit einem", "sich hütete, mit einem"],
  ["ein schmähliches Ende nehmen zu lassen.", "ein schmähliches Ende nehmen lassen."],
  // Drittes Buch, Zweites Kapitel
  ["»Während der Sommer« und Herbstmonate", "Während der Sommer- und Herbstmonate"],
  // Drittes Buch, Drittes Kapitel
  ["zu stattlicher Blute geholfen.", "zu stattlicher Blüte geholfen."],
  ["Thusnerjahrmarkt abgehalten der von", "Thusnerjahrmarkt abgehalten, der von"],
  ["sie wahrlich schwarzer ist als", "sie wahrlich schwärzer ist als"],
  ["der Gelassene mir großer Gutmütigkeit,", "der Gelassene mit großer Gutmütigkeit,"],
  ["Ein- und Ausritt zu gönnen.", "Ein- und Austritt zu gönnen."],
  ["Gewissen haben das über", "Gewissen haben, das über"],
  ["Guler hitzig. »da will", "Guler hitzig, »da will"],
  ["Wörterbuch hervor welches mir", "Wörterbuch hervor, welches mir"],
  // Drittes Buch, Viertes Kapitel
  ["edlen Züge welche in", "edlen Züge, welche in"],
  ["»Wie konntet Ihr an", "»Wie könntet Ihr an"],
  ["Glauben war Eurer Heimat", "Glauben war, Eurer Heimat"],
  ["herben Lose er ahnte", "herben Lose, er ahnte"],
  // Drittes Buch, Fünftes Kapitel
  ["Obersten Jenatsch liedhaft vor mir", "Obersten Jenatsch leibhaft vor mir"],
  ["zurückbebender Leidenschaft bekämpf, welcher", "zurückbebender Leidenschaft bekämpft, welcher"],
  // Drittes Buch, Sechstes Kapitel
  ["Gedanken befreunden die nicht", "Gedanken befreunden, die nicht"],
  ["und Gesetz hieher zurückkehren? Der", "und Gesetz hierher zurückkehren? Der"],
  ["hilf mir Lucretia!« drang", "hilf mir, Lucretia!« drang"],
  // Drittes Buch, Siebentes Kapitel
  ["die Sonne Krad gewann.", "die Sonne Kraft gewann."],
  ["mit mancher Lebensgefahr verbunden war.", "mit mancher Leibesgefahr verbunden war."],
  ["Der erste beste dieses", "Der erste, beste dieses"],
  ["gewissen geheimen Ferne gegenüber, von", "gewissen geheimen Feme gegenüber, von"],
  ["Täuschung und dämoschen Irrsals zu", "Täuschung und dämonischen Irrsals zu"],
  ["mit Jubel- und fluchte", "mit Jubel – und fluchte"],
  ["Serbelloni in Malland gab. Der", "Serbelloni in Mailand gab. Der"],
  // Drittes Buch, Achtes Kapitel
  ["dazu getrieben bei unserm", "dazu getrieben, bei unserm"],
  // Drittes Buch, Neuntes Kapitel
  ["Paris gebrachte Obereinkommen war dort", "Paris gebrachte Übereinkommen war dort"],
  ["auf das Obereinkommen ein, mußte", "auf das Übereinkommen ein, mußte"],
  ["in das Gastbaus zum Steinbock,", "in das Gasthaus zum Steinbock,"],
  ["mit seinen Treuppen zu halten,", "mit seinen Truppen zu halten,"],
  ["um die Ecke gewendet hatte, schritt", "um die Ecke gewendet, schritt"],
  ["seine berühmte Wade nicht wieder", "seine berühmte Waffe nicht wieder"],
  ["nötig sei Euch besonders", "nötig sei, Euch besonders"],
  ["stracks von Malland – zeitraubend", "stracks von Mailand – zeitraubend"],
  // Drittes Buch, Zehntes Kapitel
  ["und Berge besitze! und wenn jeder unserer Berge eine Statua wäre ...« hier stocke der Redner", "und Berge besitzt! und wenn jeder unserer Berge eine Statua wäre ...« hier stockte der Redner"],
  ["entgangen war, englitt der Faden", "entgangen war, entglitt der Faden"],
  // Drittes Buch, Elftes Kapitel
  ["Pancraz in Malland empfangen und", "Pancraz in Mailand empfangen und"],
  ["ihm aus Malland gemeldet, daß", "ihm aus Mailand gemeldet, daß"],
  // Drittes Buch, Zwölftes Kapitel
  ["den Paß; nicht in", "den Paß nicht in"],
  ["die Tatsachen hingefahren, ohne", "die Tatsachen hinwegfahrend, ohne"],
  ["hatte, nicht langer ertragen wollte,", "hatte, nicht länger ertragen wollte,"],
  // Drittes Buch, Dreizehntes Kapitel
  ["Fernsein aus Malland wieder ins", "Fernsein aus Mailand wieder ins"],
  ["Vertragsverhandlungen in Malland verwendete, nicht", "Vertragsverhandlungen in Mailand verwendete, nicht"],
  ["sie vertraulicher Abhänglichkeit von dem", "sie vertraulicher Abhängigkeit von dem"],
  ["behandelt sah trat, die", "behandelt sah, trat, die"],
  ["Almens berufen wor den, und", "Almens berufen worden, und"],
  ["Turmfenster und horte ratlos und", "Turmfenster und hörte ratlos und"],
  // Drittes Buch, Vierzehntes Kapitel
  ["Zu dieser Stunde saß", "Zu derselben Stunde saß"],
  ["Verhandlungen in Malland dem an", "Verhandlungen in Mailand dem an"],
  ["der Fieberschauer meine Leben nicht ohne", "der Fieberschauer meines Lebens nicht ohne"],
  // Drittes Buch, Letztes Kapitel
  ["ein weites Obergewand gehüllt, das", "ein weites Übergewand gehüllt, das"],
];

/** The novel as sections (readKeyed), with the errata and typography made. */
export function readJenatsch(tei) {
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const sections = readKeyed(keyedEvents(tei, { what: ID, year: 1968 }), {
    what: ID,
    section: (event) => {
      if (!event.n) {
        if (JSON.stringify(event.heads) !== JSON.stringify(FRONT_HEADS)) throw new Error(`${ID}: the headings over the novel are ${JSON.stringify(event.heads)}`);
        return null;
      }
      const book = event.n.split("/").find((part) => BOOKS.includes(part));
      if (!book || event.heads.length !== 1) throw new Error(`${ID}: a heading ${JSON.stringify(event.heads)} in ${event.n}`);
      return { key: event.n, label: `${book}, ${event.heads[0]}` };
    },
    text: (text) => keyedTypography(made.apply(text), counts),
    breaks: BREAKS,
    lines: LINES,
    joins: JOINS,
  });
  made.check();
  checkCounts(counts, EXPECTED, ID);
  return sections;
}

export default {
  id: ID,
  title: "Jürg Jenatsch",
  englishTitle: "Jürg Jenatsch",
  language: "de",
  author: "Conrad Ferdinand Meyer",
  category: "novels",
  yearLabel: "1876",
  description:
    "Der Bündner Pfarrer Jürg Jenatsch wird im Dreißigjährigen Krieg zum Freiheitskämpfer und Obersten, verrät, um sein Land von den Fremden zu befreien, seinen Gönner, den Herzog Rohan, an Spanien und wird von Lucretia Planta, die ihn liebt und deren Vater er erschlagen hat, mit demselben Beil getötet.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:sd2m.0" },
  books: [
    {
      title: "Jürg Jenatsch",
      load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
      units: (tei, helpers) => {
        const units = keyedUnits(readJenatsch(tei), helpers, { what: ID });
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

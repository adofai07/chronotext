// Die Aufzeichnungen des Malte Laurids Brigge, Rainer Maria Rilke (1875–1926): the novel, in the text of its first
// edition (Leipzig: Insel-Verlag, 1910, two "Bändchen"), the text Rilke published.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Die Aufzeichnungen des Malte Laurids
// Brigge" (textgrid:tbvd.0), fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256
// (scripts/works/de/_textgrid.mjs). Its header names the printing it was keyed from, Rilke's Sämtliche Werke, edited by
// Ernst Zinn, Band 6 (Frankfurt a.M.: Insel, 1966), an edition published before 2002, which the German works may take
// (editionCheck); its markup is CC BY 3.0 DE, credited (`credit`), the text itself in the public domain. Edition:
// Zinn's text departs from the 1910 print in its spelling (Rilke's own "giebt", "Hülfe", "Galerie", "Schooß", where the
// print has "gibt", "Hilfe", "Gallerie", "Schoß"), in its marks (some hundred commas, colons and semicolons) and in
// some words ("todmüde", "ohne weiters", "Kirstine Munk"), and the keyed text adds its own slips; the 1910 print is in
// roman type, and the Bayerische Staatsbibliothek's scans of its copy (digitale-sammlungen.de bsb00087913, bsb00087914)
// carry the library's OCR, so the 1910 text can be set and checked: the keyed text is the base, and everywhere it reads
// otherwise than the print it is put right (ERRATA).
//
// Correction and measurement: the keyed text was collated word by word and mark by mark with the library's OCR of both
// Bändchen, and every place where the two differ in a word, a letter's case or a mark (but for the OCR's own kinds of
// error: words it runs together or breaks, a capital umlaut it reads without its dots, the large initial of a note, a
// speck read as a mark) was read on the page images; one page the OCR left empty (p. 103 of the Erstes Bändchen) was
// read whole. The keyed text was made by OCR and corrected, and keeps slips its readers missed: words misread ("mit"
// for "mir" three times, "Baum" for "Raum", "um ich" for "um ihn", "Wie in leeres Papier", "Den Löwe"), words broken by
// a space ("dar auf", "wirste henbleiben"), a full stop for a colon ("Tag und Nacht. ja"): 26 slips, under one in two
// thousand words. Where Zinn's text differs from the print, the print's reading is set, in words and spelling (each
// spelling as often as the keyed text has it) and in marks and capitals, the commas the print sets after a quotation
// before "sagte er" (»Wir?«, fragte ich) among them: 193 errata in all. The print's own misprints are read as the keyed
// text corrects them ("Krankeiten", "rechzeitig", a full stop missing four times); its spellings of names and words
// ("Avilla", "Pathmos", "Bufett", "Herzaß", "Extase") are set as it prints them. Ten passages drawn at random
// afterwards (about 1,100 words) and read against the page images showed no departure; the pages they stand on showed
// three readings of the print the errata did not yet set ("sies", "Knien", "Extase"), which the collation had found,
// and a second reading of every word it found set those and three more.
//
// Cleaning (keyedTypography in siebenkaes.mjs): the keyed text's en dash as the long dash (—) the print sets; its
// straight apostrophe as the curved one (d’Arc), as the print sets it. The print's single quotation marks inside a
// quotation (‚…‘) stay as the keyed text sets them (›…‹), the German works' guillemets; the capital umlauts the print's
// type lacks (it sets "Uber", "Ollegaard", "Oltropfen") are the keyed text's Ü, Ö.
//
// Left out: the author's name and the title over the novel, which the keyed text gives as headings; the line the print
// closes with ("Ende der Aufzeichnungen"); Rilke's eight footnotes ("Ein Briefentwurf.", "Im Manuskript an den Rand
// geschrieben."), as every footnote goes (the README's "Only the work itself").
//
// Books and sections: the two Bändchen of 1910 are the two books, the second opening "Nun sind auch die Teppiche der
// Dame à la Licorne nicht mehr" (SECOND). The notes have no titles or numbers, so each Bändchen's passages are cited by
// the stage of the Bändchen they fall in, divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil,
// Schluss (TALE_STAGES.de in scripts/lib/corpus-rules.mjs). The print opens each note with a two-line initial after a
// blank line; the passage that opens one opens after a hard break (`breakBefore`), which no merge crosses (NOTES). The
// blank lines Zinn's text leaves (the keyed text's <lb/> between paragraphs) are not the print's: some part notes the
// print runs on, and some set off the songs, so they are not read. The two headings of a note ("11. September, rue
// Toullier.", "Bibliothèque Nationale.") are each a line of their own (LINES), and the two songs Abelone sings in the
// second Bändchen are verse, each line a line, as the print sets them (SONGS).
//
// Passages: grouped by keyedUnits (siebenkaes.mjs), which groups as guillemetUnits (der-untertan.mjs) does: groupBlocks
// cuts a sentence longer than a card at its clauses, joins a fragment too short for a passage to a neighbour, closes
// and reopens a quotation a passage cuts, and reads every passage back against the text, so that nothing is left out.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { sections } from "./_dta.mjs";
import { textgridData } from "./_textgrid.mjs";
import { errataFor, scenesOf, BREAK } from "./die-elixiere-des-teufels.mjs";
import { BLANK, checkCounts, keyedDocument, keyedTypography, keyedUnits } from "./siebenkaes.mjs";

const ID = "die-aufzeichnungen-des-malte-laurids-brigge";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:tbvd.0", sha256: "945c01392e2db7909adc76f653d31d96c6027510de505e03240c062df51b4fab" };

/** The headings the keyed text sets over the novel, as its divisions read them: the author's name and the title. */
export const HEADINGS = ["Rainer Maria Rilke Die Aufzeichnungen des Malte Laurids Brigge"];

/** The line the 1910 print closes the novel with, which the keyed text gives as its last paragraph (left out). */
export const END = "Ende der Aufzeichnungen";

/** The two Bändchen of 1910, and the words the second opens with. */
export const BOOKS = ["Erstes Bändchen", "Zweites Bändchen"];
export const SECOND = "Nun sind auch die Teppiche der Dame à la Licorne nicht mehr";

/** The two lines that head a note, as a place and a date would, each set on a line of its own. */
export const LINES = ["11. September, rue Toullier.", "Bibliothèque Nationale."];

/** The two songs in the second Bändchen, set as verse: the first line and the last of each, as keyed. */
export const SONGS = [
  ["»Du, der ichs nicht sage, daß ich bei Nacht", "wie bald sie lügen.«"],
  ["»Du machst mich allein. Dich einzig kann ich vertauschen.", "weil ich niemals dich anhielt, halt ich dich fest.«"],
];

/**
 * The notes of the 1910 print after the first of each Bändchen, by their opening words as read (after the errata):
 * each opens with a two-line initial after a blank line, and the passage it starts with opens after a hard break.
 */
export const NOTES = [
  "Daß ich es nicht lassen",
  "Das sind die Geräusche. Aber",
  "Ich lerne sehen. Ich weiß",
  "Habe ich es schon gesagt?",
  "Ich fürchte mich. Gegen die",
  "Dieses ausgezeichnete Hôtel ist sehr",
  "Wenn ich nach Hause denke,",
  "Und wenn ich an die",
  "Ich habe etwas getan gegen",
  "Heute war ein schöner, herbstlicher",
  "Was so ein kleiner Mond",
  "Unten ist folgende Zusammenstellung: ein",
  "Ich glaube, ich müßte anfangen,",
  "Zwölf Jahre oder höchstens dreizehn",
  "Bibliothèque Nationale.",
  "Manchmal gehe ich an kleinen",
  "Es ist gut, es laut",
  "Der Arzt hat mich nicht",
  "Und jetzt auch noch diese",
  "Gestern war mein Fieber besser,",
  "Ich versuche es, Dir zu",
  "Die Existenz des Entsetzlichen in",
  "Der Mouleur, an dem ich",
  "Ich unterschätze es nicht. Ich",
  "Da saß ich an deinen",
  "Damals zuerst fiel es mir",
  "Wenn sie aber von Ingeborg",
  "Einmal, als es über dieser",
  "Und dann kam eine von",
  "Aber was lang war, das",
  "Wenn ich das jetzt überdenke,",
  "Die Zeit ging unberechenbar schnell,",
  "Mehrere Jahre später erst hörte",
  "Lieber, lieber Erik; vielleicht bist",
  "Wenn Besuch da war und",
  "Es war in dem Jahr",
  "Es gibt Teppiche hier, Abelone,",
  "Aber nun, da so vieles",
  "Nun weiß ich auch, wie",
  "Oft, wenn Besuch da war,",
  "Am reichsten an beinah unfaßbaren",
  "Daß man erzählte, wirklich erzählte,",
  "Noch vor meines Vaters Tod",
  "Ich weiß, daß ich mir",
  "Seitdem habe ich viel über",
  "Ich begreife übrigens jetzt gut,",
  "Es gibt ein Wesen, das",
  "Ich nahm mir nach dieser",
  "Ich habe meinen Nachbar fast",
  "Wie begreif ich jetzt die",
  "Wenn man von den Einsamen",
  "Diese Nacht ist mir das",
  "Wenn ichs nun bedenke, so",
  "Man tut gut, gewisse Dinge,",
  "Das Versprechen erfüllt sich noch",
  "Das Schicksal liebt es, Muster",
  "Ich habe niemals gewagt, von",
  "Es ist nicht, daß ich",
  "Ich weiß, wenn ich zum",
  "Da sitze ich in der",
  "Außen ist vieles anders geworden.",
  "Das war im Theater zu",
  "Hätten wir ein Theater, stündest",
  "Schlecht leben die Geliebten und",
  "Blättert zurück in euren Tagebüchern.",
  "Mädchen in meiner Heimat. Daß",
  "Einmal noch, Abelone, in den",
  "Manchmal früher fragte ich mich,",
  "Man wird mich schwer davon",
];

/**
 * Errata, [as keyed, as the 1910 print reads, how many times (1 if not given)] (see the header), made in this order, a
 * later one on the text an earlier one has made; each with the Bändchen (I, II) and the scan of the Bayerische
 * Staatsbibliothek's copy (digitale-sammlungen.de bsb00087913, bsb00087914) it was read on.
 */
export const ERRATA = [
  // Words the keyed text misreads or runs together with a mark.
  ["auch mit winkende und nickende", "auch mir winkende und nickende"], // I 54
  ["den nun freigewordenen Baum vorüberging", "den nun freigewordenen Raum vorüberging"], // I 56
  ["wie das eigentlich mit mit wäre", "wie das eigentlich mit mir wäre"], // I 92
  ["während es nur sehr schwer fällt", "während es mir sehr schwer fällt"], // I 93
  ["viele Leute um ich, und ich sah", "viele Leute um ihn, und ich sah"], // I 113
  ["Wie in leeres Papier", "Wie ein leeres Papier"], // I 113
  ["Erst nahm ich mit vor", "Erst nahm ich mir vor"], // I 176
  ["Den Löwe hat nichts zu tun", "Der Löwe hat nichts zu tun"], // I 200
  ["in den beide engen Seitenflügeln", "in den beiden engen Seitenflügeln"], // II 21
  ["in den engen Zimmer, die beleidigt", "in den engen Zimmern, die beleidigt"], // II 53
  ["Tag und Nacht. ja er wird", "Tag und Nacht: ja er wird"], // I 47
  ["und verwirtt sie mit Mannheit", "und verwirrt sie mit Mannheit"], // II 182
  ["den Pneumokocken des Hundes", "den Pneumokokken des Hundes"], // II 65
  // Words the keyed text breaks with a space.
  ["die dar auf ausgingen", "die darauf ausgingen"], // I 149
  ["hörte er nicht dar auf", "hörte er nicht darauf"], // II 91
  ["ich fiel ein fach aus", "ich fiel einfach aus"], // I 167
  ["Viel leicht sind sie beide", "Vielleicht sind sie beide"], // I 174
  ["mich zu er kennen mit", "mich zu erkennen mit"], // I 65
  ["daß wirste henbleiben mußten", "daß wir stehenbleiben mußten"], // II 55
  ["und wahr scheinlich sah ich", "und wahrscheinlich sah ich"], // II 60
  ["für seine Verhältnis se", "für seine Verhältnisse"], // II 81
  ["Bewegung von Men schen", "Bewegung von Menschen"], // II 125
  ["von ihnen unter scheiden will", "von ihnen unterscheiden will"], // II 127
  ["gelebt zu wer den", "gelebt zu werden"], // II 169
  ["noch zu er fahren", "noch zu erfahren"], // II 189
  ["man erkennt sie wie der wie", "man erkennt sie wieder wie"], // II 121
  // Words as the 1910 print has them, where the keyed text reads otherwise (another word, another form, one
  // word or two).
  ["obwohl ich mich todmüde fühlte", "obwohl ich mich totmüde fühlte"], // I 93
  ["Kirstine Munk", "Kristine Munk"], // I 176
  ["höflich vornübergeneigt", "höflich vorübergeneigt"], // I 188
  ["nahm ohne weiters an", "nahm ohne weiteres an"], // II 26
  ["Er trat ohne weiters nebenan", "Er trat ohne weiteres nebenan"], // II 82
  ["hätte je sein Zimmer betreten", "hätte sein Zimmer betreten"], // II 38
  ["mich nahm er auf sein Knie", "mich nahm er auf seine Knie"], // II 39
  ["immer gleich teilnahmslos weiterging", "immer gleich teilnahmlos weiterging"], // II 61
  ["eh es zu Ruhe kam", "eh es zur Ruhe kam"], // II 78
  ["weil sie die Stärkeren sind", "weil sie die stärkern sind"], // II 87
  ["wie ein jagdbares Tier", "wie ein jagbares Tier"], // II 90
  ["bestanden jetzt auf ihm", "bestanden jetzt auf ihn"], // II 102
  ["Es kehrt dem Gitter den Rücken", "Er kehrt dem Gitter den Rücken"], // II 122
  ["waren versunken in Anschauen", "waren versunken im Anschauen"], // II 136
  ["mehr einen Gewürzwein als einer", "mehr einem Gewürzwein als einer"], // II 144
  ["Du sahst, unsäglich Rührende", "Du sahest, unsäglich Rührende"], // II 159
  ["Ihres Herzens Andrang", "Ihres Herzes Andrang"], // II 162
  ["oben in weißen Gang", "oben im weißen Gang"], // II 166
  ["sie das sehn zu lassen", "sie das sehen zu lassen"], // II 178
  ["Heldentum hoffährtig war", "Heldentum hoffärtig war"], // II 185
  ["daß mir das Herz schon heraus hängt", "daß mir das Herz schon heraushängt"], // I 83
  ["zusammenknüllte und fort warf", "zusammenknüllte und fortwarf"], // I 104
  ["sorgfältig zusammen gelegt", "sorgfältig zusammengelegt"], // I 138
  ["bei irgend einem Anlaß", "bei irgendeinem Anlaß"], // I 192
  ["ganz laut irgend eine Weisung", "ganz laut irgendeine Weisung"], // II 63
  ["Einrichtung von Staats wegen", "Einrichtung von Staatswegen"], // II 72
  ["im Vorüber gehen", "im Vorübergehen"], // II 83
  ["über einer wieder gelesenen Zeile", "über einer wiedergelesenen Zeile"], // II 168
  ["seinem unendlichen Besitzen wollen", "seinem unendlichen Besitzenwollen"], // II 188
  ["noch nichts wirkliches und Wichtiges", "noch nichts Wirkliches und Wichtiges"], // I 39
  ["in dem Kleinen Buch der Christine", "in dem kleinen Buch der Christine"], // II 137
  ["diese trostlosen têtes-de-moineau", "diese trostlosen Tête de Moineau"], // I 81
  ["Gebirge ekstatische Einsamkeit", "Gebirge extatische Einsamkeit"], // II 138
  ["auf den Knieen und erforschte", "auf den Knien und erforschte"], // II 145
  ["in einer Ekstase seiner", "in einer Extase seiner"], // II 146
  ["Aussen ist vieles anders", "Außen ist vieles anders"], // II 155
  ["so konnten sie nicht verhalten", "so konnten sies nicht verhalten"], // II 17
  // The 1910 print's spelling of words the keyed text spells otherwise throughout ("gibt", "Hilfe", "Gallerie",
  // "Schoß" for "giebt", "Hülfe", "Galerie", "Schooß"), each made as often as the keyed text has it.
  ["giebt", "gibt", 37],
  ["»Gieb acht", "»Gib acht"], // I 179
  ["»Gieb her«", "»Gib her«"], // II 116
  ["– gieb mir", "– gib mir"], // II 127
  ["Hülf", "Hilf", 4],
  ["hülf", "hilf", 2],
  ["Galerie", "Gallerie", 6],
  ["Schooß", "Schoß", 2],
  // Marks and capitals as the 1910 print sets them, where the keyed text sets others.
  ["in uns ertrügen?", "in uns ertrügen?«"], // II 180
  ["Sieh dir die Liebenden an,", "»Sieh dir die Liebenden an,"], // II 180
  ["sind kaum vierzig; da ist schon", "sind kaum vierzig: da ist schon"], // I 15
  ["Taxe fuhren: Zwei Francs für die Sterbestunde.", "Taxe fuhren: Zwei Franks für die Sterbestunde."], // I 18
  ["sterben, fangen an, nachlässig und gleichgültig", "sterben, fangen an nachlässig und gleichgültig"], // I 18
  ["und er wird ebenso selten sein wie", "und er wird eben so selten sein wie"], // I 19
  ["Gegenstände wurden ergriffen und, nachdem sie", "Gegenstände wurden ergriffen, und, nachdem sie"], // I 23
  ["nichts mehr wäre als ein großer", "nichts mehr wäre, als ein großer"], // I 25
  ["und nicht wagten sich hinzulegen und,", "und nicht wagten, sich hinzulegen und,"], // I 26
  ["die Lampe sitzen, bis es vorüber", "die Lampe sitzen bis es vorüber"], // I 26
  ["anderen Tod sterben als diesen. Er", "anderen Tod sterben, als diesen. Er"], // I 29
  ["stockt, wartet. Ja und wie, wenn", "stockt, wartet. Ja, und wie, wenn"], // I 37
  ["wird nie aufhören, in mir zu", "wird nie aufhören in mir zu"], // I 43
  ["müde und unbestimmt; und ihre", "müde und unbestimmt, und ihre"], // I 46
  ["in Ordnung wäre weiter. Ich hatte", "in Ordnung wäre, weiter. Ich hatte"], // I 53
  ["diese Szene beobachtet, und sie kam", "diese Szene beobachtet und sie kam"], // I 53
  ["»Wer ist das?« schrie mein Vater", "»Wer ist das?«, schrie mein Vater"], // I 57
  ["er Blumenkohl ausrief Aber ist das", "er Blumenkohl ausrief. Aber ist das"], // I 73
  ["ein schmutzigweißer Raum, und durch diesen", "ein schmutzigweißer Raum und durch diesen"], // I 75
  ["dafür, daß ich zulaufen begann, sobald ich", "dafür, daß ich zu laufen begann, sobald ich"], // I 77
  ["dem kleinen Buffet hin", "dem kleinen Bufett hin"], // I 82
  ["von allem entfernte nicht nur von", "von allem entfernte: nicht nur von"], // I 83
  ["Leute, die die Geringsten im Lande waren.", "Leute, die die geringsten im Lande waren."], // I 87
  ["die mich kannten, und warteten. Ja,", "die mich kannten und warteten. Ja,"], // I 88
  ["Verbände, die verbargen, und Verbände, die", "Verbände, die verbargen und Verbände, die"], // I 91
  ["er mit einer waagerechten, schwankenden Handbewegung", "er mit einer wagerechten, schwankenden Handbewegung"], // I 93
  ["Ich beschloß, das Aufundabgehen wieder aufzunehmen, weil", "Ich beschloß, das Auf- und Abgehen wieder aufzunehmen, weil"], // I 94
  ["und befahl: »Dites-nous le mot: avant.«", "und befahl: »Dites nous le mot: avant.«"], // I 97
  ["hinuntersehend oder – suchend", "hinuntersehend oder -suchend"], // I 105
  ["du immer warst, Die Vorübergehenden wolltest", "du immer warst. Die Vorübergehenden wolltest"], // I 131
  ["das ganz verschlossene, aber überall durchscheinende", "das ganz verschlossene aber überall durchscheinende"], // I 132
  ["hin, wie einer, der hören will,", "hin, wie einer der hören will,"], // I 134
  ["ich mag nicht mehr.‹ Stell", "ich mag nicht mehr‹. Stell"], // I 135
  ["›Ich mag nicht mehr‹; sie", "›Ich mag nicht mehr;‹ sie"], // I 135
  ["Grün des schmalen, waagerechten Rankenwerks waren ebenso", "Grün des schmalen, wagerechten Rankenwerks waren ebenso"], // I 137
  ["alle waren beschäftigt, etwas herumzureichen, nur", "alle waren beschäftigt etwas herumzureichen, nur"], // I 139
  ["überhäuft mit mir, und wartete auf", "überhäuft mit mir und wartete auf"], // I 150
  ["Sieversen, die Haushälterin, und Georg, der", "Sieversen, die Haushälterin und Georg, der"], // I 151
  ["irgendwie auslegte, unwillkürlich, und die", "irgendwie auslegte unwillkürlich und die"], // I 153
  ["war es zuviel, und man bat,", "war es zuviel und man bat,"], // I 153
  ["der Schranktüren entdeckt, und er schloß", "der Schranktüren entdeckt und er schloß"], // I 159
  ["von den eingewebten Silberfaden, und die", "von den eingewebten Silberfäden, und die"], // I 159
  ["nachgab, um mir; statt bestimmter Trachten,", "nachgab, um mir, statt bestimmter Trachten,"], // I 162
  ["Ich lachte noch, während ich mich", "Ich lachte noch während ich mich"], // I 163
  ["schon lange tot.) Dr.", "schon lange tot). Dr."], // I 171
  ["Sten Rosensparre, den Letzten seines Geschlechts; denn", "Sten Rosensparre, den letzten seines Geschlechts; denn"], // I 178
  ["»Du bist da?« sagte ich atemlos,", "»Du bist da?«, sagte ich atemlos,"], // I 179
  ["»Wir?« fragte ich, »ist", "»Wir?«, fragte ich, »ist"], // I 180
  ["machst du denn?« rief ich unterdrückt", "machst du denn?«, rief ich unterdrückt"], // I 180
  ["»Was denn?« fuhr ich ihn", "»Was denn?«, fuhr ich ihn"], // I 180
  ["ich es sagen?« zischte er, und", "ich es sagen?«, zischte er, und"], // I 180
  ["lachen, »nicht drin, wieso denn nicht drin?«", "lachen, »nicht drin, wie so denn nicht drin?«"], // I 181
  ["wir Freunde sein?« schlug ich vor.", "wir Freunde sein?«, schlug ich vor."], // I 182
  ["ich dich seh? Du trugst einen Anzug", "ich dich seh? du trugst einen Anzug"], // I 183
  ["sie sich zurück, und schickte die", "sie sich zurück und schickte die"], // I 185
  ["mein Vater der einzige war, der diese", "mein Vater der Einzige war, der diese"], // I 188
  ["verändert hat? Ob es nicht", "verändert hat? ob es nicht"], // I 196
  ["doch etwas recht Beneidenswertes.", "doch etwas recht beneidenswertes."], // II 14
  ["fing schon an zu gehen und", "fing schon an, zu gehen und"], // II 26
  ["und wartete; »hier ist es nicht«,", "und wartete; »Hier ist es nicht«,"], // II 29
  ["viele nahe Licht) überfiel mich zum", "viele nahe Licht), überfiel mich zum"], // II 29
  ["und dann alles Weitere entgegennehmen. Aber kaum", "und dann alles weitere entgegennehmen. Aber kaum"], // II 31
  ["die Türe offen, und man sieht", "die Türe offen und man sieht"], // II 31
  ["mit dem Fuß weiterzustoßen: auf diese", "mit dem Fuß weiter zu stoßen: auf diese"], // II 33
  ["Mühe gegeben hatte, und brachte, wichtig", "Mühe gegeben hatte und brachte, wichtig"], // II 33
  ["ich da sage?« fuhr er böse", "ich da sage?«, fuhr er böse"], // II 39
  ["sehen, diesen Saint-Germain?« schrie er sie", "sehen, diesen Saint-Germain?«, schrie er sie"], // II 39
  ["schätzte ihn, und Seine Hoheit, der Landgraf,", "schätzte ihn, und seine Hoheit, der Landgraf,"], // II 40
  ["›Adieu, Madame‹", "›Adieu Madame‹"], // II 41
  ["im Werden, Madame‹, sagte er, und das war", "im Werden, Madame‹, sagte er; und das war"], // II 41
  ["Er war reich; aber das war", "Er war reich: aber das war"], // II 43
  ["Wert gelegt wird –; aber", "Wert gelegt wird –: aber"], // II 43
  ["»Siehst du ihn?« herrschte er sie", "»Siehst du ihn?«, herrschte er sie"], // II 43
  ["seine Worte: »das war eine Heilige.«", "seine Worte: »das war eine Heilige«."], // II 44
  ["behauptete sie, das Meiste wieder vergessen zu", "behauptete sie, das meiste wieder vergessen zu"], // II 45
  ["Weg zu ersparen, und sah mich", "Weg zu ersparen und sah mich"], // II 48
  ["Nun, ich habe, seit", "Nun ich habe, seit"], // II 65
  ["sich nichts auf Ihren Reichtum einbilden. Bedenken", "sich nichts auf ihren Reichtum einbilden. Bedenken"], // II 68
  ["Reichtum einbilden. Bedenken Sie immer, daß das", "Reichtum einbilden. Bedenken sie immer, daß das"], // II 68
  ["war. »In Scheinen«, wollte er sagen,", "war. »In Scheinen« wollte er sagen,"], // II 70
  ["einer zu fünf, und den Rest", "einer zu fünf und den Rest"], // II 70
  ["bei sich sah, und, wie gesagt,", "bei sich sah und, wie gesagt,"], // II 81
  ["ich das beschreiben?), nun wurde es", "ich das beschreiben?) nun wurde es"], // II 82
  ["mehrere Jahre später, ich glaube in", "mehrere Jahre später ich glaube in"], // II 92
  ["den beiden Seiten, wie vor einem", "den beiden Seiten wie vor einem"], // II 93
  ["die fortgegangen sind.)", "die fortgegangen sind)."], // II 95
  ["berücksichtigt war. Dies, scheint mir, wäre", "berücksichtigt war. Dies scheint mir, wäre"], // II 95
  ["auch abgesehen davon, ist diese Begebenheit", "auch abgesehen davon ist diese Begebenheit"], // II 96
  ["und spröde ab, und es zeigte", "und spröde ab und es zeigte"], // II 105
  ["würde er gekitzelt, und schrie: »Ach,", "würde er gekitzelt und schrie: »Ach,"], // II 106
  ["in dem deine Tugenden stehn.«", "in dem deine Tugenden stehn«."], // II 106
  ["runden Beeren her, in die mit", "runden Beeren her in die mit"], // II 115
  ["diesen Umständen nichts als zuzusehen, aber,", "diesen Umständen nichts, als zuzusehen, aber,"], // II 115
  ["nicht die Antworten?« fragte ich neugierig.", "nicht die Antworten?«, fragte ich neugierig."], // II 116
  ["an sich im Ganzen so ausgebreitet, als", "an sich im ganzen so ausgebreitet, als"], // II 118
  ["wie Johannes auf Patmos, knieend. Es", "wie Johannes auf Pathmos, knieend. Es"], // II 120
  ["Natur nach, in Bezug auf den Mann", "Natur nach, in bezug auf den Mann"], // II 120
  ["entschlossen und schicksalslos, wie eine Ewige,", "entschlossen und schicksalslos wie eine Ewige,"], // II 121
  ["Frauen geklagt worden: die beiden ersten", "Frauen geklagt worden; die beiden ersten"], // II 121
  ["ist nicht anders als ein Geräusch", "ist nicht anders, als ein Geräusch"], // II 122
  ["alles wahrscheinlich nur, um eine gewisse", "alles wahrscheinlich nur um eine gewisse"], // II 123
  ["schimmerten Häuser, neu wie frische Bruchstellen", "schimmerten Häuser, neu- wie frische Bruchstellen"], // II 125
  ["Haltung begriffen gehabt noch das Entsetzen,", "Haltung begriffen gehabt, noch das Entsetzen,"], // II 126
  ["weder ihre Stärke noch ihr Maß.", "weder ihre Stärke, noch ihr Maß."], // II 128
  ["hinüberlassen, starke, im Innersten ungebrauchte, die nie", "hinüberlassen, starke, im innersten ungebrauchte, die nie"], // II 129
  ["Mordgebers, solange bis das", "Mordgebers solange, bis das"], // II 134
  ["genau so wunderbar wie einst der", "genau so wunderbar, wie einst der"], // II 136
  ["rührte sich nicht, aus Scheu, zu", "rührte sich nicht aus Scheu, zu"], // II 136
  ["legte er ein Herz-Aß auf sie, das", "legte er ein Herzaß auf sie, das"], // II 139
  ["erweiterten und zu Zehntausenden von Versen anwuchsen,", "erweiterten und zu zehntausenden von Versen anwuchsen,"], // II 141
  ["Stadt, einer Stadt in der nichts", "Stadt, einer Stadt, in der nichts"], // II 149
  ["Er wollte spielen; aber aus seinem", "Er wollte spielen: aber aus seinem"], // II 155
  ["Säulenkörpern und kleinen Althaeabäumen, aber sie", "Säulenkörpern und kleinen Alteabäumen, aber sie"], // II 156
  ["davon dort zusammenkommt, als sonst in", "davon dort zusammenkommt als sonst in"], // II 158
  ["schreien es im Ganzen aus wie Nachtigallen,", "schreien es im ganzen aus wie Nachtigallen,"], // II 161
  ["einmal, vorzeiten, zuhaus, fand ich ein", "einmal, vorzeiten, zuhaus fand ich ein"], // II 162
  ["Frohsein in euch, und doch, wenn", "Frohsein in euch und doch, wenn"], // II 163
  ["wiedergelesenen Zeile, und ihr Sinn", "wiedergelesenen Zeile und ihr Sinn"], // II 168
  ["als ein grober, ausschweifender Ausdruck in", "als ein grober ausschweifender Ausdruck in"], // II 173
  ["wie Therese von Avila, eine so", "wie Therese von Avilla, eine so"], // II 182
  ["ergriff, daß er, zu laufen begann,", "ergriff, daß er zu laufen begann,"], // II 184
  ["der Weisen gefunden, und nun zwang", "der Weisen gefunden und nun zwang"], // II 193
];

/** The typographic changes keyedTypography makes over the whole work. */
export const EXPECTED = { apostrophes: 13, long: 47 };

/** Abbreviations after which no sentence ends (scripts/lib/chunker.mjs's `abbreviations`), lower-cased. */
export const ABBREVIATIONS = new Set([]);

export const STAGES = taleStagesFor("de");

/**
 * The novel's blocks as read, by Bändchen: [[{ text, line? } | { lines } | BREAK]], with the errata made and the
 * typography set.
 */
export function readMalte(tei, { made, counts }) {
  const doc = keyedDocument(tei, { what: ID, year: 1966 });
  const runs = [doc.front, doc.body, doc.back].flat().filter(Boolean).flatMap((div) => sections(div));
  if (runs.length !== 1 || JSON.stringify(runs[0].path) !== JSON.stringify(HEADINGS)) throw new Error(`${ID}: the keyed text reads ${JSON.stringify(runs.map((run) => run.path))}`);
  const paragraphs = runs[0].blocks.map((block) => {
    if (block.kind !== "p" || !block.text) throw new Error(`${ID}: a ${block.kind} block in the novel`);
    return block.text.replace(/\s+/g, " ").trim();
  });
  if (paragraphs.at(-1) !== END) throw new Error(`${ID}: the keyed text ends "${paragraphs.at(-1)}"`);
  const read = (text) => keyedTypography(made.apply(text), counts);
  const books = BOOKS.map(() => []);
  const notes = new Set(NOTES);
  const found = { notes: new Set(), lines: new Set(), songs: 0 };
  let b = 0;
  let song = null;
  for (const text of paragraphs.slice(0, -1)) {
    if (text === BLANK) continue;
    if (text.startsWith(SECOND)) {
      if (b !== 0) throw new Error(`${ID}: the second Bändchen opens twice`);
      b = 1;
    }
    const blocks = books[b];
    if (song) {
      song.push(read(text));
      if (text === SONGS[found.songs][1]) {
        blocks.push({ lines: song });
        song = null;
        found.songs += 1;
      }
      continue;
    }
    if (found.songs < SONGS.length && text === SONGS[found.songs][0]) {
      song = [read(text)];
      continue;
    }
    const reading = read(text);
    const opening = NOTES.find((words) => reading.startsWith(words));
    if (opening) {
      if (found.notes.has(opening)) throw new Error(`${ID}: the note "${opening}" opens twice`);
      found.notes.add(opening);
      blocks.push(BREAK);
    }
    const line = LINES.includes(text);
    if (line) found.lines.add(text);
    blocks.push({ text: reading, ...(line ? { line: true } : {}) });
  }
  if (song || found.songs !== SONGS.length) throw new Error(`${ID}: ${found.songs} of the songs found`);
  if (found.lines.size !== LINES.length) throw new Error(`${ID}: lines not found: ${LINES.filter((line) => !found.lines.has(line)).join(" | ")}`);
  if (found.notes.size !== notes.size) throw new Error(`${ID}: notes not found: ${NOTES.filter((words) => !found.notes.has(words)).join(" | ")}`);
  return books;
}

/** The units of Bändchen `b`, cited by the stage of the Bändchen they fall in (see the header). */
export function bookUnits(tei, helpers, b) {
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const books = readMalte(tei, { made, counts });
  made.check();
  checkCounts(counts, EXPECTED, ID);
  const scenes = scenesOf(books[b], (block) => block, `${ID}: ${BOOKS[b]}`);
  const units = keyedUnits([{ label: BOOKS[b], scenes }], helpers, { what: ID, abbreviations: ABBREVIATIONS });
  return units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));
}

export default {
  id: ID,
  title: "Die Aufzeichnungen des Malte Laurids Brigge",
  englishTitle: "The Notebooks of Malte Laurids Brigge",
  language: "de",
  author: "Rainer Maria Rilke",
  category: "novels",
  yearLabel: "1910",
  description:
    "Der junge dänische Dichter Malte Laurids Brigge, letzter seines Geschlechts, schreibt in Paris auf, was er an Armut, Krankheit und Tod sieht, und erinnert sich an seine Kindheit auf den Gütern der Familie, an die Mutter, an Abelone und an die Gestalten der Geschichte, bis er zuletzt die Legende vom verlorenen Sohn erzählt, der nicht geliebt werden wollte.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:tbvd.0" },
  books: BOOKS.map((title, b) => ({
    title,
    load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
    units: (tei, helpers) => {
      const units = bookUnits(tei, helpers, b);
      console.log(`${ID}: ${title}, ${units.length} passages`);
      return units;
    },
  })),
};

// Die Leute von Seldwyla, Gottfried Keller (1819–1890): the stories of the imagined Swiss town of Seldwyla, the first
// five with Keller's introduction (Braunschweig: Vieweg, 1856), the other five with his preface to them (Stuttgart:
// Göschen, 1873–1874, as the third and fourth volumes of a new edition of the whole), the collection as Keller left it
// in his Gesammelte Werke (Berlin: Wilhelm Hertz, 1889, Bände IV–V), in two volumes of five stories.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Die Leute von Seldwyla"
// (textgrid:qsth.0, an edition holding the volumes qrdg.0 and qrg4.0), each story a text of its own, fetched once from
// TextGrid's public tgcrud endpoint and pinned by SHA-256 (STORIES; scripts/works/de/_textgrid.mjs). Each header names
// the printing it was keyed from, Gottfried Keller, Sämtliche Werke in acht Bänden, Berlin: Aufbau, 1958–1961, an
// edition of the author's text published before 2002, which the German works may take (editionCheck); its markup is CC
// BY 3.0 DE, credited (`credit`), the text itself in the public domain. Edition: one edition for both volumes, the
// collection in Keller's final text; the old printings are in Fraktur and no proofread transcription of them names its
// printing for the first volume (Gutenberg's #6696 does not; #28042, the second volume, is Cotta's of 1913), so the
// modern printing is the source. The Aufbau edition prints Keller's words in the spelling of its day ("Tür", "Teil",
// "tot") and keeps his forms ("hievon", "darnach", "eilf", "Goldgülden", "andern", "stärkern") and his punctuation; in
// places it reads with the first edition of 1856 where the later printings differ ("Es war ein seltsamer Mann", p. 34
// of the 1889 edition: "Er war"; "Werkführers"; "zutulicher"); all that is the edition's, and stays.
//
// Measurement: the keyed text was collated word by word, and mark by mark, with Gutenberg's two transcriptions (#6696,
// proofread by Distributed Proofreaders, of an unnamed later printing; #28042, Cotta 1913) and with archive.org's OCR
// of the Cotta printing of 1919 (gesammeltewerke03kelluoft, in Fraktur), the first volume also with the Deutsches
// Textarchiv's transcription of the first edition of 1856 (keller_seldwyla_1856), all used only to find the places
// where they differ. Wherever Gutenberg's and the OCR's readings both departed from the keyed text, the place was
// judged, a reading the 1856 print shares with the keyed text kept as the edition's, and a doubt read on the page
// images of the 1889 edition (archive.org gesammeltewerk04kell and gesammeltewerk05kell). The keyed text was made by
// OCR and corrected, and keeps the slips its readers missed: letters misread ("Fländen" for "Händen", "Sterntilde" for
// "Sternbilde", "lobst" for "Jobst", "laß" for "daß", "Rene" for "Reue"), words run together or broken ("Kinderwaren",
// "Kin der", "Gelegen heit"), hyphens left out ("Herz und Gefühllosigkeit"), commas the print does not have ("da ich,
// darin eine große Ordnung", "um sich, zu küssen"), and in "Das verlorne Lachen" a run of words that lost their last
// letters ("Handlunge", "einzige und ewigen Gesetze", "Auf allen Wege: eilten", "de Schulter") and of short words left
// out. Each is put right (ERRATA), in the edition's spelling, so that the text reads as the print it was keyed from:
// 435 errata, one and a half in a thousand words in the other stories, seven in a thousand in "Das verlorne Lachen". A
// difference that is a word or a mark of the edition's own and reads well in its place is kept. Twenty-four passages
// drawn at random afterwards, 1,394 words, read against the Deutsche Buch-Gemeinschaft's printing (archive.org
// 11173899bsb) by its OCR and, where it differed, against Gutenberg's transcriptions and the page images, showed one
// more slip, a comma ("Ich, kann arbeiten"), since put right.
//
// Cleaning (keyedTypography, der-gruene-heinrich.mjs): the keyed text's straight apostrophe as the curved one (’), as
// the German works set it, its three dots as the ellipsis, its dash, keyed as an en dash, as the long dash (—) the old
// printings set, and the space it leaves out after a hyphen before "und" or "oder" ("Stein-und Braunkohlen") set again.
// The edition's guillemets (»…«, ›…‹) stay, as printed.
//
// Left out: the edition's page numbers, which _textgrid.mjs drops, and the title "Ein Märchen" under "Spiegel, das
// Kätzchen", which the section's label does not repeat.
//
// Books and sections: the two volumes are the two books ("Erster Band", "Zweiter Band"); Keller's introduction to each,
// which the print sets without a heading, is a section labelled "Einleitung", and each story a section of its title;
// the four chapters of "Das verlorne Lachen" are sections of their own ("Das verlorne Lachen, Erstes Kapitel"). The
// blank lines the edition leaves inside a story (BREAKS) are scene breaks: the passage after one opens after a hard
// break (`breakBefore`), which no merge crosses. The salutations of the letters in "Die mißbrauchten Liebesbriefe" and
// the "Amen" closing the sermon in "Das verlorne Lachen" are lines of their own (LINES); the signature of Käthchen's
// letter, which completes the sentence of its closing words, is read with them (JOINS), so that no passage ends inside
// that sentence. Verse is verse.
//
// Passages: grouped by keyedUnits (der-gruene-heinrich.mjs), with "NB." among the words a full stop ends no sentence
// after.

import { textgridData } from "./_textgrid.mjs";
import { checkCounts, keyedEvents, keyedTypography, keyedUnits, readKeyed } from "./der-gruene-heinrich.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";

const ID = "die-leute-von-seldwyla";

/**
 * The keyed texts in the TextGrid Repository, one for each story (the first two with Keller's introductions in their
 * front), the SHA-256 of each TEI as served, its volume, and the sections its headings open: [headings as keyed, label]
 * (a label of null for a title over the sections after it).
 */
export const STORIES = [
  { uri: "textgrid:qr9j.0", sha256: "94cbc68d763c03257f8bb16fb92e45add357f3119d1ef6927042fb5738b2a145", book: "Erster Band", heads: [[["Erster Band"], "Einleitung"], [["Pankraz, der Schmoller"], "Pankraz, der Schmoller"]] },
  { uri: "textgrid:qsdg.0", sha256: "b0a74c5675ceeff72c7c68fa73ee9202b481d562e8301d31c9e3ef2a9d782d22", book: "Erster Band", heads: [[["Romeo und Julia auf dem Dorfe"], "Romeo und Julia auf dem Dorfe"]] },
  { uri: "textgrid:qsm8.0", sha256: "c4d0d8e9f7dc955127f47c785e8c53d63de76014e732625cfcdc61e31b732e1b", book: "Erster Band", heads: [[["Frau Regel Amrain und ihr Jüngster"], "Frau Regel Amrain und ihr Jüngster"]] },
  { uri: "textgrid:qr5k.0", sha256: "19e29b76bf0ab372f722ba1e360be190c27d163445b5c108366b54bf160c5395", book: "Erster Band", heads: [[["Die drei gerechten Kammacher"], "Die drei gerechten Kammacher"]] },
  { uri: "textgrid:qsbs.0", sha256: "f379f3bee951fa8f20fbc08e30f37bb10fddf9625e8e14e95ecc5edf039f713e", book: "Erster Band", heads: [[["Spiegel, das Kätzchen", "Ein Märchen"], "Spiegel, das Kätzchen"]] },
  { uri: "textgrid:qs8d.0", sha256: "6197fadf77f302c68a608f2d6c870bfdb7d6bbadc8a748195dd02e1ad73218e1", book: "Zweiter Band", heads: [[["Zweiter Band"], "Einleitung"], [["Kleider machen Leute"], "Kleider machen Leute"]] },
  { uri: "textgrid:qs1v.0", sha256: "8d66fbd0c6caa59dfdea46025175e58dba824653df342c8d9442105f2ac0593c", book: "Zweiter Band", heads: [[["Der Schmied seines Glückes"], "Der Schmied seines Glückes"]] },
  { uri: "textgrid:qrrn.0", sha256: "2d0c1096f0ab470a84a161e03b0ff7431a6bf500897ae72a883fb8543fecb78e", book: "Zweiter Band", heads: [[["Die mißbrauchten Liebesbriefe"], "Die mißbrauchten Liebesbriefe"]] },
  { uri: "textgrid:qr90.0", sha256: "9f9f13860cbfa961479d51358b0d8445af1e6cb5c6d7cb23ed057eb4418b135b", book: "Zweiter Band", heads: [[["Dietegen"], "Dietegen"]] },
  {
    uri: "textgrid:qs5z.0",
    sha256: "499292bc40c84cf55376bbb87a54882b8d5ed8b3d82298b7a238baa163f0a523",
    book: "Zweiter Band",
    heads: [
      [["Das verlorne Lachen"], null],
      [["Erstes Kapitel"], "Das verlorne Lachen, Erstes Kapitel"],
      [["Zweites Kapitel"], "Das verlorne Lachen, Zweites Kapitel"],
      [["Drittes Kapitel"], "Das verlorne Lachen, Drittes Kapitel"],
      [["Viertes Kapitel"], "Das verlorne Lachen, Viertes Kapitel"],
    ],
  },
];
/** The two volumes, each a book. */
export const VOLUMES = ["Erster Band", "Zweiter Band"];
/** Openings of the paragraphs (as keyed) the edition sets after a blank line inside a story: scene breaks. */
export const BREAKS = [
  "So lautete die Geschichte von Pankrazens Leben",
  "An dem schönen Flusse, der eine halbe Stunde entfernt",
  "Es kam eine Ernte um die andere",
  "Sein Vater war des andern Tags wie zerschlagen",
  "Vrenchen hielt ihm Wort",
  "Inzwischen erhob auch Nettchen sich",
  "Als sie in der kühlen Erde lag",
  "Zu Hause lebte Jukundus bei seiner Mutter",
  "Im Beginne seines Aufenthaltes zu Schwanau",
  "Der Pfarrer stand auf der äußersten Linie",
  "Ursula und ihre Tochter waren von dem Zusammentreffen",
];
/** Paragraphs (as keyed) set on a line of their own: the letters' salutations and the sermon's "Amen". */
export const LINES = ["»Teuerste Freundin meiner Seele!", "»Edler Mann!", "Amen!«"];
/**
 * A paragraph read as one with the one after it: the closing words of Käthchen's letter and her signature, which the
 * print sets on a line of its own and which completes their sentence (readKeyed's `joins`).
 */
export const JOINS = [["Genehmigen Sie die herzlichste Versicherung der aufrichtigsten Hochachtung, womit ich mich zeichne", 1]];
/** Words a full stop ends no sentence after, besides the language's: the "NB." of Viggi's letter. */
export const ABBREVIATIONS = ["nb"];
/** The marks keyedTypography sets, by kind, as often as it sets each. */
const EXPECTED = { dots: 2, apostrophes: 69, dashes: 224, hyphens: 8 };
/**
 * The share of the passages as cut that may open in lower case: the clause after a period of Keller's longer than a
 * card, cut at a semicolon or, where none serves, at a comma, goes on in lower case: 26 of the 4,226 (0.62%).
 */
export const START_LIMIT = 0.007;

/**
 * Errata, [as keyed, as printed], each a place where the keyed text departs from the edition it was keyed from: found
 * by collating it with the old printings and judged, or read on the page images of the 1889 edition (see the header);
 * in the edition's spelling, in the order of the text, under the sections they fall in.
 */
export const ERRATA = [
  // Erster Band, Einleitung
  ["sie irgendwo hin kommen, wo", "sie irgendwo hinkommen, wo"],
  ["es an aller Land seltsamen Geschichten", "es an allerhand seltsamen Geschichten"],
  // Pankraz, der Schmoller
  ["und aus seltstgeschaffenem Ärger selbst", "und aus selbstgeschaffenem Ärger selbst"],
  ["einen Burnus gefüllt, alles", "einen Burnus gehüllt, alles"],
  ["ohne sich anfzubrauchen? Das", "ohne sich aufzubrauchen? Das"],
  ["da ich, darin eine", "da ich darin eine"],
  ["diesem Augenblick, nordwerts durch ganz", "diesem Augenblick, nordwärts durch ganz"],
  ["die sie haben und die", "die sie hatten und die"],
  ["ich ihm einiger maßen die Stange halten konnte, ohne ihm des öfteren", "ich ihm einigermaßen die Stange halten konnte, ohne ihn des öfteren"],
  ["sie mich öfter sehen mußte,", "sie mich öfters sehen mußte,"],
  ["erhob und, einen seltsamen", "erhob und einen seltsamen"],
  ["den großen Herzensgrunden eines wahren", "den großen Herzensgründen eines wahren"],
  ["einigem Schweigen erwidert: ›Und", "einigem Schweigen erwiderte: ›Und"],
  ["übrige ist gleich gültig; so", "übrige ist gleichgültig; so"],
  ["Wucht ihrer Lachen und sah", "Wucht ihrer Locken und sah"],
  ["Ende zu mahlen und auf", "Ende zu machen und auf"],
  // Romeo und Julia auf dem Dorfe
  ["sie bei den andern, der", "sie bei dem andern, der"],
  ["denn das reichlich Mittagsmahl, welches", "denn das reichliche Mittagsmahl, welches"],
  ["lang sich, besaufen und", "lang sich besaufen und"],
  ["Alten auch, in dem", "Alten auch in dem"],
  ["tiefer Stille sei nen Kunden und", "tiefer Stille seinen Kunden und"],
  ["waren, sich, nicht mehr", "waren, sich nicht mehr"],
  ["und die Kinderwaren recht glücklich", "und die Kinder waren recht glücklich"],
  ["wunderlichen Ehre gekrankt und gab", "wunderlichen Ehre gekränkt und gab"],
  ["Seldwyler Überlegenheit mit leidig spöttische", "Seldwyler Überlegenheit mitleidig leidig spöttische"],
  ["über das verlumptete Bauernpack lustig", "über das verlumpte Bauernpack lustig"],
  ["lächerlich das Mann, daß", "lächerlich das Maul, daß"],
  ["die Fischerei, das heißt mit der", "die Fischerei, d. h. mit der"],
  ["Flusses wandelte, horchte alle Spanne", "Flusses wandelte, hockte alle Spanne"],
  ["alten Filz schlief auf dem", "alten Filz schief auf dem"],
  ["mit den Fländen in den", "mit den Händen in den"],
  ["jetzt diese beide ergrauten Männer;", "jetzt diese beiden ergrauten Männer;"],
  ["Nachdem sie ein oder zweimal", "Nachdem sie ein- oder zweimal"],
  ["hindurch halb grün geworden, ließen", "hindurch halb groß geworden, ließen"],
  ["malerische als wirkliche Hof lag", "malerische als wirtliche Hof lag"],
  ["vor sich hin blickte, wie", "vor sich hinblickte, wie"],
  ["auch einem Sterntilde glich, welches", "auch einem Sternbilde glich, welches"],
  ["der bräunlichen Birne ein fabelhaftes", "der bräunlichen Dirne ein fabelhaftes"],
  ["ist alles vor gegangen in deinem", "ist alles vorgegangen in deinem"],
  ["reglosen Händen, in das", "reglosen Händen in das"],
  ["zugegangen, ich, werde auch", "zugegangen, ich werde auch"],
  ["die zwei Acker des Manz", "die zwei Äcker des Manz"],
  ["Vrenchen, so acht er konnte; aber es duckte sich immer wieder an ihn, schlafrunken, und wollte sich nicht ermuntern. Da küßte er es heftig ruf den Mund,", "Vrenchen, so sacht er konnte; aber es duckte sich immer wieder an ihn, schlaftrunken, und wollte sich nicht ermuntern. Da küßte er es heftig auf den Mund,"],
  ["wie gut, laß du gleich", "wie gut, daß du gleich"],
  ["Morgenluft, der traurige stille Frieden,", "Morgenluft, der tauige stille Frieden,"],
  ["wollte ich, auch gerne", "wollte ich auch gerne"],
  ["so sorglich, angezogen. Er", "so sorglich angezogen. Er"],
  ["großes schwarzes Malländer Halstuch mit", "großes schwarzes Mailänder Halstuch mit"],
  ["und männlich, in die", "und männlich in die"],
  ["gerade noch, nötig!« Die", "gerade noch nötig!« Die"],
  ["komm, jetzt vollen wir ausrücken!«", "komm, jetzt wollen wir ausrücken!«"],
  ["Tal kommen nickt zusammen, sagt", "Tal kommen nicht zusammen, sagt"],
  ["schon selbst mit bringen!« –", "schon selbst mitbringen!« –"],
  ["das sich, in Vrenchens", "das sich in Vrenchens"],
  ["um sich, zu küssen;", "um sich zu küssen;"],
  ["zwei Mündchen gemahlt, die", "zwei Mündchen gemacht, die"],
  ["waren, und fahren fort, diese säße einfache Liebesliteratur", "waren, und fuhren fort, diese süße einfache Liebesliteratur"],
  ["unter dem besondern Schatze des Geigers", "unter dem besondern Schutze des Geigers"],
  ["Schlupfwinkel oder kriegen den Bauern", "Schlupfwinkel oder kriechen den Bauern"],
  ["ein wahrer Blockberg war auf", "ein wahrer Blocksberg war auf"],
  ["jetzt doch, ganz anders", "jetzt doch ganz anders"],
  ["um sich nieder zu lassen; denn", "um sich niederzulassen; denn"],
  ["zieht mich, sonst fort!«", "zieht mich sonst fort!«"],
  ["Land; bald auf stillen Dörfern", "Land; bald an stillen Dörfern"],
  ["kam das Schliff langsam überquer", "kam das Schiff langsam überquer"],
  // Frau Regel Amrain und ihr Jüngster
  ["für diese Kin der wollte sie", "für diese Kinder wollte sie"],
  ["dem Gelde. So bald als tunlich", "dem Gelde. Sobald als tunlich"],
  ["sobald er mir imstande war,", "sobald er nur imstande war,"],
  ["Männer sich, gern lustig", "Männer sich gern lustig"],
  ["scherzhafte Hochzeit oder Tafelgeschenke", "scherzhafte Hochzeit- oder Tafelgeschenke"],
  ["wählen sollte, und auf der", "wählen sollte, um auf der"],
  ["war schon vornher, und", "war schon vorüber, und"],
  ["wünschte sie ihm zu sehen,", "wünschte sie ihn zu sehen,"],
  ["einem hohen prahlerischen Satze.", "einem hohen und prahlerischen Satze."],
  ["schlimme Lieschen Aufdermauer war da,", "schlimme Lieschen Aufdermaur war da,"],
  ["Gedanke machte ihm plötzlich und", "Gedanke machte ihn plötzlich und"],
  ["ausgeglichen. Frau Amrein aber empfahl", "ausgeglichen. Frau Amrain aber empfahl"],
  ["erwählten Mädchen anfing, so", "erwählten Mädchen anhing, so"],
  ["also Frau Amrein in den", "also Frau Amrain in den"],
  ["eines andächtigen gut katholischen Landvolkes stützte.", "eines andächtigen gutkatholischen Landvolkes stützte."],
  ["stets durch, eine einmalige Lehre sich, gebessert, mußte", "stets durch eine einmalige Lehre sich gebessert, mußte"],
  ["ganz jungen unerwachsener Leuten, von", "ganz jungen unerwachsenen Leuten, von"],
  ["war doch, in ihrer", "war doch in ihrer"],
  ["hinterlegten Summen, in ebenso", "hinterlegten Summen in ebenso"],
  ["ein zweiter Brief, welchen der Sohn: Gelegenheit", "ein zweiter Brief, welchen der Sohn Gelegenheit"],
  ["und überdies Gelegen heit erhalten, eine", "und überdies Gelegenheit erhalten, eine"],
  ["ihn, noch, lauter lachend,", "ihn, noch lauter lachend,"],
  ["wäret, wenn s sein müßte!", "wäret, wenn es sein müßte!"],
  ["einer nichtssagenden aber witzigen Geschichte beizuwohnen.", "einer nichtssagenden aberwitzigen Geschichte beizuwohnen."],
  ["so beliebt! i Nimm mir", "so beliebt! Nimm mir"],
  ["»Ihr und, immer ihr!«", "»Ihr und immer ihr!«"],
  ["Fritz statt eitler Zahl von", "Fritz statt einer Zahl von"],
  ["und es fahr plötzlich ein", "und es fuhr plötzlich ein"],
  ["genug ärmlich, herumgetrieben in", "genug ärmlich herumgetrieben in"],
  // Die drei gerechten Kammacher
  ["in seinem Arbeitsschurz und in", "in seinem Arbeitsschmutz und in"],
  ["in höherer; Sphären schwebten", "in höheren Sphären schwebten"],
  ["Dinge, deren Zwechmäßigkeit und den", "Dinge, deren Zweckmäßigkeit und den"],
  ["nannten ihn mehr den artigen", "nannten ihn nur den artigen"],
  ["schade, hier mußte mir des", "schade, hier mißte mir des"],
  ["nur, daß lobst ihn überhaupt", "nur, daß Jobst ihn überhaupt"],
  ["zu einem kleiner Spaziergange verwandt.", "zu einem kleinen Spaziergange verwandt."],
  ["empfing, verschwand diesen auf der", "empfing, verschwand dieser auf der"],
  ["auszugeben. Wenn Weibe, mit", "auszugeben. Wenn Weiber, mit"],
  ["ließ, sich seinen Enthaltsamkeit freuend;", "ließ, sich seiner Enthaltsamkeit freuend;"],
  ["besehen kriegte, eben sowenig erhielt jemand", "besehen kriegte, ebensowenig erhielt jemand"],
  ["jederzeit einen kosten freien Zeitvertreib gewährten, während andere Gesellen ihrer rohen Gelagen nachgingen, so hütete er sich wohl, sich in etwas zu mischen oder über einer", "jederzeit einen kostenfreien Zeitvertreib gewährten, während andere Gesellen ihren rohen Gelagen nachgingen, so hütete er sich wohl, sich in etwas zu mischen und über einer"],
  ["schnöder Herz und Gefühllosigkeit", "schnöder Herz- und Gefühllosigkeit"],
  ["als er beim Abendscheine", "als er noch beim Abendscheine"],
  ["Finger und hob mit dem", "Finger und hub mit dem"],
  ["eines verloren, so wie sie auch", "eines verloren, sowie sie auch"],
  ["Schatzkästlein und Rosengärten zum Aufschlagen,", "Schatzkästlein und Rosengärtchen zum Aufschlagen,"],
  ["er sich, selbst schon so oft idealis gedacht, aber", "er sich selbst schon so oft idealisch gedacht, aber"],
  ["ihr während desselben alle ihre", "ihr während derselben alle ihre"],
  ["überall mit Goldbörsen geziert. Spiegelwände", "überall mit Goldbörtchen geziert. Spiegelwände"],
  ["sich noch, kein Uhrenmacher", "sich noch kein Uhrenmacher"],
  ["fertig war, er munterte Züs Bünzlin", "fertig war, ermunterte Züs Bünzlin"],
  ["hat. So schone Dinge hatte", "hat. So schöne Dinge hatte"],
  ["den Rang anzulaufen, denn", "den Rang abzulaufen, denn"],
  ["Bette der streckbarste Kampf, in dem sie während", "Bette der schreckbarste Kampf, indem sie während"],
  ["sie endlich, wieder ins", "sie endlich wieder ins"],
  ["das rote Schnürren hing noch", "das rote Schnürchen hing noch"],
  ["war; denn lobst hatte im", "war; denn Jobst hatte im"],
  ["wenn ich, über meinen", "wenn ich über meinen"],
  ["Stellt euch, doch recht", "Stellt euch doch recht"],
  ["liebste Jungfer Bünzlin um mich", "liebste Jungfer Bünzli um mich"],
  ["liebste Jungfrau Bünzlin dreifach um", "liebste Jungfrau Bünzli dreifach um"],
  ["dem Klange noch gesagt, was", "dem Klange nach gesagt, was"],
  ["sich jedoch, jeder vornahm,", "sich jedoch jeder vornahm,"],
  ["getan. Ich, kann arbeiten", "getan. Ich kann arbeiten"],
  ["Instrumente zugleich, spielen, auf", "Instrumente zugleich spielen, auf"],
  ["ihr euch, zu jenem", "ihr euch zu jenem"],
  ["beginnen?« sagte lobst und wischte", "beginnen?« sagte Jobst und wischte"],
  ["sei es ins Himmels Namen!«", "sei es in Himmels Namen!«"],
  ["mächtig an auszusreiten und zog", "mächtig an auszuschreiten und zog"],
  ["ohne sich, ferner umzusehen,", "ohne sich ferner umzusehen,"],
  ["wirklich meinen!« erwidert Dietrich und", "wirklich meinen!« erwiderte Dietrich und"],
  ["der Vorsprung, auch nicht", "der Vorsprung auch nicht"],
  ["und sein Her wollte zerspringen", "und sein Herz wollte zerspringen"],
  ["ihm mit de, Händen", "ihm mit den, Händen"],
  ["ihr hin. Al sie ihn kommen sah, stand sie auf und ging tiefer in das Hol hinein, sich nach ihm umsehend; denn sie dachte ihn auf all Weise vom Laufen abzuhalten und so lange zu vexieren, bis e zu spät", "ihr hin. Als sie ihn kommen sah, stand sie auf und ging tiefer in das Holz hinein, sich nach ihm umsehend; denn sie dachte ihn auf alle Weise vom Laufen abzuhalten und so lange zu vexieren, bis er zu spät"],
  ["rauchten ihr Pfeifen, zufrieden,", "rauchten ihr Pfeifchen, zufrieden,"],
  ["laß los, lobst! laß", "laß los, Jobst! laß"],
  ["das ganze Städten und zum", "das ganze Städtchen und zum"],
  // Spiegel, das Kätzchen
  ["Frist gewähren Ober die Zeit", "Frist gewähren über die Zeit"],
  ["auf Zinsen lieb; er", "auf Zinsen lieh; er"],
  ["zum Hausgebrauch, so wie er auch", "zum Hausgebrauch, sowie er auch"],
  ["sie behutsam hervor ziehen mußte, wenn", "sie behutsam hervorziehen mußte, wenn"],
  ["in der saßen seinen Durst", "in der süßen seinen Durst"],
  ["von den listen herunter, und", "von den Ästen herunter, und"],
  ["rührte ihn da Schicksal des", "rührte ihn das Schicksal des"],
  ["weil ich, rund bin.", "weil ich rund bin."],
  ["daß du dich werdest und", "daß du dick werdest und"],
  ["gediehen, du Mußiggänger? Vielleicht", "gediehen, du Müßiggänger? Vielleicht"],
  ["und Euch, ansehe, so", "und Euch ansehe, so"],
  ["war es am sie her", "war es um sie her"],
  ["Neigungen aus an dere beurteilt, so", "Neigungen aus andere beurteilt, so"],
  ["schnöde und nachte Rücksichtslosigkeit und", "schnöde und nackte Rücksichtslosigkeit und"],
  ["Kraft und Rückchaltlosigkeit, die", "Kraft und Rückhaltlosigkeit, die"],
  ["sie nun gleichlermaßen der stärksten", "sie nun gleichermaßen der stärksten"],
  ["und den Schüssel in den", "und den Schlüssel in den"],
  ["das weichste Flaumbissen gewesen wäre.", "das weichste Flaumkissen gewesen wäre."],
  ["Briefe nach Malland, aber", "Briefe nach Mailand, aber"],
  ["einen andern den höchsten Glückes", "einen andern des höchsten Glückes"],
  ["einmal in Eure Nähe erscheinen", "einmal in Eurer Nähe erscheinen"],
  ["König Franziskus sagt ›Alles verloren,", "König Franziskus sagte ›Alles verloren,"],
  ["Geliebte darin zu gegen wäre. Sie", "Geliebte darin zugegen wäre. Sie"],
  ["wichtigen Sache beauftragt ›Ich bestimme", "wichtigen Sache beauftragte ›Ich bestimme"],
  ["finden sollte, de sein gutes", "finden sollte, der sein gutes"],
  ["nur allein von ihrer. Schönheit bewegt", "nur allein von ihrer Schönheit bewegt"],
  ["Dingen zu will fahren. Dann", "Dingen zu willfahren. Dann"],
  ["Bräutigam am Hochzeit morgen damit überrasche!‹", "Bräutigam am Hochzeitmorgen damit überrasche!‹"],
  ["dieser Sache nach zugehen, und muß nun befürchten, daß die Arme deswege im Grabe", "dieser Sache nachzugehen, und muß nun befürchten, daß die Arme deswegen im Grabe"],
  ["Euch unfehlbar da Genick umdrehen;", "Euch unfehlbar das Genick umdrehen;"],
  ["sagte Pineiß etwa furchtsam, »führe", "sagte Pineiß etwas furchtsam, »führe"],
  ["Ihr daran i, den", "Ihr daran in, den"],
  ["Leichtigkeit, ein Weibstuck wohl unterzubringen,", "Leichtigkeit, ein Weibstück wohl unterzubringen,"],
  ["eine reine Einladung von mir,", "eine reine Erfindung von mir,"],
  ["dar und sagt ›Erlaubt, gnädiger", "dar und sagte ›Erlaubt, gnädiger"],
  // Kleider machen Leute
  ["Finger schmerzten ihn ordentlich von", "Finger schmerzten ihm ordentlich von"],
  ["dritte, »unser dortige Prokurist selbst", "dritte, »unser dortiger Prokurist selbst"],
  ["Nun, ich, werde mich", "Nun, ich werde mich"],
  ["jetzo seine Ge danken zusammen und", "jetzo seine Gedanken zusammen und"],
  ["ihr vor jungen Mädchen", "ihr vor den jungen Mädchen"],
  ["der Briefe, wurde wiederum", "der Briefe wurde wiederum"],
  ["kurze Geschäftsreise vorzugehen, dann", "kurze Geschäftsreise vorzugeben, dann"],
  ["aller Art, ehrwürdiger Kaiser und", "aller Art, ehrwürdige Kaiser und"],
  ["aus, »sich da den", "aus, »sieh da den"],
  ["wahren Arbeit vor wegstiehlt; oder", "wahren Arbeit vorwegstiehlt; oder"],
  ["nach Goldach hin geleiten.", "nach Goldach hingeleiten."],
  ["nun jene nun verwitwete Gutsherrin,", "nun jene neu verwitwete Gutsherrin,"],
  ["begütigen; allein mm wandte es", "begütigen; allein nun wandte es"],
  ["neues Troja wer den sollte. Die", "neues Troja werden sollte. Die"],
  ["um neue, nach schönere Sachen", "um neue, noch schönere Sachen"],
  ["sich sein Vermagen verdoppelte und", "sich sein Vermögen verdoppelte und"],
  // Der Schmied seines Glückes
  ["zehn Uhr vor mittags war. Mit klopfendem Herren hielt John", "zehn Uhr vormittags war. Mit klopfendem Herzen hielt John"],
  ["kleinen Dynastien, vielfach gebraucht", "kleinen Dynastien vielfach gebraucht"],
  ["am meisten zu sagte. Dies", "am meisten zusagte. Dies"],
  ["dem Wahlspruch lugend hat keine", "dem Wahlspruch Jugend hat keine"],
  ["Federspiel im Granen und lachte", "Federspiel im Grünen und lachte"],
  ["Verdruß und Rene. Es", "Verdruß und Reue. Es"],
  ["Dame zu begehen mit der", "Dame zu begeben mit der"],
  ["denn sie wer bei aller", "denn sie war bei aller"],
  ["an, solang ff dastand. Verblüfft", "an, solang er dastand. Verblüfft"],
  ["Esse, aus Rene über die", "Esse, aus Reue über die"],
  // Die mißbrauchten Liebesbriefe
  ["da eine Masche Wein kostete.", "da eine Flasche Wein kostete."],
  ["aus der Gegenwert vorhanden war,", "aus der Gegenwart vorhanden war,"],
  ["mir wie Schoppen von den", "mir wie Schuppen von den"],
  ["von Dir umfangt mich Dunkelheit", "von Dir umfängt mich Dunkelheit"],
  ["nehmt das Brief chen hier, wenn", "nehmt das Briefchen hier, wenn"],
  ["auf und nieder gehend, den", "auf und niedergehend, den"],
  ["zu machen. Ober den Versöhnungsversuchen,", "zu machen. Über den Versöhnungsversuchen,"],
  ["und sonstiger unvernünftigen Behandlung sich", "und sonstiger unvernünftiger Behandlung sich"],
  ["und verliebte Schalmeister ganz plötzlich", "und verliebte Schulmeister ganz plötzlich"],
  ["der, von Rene über irgendeinen", "der, von Reue über irgendeinen"],
  ["größern und kleinen Waldvögeln, die", "größern und kleinern Waldvögeln, die"],
  ["Mund auftat, unter brach sie ihn", "Mund auftat, unterbrach sie ihn"],
  ["die Teufelskreide! letzt fangt nur", "die Teufelskreide! Jetzt fangt nur"],
  ["sie fragte, war um und wohin?", "sie fragte, warum und wohin?"],
  ["sie ihre Lochen, und", "sie ihre Locken, und"],
  // Dietegen
  ["bald halb erhoben, bald", "bald halb erhaben, bald"],
  ["ließ, nahm ihm die erste", "ließ, nahm ihn die erste"],
  ["wenig Zügen im zwanzig Stücke.", "wenig Zügen in zwanzig Stücke."],
  ["er beim Frühstuck, und", "er beim Frühstück, und"],
  ["wehte und Dietegen Gesicht im", "wehte und Dietegens Gesicht im"],
  ["Beinen weiter ausgrift als alle", "Beinen weiter ausgriff als alle"],
  ["in sein Halls geführt, das", "in sein Haus geführt, das"],
  ["Burgunderdamast; das eldgenössische Kreuz auf", "Burgunderdamast; das eidgenössische Kreuz auf"],
  ["mit Wort und Tadel beleidigen", "mit Wort oder Tat beleidigen"],
  ["besser als aridere jener Zeit,", "besser als andere jener Zeit,"],
  ["den Kindern Küngoilts zuweilen allerlei", "den Kindern Küngolts zuweilen allerlei"],
  // Das verlorne Lachen, Erstes Kapitel
  ["auf der Schienenhahn befördert worden", "auf der Schienenbahn befördert worden"],
  ["überall großes Wohl gefallen.", "überall großes Wohlgefallen."],
  ["Erfrischung im Besitztüme der Familie", "Erfrischung im Besitztume der Familie"],
  ["wendete ganz verstaunt kein Auge", "wendete ganz erstaunt kein Auge"],
  ["reisten, infolge eine rückwärts scharrenden", "reisten, infolge eines rückwärts scharrenden"],
  ["steche zunächst: den Trumpf", "steche zunächst den Trumpf"],
  ["barscher Form, da der gute junge Mann gar nicht hatte dazu kommen könne sich in", "barscher Form, daß der gute junge Mann gar nicht hatte dazu kommen können sich in"],
  ["Ihrige aber, He Leutnant, erfordert", "Ihrige aber, Herr Leutnant, erfordert"],
  ["gespielt haben würd sondern in jeder beliebigen anderen Eigenschaft, welche vorzöge! Sie", "gespielt haben würde sondern in jeder beliebigen anderen Eigenschaft, welche er vorzöge! Sie"],
  ["Nun darf aber durchaus", "Nun darf es aber durchaus"],
  ["will ich a Ihr Ratgeber", "will ich als Ihr Ratgeber"],
  ["zu entschädigen, hat er in", "zu entschädigen, hatte er in"],
  ["daher bald wie der aus ihrem", "daher bald wieder aus ihrem"],
  ["mit allerlei ausholender Sprüchen und", "mit allerlei ausholenden Sprüchen und"],
  ["abgesehen von den frühen Hinscheiden", "abgesehen von dem frühen Hinscheiden"],
  // Das verlorne Lachen, Zweites Kapitel
  ["Aussteuer an fahren der Habe allerart", "Aussteuer an fahrender Habe allerart"],
  ["Mutter Meyenthal, zu frieden und stolz", "Mutter Meyenthal, zufrieden und stolz"],
  ["und eine geordnet Tätigkeit zu", "und eine geordnete Tätigkeit zu"],
  ["Stadtgemeinde und de umgebenden Landschaft", "Stadtgemeinde und der umgebenden Landschaft"],
  ["Stadtkeller sorgfältig er hielt. Allein", "Stadtkeller sorgfältig erhielt. Allein"],
  ["welche der Wolfhartsgeereneiche hieß, ein", "welche der Wolfhartsgeeren hieß, ein"],
  ["auch nur versetz können. Wohl", "auch nur versetzen können. Wohl"],
  ["Verästungen, welche weiter Ferne", "Verästungen, welche in weiter Ferne"],
  ["der Vergangenheit Landesschmuck bestehen", "der Vergangenheit als Landesschmuck bestehen"],
  ["dem unersetzlichen inne Wert einer", "dem unersetzlichen inneren Wert einer"],
  ["wo solche s, finden", "wo solche sich, finden"],
  ["kleinste Befugnis, ein schlagfähigen Baum", "kleinste Befugnis, einen schlagfähigen Baum"],
  ["war für sein Gedanken und", "war für seinen Gedanken und"],
  ["von seinen Kaufund Verkaufsbedingungen und", "von seinen Kaufs- und Verkaufsbedingungen und"],
  ["eines Tages sein Mittel erschöpft", "eines Tages seine Mittel erschöpft"],
  ["Nagel an de andern gehängt", "Nagel an den andern gehängt"],
  ["und ihnen mitteile solle,", "und ihnen mitteilen solle,"],
  ["von seiner Lag zu erzählen begann, trat sie ganz nahe zu ihm hin, strich ihn mit der", "von seiner Lage zu erzählen begann, trat sie ganz nahe zu ihm hin, strich ihm mit der"],
  ["vielmehr ihre gemeinschaftlicher Angelegenheiten studiert", "vielmehr ihre gemeinschaftlichen Angelegenheiten studiert"],
  ["so lange wehren und", "so lange zu wehren und"],
  ["sich nicht etwas fremde arme", "sich nicht etwa um fremde arme"],
  ["Schicksal immer wenig mit", "Schicksal immer ein wenig mit"],
  ["sei. Nicht ein Tag wollte", "sei. Nicht einen Tag wollte"],
  ["Dutzend Männer an, welche", "Dutzend Männer ein, welche"],
  ["Erdreich. Sie fand aber nichts", "Erdreich. Sie fanden aber nichts"],
  ["riefen arbeitende Landleu plötzlich, nach", "riefen arbeitende Landleute plötzlich, nach"],
  ["denn dort e Sturmwind?« Denn sie konnten die Leute nicht sehen, die da an zogen. Jukundus", "denn dort ein Sturmwind?« Denn sie konnten die Leute nicht sehen, die daran zogen. Jukundus"],
  ["auf dem Berg die er", "auf dem Berge, die er"],
  ["Zinnkanne mit klaren leichtem Weine", "Zinnkanne mit klarem leichtem Weine"],
  ["Sonntagshäubchen und seiden Jacken herbeibrachte, die sie vor sechzig Jahren in blühende Jugend getragen.", "Sonntagshäubchen und seidene Jacken herbeibrachte, die sie vor sechzig Jahren in blühender Jugend getragen."],
  ["herüberleuchtende Erscheinung, anstaunte.", "herüberleuchtende Erscheinung anstaunte."],
  ["Christum aber, de n schönsten und", "Christum aber, den schönsten und"],
  ["tief aufgeseufzt Mitgefühl suchend", "tief aufgeseufzt und alsbald Mitgefühl suchend"],
  ["etwas wie Gottes furcht,", "etwas wie Gottesfurcht,"],
  ["Mensch über ein wirkliche Verborgenheit seiner Gedanken und Handlunge verfügen oder", "Mensch über eine wirkliche Verborgenheit seiner Gedanken und Handlungen verfügen oder"],
  ["uns angeboren, der andern nicht, ganz", "uns angeboren, dem andern nicht, ganz"],
  ["möglich und beschaffe ist, weiß", "möglich und beschaffen ist, weiß"],
  ["nach einem einzige und ewigen", "nach einem einzigen und ewigen"],
  ["kurzen Einblicke lasse eine solche", "kurzen Einblicke lassen eine solche"],
  ["Grunde keine besser Meinung verlangen konnte, so ergab er sich ohne weitere Zögern darein,", "Grunde keine bessere Meinung verlangen konnte, so ergab er sich ohne weiteres Zögern darein,"],
  ["gleich am nächste Morgen, da", "gleich am nächsten Morgen, da"],
  ["in die Schreibstube und Arbeitsräume", "in die Schreibstuben und Arbeitsräume"],
  ["Berglehnen, hinter klare Fenstern, standen die Webestühle der Mädchen und jüngere Frauen der Bevölkerung, welche die glänzenden Stoffstück mit leichter", "Berglehnen, hinter klaren Fenstern, standen die Webestühle der Mädchen und jüngeren Frauen der Bevölkerung, welche die glänzenden Stoffstücke mit leichter"],
  ["Auf allen Wege: eilten", "Auf allen Wegen eilten"],
  ["Weberbäumen auf de Schulter heran,", "Weberbäumen auf der Schulter heran,"],
  ["und sorgfältig arbeitet Allein man", "und sorgfältig arbeitete Allein man"],
  ["war, und hieß, er", "war, und es hieß, er"],
  ["gegen alle gefaßte Vorsätze immer", "gegen alle gefaßten Vorsätze immer"],
  ["hinein, mehr a es in", "hinein, mehr als es in"],
  ["umschleierte seine Gedanke sobald es", "umschleierte seine Gedanken sobald es"],
  ["Trostworte der Stauffacherin, daß", "Trostworte der alten Stauffacherin, daß"],
  ["waren, auf welcher Boden sie eigentlich standen. Unter dem Schutze der weltlicher Macht und", "waren, auf welchem Boden sie eigentlich standen. Unter dem Schutze der weltlichen Macht und"],
  ["die alten Bibeltext herrschten, und nur bei gegebenem Anlasse wurde das Über menschliche menschlich behandelt;", "die alten Bibeltexte herrschten, und nur bei gegebenem Anlasse wurde das Übermenschliche menschlich behandelt;"],
  ["längst im stille, allen", "längst im stillen, allen"],
  ["Widerspruche mit de Geiste und", "Widerspruche mit dem Geiste und"],
  ["wie vor vewaltet werden müsse,", "wie vor verwaltet werden müsse,"],
  ["wie vor stelle der Tabernakel", "wie vor stehe der Tabernakel"],
  ["trostloser Leere, des Herzens", "trostloser Leere des Herzens"],
  ["und wilden Rebe übersponnen, innen aber hell geweißt, und durch die helle Fenster, die", "und wilden Reben übersponnen, innen aber hell geweißt, und durch die hellen Fenster, die"],
  ["Predigers allein waltet ohne alle", "Predigers allein waltete ohne alle"],
  ["Tabernakel des Unbestimmte zieren zu", "Tabernakel des Unbestimmten zieren zu"],
  ["war und so wohl mit eigenen reichen Gaben als mit dem eifrigen Sammel fremder Spenden", "war und sowohl mit eigenen reichen Gaben als mit dem eifrigen Sammeln fremder Spenden"],
  ["zuerst einem bunter Anstrich gotischer", "zuerst einem bunten Anstrich gotischer"],
  ["großen schwachgefärbten moderner Flächen keine", "großen schwachgefärbten modernen Flächen keine"],
  ["auch den Ackern und Weinbergen", "auch den Äckern und Weinbergen"],
  ["trauriger Halbwisserei unser Kirche und", "trauriger Halbwisserei unserer Kirche und"],
  ["Interessen und Genüsse nachjagen. Warum", "Interessen und Genüssen nachjagen. Warum"],
  ["in hundertjährigem Kämpfe die Kirche", "in hundertjährigem Kampfe die Kirche"],
  ["nicht weiß, daß, er in der", "nicht weiß, daß er in der"],
  ["er sich ein Christen nennt,", "er sich einen Christen nennt,"],
  ["obgleich er! nur von", "obgleich er! sie nur von"],
  ["Geistes, die ewige Ostern des", "Geistes, die ewigen Ostern des"],
  ["Priester von de alten herübergenommen,", "Priester von den alten herübergenommen,"],
  ["nichts, weil nicht viel", "nichts, weil er nicht viel"],
  ["Verjüngung der Kirch und der", "Verjüngung der Kirche und der"],
  ["wenigstens in eine, bedeutenden Tonwerk", "wenigstens in einem bedeutenden Tonwerk"],
  ["an einem musikalische Feste mitgewirkt", "an einem musikalischen Feste mitgewirkt"],
  ["jedes bei seine Stimme, so", "jedes bei seiner Stimme, so"],
  ["Jukundus seine Fra zärtlich in", "Jukundus seine Frau zärtlich in"],
  ["wie heute, der in dem", "wie heute, da er in dem"],
  ["verstehe ich keine Scherz!«", "verstehe ich keinen Scherz!«"],
  ["Mann in offene Auflehnung dagegen", "Mann in offener Auflehnung dagegen"],
  ["den Arm ihr Mannes fahren", "den Arm ihres Mannes fahren"],
  ["achtete nicht a ihren Zustand.", "achtete nicht auf ihren Zustand."],
  ["weil er sich nichts zu bedürfen glaubte und nur die Scheu Justines aller Mittellosigkeit", "weil er für sich nichts zu bedürfen glaubte und nur die Scheu Justines vor aller Mittellosigkeit"],
  // Das verlorne Lachen, Drittes Kapitel
  ["der Landeshauptstadt begehen, wo es seine erste Sorge war, die vor Schreck und Kummer er krankte Mutter zu pflegen und zu begraben; denn sie erholt sich nicht", "der Landeshauptstadt begeben, wo es seine erste Sorge war, die vor Schreck und Kummer erkrankte Mutter zu pflegen und zu begraben; denn sie erholte sich nicht"],
  ["er einem miltärischen Vorgesetzten, der", "er einem militärischen Vorgesetzten, der"],
  ["den er such um in seinem ausgebreiteten Handels- und Unternehmung wesen eine bestimmte", "den er suche um in seinem ausgebreiteten Handels- und Unternehmungswesen eine bestimmte"],
  ["von selbst einstellte, trat", "von selbst einstellten, trat"],
  ["an sich keines wegs wie Rückschritt", "an sich keineswegs wie Rückschritt"],
  ["einiger nicht bedeutenden Personen, an irgendeinem", "einiger nicht bedeutender Personen an irgendeinem"],
  ["lächerlichen, halb unzukömmlichen, immerhin entstellten Eigenschaften. Eine", "lächerlichen, halb unzukömmlicher, immerhin entstellter Eigenschaften. Eine"],
  ["grimmige Verleumdung! welche umherraste,", "grimmige Verleumdung, welche umherraste,"],
  ["sie selbst zu Gegenstande der Schilderung, des Unwillens und des Spot zu machen", "sie selbst zum Gegenstande der Schilderung, des Unwillens und des Spottes zu machen"],
  ["ein armer Unbekannt vernichtet, daß", "ein armer Unbekannter vernichtet, daß"],
  ["nicht allzu übel nehme.", "nicht allzu übelnehme."],
  ["und was, in einer", "und was in einer"],
  ["vor der lacheden und stets", "vor der lachenden und stets"],
  ["wirrer Lärm gegenseitige Vorwürfe und", "wirrer Lärm gegenseitiger Vorwürfe und"],
  ["in eine: so künstlichen", "in einer so künstlichen"],
  ["lauter und drohende, wurde", "lauter und drohender wurde"],
  ["sich und letzten sich in", "sich und setzten sich in"],
  ["wie nach, einem geistlichen", "wie nach einem geistlichen"],
  ["im Grundsatz beschossen und sodann", "im Grundsatz beschlossen und sodann"],
  ["Tröpflein fette, Öles", "Tröpflein fetten Öles"],
  ["übernehmen und dem alten", "übernehmen und zu dem alten"],
  ["war, rechtliche Leu die noch", "war, rechtliche Leute, die noch"],
  ["dunkel als heil und seltsam", "dunkel als hell und seltsam"],
  ["für welchen die prächtige Tapetenwerk", "für welchen dieses prächtige Tapetenwerk"],
  ["in ihrer kalben Höhe umbogen", "in ihrer halben Höhe umbogen"],
  ["dazwischengetreten wären. Vor erst war sein", "dazwischengetreten wären. Vorerst war sein"],
  ["Anschauungen von de Sache hegte.", "Anschauungen von der Sache hegte."],
  ["fest zu stellen schien, mit", "fest zu stehen schien, mit"],
  ["Hausordnung schien er starrt zu sein.", "Hausordnung schien erstarrt zu sein."],
  ["kummervoll aufgezogen, nach dem sie tagelang", "kummervoll aufgezogen, nachdem sie tagelang"],
  ["ein Lichtlein an andern anzündet,", "ein Lichtlein am andern anzündet,"],
  ["Zeitvertreib und da Spiel von", "Zeitvertreib und das Spiel von"],
  ["gerettet und all Schulden bezahlt sein werden, nicht eines Talers Wert mehr in Besitze der", "gerettet und alle Schulden bezahlt sein werden, nicht eines Talers Wert mehr im Besitze der"],
  ["und sagten, da könnten und", "und sagten, das könnten und"],
  ["eine Liebhaberei aus zugeben.", "eine Liebhaberei auszugeben."],
  ["auch die Vorstecherschaft und der", "auch die Vorsteherschaft und der"],
  ["allerlei feine weiblich Handarbeit, um", "allerlei feine weibliche Handarbeit, um"],
  ["Stolze zuerst da gegen angekämpft; doch", "Stolze zuerst dagegen angekämpft; doch"],
  ["sie nicht, ihm auszuführen, und", "sie nicht, ihn auszuführen, und"],
  ["eines Sterbenden zu rückgekehrt sei und", "eines Sterbenden zurückgekehrt sei und"],
  ["und aufstand, schier er ihr", "und aufstand, schien er ihr"],
  ["Vermögenssummen dort verwende werden; ich", "Vermögenssummen dort verwendet werden; ich"],
  ["eigenen Herzens, seit Jahren", "eigenen Herzens seit Jahren"],
  ["daß ich, wem ich nicht", "daß ich, wenn ich nicht"],
  ["Halbwahrheit und de Doppelsinns meiner", "Halbwahrheit und des Doppelsinns meiner"],
  ["mir des Handwerk wegen unmöglich,", "mir des Handwerks wegen unmöglich,"],
  ["mit der laute Gewaltsamkeit und", "mit der lauten Gewaltsamkeit und"],
  ["und meinen faden scheinigen Reformatorenrock an", "und meinen fadenscheinigen Reformatorenrock an"],
  ["Rat und Bei stand zu holen,", "Rat und Beistand zu holen,"],
  ["von einem Sterbetette hinweggewiesen worden!", "von einem Sterbebette hinweggewiesen worden!"],
  ["Tabernakel sei, währen, sie", "Tabernakel sei, während sie"],
  ["um die nächst Stunde zuzubringen und auszufüllen, ein Strickzeug und setzt sich damit", "um die nächste Stunde zuzubringen und auszufüllen, ein Strickzeug und setzte sich damit"],
  ["einen kurzen rote Rock und", "einen kurzen roten Rock und"],
  ["kaum mehr stehe, konnte,", "kaum mehr stehen konnte,"],
  ["und sie labt sich vergnüglich", "und sie labte sich vergnüglich"],
  ["sie in den blauen Schatten", "sie in dem blauen Schatten"],
  ["im Rufe ein ganz eigentümlichen", "im Rufe einer ganz eigentümlichen"],
  ["Urchristen der erste Zeiten geben.", "Urchristen der ersten Zeit Zeiten geben."],
  ["empfunden, war, verschiedenen Malen", "empfunden, war, zu verschiedenen Malen"],
  ["Glaubens zu erforscht und ihrer", "Glaubens zu erforschen und ihrer"],
  // Das verlorne Lachen, Viertes Kapitel
  ["sich zum Wanden denn sie", "sich zum Wandern; denn sie"],
  ["also daß; sie sich", "also daß sie sich"],
  ["Sie lehrten reine ursprüngliche", "Sie lehrten das reine ursprüngliche"],
  ["des verheißenen Weltgericht das bald", "des verheißenen Weltgerichtes das bald"],
  ["Seelen, aus natürlich Kopfhängern, aus schwachen Hochmütigen, welche selbst ihrem geringen Orte einen Standpunkt suchten, von welch aus sie besser sein konnten als der Nachbar, aus guten Herz die ihre", "Seelen, aus natürlichen Kopfhängern, aus schwachen Hochmütigen, welche selbst an ihrem geringen Orte einen Standpunkt suchten, von welchem aus sie besser sein konnten als der Nachbar, aus guten Herzen die ihre"],
  ["Schoße in de Armen haltend, und lauschte aufmerksam auf jedes Wort, da gesprochen wurde. Verschiedene Prediger standen auf, welch neben der", "Schoße in den Armen haltend, und lauschte aufmerksam auf jedes Wort, das gesprochen wurde. Verschiedene Prediger standen auf, welche neben der"],
  ["angesehenen Mitgliede derselbe heran, eigentümlich", "angesehenen Mitgliede derselben heran, eigentümlich"],
  ["Art die verschiedenste Pflanzen wachsen.", "Art die verschiedensten Pflanzen wachsen."],
  ["sie zu wisse glaubten, daß", "sie zu wissen glaubten, daß"],
  ["Zinsen davon gönnen. Die Hochfahrenden waren eben stets in Geldsache gedrückt und", "Zinsen davon zu gönnen. Die Hochfahrenden waren eben stets in Geldsachen gedrückt und"],
  ["Gläubiger der hoch fahrenden ungerechten Verwandten,", "Gläubiger der hochfahrenden ungerechten Verwandten,"],
  ["Leiden zu werde, ohne", "Leiden zu werden, ohne"],
  ["nach hinten ziehe, müssen,", "nach hinten ziehen müssen,"],
  ["der Verleumdung, welch man das", "der Verleumdung, welche man das"],
  ["Straße und scheuert mürrisch ein", "Straße und scheuerte mürrisch ein"],
  ["habe, also da Attila mit", "habe, also daß Attila mit"],
  ["schwärzlichen Weltlust; kommen ließ, wie", "schwärzlichen Weltlust; zukommen ließ, wie"],
  ["Brot, um dem armen", "Brot, um es dem armen"],
  ["wird, wenn wieder an", "wird, wenn sie wieder an"],
  ["damit stampfe!« widerte die Tochter", "damit stampfe!« erwiderte die Tochter"],
  ["gut wisse sie und", "gut wisse wie sie und"],
  ["mit einer hastig Trockenheit, eintönig", "mit einer hastigen Trockenheit, eintönig"],
  ["weicher und mild nirgends die", "weicher und milder nirgends die"],
  ["sie selbst n ihrem übrigen", "sie selbst mit ihrem übrigen"],
  ["in Hinsicht a das bei", "in Hinsicht auf das bei"],
  ["sie mit ihr besonderen Einrichtung", "sie mit ihrer besonderen Einrichtung"],
  ["sie die Nahrang aus den", "sie die Nahrung aus den"],
  ["und suchte sich; besinnen,", "und suchte sich zu besinnen,"],
  ["Schrei, wie wer einer Katze", "Schrei, wie wenn einer Katze"],
  ["und Anschuldigungen verfahr sei. Da", "und Anschuldigungen verfahren sei. Da"],
  ["aber ein arm böser mißlungener Schwerenöter, der letztere ein unerträglich Rechttuer sei,", "aber ein armer böser mißlungener Schwerenöter, der letztere ein unerträglicher Rechttuer sei,"],
  ["die Oberfläche Dinge herum,", "die Oberfläche der Dinge herum,"],
  ["Hungertuch nagen! Das wird ein", "Hungertuch nagen! Der wird ein"],
  ["Unholdin, die ihm plötzlich mit", "Unholdin, die ihn plötzlich mit"],
  ["in die Man nehmen! Man kennt dich schon! Man kennt dich schon! erzschlechter Kerl!«", "in die Mache nehmen! Man kennt dich schon! Man kennt dich schon! du erzschlechter Kerl!«"],
  ["und dem ungeheuerlich Gesicht, das", "und dem ungeheuerlichen Gesicht, das"],
  ["Gottes, wobei ihn zweifelhaft erschien, ob die begonnene Glaubenslehre ihr Fortgang haben", "Gottes, wobei ihnen zweifelhaft erschien, ob die begonnene Glaubenslehre ihren Fortgang haben"],
  ["einem Höheren a heim und schwiegen", "einem Höheren anheim und schwiegen"],
  ["zurückzuziehen drohte. Alle sie kehrte", "zurückzuziehen drohte. Allein sie kehrte"],
  ["als der letz Ton mit", "als der letzte Ton mit"],
  ["sich am, Rande einer", "sich am Rande einer"],
  ["oder nicht komme werden. Guten", "oder nicht kommen werden. Guten"],
  ["Gericht, das jede ereilt!«", "Gericht, das jeden ereilt!«"],
  ["in ein weltliche! Geschäft", "in ein weltliches Geschäft"],
  ["er sich viel geriebene, und", "er sich viel geriebener und"],
];

/** The collection as books { title, sections } (readKeyed), one for each volume, with the errata and typography made. */
export function readSeldwyla(teis) {
  if (teis.length !== STORIES.length) throw new Error(`${ID}: ${teis.length} texts, not ${STORIES.length}`);
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const text = (t) => keyedTypography(made.apply(t), counts);
  const events = STORIES.flatMap((story, k) => keyedEvents(teis[k], { what: `${ID}: ${story.uri}`, year: 1961 }).map((event) => ({ ...event, story })));
  const opened = new Map(STORIES.map((story) => [story, 0]));
  const sections = readKeyed(events, {
    what: ID,
    section: (event) => {
      const heads = event.story.heads;
      const k = opened.get(event.story);
      if (k >= heads.length || JSON.stringify(heads[k][0]) !== JSON.stringify(event.heads)) {
        throw new Error(`${ID}: ${event.story.uri}: the headings ${JSON.stringify(event.heads)}, not ${JSON.stringify(heads[k]?.[0])}`);
      }
      opened.set(event.story, k + 1);
      return heads[k][1] === null ? null : { key: `${event.story.uri} ${k}`, label: heads[k][1], book: event.story.book };
    },
    text,
    breaks: BREAKS,
    lines: LINES,
    joins: JOINS,
  });
  made.check();
  checkCounts(counts, EXPECTED, ID);
  for (const story of STORIES) if (opened.get(story) !== story.heads.length) throw new Error(`${ID}: ${story.uri}: not every heading found`);
  const bookOf = (key) => STORIES.find((story) => key.startsWith(`${story.uri} `)).book;
  return VOLUMES.map((title) => ({ title, sections: sections.filter((section) => bookOf(section.key) === title) }));
}

/** The last texts read, and their books (readSeldwyla reads all ten for each of the two books). */
let lastRead = null;
const readOnce = (teis) => {
  if (!lastRead || lastRead.teis.some((tei, k) => tei !== teis[k])) lastRead = { teis, books: readSeldwyla(teis) };
  return lastRead.books;
};

export default {
  id: ID,
  title: "Die Leute von Seldwyla",
  englishTitle: "The People of Seldwyla",
  language: "de",
  author: "Gottfried Keller",
  // A collection of stories sits with the series, as Bunte Steine and Ein Hungerkünstler do.
  category: "series-canons",
  yearLabel: "1856–1874",
  description:
    "Zehn Erzählungen aus der erfundenen Schweizer Kleinstadt Seldwyla, deren Bürger mehr Schulden als Fleiß haben, darunter Romeo und Julia auf dem Dorfe, Kleider machen Leute und Die drei gerechten Kammacher, mit Kellers Einleitungen zu beiden Bänden.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:qsth.0" },
  books: VOLUMES.map((title, k) => ({
    title,
    load: () => Promise.all(STORIES.map((story) => textgridData(story.uri, { sha256: story.sha256 }))),
    units: (teis, helpers) => {
      const units = keyedUnits(readOnce(teis)[k].sections, helpers, { what: `${ID}: ${title}`, abbreviations: ABBREVIATIONS });
      console.log(`${ID}: ${title}: ${units.length} passages`);
      return units;
    },
  })),
};

// Wilhelm Meisters Wanderjahre oder die Entsagenden, Johann Wolfgang von Goethe (1749–1832): the novel in the three
// books of its second, final version, first printed in Goethe's Werke, Vollständige Ausgabe letzter Hand, Bände 21–23
// (Stuttgart und Tübingen: Cotta, 1829), as the Hamburger Ausgabe prints it. The first version, one shorter "Erster
// Theil" (Cotta, 1821), is another text and not this one.
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed texts, fetched once from TextGrid's public
// tgcrud endpoint and pinned by SHA-256 (scripts/works/de/_textgrid.mjs): the novel, "Wilhelm Meisters Wanderjahre"
// (textgrid:11h9j.0), keyed from Goethes Werke, Hamburger Ausgabe in 14 Bänden, textkritisch durchgesehen und mit
// Anmerkungen versehen von Erich Trunz, Band 8, Hamburg: Christian Wegener, 1948 ff. (a mixed printing of 1959 and
// 1960); and the two poems Goethe set at the ends of the second and the third book, "Vermächtnis" (textgrid:11gv7.0)
// and "Im ernsten Beinhaus war's" (textgrid:11h47.0), which the Hamburger Ausgabe prints among the poems, not in the
// novel, keyed from Johann Wolfgang von Goethe, Berliner Ausgabe, herausgegeben von Siegfried Seidel, Poetische Werke,
// Berlin: Aufbau, 1960 ff. Both are editions of the author's text published before 2002, which the German works may
// take (editionCheck); TextGrid's markup is CC BY 3.0 DE, credited (`credit`), the texts themselves in the public
// domain.
//
// Edition, and why: the 1829 text is both Goethe's final text and the famous one, the whole novel with its novellas,
// the "Betrachtungen im Sinne der Wanderer" and "Aus Makariens Archiv". Its old printings are in Fraktur, and no
// proofread transcription of one exists, so the modern printing is the source. The Hamburger Ausgabe prints Goethe's
// words in the spelling of its day ("Tür", "tun", "Ägypten", "Kapitel"), keeps his forms ("Eilftes", "funfzig",
// "hievon"), punctuates as its day did and sets the dialogue in guillemets, which the 1829 print sets in places with
// „…“ and mostly without marks. Its text is not that of every copy of the 1829 print: it reads otherwise than the
// MDZ's copy in places ("prächtig und schön von außen", as the Weimar edition reads, where the copy has "tüchtig";
// "eine gewisse Einwirkung", as the Insel edition reads, where it has "große"). All that is the edition's, and stays.
//
// Measurement: the keyed text was collated word by word, and mark by mark, with three other readings, used only to
// find the places where they differ: Gutenberg's #2409–2411 (a keying of a modern edition, from Projekt Gutenberg-DE);
// the Insel edition of 1982, which TextGrid's Kolimo corpus holds keyed (textgrid:4jskt.0) and which mostly reads as
// Gutenberg's text does; and the MDZ's OCR of the Ausgabe letzter Hand (Bände 21–23; digitale-sammlungen.de
// bsb10713376–bsb10713378). Every place where the keyed text read otherwise than the others was judged, a word in
// doubt read on the page images of the 1829 print and in the OCR of the Weimar edition (I/24 and I/25,1, archive.org
// werkegoeth24goetuoft, pt01werkegoeth25goetuoft), whose text the Hamburger Ausgabe follows. The last eighty pages of
// Band 23 were read against the two modern keyings and the page images alone: the MDZ's server would not give their
// OCR at the time. ERRATA puts right the keyed text's slips found so, in the edition's spelling, 109 in about 147,000
// words (0.7 in 1,000): words broken by a space where the edition breaks them at a line's end ("Augen blick", "mei
// nem", "Bedeuten des"); a stray "so" the keying sets into a sentence ten times ("ein sauber gefaßter so Brunnen");
// letters misread ("niemenden", "Einritt", "vernichtet" for "verrichtet", "machte" for "möchte", "schreib", "fahr");
// and 42 marks, where the old print and the modern keyings agree and the sentence needs the mark or bears none (a
// comma left out, "er sich befand die Trümmer"; one set in, "so drückte sich, das alles"; a semicolon or full stop
// read as a comma or a colon). A difference the old print shares and that reads as the edition's (a form, a word
// order, a comma modern usage sets) stays. Pages read whole against the page images after the errata (Band 23, pp.
// 210, 222, 285–286) showed no departure but the edition's own readings.
//
// Cleaning (keyedTypography): the keyed text's straight apostrophe as the curved one (’), its dash, keyed as an en
// dash, as the long dash (—) the old printings set, as the German works set it, and the space it leaves out after the
// hyphen of a word whose other half follows "und" ("Lust-und Spielplatz", where it sets "Hin- und Widerreden"
// elsewhere). The edition's guillemets (»…«, ›…‹ inside them) stay, as printed.
//
// Left out: the title ("Wilhelm Meisters Wanderjahre oder Die Entsagenden") and Directmedia's lines on the novel, which
// _textgrid.mjs drops; the poems' titles as the Berliner Ausgabe gives them in brackets ("[Im ernsten Beinhaus
// war's]"), since the 1829 print sets the second poem untitled.
//
// Sections: the chapters of the three books as the edition heads them, "Erstes Buch, Erstes Kapitel" to "Drittes
// Buch, Achtzehntes Kapitel", and the two collections of sayings that close the second and the third book, "Zweites
// Buch, Betrachtungen im Sinne der Wanderer" and "Drittes Buch, Aus Makariens Archiv", each with the poem the 1829
// print sets after it. The headings the edition sets inside a chapter (the title under a chapter's number, "Die
// Flucht nach Ägypten"; the novellas, "Die pilgernde Törin", "Der Mann von funfzig Jahren", "Die neue Melusine";
// the letters, "Lenardo an die Tante", "Nachschrift"; "Lenardos Tagebuch", "Zwischenrede") are lines of their own at
// the head of the text they open, and the dates of Lenardo's diary and of a letter ("Montag, den 15.", "Morgens."),
// which the edition sets to the right, lines at the head of their entry. A heading inside a chapter opens a piece the
// edition sets apart: the passage it opens starts after a hard break (`breakBefore`), which no merge crosses.
//
// Passages: each chapter grouped piece by piece with guillemetUnits (der-untertan.mjs: groupBlocks, which cuts a
// sentence longer than a card at its clauses, keeps a line of verse whole, joins a fragment too short for a passage
// to a neighbour, closes and reopens a quotation a passage cuts, a ›…‹ inside one too, and reads every passage back
// against the text, so that nothing is left out). The songs and poems are verse, each line on a line of its own, a
// blank line between two stanzas. The abbreviations the novel uses ("St. Joseph", "Ew.", "z. B.", "d. h.", "u. s. w.",
// "Professor N. zu N.") are the language's own (scripts/lib/chunker.mjs), and no passage ends on one.

import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";
import { guillemetUnits } from "./der-untertan.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";

const ID = "wilhelm-meisters-wanderjahre";
const TITLE = "Wilhelm Meisters Wanderjahre";

/** The keyed text of the novel in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:11h9j.0", sha256: "62b7b15dc0bbac16083e5a27a8dc026a27314265a6f8a1f351bf473f319f1bf0" };
/**
 * The two poems the 1829 print sets at the ends of the second and third books, after the section named `after`, in
 * the Berliner Ausgabe's text: its title for the first, none for the second (see the header), the line the keyed text
 * breaks in the wrong place, [as keyed, as printed], read on the page image of the 1829 print (Band 22, p. 261), and
 * the line the print sets under the second (`close`).
 */
export const POEMS = [
  {
    uri: "textgrid:11gv7.0",
    sha256: "f3224b1fce60cd3353d9c3988919510c3bb4c13078d1c5ace64ea7db9ad81219",
    after: "Zweites Buch, Betrachtungen im Sinne der Wanderer",
    title: "Vermächtnis",
    lines: [[["Das alte Wahre, faß es an! Verdank es,", "Erdensohn, dem Weisen,"], ["Das alte Wahre, faß es an!", "Verdank es, Erdensohn, dem Weisen,"]]],
  },
  {
    uri: "textgrid:11h47.0",
    sha256: "8295098a9ad1bf0216c62ce9d647a537cb2d1685730375b2eb44ebc271f5cdfa",
    after: "Drittes Buch, Aus Makariens Archiv",
    title: null,
    lines: [],
    // The line the 1829 print sets under the poem, the novel's last (Band 23, p. 286), which neither keyed text has.
    close: "(Ist fortzusetzen.)",
  },
];

/** The books as the edition heads them, which its divisions name. */
const BOOKS = ["Erstes Buch", "Zweites Buch", "Drittes Buch"];
/** The collections of sayings that close the second and third books: sections of their own, not a chapter's part. */
const SAYINGS = ["Betrachtungen im Sinne der Wanderer", "Aus Makariens Archiv"];

/**
 * Errata, [as keyed, as printed, how many times (1 if not given)], where the 1829 print and the modern keyings read
 * otherwise than the keyed text and its reading is a slip (see the header), in the edition's spelling.
 */
export const ERRATA = [
  // Erstes Buch.
  ["einen Augen blick stillhielten", "einen Augenblick stillhielten"],
  ["zu ihr hinab schwimmen", "zu ihr hinabschwimmen"],
  ["neben mei nem Heiligen", "neben meinem Heiligen"],
  ["mit niemenden darüber", "mit niemanden darüber"],
  ["bis zu ihm ge kommen sind", "bis zu ihm gekommen sind"],
  ["an den Mauern sei nes Parks", "an den Mauern seines Parks"],
  ["ein sauber gefaßter so Brunnen", "ein sauber gefaßter Brunnen"],
  ["»Dies klärt mich so auf!", "»Dies klärt mich auf!"],
  ["Leidenschaften Entwürfe so schmiedet", "Leidenschaften Entwürfe schmiedet"],
  ["immer Bedeuten des tun", "immer Bedeutendes tun"],
  ["»Ich machte vieles gern vergessen", "»Ich möchte vieles gern vergessen"],
  ["mein Kopfweh nicht an meldete", "mein Kopfweh nicht anmeldete"],
  ["Der Vater so unseres Herrn", "Der Vater unseres Herrn"],
  ["hier wer den die hochzeitlichen Tänze", "hier werden die hochzeitlichen Tänze"],
  ["zum ersten mal in solchem Falle", "zum erstenmal in solchem Falle"],
  ["meinen Wunsch er füllt zu sehen", "meinen Wunsch erfüllt zu sehen"],
  ["bei dem traurigen An sehn desselben", "bei dem traurigen Ansehn desselben"],
  // Zweites Buch.
  ["beim ersten Einritt gewahrten", "beim ersten Eintritt gewahrten"],
  ["Wilhelm vergnügte sich so an dieser", "Wilhelm vergnügte sich an dieser"],
  ["was Gott und Natur hervor gebracht haben", "was Gott und Natur hervorgebracht haben"],
  ["»Ich bin neu gierig", "»Ich bin neugierig"],
  ["ich muß zu mich nun schon", "ich muß mich nun schon"],
  ["sie an zuführen", "sie anzuführen"],
  ["sich erweitern den Aussichten", "sich erweiternden Aussichten"],
  ["einer fabelhaftfurchtbaren Drachenbrut", "einer fabelhaft-furchtbaren Drachenbrut"],
  ["umgab sie über all.", "umgab sie überall."],
  ["um desto einschmeicheln der vernehmen", "um desto einschmeichelnder vernehmen"],
  ["ein lustig-bequemgefälliges Schiff", "ein lustig-bequem-gefälliges Schiff"],
  ["die mehr besonnene Freundin so hinter", "die mehr besonnene Freundin hinter"],
  ["durch die erste Hand vernichtet werden", "durch die erste Hand verrichtet werden"],
  ["damit ein Glied dem an dern aus dem Wege", "damit ein Glied dem andern aus dem Wege"],
  ["sorgfältig je doch, sie nicht", "sorgfältig jedoch, sie nicht"],
  ["von allen Seiten nach folgender Herz", "von allen Seiten nachfolgender Herz"],
  ["zuletzt folgen dermaßen anzureden", "zuletzt folgendermaßen anzureden"],
  ["in die Augen hin einbohrte", "in die Augen hineinbohrte"],
  ["Kinder hatten so die Begriffe", "Kinder hatten die Begriffe"],
  ["selbst schöne Vorzüge wer den verdunkelt", "selbst schöne Vorzüge werden verdunkelt"],
  ["Man muß bedenken, da unter den Menschen", "Man muß bedenken, daß unter den Menschen"],
  ["mit dem Gegen stand innigst", "mit dem Gegenstand innigst"],
  // Drittes Buch.
  ["das Kleid wird fort geschickt", "das Kleid wird fortgeschickt"],
  ["äußern und innern Glieder des Men schen", "äußern und innern Glieder des Menschen"],
  ["Der Entschluß war baldge faßt", "Der Entschluß war bald gefaßt"],
  ["hätten er zittern mögen", "hätten erzittern mögen"],
  ["in der Zwischenzeit zu er öffnen imstande", "in der Zwischenzeit zu eröffnen imstande"],
  ["meine Schöne sich wie der zeigen würde", "meine Schöne sich wieder zeigen würde"],
  ["ich schwur ihr zu letzt", "ich schwur ihr zuletzt"],
  ["ganz treuherzig vor brachte", "ganz treuherzig vorbrachte"],
  ["aus dem Kammerin den Chorton", "aus dem Kammer- in den Chorton"],
  ["wodurch die Men schen so gequält", "wodurch die Menschen so gequält"],
  ["heitern Sinne miteinander einan der sich fortbewegend", "heitern Sinne miteinander sich fortbewegend"],
  ["in einem Augen blick den tollsten Plan", "in einem Augenblick den tollsten Plan"],
  ["»als ob er so nicht mit sich spaßen lasse", "»als ob er nicht mit sich spaßen lasse"],
  ["niemand in den Sinn ge kommen wäre", "niemand in den Sinn gekommen wäre"],
  ["die Mitwandern den zu überschreiten", "die Mitwandernden zu überschreiten"],
  ["sich immer beweglich er halten", "sich immer beweglich erhalten"],
  ["meiner Sendung zu über zeugen", "meiner Sendung zu überzeugen"],
  ["verspricht heilig, um so neun Uhr", "verspricht heilig, um neun Uhr"],
  ["so setzt hier das Einfach begrenzte", "so setzt hier das Einfachbegrenzte"],
  ["den ich ihm schreib, rief mir", "den ich ihm schrieb, rief mir"],
  ["heute abend, wenn 's Glück gut ist", "heute abend, wenn's Glück gut ist"],
  ["Sie fahr fort: »Es ist gewöhnlich", "Sie fuhr fort: »Es ist gewöhnlich"],
  ["Frauen sehr gut auf genommen", "Frauen sehr gut aufgenommen"],
  ["daß die Schö ne-Gute", "daß die Schöne-Gute"],
  ["wieder zum Tor hinaus stürzte", "wieder zum Tor hinausstürzte"],
  ["wie Kastor und so Pollux", "wie Kastor und Pollux"],
  ["ganze Nationen immer wie der zum Angebornen", "ganze Nationen immer wieder zum Angebornen"],
  ["wenn wir zu fällig an einem vorbeigehen", "wenn wir zufällig an einem vorbeigehen"],
  // Marks: a comma the keying leaves out or sets in, a semicolon or full stop it reads as a comma or colon.
  ["er sich befand die Trümmer und", "er sich befand, die Trümmer und"],
  ["so drückte sich, das alles nur", "so drückte sich das alles nur"],
  ["das Schwanken immerfort bis Fitz endlich", "das Schwanken immerfort, bis Fitz endlich"],
  ["tröstlich belehrenden Worte welche die Absicht", "tröstlich belehrenden Worte, welche die Absicht"],
  ["Engländerin hält, ich, aber halte mich", "Engländerin hält, ich aber halte mich"],
  ["Gesundheit zu gefallen durch die Güte", "Gesundheit zu gefallen, durch die Güte"],
  ["blank gereinigten Kasserollen Schüsseln und Teller", "blank gereinigten Kasserollen, Schüsseln und Teller"],
  ["verwirrt werden können wäre ihm Juliette", "verwirrt werden können, wäre ihm Juliette"],
  ["dieser Raum bestimmt: hier", "dieser Raum bestimmt; hier"],
  ["gewissenhafteste Ausübung befreien und was gar", "gewissenhafteste Ausübung befreien, und was gar"],
  ["Seite zu sitzen: Unbewußt ließ er", "Seite zu sitzen. Unbewußt ließ er"],
  ["über den Mantelsack um alles recht", "über den Mantelsack, um alles recht"],
  ["er selbst mundiert ein anderes, wovon", "er selbst mundiert, ein anderes, wovon"],
  ["neben dem Oberamtmann beide stattlich angezogen", "neben dem Oberamtmann, beide stattlich angezogen"],
  ["mit einem Blick der ihm trübe", "mit einem Blick, der ihm trübe"],
  ["machte eine Wendung daß er zu", "machte eine Wendung, daß er zu"],
  ["sie sein sollte verbindet sich mit", "sie sein sollte, verbindet sich mit"],
  ["er einen Augenblick dann rief er", "er einen Augenblick, dann rief er"],
  ["Anblick leuchtete sanft, ich war im", "Anblick leuchtete sanft; ich war im"],
  ["auch das einzelne wovon die Rede", "auch das einzelne, wovon die Rede"],
  ["Nachsatz meines Vortrags wie manchmal in", "Nachsatz meines Vortrags, wie manchmal in"],
  ["Eindruck auf mich, ich habe nur", "Eindruck auf mich; ich habe nur"],
  ["in dem wunderlichsten Zustande eben als wenn", "in dem wunderlichsten Zustande, eben als wenn"],
  ["Eh es hinabgeht schauen Sie noch", "Eh es hinabgeht, schauen Sie noch"],
  ["den verfallenen Altar suchen« –", "den verfallenen Altar suchen.« –"],
  ["diese große Vorzüge wovon ich nur", "diese große Vorzüge, wovon ich nur"],
  ["die Rede ist ein angebornes Talent", "die Rede ist, ein angebornes Talent"],
  ["Tochter einer Oberhofmeisterin bei Hof erzogen", "Tochter einer Oberhofmeisterin, bei Hof erzogen"],
  ["schlecht verbarg und immerfort nach der", "schlecht verbarg und, immerfort nach der"],
  ["schildern, aus Furcht hier möchte uns", "schildern, aus Furcht, hier möchte uns"],
  ["glücklich ab, die, Wöchnerin ward besucht", "glücklich ab, die Wöchnerin ward besucht"],
  ["rief er aus »daß sich eine", "rief er aus, »daß sich eine"],
  ["die Freunde beobachtend gar wohl bemerken", "die Freunde beobachtend, gar wohl bemerken"],
  ["zu benutzen, und ohne Hintansetzung eignen", "zu benutzen, und, ohne Hintansetzung eignen"],
  ["sich zufällig begegnete einander treulich ausweichen", "sich zufällig begegnete, einander treulich ausweichen"],
  ["seine Arbeit zusammen sie schifften beide", "seine Arbeit zusammen, sie schifften beide"],
  ["mich in Verdacht daß ich eine", "mich in Verdacht, daß ich eine"],
  ["laß mich daher den Entfernten, nur", "laß mich daher, den Entfernten, nur"],
  ["befestigen sei, und, es gelang mir", "befestigen sei, und es gelang mir"],
  ["los, die Kluft die uns trennt", "los, die Kluft, die uns trennt"],
  ["Verstand; ich bedrohte ich schalt ihn", "Verstand; ich bedrohte, ich schalt ihn"],
  ["zu tun, als, eine halbe Stunde", "zu tun, als eine halbe Stunde"],
];

/** U+E050 (private use): where a line set apart (a heading, a date) is joined to the block after it, while grouped. */
const LINE = "\uE050";
/** U+E051 (private use): marks a paragraph the edition sets to the right (a date) while the TEI is read. */
const RIGHT = "\uE051";
/**
 * U+E052 (private use): marks a paragraph the edition centres while the TEI is read: a line over a verse ("Zu
 * Deutsch:"), or one line of an inscription the edition centres line by line (the two slates of Hersilie's letter,
 * "»Felix / liebt / Hersilien. / Der Stallmeister / kommt bald.«"), which is verse, a line for each line.
 */
const CENTRED = "\uE052";
/** A scene break: a heading inside a chapter opens a piece the edition sets apart. */
const BREAK = Symbol("break");

/**
 * The TEI with the keyed text's layout made structure: a centred paragraph between "head_start" and "head_end"
 * milestones (a chapter's title under its number, "Sankt Joseph der Zweite") is the heading it is, and a paragraph set
 * to the right (RIGHT) or centred (CENTRED) is marked. Throws unless the counts are those of the pinned file.
 */
export function structured(tei) {
  let heads = 0;
  let right = 0;
  let centred = 0;
  const out = tei
    .replace(/<milestone unit="head_start"\/>\s*<p rend="zenoPC"[^>]*>([\s\S]*?)<\/p>\s*<milestone unit="head_end"\/>/g, (_, text) => {
      heads++;
      return `<head>${text}</head>`;
    })
    .replace(/<p rend="zenoPR"([^>]*)>/g, (_, attrs) => {
      right++;
      return `<p${attrs}>${RIGHT}`;
    })
    .replace(/<p rend="zenoPC"([^>]*)>/g, (_, attrs) => {
      centred++;
      return `<p${attrs}>${CENTRED}`;
    });
  if (heads !== 11 || right !== 8 || centred !== 11) {
    throw new Error(`${ID}: ${heads} centred headings, ${right} right-set and ${centred} centred paragraphs, not 11, 8 and 11`);
  }
  return out;
}

/**
 * Directmedia's keyed typography of Goethe's texts as the German works set it, each change counted in `counts`: the
 * straight apostrophe as the curved one (`apostrophes`); the dash, which the keying sets as an en dash, as the long
 * dash (—) the old printings set (`dashes`; the texts have no dash between figures); and the space the keying leaves
 * out after the hyphen of a word whose other half follows "und" or "oder" ("Lust-und Spielplatz": `hyphens`), as the
 * edition sets it elsewhere ("Hin- und Widerreden"). Shared with egmont.mjs and reineke-fuchs.mjs.
 */
export function keyedTypography(text, counts) {
  const count = (key) => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  return text
    .replace(/'/g, () => (count("apostrophes"), "’"))
    .replace(/–/g, () => (count("dashes"), "—"))
    .replace(/(?<=\p{L})-(?=(?:und|oder) )/gu, () => (count("hyphens"), "- "));
}

/** Throws unless `counts` (keyedTypography's) are `expected`, so that a changed text is read again before it is set. */
export function checkCounts(counts, expected, what) {
  const keys = [...new Set([...Object.keys(counts), ...Object.keys(expected)])];
  if (keys.some((key) => (counts[key] ?? 0) !== (expected[key] ?? 0))) {
    throw new Error(`${what}: the typography made ${JSON.stringify(counts)}, not ${JSON.stringify(expected)}`);
  }
}

/** How often keyedTypography sets each mark in the novel and its two poems (see the header). */
export const TYPOGRAPHY = { apostrophes: 341, dashes: 286, hyphens: 13 };

/**
 * The novel's sections [{ label, paragraphs }] in reading order: each paragraph { kind: "prose" | "verse" | "line",
 * text } or BREAK (see the header), the poems after the sayings they close.
 */
export function novelSections(tei, poems) {
  const doc = textgridDocument(structured(tei));
  const check = editionCheck(doc.edition);
  if (!check.passes || !/Hamburger Ausgabe/.test(doc.edition.title)) throw new Error(`${ID}: the keyed text's printing is ${JSON.stringify(doc.edition)}`);
  const errata = errataFor(ERRATA, ID);
  const counts = {};
  const typography = (text) => keyedTypography(text, counts);
  const read = (text) => typography(errata.apply(text.replace(/\s+/g, " ").trim()));
  const out = [];
  let current = null;
  const open = (label) => {
    if (out.some((section) => section.label === label)) throw new Error(`${ID}: the section "${label}" twice`);
    out.push((current = { label, paragraphs: [] }));
  };
  const lines = (heads) => heads.map((head) => ({ kind: "line", text: read(head) }));
  const walk = (div, book) => {
    const named = new RegExp(`/${TITLE}/(\\S+ Buch)(?:/|$)`).exec(div.n ?? "")?.[1];
    if (named) {
      if (!BOOKS.includes(named)) throw new Error(`${ID}: a book "${named}"`);
      book = named;
    }
    if (div.heads.length) {
      const [first, ...rest] = div.heads.map((head) => head.replace(/\s+/g, " ").trim());
      if (/^\S+ Kapitel$/.test(first) || SAYINGS.includes(first)) {
        if (!book) throw new Error(`${ID}: "${first}" outside the books`);
        open(`${book}, ${first}`);
        current.paragraphs.push(...lines(rest));
      } else if (book) {
        if (!current) throw new Error(`${ID}: a heading "${first}" before the first chapter`);
        if (current.paragraphs.length) current.paragraphs.push(BREAK);
        current.paragraphs.push(...lines([first, ...rest]));
      }
    }
    for (const item of div.items) {
      if (item.kind === "div") {
        walk(item.div, book);
        continue;
      }
      if (!book || !current) throw new Error(`${ID}: text outside the chapters: ${JSON.stringify(item).slice(0, 80)}`);
      if (item.kind === "p") {
        const mark = item.text.trimStart()[0];
        const text = read(item.text.replace(RIGHT, "").replace(CENTRED, ""));
        if (!text) continue;
        const last = current.paragraphs.at(-1);
        // A centred line after another: the next line of an inscription the edition centres line by line.
        if (mark === CENTRED && last?.centred) {
          last.kind = "verse";
          last.text += `\n${text}`;
        } else current.paragraphs.push({ kind: mark === RIGHT || mark === CENTRED ? "line" : "prose", text, ...(mark === CENTRED ? { centred: true } : {}) });
      } else if (item.kind === "lg") current.paragraphs.push({ kind: "verse", text: item.lines.map(read).filter(Boolean).join("\n") });
      else throw new Error(`${ID}: a ${item.kind} block in ${current.label}`);
    }
  };
  for (const div of [].concat(doc.body)) walk(div, null);
  errata.check();
  // The poems, after the sayings that each closes, its stanzas apart.
  for (const [k, poem] of POEMS.entries()) {
    const section = out.find((s) => s.label === poem.after);
    if (!section) throw new Error(`${ID}: no section "${poem.after}" for its poem`);
    const pdoc = textgridDocument(poems[k]);
    if (!editionCheck(pdoc.edition).passes || !/Berliner Ausgabe/.test(pdoc.edition.title)) throw new Error(`${ID}: the poem's printing is ${JSON.stringify(pdoc.edition)}`);
    const stanzas = [];
    const collect = (div) => {
      for (const item of div.items) {
        if (item.kind === "div") collect(item.div);
        else if (item.kind === "lg") stanzas.push(item.lines.map((line) => line.replace(/\s+/g, " ").trim()));
        else throw new Error(`${ID}: a ${item.kind} block in the poem after "${poem.after}"`);
      }
    };
    for (const div of [].concat(pdoc.body)) collect(div);
    for (const [wrong, right] of poem.lines) {
      const at = stanzas.findIndex((lines) => lines.some((line, i) => line === wrong[0] && lines[i + 1] === wrong[1]));
      if (at < 0) throw new Error(`${ID}: the lines "${wrong.join(" / ")}" are not in the poem`);
      const i = stanzas[at].indexOf(wrong[0]);
      stanzas[at].splice(i, 2, ...right);
    }
    // A piece of its own, as the 1829 print sets it after the sayings.
    section.paragraphs.push(BREAK);
    if (poem.title) section.paragraphs.push({ kind: "line", text: poem.title });
    section.paragraphs.push(...stanzas.map((lines) => ({ kind: "verse", text: lines.map(typography).join("\n") })));
    if (poem.close) section.paragraphs.push({ kind: "line", text: poem.close });
  }
  checkCounts(counts, TYPOGRAPHY, ID);
  const labels = out.map((s) => s.label);
  if (labels.length !== 12 + 11 + 18 + 2 || labels[0] !== "Erstes Buch, Erstes Kapitel" || labels.at(-1) !== "Drittes Buch, Aus Makariens Archiv") {
    throw new Error(`${ID}: the sections are ${labels.join(" | ")}`);
  }
  return out;
}

/**
 * A section's paragraphs as its scenes, each a list of groupBlocks blocks ({ text, verse, before }): a scene ends at
 * a BREAK; a line set apart is joined to the block after it (LINE), or to the one before where it closes a scene, so
 * that a passage never ends on it; verse and a line start a line, a stanza after a stanza after a blank line, and the
 * prose after them a line again.
 */
export function scenesOf(paragraphs, what) {
  const scenes = [[]];
  let pending = [];
  for (const paragraph of [...paragraphs, BREAK]) {
    const scene = scenes.at(-1);
    if (paragraph === BREAK || paragraph.kind === "line") {
      if (paragraph !== BREAK) {
        pending.push(paragraph.text);
        continue;
      }
      if (pending.length) {
        if (!scene.length) throw new Error(`${what}: a piece of headings alone: "${pending.join(" / ")}"`);
        scene.at(-1).text += LINE + pending.join(LINE);
        pending = [];
      }
      if (scene.length) scenes.push([]);
      continue;
    }
    const previous = scene.at(-1);
    const verse = paragraph.kind === "verse";
    const before = pending.length || verse || previous?.verse ? (verse && previous?.verse && !pending.length ? "\n\n" : "\n") : " ";
    const text = pending.length ? pending.join(LINE) + LINE + paragraph.text : paragraph.text;
    scene.push({ text, verse, before });
    pending = [];
  }
  return scenes.filter((scene) => scene.length);
}

/** The novel as units { section, text, joinBefore?, opens?, closes?, breakBefore? } (see the header). */
export function novelUnits([tei, ...poems], helpers) {
  const sections = novelSections(tei, poems).map(({ label, paragraphs }) => ({ label, scenes: scenesOf(paragraphs, `${ID}: ${label}`) }));
  const units = guillemetUnits(sections, helpers, { what: ID });
  return units.map((unit) => {
    const text = unit.text.replaceAll(LINE, "\n");
    if (/[\uE000-\uF8FF]/.test(text) || /\n /.test(text)) throw new Error(`${ID}: a passage with a mark left: "${text.slice(0, 80)}"`);
    return { ...unit, text };
  });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Wilhelm Meister's Journeyman Years",
  language: "de",
  author: "Johann Wolfgang von Goethe",
  category: "novels",
  yearLabel: "1821",
  description:
    "Wilhelm Meister wandert mit seinem Sohn Felix nach den Regeln der Entsagenden durchs Gebirge, begegnet Makarie, bringt Felix in die Pädagogische Provinz und wird Wundarzt im Bund der Auswanderer, der Roman in seiner erweiterten Fassung von 1829 mit den eingeschobenen Novellen.",
  credit: { text: "TextGrid Repository", url: `https://textgridrep.org/${TEXTGRID.uri}` },
  books: [
    {
      title: TITLE,
      load: () => Promise.all([TEXTGRID, ...POEMS].map(({ uri, sha256 }) => textgridData(uri, { sha256 }))),
      units: (teis, helpers) => {
        const units = novelUnits(teis, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

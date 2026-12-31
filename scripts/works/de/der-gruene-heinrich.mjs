// Der grüne Heinrich, Gottfried Keller (1819–1890): the novel in its second version, which Keller wrote in 1878–1880 to
// replace the first (Braunschweig: Vieweg, 1854–1855) and had printed by G. J. Göschen, Stuttgart, in four volumes
// (1879–1880), the text he kept in his Gesammelte Werke (Berlin: Wilhelm Hertz, 1889, Bände I–III).
//
// Source: the TextGrid Repository's Digitale Bibliothek, Directmedia's keyed text "Der grüne Heinrich [Zweite Fassung]"
// (textgrid:qt4g.0), fetched once from TextGrid's public tgcrud endpoint and pinned by SHA-256
// (scripts/works/de/_textgrid.mjs). Its header names the printing it was keyed from, Gottfried Keller, Sämtliche Werke
// in acht Bänden, Berlin: Aufbau, 1958–1961 (Band 4 and 5), an edition of the author's text published before 2002,
// which the German works may take (editionCheck); its markup is CC BY 3.0 DE, credited (`credit`), the text itself in
// the public domain. Edition: the second version is Keller's final text of the novel, the one read since; no proofread
// transcription of an old printing of it exists (the 1879–1880 and 1889 printings are in Fraktur), so the modern
// printing is the source. The Aufbau edition prints Keller's words in the spelling of its day ("Tür", "Teil", "tot"),
// keeps his forms ("hievon", "darnach", "sechszehn", "andern", "größern") and his punctuation, and reads in places as
// the 1879–1880 printing does where the later printings differ ("vor allem aus einen bestimmtern Stoff", p. 106 of the
// 1889 edition: "vor allem einen bestimmteren Stoff"); all that is the edition's, and stays.
//
// Measurement: the keyed text was collated word by word, and mark by mark, with three readings of the scans of three
// printings of the second version, each archive.org's OCR of a print in Fraktur, used only to find the places where
// they differ: Bände 1–2 with the Cotta printings of 1902 (dergruneheinrich12kell) and 1908 (bwb_C0-CFA-200) and the
// printing of 1922 (dergruneheinrich0000gott_k8n1); Band 3 with the Hertz printing of 1890
// (dergrneheinrichr0000gott_j0h5), the printing of 1909 (bwb_C0-CFA-201) and the 1922 one; Band 4 with the Hertz
// printing of 1896 (dergrneheinrich03kellgoog), Hesse & Becker's of 1921 (dergrneheinrichv0004gott) and the 1922 one.
// Wherever all three read otherwise than the keyed text, the place was judged, and read on the page images of the 1889
// edition (archive.org gesammeltewerk01kell) or of the printing it was found in where the readings left a doubt. The
// keyed text was made by OCR and corrected, and keeps about one slip in a thousand words that its readers missed:
// letters misread ("grollen" for "großen", "lugend" for "Jugend", "Zens" for "Zeus", "Lichtung" for "Dichtung", "haue"
// for "hatte", "fahr" for "fuhr"), words run together or broken ("wie der", "Kir che", "an haltlose"), a Roman numeral
// lost ("Kaiser Maximilian, in ihm"), a space before a colon where a word dropped out ("zu lesen :"), hyphens left out
// ("drei bis vierfach") and marks the print does not have ("Doch, löste sich", "vor der. Türe"). Each is put right
// (ERRATA), in the edition's spelling, so that the text reads as the print it was keyed from: 279 errata. A difference
// that is a word or a mark of the edition's own, which the old printings set otherwise and which reads well in its
// place ("Neveu" where they have "Neffe", "Bursche" for "Burschen", a word they leave out, a comma), is kept.
// Twenty-four passages drawn at random afterwards, 1,254 words, read against the 1890, 1896 and 1902 printings by their
// OCR and, where it differed, on their page images, showed none of the keyed text's slips.
//
// Cleaning (keyedTypography): the keyed text's straight apostrophe as the curved one (’), as the German works set it,
// its three dots as the ellipsis, its dash, keyed as an en dash, as the long dash (—) the old printings set, and the
// space it leaves out after a hyphen before "und" or "oder" ("Spiel-und Lustleben") set again. The edition's guillemets
// (»…«, ›…‹) stay, as printed.
//
// Left out: Directmedia's lines on the novel ("Entstanden 1878/80. Erstdruck: …") and the edition's page numbers, which
// _textgrid.mjs drops; the author's name and the title over the novel.
//
// Books and sections: one book for each of the four volumes ("Erster Band" … "Vierter Band"), the keyed text's
// divisions; each chapter a section, labelled with its number and title as the print heads it ("Erstes Kapitel, Lob des
// Herkommens"), the keyed text's slips in three titles put right ("Daß Pergamentlein", "Fremde Liebeshandel", "Wiederum
// Faßtnacht": HEADING_ERRATA). The keyed text marks as headings some lines inside a chapter: the salutation of Römer's
// letter and the titles of three couplets of Angelus Silesius; they are lines of the text, each on a line of its own,
// as are the letter's signature, its postscript and the title of the poem "Verlornes Recht, verlornes Glück" (LINES).
// Verse is verse, each line on a line of its own. The novel has no scene breaks inside its chapters.
//
// Passages: grouped by keyedUnits below, which groups with guillemetUnits (der-untertan.mjs: groupBlocks, which cuts a
// sentence longer than a card at its clauses, keeps a line of verse whole, joins a fragment too short for a passage to
// a neighbour, closes and reopens a quotation a passage cuts, a ›…‹ inside one too, and reads every passage back
// against the text, so that nothing is left out). A speech the edition runs on over several paragraphs without opening
// it again is opened where a passage starts inside it.
//
// The reader and the grouping (keyedEvents, keyedTypography, readKeyed, keyedUnits) are shared with
// die-leute-von-seldwyla and juerg-jenatsch, keyed by Directmedia from the same kind of printing.

import { proseBlock, verseBlock } from "../../lib/sources/prose-verse.mjs";
import { editionCheck, textgridData, textgridDocument } from "./_textgrid.mjs";
import { guillemetUnits, withAbbreviations } from "./der-untertan.mjs";
import { errataFor } from "./die-elixiere-des-teufels.mjs";

// ── Shared: Directmedia's keyed texts of modern printings ─────────────────────────────────────────────────────────

/**
 * A keyed text as events in reading order, its front and then its body: { n, heads } for a division's headings and
 * { n, block } for each block (_dta.mjs's teiDocument: a paragraph { kind: "p", text } or a stanza { kind: "lg",
 * lines }), `n` being the path of the nearest work division around it ("/Literatur/M/Keller, Gottfried/Romane/Der
 * grüne Heinrich [Zweite Fassung]/Erster Band/Erstes Kapitel"). Throws unless the header names a printing of `year`
 * that may be the source (editionCheck), or on a block of another kind.
 */
export function keyedEvents(tei, { what, year }) {
  const doc = textgridDocument(tei);
  const check = editionCheck(doc.edition);
  if (!check.passes || doc.edition.year !== year) throw new Error(`${what}: the keyed text's printing is ${JSON.stringify(doc.edition)}`);
  const out = [];
  const walk = (div, n) => {
    const here = div.n ?? n;
    if (div.heads.length) out.push({ n: here, heads: div.heads });
    for (const item of div.items) {
      if (item.kind === "div") walk(item.div, here);
      else if (item.kind === "p" || item.kind === "lg") out.push({ n: here, block: item });
      else throw new Error(`${what}: a block of kind ${item.kind}`);
    }
  };
  walk(doc.front, null);
  walk(doc.body, null);
  return out;
}

/**
 * The keyed text's typography as the German works set it, each change counted in `counts`: its straight apostrophe
 * as the curved one (`apostrophes`), its three dots, set together or spaced (". . ."), as the ellipsis (`dots`), and
 * its dash, which Directmedia keys as an en dash, as the long dash the old printings set (`dashes`; the texts have no
 * dash between figures), and the space it leaves out after the hyphen of a word whose other half follows "und" or
 * "oder" ("Spiel-und Lustleben": `hyphens`).
 */
export function keyedTypography(text, counts) {
  const count = (key) => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  return text
    .replace(/\.\s\.\s\.|\.\.\./g, () => (count("dots"), "…"))
    .replace(/'/g, () => (count("apostrophes"), "’"))
    .replace(/–/g, () => (count("dashes"), "—"))
    .replace(/(?<=\p{L})-(?=(?:und|oder) )/gu, () => (count("hyphens"), "- "));
}

/**
 * The events as sections [{ label, scenes }], each scene a list of blocks for groupBlocks (prose-verse.mjs). `spec`:
 *   what       the work's id, for errors;
 *   section(event)  for a heads event, { key, label } of the section it opens, or null for headings that are only a
 *              title over sections to come; headings whose key is the open section's are lines of the text;
 *   text(text) a paragraph's, line's or heading's reading (errata, typography);
 *   breaks     openings of the paragraphs (as keyed) a scene break comes before;
 *   lines      openings of the paragraphs (as keyed) set on a line of their own;
 *   joins      [opening, k]: a paragraph read as one with the k after it, joined by a space: a sentence the print
 *              runs on over lines it sets apart (a title inside it, a signature that completes it), which a passage
 *              must not cut, and groupBlocks takes prose on one line only.
 * What parts a block from the one before it: a space between two paragraphs, a line break before or after verse or a
 * line of its own, a blank line between two stanzas. Throws unless each opening is found exactly once.
 */
export function readKeyed(events, { what, section, text, breaks = [], lines = [], joins = [] }) {
  const sections = [];
  const found = { breaks: breaks.map(() => 0), lines: lines.map(() => 0), joins: joins.map(() => 0) };
  const which = (list, kind, keyed) => {
    const k = list.findIndex((entry) => keyed.startsWith(Array.isArray(entry) ? entry[0] : entry));
    if (k >= 0) found[kind][k] += 1;
    return k;
  };
  let current = null;
  let previous = null;
  const scene = () => current.scenes.at(-1);
  const pushLine = (line) => {
    scene().push(proseBlock(line, "\n"));
    previous = "line";
  };
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    if (event.heads) {
      const opened = section(event);
      if (!opened) continue;
      if (current && opened.key === current.key) {
        for (const head of event.heads) pushLine(text(head));
        continue;
      }
      current = { key: opened.key, label: opened.label, scenes: [[]] };
      sections.push(current);
      previous = null;
      continue;
    }
    if (!current) throw new Error(`${what}: text before the first heading`);
    const { block } = event;
    if (block.kind === "lg") {
      scene().push(verseBlock(block.lines.map(text), previous === "verse" ? "\n\n" : "\n"));
      previous = "verse";
      continue;
    }
    if (which(breaks, "breaks", block.text) >= 0) {
      if (!scene().length) throw new Error(`${what}: a scene break at a section's start: "${block.text.slice(0, 40)}"`);
      current.scenes.push([]);
      previous = null;
    }
    const join = which(joins, "joins", block.text);
    if (join >= 0) {
      const parts = [block.text];
      for (let j = 0; j < joins[join][1]; j++) {
        const next = events[++i];
        if (!next?.block || next.block.kind !== "p") throw new Error(`${what}: no paragraph to join after "${block.text.slice(0, 40)}"`);
        parts.push(next.block.text);
      }
      scene().push(proseBlock(parts.map(text).join(" "), previous === "verse" || previous === "line" ? "\n" : " "));
      previous = "prose";
      continue;
    }
    if (which(lines, "lines", block.text) >= 0) {
      pushLine(text(block.text));
      continue;
    }
    scene().push(proseBlock(text(block.text), previous === "verse" || previous === "line" ? "\n" : " "));
    previous = "prose";
  }
  for (const [kind, list] of Object.entries({ breaks, lines, joins })) {
    list.forEach((entry, k) => {
      if (found[kind][k] !== 1) throw new Error(`${what}: the ${kind.slice(0, -1)} "${Array.isArray(entry) ? entry[0] : entry}" found ${found[kind][k]} times, not once`);
    });
  }
  return sections.map(({ key, label, scenes }) => ({ key, label, scenes: scenes.filter((s) => s.length) }));
}

/**
 * Sections (readKeyed's) as units, grouped by guillemetUnits (der-untertan.mjs), with the work's `abbreviations`
 * (words a full stop ends no sentence after) added to the language's.
 */
export const keyedUnits = (sections, helpers, { what, abbreviations = [] }) =>
  guillemetUnits(sections, abbreviations.length ? withAbbreviations(helpers, new Set(abbreviations)) : helpers, { what });

/** Checks that each kind of mark keyedTypography set was set as often as the work expects. */
export function checkCounts(counts, expected, what) {
  const sorted = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]]));
  if (sorted(counts) !== sorted(expected)) throw new Error(`${what}: the marks set were ${JSON.stringify(counts)}, not ${JSON.stringify(expected)}`);
}

// ── Der grüne Heinrich ───────────────────────────────────────────────────────────────────────────────────────────

const ID = "der-gruene-heinrich";

/** The keyed text in the TextGrid Repository, and the SHA-256 of its TEI as served. */
export const TEXTGRID = { uri: "textgrid:qt4g.0", sha256: "e761365099f00c747108bf8ee19636dffee2daa9fbba920bc073d05e3509abc6" };
/** The volumes, as the keyed text's divisions name them, each a book. */
export const VOLUMES = ["Erster Band", "Zweiter Band", "Dritter Band", "Vierter Band"];
/** Slips in the keyed text's chapter titles, [as keyed, as printed]. */
export const HEADING_ERRATA = [
  ["Daß Pergamentlein", "Das Pergamentlein"],
  ["Fremde Liebeshandel", "Fremde Liebeshändel"],
  ["Wiederum Faßtnacht", "Wiederum Fastnacht"],
];
/**
 * Paragraphs (as keyed) set on a line of their own: the signature of Römer's letter and its postscript, and the title
 * the print sets over the poem "Verlornes Recht, verlornes Glück". The headings the keyed text sets inside a chapter
 * (the letter's salutation, the titles of three couplets of Angelus Silesius) are lines too (readKeyed).
 */
export const LINES = ["Ihr wohlgewogener Freund.", "Dies nur in Eile, ich bin zu sehr beschäftigt!«", "Verlornes Recht, verlornes Glück"];
/** The headings inside chapters that are lines of the text, as keyed. */
export const LINE_HEADS = ["»Mein werter junger Freund!", "›Man muß sich überschwenken", "›Der Mensch, ist Ewigkeit", "›Die Zeit ist Ewigkeit"];
/** The marks keyedTypography sets, by kind, as often as it sets each. */
const EXPECTED = { dots: 5, apostrophes: 100, dashes: 87, hyphens: 15 };
/**
 * The share of the passages as cut that may open in lower case: the clause after a period of Keller's longer than a
 * card, cut at a semicolon or, where none serves, at a comma, goes on in lower case: 30 of the 5,909 (0.51%).
 */
export const START_LIMIT = 0.006;

/**
 * Errata, [as keyed, as printed], each a place where the keyed text departs from the edition it was keyed from: found
 * by collating it with three printings of the second version and judged, or read on the page images of the 1889
 * edition (see the header); in the edition's spelling, in the order of the text, under the chapters they fall in.
 */
export const ERRATA = [
  // Erster Band, Erstes Kapitel, Lob des Herkommens
  ["doch die Mediationsverfassumg einen gelindert Nachsommer und", "doch die Mediationsverfassung einen gelinden Nachsommer und"],
  ["der Stadt geblieben und nicht", "der Stadt geliehen und nicht"],
  // Erster Band, Zweites Kapitel, Vater und Mutter
  ["schien, welcher ihm von der", "schien, welcher ihn von der"],
  ["Sicheln, Dreschflegeln, Rechten, Heugabeln,", "Sicheln, Dreschflegeln, Rechen, Heugabeln,"],
  ["Nachfolger zu fahren wußte, lockte", "Nachfolger zu führen wußte, lockte"],
  ["und Gedankenreichtum. Wein ein gelehrter", "und Gedankenreichtum. Wenn ein gelehrter"],
  ["an seinen geschichltlichen Werken, und", "an seinen geschichtlichen Werken, und"],
  // Erster Band, Drittes Kapitel, Kindheit. Erste Theologie. Schulbänklein
  ["lehrte mich beten; ich fragte :", "lehrte mich beten; ich fragte:"],
  // Erster Band, Viertes Kapitel, Lob Gottes und der Mutter. Vom Beten
  ["daß der Vor gesetzte für einen", "daß der Vorgesetzte für einen"],
  ["Josua, um Still stand der Sonne,", "Josua, um Stillstand der Sonne,"],
  ["war eines einfallen und nüchternen", "war eines einfachen und nüchternen"],
  ["alsobald unbesieglich, widerstand. Es", "alsobald unbesieglich widerstand. Es"],
  ["welcher ich, bei ihrer", "welcher ich bei ihrer"],
  ["ich in grolle Traurigkeit verfiel,", "ich in große Traurigkeit verfiel,"],
  ["in einem blaugrünen Damastkleide, dessen", "in einem blaßgrünen Damastkleide, dessen"],
  // Erster Band, Fünftes Kapitel, Das Meretlein
  ["ordiniret, an ein Baumast gehenkt", "ordiniret, an einen Baumast gehenkt"],
  ["den Schulmeister alsochgleich arretiren und", "den Schulmeister alsogleich arretiren und"],
  ["kein öffentlich Ärgernuß gebe.«", "kein öffentlich Ärgerniß gebe.«"],
  ["des Bohnenplatz ein kleinen Salon", "des Bohnenplatz einen kleinen Salon"],
  ["und schwül, so wie der Kirchhof", "und schwül, sowie der Kirchhof"],
  ["es vergeblich, gestreichelt und", "es vergeblich gestreichelt und"],
  // Erster Band, Sechstes Kapitel, Weiteres vom lieben Gott. Frau Margret und ihre Leute
  ["es wieder umzunehmen. Wenn", "es wieder aufzunehmen. Wenn"],
  // Erster Band, Siebentes Kapitel, Fortsetzung der Frau Margret
  ["in ihrer lugend war es", "in ihrer Jugend war es"],
  ["Jahrhunderts, noch gang und gäbe", "Jahrhunderts, noch gäng und gäbe"],
  ["Kronen von Flitter gold und seidene", "Kronen von Flittergold und seidene"],
  ["Kleider mit drei bis vierfach", "Kleider mit drei- bis vierfach"],
  ["Vater, war funfzehn Jahre älter", "Vater, war fünfzehn Jahre älter"],
  // Erster Band, Achtes Kapitel, Kinderverbrechen
  ["Stoff zu grollen träumerischen Geweben", "Stoff zu großen träumerischen Geweben"],
  ["Buben?« Ich, war sogleich", "Buben?« Ich war sogleich"],
  ["unanständigen Worte. In dessen ich rief,", "unanständigen Worte. Indessen ich rief,"],
  // Erster Band, Neuntes Kapitel, Schuldämmerung
  ["ersten Schuljahre im derselben verfließen", "ersten Schuljahre in derselben verfließen"],
  ["von grünen lacken und Röcklein", "von grünen Jacken und Röcklein"],
  ["in dem grollen Saale. So", "in dem großen Saale. So"],
  ["Seelenzustand zurückzudringen versuchte, so", "Seelenzustand zurückzudringen versuche, so"],
  // Erster Band, Zehntes Kapitel, Das spielende Kind
  ["konnte doch zu letzt meine Stunden", "konnte doch zuletzt meine Stunden"],
  ["aus den grollen Ballen am", "aus den großen Ballen am"],
  ["längst zerbrochen, so wie die Schwänze", "längst zerbrochen, sowie die Schwänze"],
  ["Gottes, noch, innerhalb des", "Gottes, noch innerhalb des"],
  // Erster Band, Elftes Kapitel, Theatergeschichten. Gretchen und die Meerkatze
  ["Fasse, ein Lichtstrümpfchen in der", "Fasse, ein Lichtstümpfchen in der"],
  ["blies als Zens gewaltige, ununterbrochene", "blies als Zeus gewaltige, ununterbrochene"],
  ["demselben zu stellen und zu", "demselben zu stehen und zu"],
  ["möchte. Doch, löste sich", "möchte. Doch löste sich"],
  ["der dargestellten Lichtung, als", "der dargestellten Dichtung, als"],
  ["Gretchen gelegen haue, ein", "Gretchen gelegen hatte, ein"],
  ["meine Maske zu rück, faßte", "meine Maske zurück, faßte"],
  // Erster Band, Zwölftes Kapitel, Die Leserfamilie. Lügenzeit
  ["ärgern, und wahrend ich, zufrieden", "ärgern, und während ich, zufrieden"],
  ["mit meinem Sparkästen zu schaffen", "mit meinem Sparkästchen zu schaffen"],
  ["und die viefältigen Erinnerungen an", "und die vielfältigen Erinnerungen an"],
  // Erster Band, Dreizehntes Kapitel, Waffenfrühling. Frühes Verschulden
  ["die weibliche lugend ebenfalls teilnehmen,", "die weibliche Jugend ebenfalls teilnehmen,"],
  ["Vorräten ihrer lugend ein Paar", "Vorräten ihrer Jugend ein Paar"],
  ["die Hände vom Abschnitt, welche", "die Hände vorn Abschnitt, welche"],
  ["den Kopf fahr, ich", "den Kopf fuhr, ich"],
  ["Leute der Vorhat aber standen", "Leute der Vorhut aber standen"],
  ["vertrüge, und harte demgemäß für", "vertrüge, und hatte demgemäß für"],
  // Erster Band, Fünfzehntes Kapitel, Frieden in der Stille. Der erste Widersacher und sein Untergang
  ["aushöhlen, sondern die selben in Schalen", "aushöhlen, sondern dieselben in Schalen"],
  ["in die an haltlose Fläche des", "in die anhaltlose Fläche des"],
  ["Seele und machte von meinem", "Seele und mochte von meinem"],
  ["früher, erschrak je doch darüber und", "früher, erschrak jedoch darüber und"],
  ["sich dergleichen wieder holt, so", "sich dergleichen wiederholt, so"],
  ["noch Unfreundlichkeit fahlen, so", "noch Unfreundlichkeit fühlen, so"],
  ["darauf einen Schloß entgegen, so", "darauf einen Schuß entgegen, so"],
  ["Pinsel voll Kaltwasser auf mich", "Pinsel voll Kalkwasser auf mich"],
  // Erster Band, Sechzehntes Kapitel, Ungeschickte Lehrer, schlimme Schüler
  ["mit vieler Gemütlichlkeit antrat, brachte", "mit vieler Gemütlichkeit antrat, brachte"],
  ["tun haben wurde, worauf", "tun haben würde, worauf"],
  ["weiterzuführen. Auch, ist am", "weiterzuführen. Auch ist am"],
  // Erster Band, Siebzehntes Kapitel, Flucht zur Mutter Natur
  ["beinahe ausschließlich in Zeichnen und", "beinahe ausschließlich im Zeichnen und"],
  ["dort gewesen, so wie auch", "dort gewesen, sowie wie auch"],
  ["das Volk wie der lebendiger geworden;", "das Volk wieder lebendiger geworden;"],
  // Erster Band, Achtzehntes Kapitel, Die Sippschaft
  ["würdevoll ab weisend;", "würdevoll abweisend;"],
  ["ihm, hinter sei nem Stuhle stehend,", "ihm, hinter seinem Stuhle stehend,"],
  ["belebte sich, wieder und", "belebte sich wieder und"],
  ["ohne daß, wir viel", "ohne daß wir viel"],
  ["Klein Vetter hatte", "Mein Vetter hatte"],
  ["in vier Stocke und setzte", "in vier Stücke und setzte"],
  ["aber durch, eine ungewöhnliche", "aber durch eine ungewöhnliche"],
  ["zu fleißigem Besudle bei ihnen,", "zu fleißigem Besuche bei ihnen,"],
  // Erster Band, Neunzehntes Kapitel, Neues Leben
  ["auszupacken, meine Schultücher und abgebrochenen", "auszupacken, meine Schulbücher und abgebrochenen"],
  ["einmal gern wie der! Der", "einmal gern wieder! Der"],
  ["rötlicher Streif schloß still über", "rötlicher Streif schoß still über"],
  ["Föhren sich, lichteten, sah", "Föhren sich lichteten, sah"],
  // Erster Band, Zwanzigstes Kapitel, Berufsahnungen
  ["im Grasgarten fahr ich in", "im Grasgarten fuhr ich in"],
  ["von einer sichernden Quelle getränkt.", "von einer sickernden Quelle getränkt."],
  ["und sich, so wie der Stamm,", "und sich, sowie der Stamm,"],
  ["ein freundlicher Himmelstote erschien. Als", "ein freundlicher Himmelsbote erschien. Als"],
  // Erster Band, Einundzwanzigstes Kapitel, Sonntagsidylle. Der Schulmeister und sein Kind
  ["ersteigen und, längs auf", "ersteigen und längs auf"],
  ["was Euch, widerfahren, ist", "was Euch widerfahren, ist"],
  ["und nicht an ders nach den", "und nicht anders nach den"],
  ["Täler und Gebirgsziege, oder", "Täler und Gebirgszüge, oder"],
  ["möchte es leidlich so verdienstvoll", "möchte es leichtlich so verdienstvoll"],
  // Zweiter Band, Erstes Kapitel, Berufswahl. Die Mutter und die Ratgeber
  ["und Abenteuern ein Art Eindruck", "und Abenteuern eine Art Eindruck"],
  ["beraten. Die Familien berichte und Grüße", "beraten. Die Familienberichte und Grüße"],
  ["und reichlichen Er werbe, welchen", "und reichlichen Erwerbe, welchen"],
  // Zweiter Band, Zweites Kapitel, Judith und Anna
  ["befürchten war, so wie sie auch", "befürchten war, sowie sie auch"],
  // Zweiter Band, Drittes Kapitel, Bohnenromanze
  ["dem Morgendufte hervor leuchten. Haus", "dem Morgendufte hervorleuchten. Haus"],
  ["wußte jedoch so gleich, was", "wußte jedoch sogleich, was"],
  // Zweiter Band, Viertes Kapitel, Totentanz
  ["den Sinn fahr, daß", "den Sinn fuhr, daß"],
  ["sich nun wie der nach dem", "sich nun wieder nach dem"],
  ["müde zu wer den, die", "müde zu werden, die"],
  // Zweiter Band, Fünftes Kapitel, Beginn der Arbeit. Habersaat und seine Schule
  ["des neuen Kleisters vorzuzeigen. Er", "des neuen Meisters vorzuzeigen. Er"],
  ["sich erhoben haue und neugierig", "sich erhoben hatte und neugierig"],
  ["Beginnen gehabt haue. Er", "Beginnen gehabt hatte. Er"],
  ["einmal ein Blau Papier und", "einmal ein Blatt Papier und"],
  ["Leben zu fahren, da", "Leben zu führen, da"],
  ["wessen ich, über den", "wessen ich über den"],
  ["auch unser gute Freund, der", "auch unser guter Freund, der"],
  // Zweiter Band, Sechstes Kapitel, Schwindelhaber
  ["zu schwierig er schien, das", "zu schwierig erschien, das"],
  ["da ich, an statt bescheiden mit", "da ich, anstatt bescheiden mit"],
  ["ich mich, dort nieder", "ich mich dort nieder"],
  ["und ich, konnte mich", "und ich konnte mich"],
  // Zweiter Band, Siebentes Kapitel, Fortsetzung des Schwindelhabers
  ["nahm mich, doppelt zusammen,", "nahm mich doppelt zusammen,"],
  ["treuer Wahrheit zurückzufahren gedachte. Allein", "treuer Wahrheit zurückzuführen gedachte. Allein"],
  // Zweiter Band, Achtes Kapitel, Wiederum Frühling
  ["von einer Reise zurück kommt", "von einer Reise zurückkommt"],
  ["sagte ich, nur dann", "sagte ich nur dann"],
  ["und schön her über. Auch", "und schön herüber. Auch"],
  ["in die Stabe, da", "in die Stube, da"],
  ["feinen schwarzen Leitrock vertauscht, wenn", "feinen schwarzen Leibrock vertauscht, wenn"],
  ["und Lisette, weiche noch beizeiten", "und Lisette, welche noch beizeiten"],
  // Zweiter Band, Neuntes Kapitel, Der Philosophen- und Mädchenkrieg
  ["Bei Kant horte man das", "Bei Kant hörte man das"],
  ["eines mir gleich fühlenden und voraussehenden", "eines mir gleichfühlenden und voraussehenden"],
  ["und alten Weiber umher, und", "und alten Weibern umher, und"],
  // Zweiter Band, Zehntes Kapitel, Das Gericht in der Laube
  ["nötig habe. Lächelend erwiderte ich,", "nötig habe. Lächelnd erwiderte ich,"],
  ["besonders meine, Blumen und", "besonders meine Blumen und"],
  // Zweiter Band, Elftes Kapitel, Die Glaubensmühen
  ["der düsteren Stabe zwischen langen", "der düsteren Stube zwischen langen"],
  ["Richtung schnurstracks entgegen zustellen und dabei", "Richtung schnurstracks entgegenzustellen und dabei"],
  // Zweiter Band, Zwölftes Kapitel, Das Konfirmationsfest
  ["angelegentlich uns er mahnte, nie", "angelegentlich uns ermahnte, nie"],
  ["einen Moment hin gerichtet, welcher", "einen Moment hingerichtet, welcher"],
  ["von der Kir che darauf zu", "von der Kirche darauf zu"],
  ["Mannes, des Lumpenbundes, wie", "Mannes, des Lumpenhundes, wie"],
  // Zweiter Band, Vierzehntes Kapitel, Der Tell
  ["einfachen Weidmann an gemessen war, so", "einfachen Weidmann angemessen war, so"],
  ["es zum Schusse kam.", "es zum Schlusse kam."],
  // Zweiter Band, Fünfzehntes Kapitel, Tischgespräche
  ["in der lugend und in", "in der Jugend und in"],
  ["in seiner lugend durch Übung", "in seiner Jugend durch Übung"],
  // Zweiter Band, Sechzehntes Kapitel, Abendlandschaft. Berta von Bruneck
  ["ohne Zweifel auszufahren so einsam", "ohne Zweifel aufzuführen so einsam"],
  ["zog der Floß, wir", "zog der Fluß, wir"],
  ["nach einem Vertrauens Frucht in die", "nach einem Vertrauensbruch in die"],
  // Zweiter Band, Siebzehntes Kapitel, Die barmherzigen Brüder
  ["vergessen, den Zinneber von Eurer", "vergessen, den Zinnober von Eurer"],
  ["Tatsachen und Parteifahrer heruntermachten, und", "Tatsachen und Parteiführer heruntermachten, und"],
  // Zweiter Band, Achtzehntes Kapitel, Judith
  ["uns so an geführt habt; es", "uns so angeführt habt; es"],
  ["die Haustüre auf zumachen. »Halt«,", "die Haustüre aufzumachen. »Halt«,"],
  ["schönen Garten hinaus gestoßen würde, in", "schönen Garten hinausgestoßen würde, in"],
  // Dritter Band, Erstes Kapitel, Arbeit und Beschaulichkeit
  ["das Leben an, Unruhe ruhe verscheucht es", "das Leben an, Unruhe verscheucht es"],
  ["wollte sogleich, anfangen, nun", "wollte sogleich anfangen, nun"],
  // Dritter Band, Zweites Kapitel, Ein Wunder und ein wirklicher Meister
  ["Lavabäche und 50 weiter enthielten.", "Lavabäche und so weiter enthielten."],
  ["geben kann s so einen", "geben kann als so einen"],
  // Dritter Band, Drittes Kapitel, Anna
  ["die ich vormehre ren Jahren in", "die ich vor mehreren Jahren in"],
  // Dritter Band, Viertes Kapitel, Judith
  ["meine Urteilskraft: zu prüfen,", "meine Urteilskraft zu prüfen,"],
  // Dritter Band, Fünftes Kapitel, Torheit des Meisters und des Schülers
  ["zu seinem. Rechte kommen", "zu seinem Rechte kommen"],
  // Dritter Band, Sechstes Kapitel, Leiden und Leben
  ["gut weltlich gerichtete Art und", "gut weltlich gerichtliche Art und"],
  ["ich mein Un recht einsehe und", "ich mein Unrecht einsehe und"],
  ["dir die Mutter der Verzeihung", "dir die Butter der Verzeihung"],
  ["ärgerlich, »Dich habe dir", "ärgerlich, »ich habe dir"],
  // Dritter Band, Siebentes Kapitel, Annas Tod und Begräbnis
  ["sein unaufhaltsames Vor übergehen ins Licht", "sein unaufhaltsames Vorübergehen ins Licht"],
  ["der geräuschvollen Nachte Gelegenheit genug", "der geräuschvollen Nächte Gelegenheit genug"],
  ["empfinden, obgleich, ich das", "empfinden, obgleich ich das"],
  // Dritter Band, Achtes Kapitel, Auch Judith geht
  ["bis zu ihrem Tode wahrhaftge liebt", "bis zu ihrem Tode wahrhaft geliebt"],
  ["grausame Schlinge ge legt zu haben!", "grausame Schlinge gelegt zu haben!"],
  // Dritter Band, Neuntes Kapitel, Das Pergamentlein
  ["ich das Vorstellende geschrieben habe.", "ich das Vorstehende geschrieben habe."],
  ["sich selten im meine Sachen", "sich selten in meine Sachen"],
  ["Arbeitsfleiß haben er nähren und ihre", "Arbeitsfleiß haben ernähren und ihre"],
  ["blickte nach, mir herüber.", "blickte nach mir herüber."],
  ["jeder andere Handwerkegesell. Es", "jeder andere Handwerksgesell. Es"],
  ["Es fand aber mals eine kurze", "Es fand abermals eine kurze"],
  // Dritter Band, Zehntes Kapitel, Der Schädel
  ["Herr Zwiehan, stand einsam", "Herr Zwiehan stand einsam"],
  ["ohne allen Rückalt, sein", "ohne allen Rückhalt, sein"],
  ["Spinnerin, die je doch wie jene", "Spinnerin, die jedoch wie jene"],
  ["schöne Person nach nicht zu", "schöne Person noch nicht zu"],
  ["durch die erste Vorsicht, welche", "durch die stete Vorsicht, welche"],
  ["seufzte und behagte die Unsitte,", "seufzte und beklagte die Unsitte,"],
  ["bescheidenes Maß ent schlossen zu Euch", "bescheidenes Maß entschlossen zu Euch"],
  ["zweiten Tages er reichte ich das", "zweiten Tages erreichte ich das"],
  ["in verschnürten Röchen und silbergestickten", "in verschnürten Röcken und silbergestickten"],
  // Dritter Band, Elftes Kapitel, Die Maler
  ["fing er ans Verzweiflung machtvoll", "fing er aus Verzweiflung machtvoll"],
  ["beschriebenen Weise auf trug. Wie", "beschriebenen Weise auftrug. Wie"],
  ["Wachstum der ihren abzuwarten, zu", "Wachstum der Ähren abzuwarten, zu"],
  // Dritter Band, Zwölftes Kapitel, Fremde Liebeshändel
  ["anvertrauen. Wir hauen freilich schon", "anvertrauen. Wir hatten freilich schon"],
  ["Inhabern so eng sinnig und ungeschickt", "Inhabern so engsinnig und ungeschickt"],
  ["welche den Nach baren bisher unbekannt", "welche den Nachbaren bisher unbekannt"],
  ["Herrlichkeit zu schaden, nicht", "Herrlichkeit zu schaffen, nicht"],
  ["Kaiser Maximilian, in ihm Festtage", "Kaiser Maximilian I., in ihm Festtage"],
  ["waren, auf sei nen Wegen nicht", "waren, auf seinen Wegen nicht"],
  ["Übertretung selbst an gezeigt habe, und", "Übertretung selbst angezeigt habe, und"],
  // Dritter Band, Dreizehntes Kapitel, Wiederum Fastnacht
  ["in den Logen reihen die schauende", "in den Logenreihen die schauende"],
  ["folgten zwei Zugfahrer mit dem", "folgten zwei Zugführer mit dem"],
  ["Meister Melchior; der die", "Meister Melchior, der die"],
  ["ging Maximilian heroisch daher", "ging Maximilian I. heroisch daher"],
  ["der Oktave! bald in", "der Oktave, bald in"],
  ["schritt der Anfahrer des Bacchuszuges", "schritt der Anführer des Bacchuszuges"],
  ["wie etwa Altrecht Dürer eine", "wie etwa Albrecht Dürer eine"],
  ["sitzen und schwärrnten mit den", "sitzen und schwärmten mit den"],
  ["man im. Walde an", "man im Walde an"],
  // Dritter Band, Vierzehntes Kapitel, Das Narrengefecht
  ["es nicht ohne hin tun würdest!", "es nicht ohnehin tun würdest!"],
  ["er da Tagelohn. Der", "er da im Tagelohn. Der"],
  ["mit Verwunderung vefolgten. Da", "mit Verwunderung verfolgten. Da"],
  ["trauernden Knaben watet, während", "trauernden Knaben wütet, während"],
  ["entbehren mochten! und weil", "entbehren mochten, und weil"],
  ["unverwandt, und altes, was", "unverwandt, und alles, was"],
  ["Frau von Czenstochbau aber »Tirili«", "Frau von Czenstochau aber »Tirili«"],
  ["klug daraus wer den, wie", "klug daraus werden, wie"],
  ["Herausforderung zurück«, er klärte er mit", "Herausforderung zurück«, erklärte er mit"],
  // Dritter Band, Fünfzehntes Kapitel, Der Grillenfang
  ["sie einfach zusammengefaß und im", "sie einfach zusammengefaßt und im"],
  ["soeben ein Stückehen Zucker, das", "soeben ein Stückchen Zucker, das"],
  ["wie Feilenspäne, fahren auseinander, um", "wie Feilenspäne, fuhren auseinander, um"],
  ["erschrak und fahr zusammen; aber", "erschrak und fuhr zusammen; aber"],
  // Vierter Band, Erstes Kapitel, Der borghesische Fechter
  ["wie es über haupt möglich gewesen", "wie es überhaupt möglich gewesen"],
  ["sphärischer Körper, weiche ebenso ungezählt", "sphärischer Körper, welche ebenso ungezählt"],
  ["tausend Kanäle dahin stürmen und auf", "tausend Kanäle dahinstürmen und auf"],
  ["sei das Oszillierer der Nervenmassen", "sei das Oszillieren der Nervenmassen"],
  // Vierter Band, Zweites Kapitel, Vom freien Willen
  ["welche Phrase Voll gemütlichen und", "welche Phrase von gemütlichen und"],
  ["Blasphemie als ein ›positive‹ gute", "Blasphemie als eine ›positive‹ gute"],
  ["und Sprünge, übt der", "und Sprünge übt der"],
  ["Ich haschte ein Fliege und", "Ich haschte eine Fliege und"],
  // Vierter Band, Drittes Kapitel, Lebensarten
  ["eine geordnete, nachaltige Mühe, welche", "eine geordnete, nachhaltige Mühe, welche"],
  ["Buchhaltern, lakonischen Kassieren weitergeleitet bis", "Buchhaltern, lakonischen Kassierern weitergeleitet bis"],
  ["auf die Urkunde und den", "auf die Unkunde und den"],
  // Vierter Band, Viertes Kapitel, Das Flötenwunder
  ["mein Angebot aber mals vorzubringen. Der", "mein Angebot abermals vorzubringen. Der"],
  ["einen Strauß jünger Feldblumen zur", "einen Strauß junger Feldblumen zur"],
  ["ich hungerte, so wie es mir", "ich hungerte, sowie es mir"],
  ["eben über einen kleinen Kochherd", "eben über einem kleinen Kochherd"],
  // Vierter Band, Fünftes Kapitel, Die Geheimnisse der Arbeit
  ["lassen wird! letzt sind wir", "lassen wird! Jetzt sind wir"],
  ["schien zu mei nen Gunsten auszufallen,", "schien zu meinen Gunsten auszufallen,"],
  ["freundliche Wirkung ge kommen wäre und das Gestirn matter durch die liste gefunkelt hätte.", "freundliche Wirkung gekommen wäre und das Gestirn matter durch die Äste gefunkelt hätte."],
  ["und Türme, wallte und", "und Türme wallte und"],
  // Vierter Band, Sechstes Kapitel, Heimatsträume
  ["richtete mir mm die Grüße", "richtete mir nun die Grüße"],
  ["goldenen Körnern, welcher der Bauer,", "goldenen Körnern, welche der Bauer,"],
  ["verwandelt; darin fahr derselbe, steuerte", "verwandelt; darin fuhr derselbe, steuerte"],
  ["bis ich, dicht an", "bis ich dicht an"],
  ["frohen Mienen unablassig die Stube", "frohen Mienen unablässig die Stube"],
  // Vierter Band, Siebentes Kapitel, Weiterträumen
  ["durch die liste und Baumkronen", "durch die Äste und Baumkronen"],
  ["war schön, hin abzuschauen auf den", "war schön, hinabzuschauen auf den"],
  ["hohen Balken oder Bretterwege", "hohen Balken- oder Bretterwege"],
  ["Glanze der lugend und Schönheit,", "Glanze der Jugend und Schönheit,"],
  ["werden. Ich druckte mich längs", "werden. Ich drückte mich längs"],
  // Vierter Band, Achtes Kapitel, Der wandernde Schädel
  ["in ein Gastbaus, um", "in ein Gasthaus, um"],
  ["Wasserleben brachten; das Land", "Wasserleben brachten, das Land"],
  ["und Gebildeten, irrt nicht", "und Gebildeten irrt nicht"],
  ["im Begriff, ihm seitwärts in", "im Begriff, ihn seitwärts in"],
  // Vierter Band, Neuntes Kapitel, Das Grafenschloß
  ["Das Mädchen fahr jedoch gutmütg fort, mir", "Das Mädchen fuhr jedoch gutmütig fort, mir"],
  // Vierter Band, Zehntes Kapitel, Glückswandel
  ["bereit, und da neben lag auch", "bereit, und daneben lag auch"],
  ["barg; »fahlen Sie nicht", "barg; »fühlen Sie nicht"],
  ["wurde ich je doch selbst ganz", "wurde ich jedoch selbst ganz"],
  ["sehr ansehnlichen Worte in welchem", "sehr ansehnlichen Dorfe in welchem"],
  ["Welch ein Haus halt, dachte", "Welch ein Haushalt, dachte"],
  // Vierter Band, Elftes Kapitel, Dortchen Schönfund
  ["aber: »Mädchen Sie keine", "aber: »Machen Sie keine"],
  ["Geburt ein Reiterfahrer war, ist", "Geburt ein Reiterführer war, ist"],
  ["welcher ich, hergekommen.", "welcher ich hergekommen."],
  // Vierter Band, Zwölftes Kapitel, Der gefrorne Christ
  ["bloßen Pförtner und Wahrnehmungsdienst", "bloßen Pförtner- und Wahrnehmungsdienst"],
  ["empfinde. Dies es auch, was", "empfinde. Dies ist es auch, was"],
  ["ihn wieder an dern Freunden zu,", "ihn wieder andern Freunden zu,"],
  ["der Sack un schicklich und verdächtig", "der Sack unschicklich und verdächtig"],
  // Vierter Band, ›Die Zeit, ist Ewigkeit
  ["Manier meiner lugend, in", "Manier meiner Jugend, in"],
  ["ich je gesellen! Hört:", "ich je gesehen! Hört:"],
  // Vierter Band, Dreizehntes Kapitel, Das eiserne Bild
  ["vorbei; denn so wie ich etwas", "vorbei; denn sowie ich etwas"],
  ["schon der Zeidelbast, so", "schon der Seidelbast, so"],
  ["einige Edelleute! Jugendgenossen des", "einige Edelleute, Jugendgenossen des"],
  ["eine so generose Linie des allenfalls zu Dulden den um seine", "eine so generöse Linie des allenfalls zu Duldenden um seine"],
  ["den blühenden Zeidelbast gefunden habe.", "den blühenden Seidelbast gefunden habe."],
  ["eine Adoptivtochter fahrt doch ein", "eine Adoptivtochter führt doch ein"],
  ["das Übel, so wie auch die", "das Übel, sowie auch die"],
  ["nun doch vor der.", "nun doch vor der"],
  ["Aber nach, jedem Schlage", "Aber nach jedem Schlage"],
  ["und offenem Manne auf Schüssel,", "und offenem Maule auf Schüssel,"],
  ["nicht ganz vor der alten", "nicht ganz von der alten"],
  ["dennoch zum letzen Mal in meinem", "dennoch zum letzten Mal in meinem"],
  // Vierter Band, Vierzehntes Kapitel, Die Rückkehr und ein Ave Cäsar
  ["der ihm der Titel und auch", "der ihm des Titels und auch"],
  ["noch verschlimmert sein mochte, zu lesen :", "noch verschlimmert sein mochte, zu lesen war:"],
  ["einen Vorrat aus ländischen Gebäckes, das,", "einen Vorrat ausländischen Gebäckes, das,"],
  ["und alte ruhige Werkstätten verschwunden,", "und alte rußige Werkstätten verschwunden,"],
  ["Türe zu! und ich", "Türe zu, und ich"],
  ["vielleicht noch fahlen würde, wenn", "vielleicht noch fühlen würde, wenn"],
  // Vierter Band, Fünfzehntes Kapitel, Der Lauf der Welt
  ["und er und mich mit", "und er lud mich mit"],
  ["weltliche Ordnung einreibt. Aber", "weltliche Ordnung einreiht. Aber"],
  // Vierter Band, Sechzehntes Kapitel, Der Tisch Gottes
  ["das alte Heimat Dorf lag. Hier", "das alte Heimatdorf lag. Hier"],
  ["lägest unter die ser sanften Erdbrust", "lägest unter dieser sanften Erdbrust"],
  ["Ihnen! Ich haue doch heut", "Ihnen! Ich hatte doch heut"],
  ["als den mit zuhorchenden Wirtsleuten zum", "als den mitzuhorchenden Wirtsleuten zum"],
  ["bei Widerwärtigkeiten, so wie sich auch", "bei Widerwärtigkeiten, sowie sich auch"],
  ["mich erfüllte, trabte sich jedoch", "mich erfüllte, trübte sich jedoch"],
  ["Mädchen, fuhr dann aber :", "Mädchen, fuhr dann aber fort:"],
  // A heading inside the twelfth chapter of the fourth volume, the title of a couplet of Angelus Silesius, as the
  // printings have it.
  ["›Der Mensch, ist Ewigkeit", "›Der Mensch ist Ewigkeit"],
];

/** The headings over the novel: the author's name and the title, as keyed. */
export const FRONT_HEADS = ["Gottfried Keller", "Der grüne Heinrich", "[Zweite Fassung]"];

/** The section a heading opens: the chapter, labelled with its number and title, in its volume; none for the title. */
function chapterOf(event) {
  if (!event.n) {
    if (JSON.stringify(event.heads) !== JSON.stringify(FRONT_HEADS)) throw new Error(`${ID}: the headings over the novel are ${JSON.stringify(event.heads)}`);
    return null;
  }
  const parts = (event.n ?? "").split("/");
  const volume = parts.find((part) => VOLUMES.includes(part));
  if (!volume) throw new Error(`${ID}: a heading outside the volumes: ${JSON.stringify(event.heads)}`);
  const heads = event.heads.map((head) => HEADING_ERRATA.reduce((out, [from, to]) => (out === from ? to : out), head));
  return { key: event.n, label: heads.join(", "), volume };
}

/** The last keyed text read, and its books (readHeinrich reads the one text for each of the four books). */
let lastRead = null;

/** The novel as books { title, sections } (readKeyed), one for each volume, with the errata and typography made. */
export function readHeinrich(tei) {
  if (lastRead?.tei === tei) return lastRead.books;
  const made = errataFor(ERRATA, ID);
  const counts = {};
  const events = keyedEvents(tei, { what: ID, year: 1961 });
  const volumeOf = new Map();
  const sections = readKeyed(events, {
    what: ID,
    section: (event) => {
      const chapter = chapterOf(event);
      if (chapter && !volumeOf.has(chapter.key)) volumeOf.set(chapter.key, chapter.volume);
      return chapter;
    },
    text: (text) => keyedTypography(made.apply(text), counts),
    lines: LINES,
  });
  made.check();
  checkCounts(counts, EXPECTED, ID);
  const usedHeads = new Set(events.filter((e) => e.heads).flatMap((e) => e.heads));
  for (const head of LINE_HEADS) if (!usedHeads.has(head)) throw new Error(`${ID}: no heading "${head}"`);
  const books = VOLUMES.map((title) => ({ title, sections: sections.filter((s) => volumeOf.get(s.key) === title) }));
  lastRead = { tei, books };
  return books;
}

export default {
  id: ID,
  title: "Der grüne Heinrich",
  englishTitle: "Green Henry",
  language: "de",
  author: "Gottfried Keller",
  category: "novels",
  yearLabel: "1854–1855",
  description:
    "Heinrich Lee, Sohn einer früh verwitweten Mutter in Zürich, wird nach seinem Schulausschluss Maler, liebt die zarte Anna und die sinnliche Judith, scheitert in der deutschen Kunststadt an seiner Kunst und kehrt zu spät zur Mutter heim, von ihm selbst erzählt in der zweiten Fassung des Romans.",
  credit: { text: "TextGrid Repository", url: "https://textgridrep.org/textgrid:qt4g.0" },
  books: VOLUMES.map((title, k) => ({
    title,
    load: () => textgridData(TEXTGRID.uri, { sha256: TEXTGRID.sha256 }),
    units: (tei, helpers) => {
      const units = keyedUnits(readHeinrich(tei)[k].sections, helpers, { what: `${ID}: ${title}` });
      console.log(`${ID}: ${title}: ${units.length} passages`);
      return units;
    },
  })),
};

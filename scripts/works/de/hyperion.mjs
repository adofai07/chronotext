// Hyperion oder der Eremit in Griechenland, Friedrich Hölderlin (1770–1843): the novel in letters, in its first and only
// edition in Hölderlin's lifetime, Tübingen: J. G. Cotta, Erster Band 1797, Zweiter Band 1799, printed in roman type.
//
// Source: de.wikisource's transcription of that edition (the work's page "Hyperion" and its 61 pages, the Vorrede and
// each letter on a page of its own, all marked "fertig"), read from the Wikimedia dump of 1 December 2026
// (scripts/lib/sources/wsdump.mjs) and pinned by the pages' revisions (PAGES, REVISIONS); no credit is asked.
// Edition: the first edition, the text Hölderlin published; its later printings (1822 and after) were seen through
// the press by others.
//
// Measurement and correction: de.wikisource's text and the Deutsches Textarchiv's (hoelderlin_hyperion01_1797,
// hoelderlin_hyperion02_1799, keyed once from the Universitätsbibliothek Leipzig's copy) turned out to share their
// slips in many places, as two keyings of one earlier text would: both write "Reichtum", "Altertums", "tun" where the
// print has "Reichthum", "Alterthums", "thun", "du" and "dir" where it has "Du" and "Dir", and commas it does not
// have. So each was collated word by word and mark by mark with a third reading made for the purpose, a Surya reading
// of the DTA's page images (300 pages, the copy both transcriptions name), and every place where that reading departs
// from de.wikisource's text in a word, a letter's case or a mark (but for the Surya reading's own kinds of error: the
// dots of an umlaut lost, a comma read as a full stop, a word broken at a line's end) was read on the page images.
// Where the DTA's text and the Surya reading agree against de.wikisource's, the two readings were taken. That gave the
// errata (VOLUMES' `errata`): about 130 places, three in a thousand words, in the second half of the second volume more
// (letters whose text de.wikisource had in a modern spelling: "Wehmut", "jetzt", "Schicksal", "Dasein"); a word
// de.wikisource adds in brackets ("ich möchte mich [nicht] übereilen") goes, as the print has none. The print's own
// misprints are read as both transcriptions correct them ("des Plans" for "der Plans", "geleitet" for "gegleitet",
// "die ewige Schönheit" where a line repeats "ewige"), its readings that make sense are kept ("in Norden", "an
// Irisbogen", "Es War ein Feuer"). Ten passages drawn at random afterwards (about 1,000 words), read against the
// page images, showed no departure.
//
// Cleaning (printed): the print's typography where de.wikisource keys it otherwise: the long s with s (ſs, which the
// transcription keys as "ss" and in places as "ß") as "ss", as the German works set ſ; the capitals Ä, Ö and Ü at a
// word's start as the print's Ae, Oe and Ue ("Aether", "Ueberfluss"); its dash, keyed as a hyphen between spaces or as
// an en dash, as the long dash; its apostrophe, keyed straight or as an acute accent, as the curved one; its
// quotation marks „…“, which a few pages key as »…«. The last letter's soliloquy ("O du, so dacht’ ich …"), which the
// print sets in quotation marks repeated at the start of each of its lines and paragraphs and closes with none, opens
// each paragraph with „ and closes with the “ de.wikisource gives it (SOLILOQUY).
//
// Left out: the title pages and the mottoes on their backs (the Latin epitaph of Loyola, a chorus of Sophocles in
// Greek), the front matter of each volume; Hölderlin's two footnotes, as every footnote goes; de.wikisource's own note
// and its "Anmerkungen" heading; the four headings "Fortsezung." inside the 6th letter of the second volume's second book,
// read as scene breaks (the letter goes on after each), and the rule under the first volume's last letter.
//
// Books and sections: the two volumes are the two books ("Erster Band", "Zweiter Band"). The first volume's Vorrede is
// a section, and so is each letter, labelled with the book it stands in, its place in that book and its heading as
// the print sets it ("Erstes Buch, 3. Brief, Hyperion an Bellarmin"; the second volume's first book, which the print
// does not head, is its "Erstes Buch"). Hyperion's song in the 58th letter ("Ihr wandelt droben im Licht"), which the
// print sets as verse, keeps its lines and stanzas, each line a line (without the indent each line has more than the
// one before).
//
// Passages: grouped by sectionUnits (die-elixiere-des-teufels.mjs: groupBlocks, which cuts a sentence longer than a
// card at its clauses, joins a fragment too short for a passage to a neighbour, closes and reopens a quotation a
// passage cuts, and reads every passage back against the text, so that nothing is left out).

import { cleanDeWikitext } from "../../lib/sources/wsdump.mjs";
import { wsTexts } from "./das-schloss.mjs";
import { BREAK, errataFor, scenesOf, sectionUnits } from "./die-elixiere-des-teufels.mjs";

const ID = "hyperion";

/** de.wikisource's pages of the work, in reading order, at the revisions the dump of 1 December 2026 holds. */
export const PAGES = [
  ["Vorrede (Hyperion)", 2316013],
  ["Hyperion an Bellarmin I", 3781043],
  ["Hyperion an Bellarmin II", 4812429],
  ["Hyperion an Bellarmin III", 3780310],
  ["Hyperion an Bellarmin IV", 4811266],
  ["Hyperion an Bellarmin V", 3780343],
  ["Hyperion an Bellarmin VI", 3780652],
  ["Hyperion an Bellarmin VII", 3780560],
  ["Hyperion an Bellarmin VIII", 3779928],
  ["Hyperion an Bellarmin IX", 3780431],
  ["Hyperion an Bellarmin X", 3780612],
  ["Hyperion an Bellarmin XI", 3780613],
  ["Hyperion an Bellarmin XII", 4812550],
  ["Hyperion an Bellarmin XIII", 4812442],
  ["Hyperion an Bellarmin XIV", 4812343],
  ["Hyperion an Bellarmin XV", 3780191],
  ["Hyperion an Bellarmin XVI", 1457795],
  ["Hyperion an Bellarmin XVII", 4812845],
  ["Hyperion an Bellarmin XVIII", 4812023],
  ["Hyperion an Bellarmin XIX", 3780459],
  ["Hyperion an Bellarmin XX", 3780348],
  ["Hyperion an Bellarmin XXI", 4812858],
  ["Hyperion an Bellarmin XXII", 4811925],
  ["Hyperion an Bellarmin XXIII", 4812235],
  ["Hyperion an Bellarmin XXIV", 3780658],
  ["Hyperion an Bellarmin XXV", 3780503],
  ["Hyperion an Bellarmin XXVI", 3780666],
  ["Hyperion an Bellarmin XXVII", 3780507],
  ["Hyperion an Bellarmin XXVIII", 4811078],
  ["Hyperion an Bellarmin XXIX", 3780657],
  ["Hyperion an Bellarmin XXX", 3780406],
  ["Hyperion an Bellarmin XXXI", 4811498],
  ["Hyperion an Bellarmin XXXII", 3780675],
  ["Hyperion an Bellarmin XXXIII", 3780691],
  ["Hyperion an Bellarmin XXXIV", 3780649],
  ["Hyperion an Bellarmin XXXV", 4812710],
  ["Hyperion an Bellarmin XXXVI", 4812040],
  ["Hyperion an Bellarmin XXXVII", 3780513],
  ["Hyperion an Diotima XXXVIII", 3780306],
  ["Hyperion an Diotima XXXIX", 4812126],
  ["Hyperion an Diotima XL", 4811468],
  ["Hyperion an Diotima XLI", 3780510],
  ["Hyperion an Diotima XLII", 3780419],
  ["Diotima an Hyperion XLIII", 3780344],
  ["Hyperion an Diotima XLIV", 4812856],
  ["Hyperion an Diotima XLV", 3780504],
  ["Hyperion an Diotima XLVI", 3780101],
  ["Diotima an Hyperion XLVII", 3780426],
  ["Hyperion an Diotima XLVIII", 4812246],
  ["Hyperion an Diotima IL", 3780696],
  ["Hyperion an Diotima L", 3780193],
  ["Hyperion an Diotima LI", 3780594],
  ["Hyperion an Diotima LII", 3780569],
  ["Hyperion an Bellarmin LIII", 4813091],
  ["Hyperion an Bellarmin LIV", 3780694],
  ["Hyperion an Bellarmin LV", 3780531],
  ["Hyperion an Bellarmin LVI", 3780677],
  ["Hyperion an Bellarmin LVII", 4812717],
  ["Hyperion an Bellarmin LVIII", 4813167],
  ["Hyperion an Bellarmin LIX", 4811916],
  ["Hyperion an Bellarmin LX", 3780835],
].map(([title, revid]) => ({ title, revid }));

/** The SHA-256 of the [title, revid] pairs read (wsTexts in das-schloss.mjs). */
export const REVISIONS = "422a46b62ac7bc0e6cab3e8fe142b573dda36645fc516efdefe104e8fbf4fc5b";

/**
 * The two volumes: the first page of each (an index into PAGES), and the errata made in its text, [as de.wikisource
 * keys it, as the print has it], each read on the page images (see the header).
 */
export const VOLUMES = [
  {
    title: "Erster Band",
    first: 0,
    errata: [
      // Words and spellings, the print's.
      ["erbeuteten Reichtum", "erbeuteten Reichthum"],
      ["des Altertums sein", "des Alterthums sein"],
      ["mir einen Seegen,", "mir einen Segen,"],
      ["des Altertums nicht", "des Alterthums nicht"],
      ["manches seeligen", "manches seligen"],
      ["und meinten,", "und meynten,"],
      ["aus der rauhen", "aus der inneren rauhen"],
      ["Schlachtthal", "Schlachthal"],
      ["gesundere Blikke tun?", "gesundere Blikke thun?"],
      ["ewiges Irrsaal", "ewiges Irrsal"],
      ["geistige Weben", "geistige Wehen"],
      ["allwaltend Schiksaal", "allwaltend Schiksal"],
      ["die Wooge des", "die Woge des"],
      ["dem, das vor", "dem, was vor"],
      ["wieder enzündete", "wieder entzündete"],
      ["Vergötterungstrieb; im", "Vergötterungstrieb; in"],
      ["Farben am Irisbogen,", "Farben an Irisbogen,"],
      ["Feuer aufging", "Feuer aufgieng"],
      ["die diess Kornfeld", "die dies Kornfeld"],
      ["den Altertümern", "den Alterthümern"],
      ["Du musst erleuchten,", "Du must erleuchten,"],
      ["von den Bedürftigen?", "von dem Bedürftigen?"],
      ["Gottheit walte", "Gottheit waltet"],
      // Capitals, the print's ("Du", "Dir" in the letters).
      ["Alabanda, dass du der", "Alabanda, dass Du der"],
      ["bin dir heute", "bin Dir heute"],
      ["sollst du doch", "sollst Du doch"],
      ["willst du nun?", "willst Du nun?"],
      ["Wie bist du denn", "Wie bist Du denn"],
      ["ich dich nie", "ich Dich nie"],
      ["aber dass du noch", "aber dass Du noch"],
      ["sagte: Das sind", "sagte: das sind"],
      ["Ärgerst du dich", "Ärgerst Du dich"],
      ["lass mich dir erzählen.", "lass mich Dir erzählen."],
      ["Ruhe dir schreiben!", "Ruhe Dir schreiben!"],
      ["Aber du weisst", "Aber Du weisst"],
      ["jemals du in", "jemals Du in"],
      ["verdient dein", "verdient Dein"],
      ["Hörst du? hörst du?", "Hörst Du? hörst Du?"],
      ["zu; hast du denn", "zu; hast Du denn"],
      ["davon, hast du ein", "davon, hast Du ein"],
      ["hättest du Diotima", "hättest Du Diotima"],
      ["Frägst du, wie", "Frägst Du, wie"],
      ["möchtest du jezt", "möchtest Du jezt"],
      ["woran du darbest,", "woran Du darbest,"],
      ["Du? o Du wirst", "Du? o du wirst"],
      ["Himmels ist in dir.", "Himmels ist in Dir."],
      ["das göttliche εν διαφερον εαυτω", "das Göttliche ἑν διαφερον ἑαυτω"],
      ["Kannst du so", "Kannst Du so"],
      ["wurdest du scheu", "wurdest Du scheu"],
      ["denkst du wirklich,", "denkst Du wirklich,"],
      ["hättest Du mit", "hättest du mit"],
      // Marks, the print's.
      ["bekümmern, indess", "bekümmern; indess"],
      ["sagen: klage", "sagen; klage"],
      ["und Bergen, und", "und Bergen; und"],
      ["ein Pfeil, ihm", "ein Pfeil; ihm"],
      ["unverträglich!", "unverträglich?"],
      ["selbst nicht, wie.", "selbst nicht, wie?"],
      ["Ideal wird, was", "Ideal wird was"],
      ["aller Art, so", "aller Art; so"],
      ["er ingeheim am", "er in geheim am"],
      ["Geistes-, ohne", "Geistes- ohne"],
      ["Eile, zuweilen", "Eile zuweilen"],
      ["Perlen trank; aber", "Perlen trank aber"],
    ],
  },
  {
    title: "Zweiter Band",
    first: 31,
    errata: [
      // Words and spellings, the print's.
      ["ich möchte mich [nicht] übereilen", "ich möchte mich übereilen"],
      ["Freunden, wem", "Freunden, wenn"],
      ["die Erndte werden", "die Ernte werden"],
      ["ist denn Trennung?", "ist die Trennung?"],
      ["ist, mein Leiden", "ist, meine Leiden"],
      ["des Schiksaals unser", "des Schiksals unser"],
      ["ich, kein Posse,", "ich, keine Posse,"],
      ["mit dem Leiden", "mit den Leiden"],
      ["dir mich stillen,", "dir mir stillen,"],
      ["Es dämmerte mir", "Er dämmerte mir"],
      ["Heldin! welche", "Heldin! welch"],
      ["der Wehmut stiller", "der Wehmuth stiller"],
      ["Jetzt kam ein", "Jezt kam ein"],
      ["sah wehmütig", "sah wehmüthig"],
      ["mein Schicksal", "mein Schiksaal"],
      ["mein Dasein ist", "mein Daseyn ist"],
      ["wahr? erwidert’", "wahr? erwiedert’"],
      ["im stillen ein", "im Stillen ein"],
      ["gefährliches", "gefährlicher"],
      ["meine Rükkkehr", "meine Rükkehr"],
      ["Leiden jetzt", "Leiden jezt"],
      ["sagte: Diss ist", "sagte: diss ist"],
      ["Kinder trifft", "Kinder trift"],
      ["einen Augenblick", "einen Augenblik"],
      ["die schönen Tage,", "die schöne Tage,"],
      ["hat mählig mich", "hat mälig mich"],
      ["mir gepredigt", "mir geprediget"],
      ["du glücklicher", "du glüklicher"],
      ["zum letzten Mal", "zum leztenmal"],
      ["fast dir raten,", "fast dir rathen,"],
      ["Sommer trockne", "Sommer trokne"],
      ["wie jetzt mir", "wie jezt mir"],
      ["je trefflicher", "je treflicher"],
      ["dem Aetna droben.", "dem Aethna droben."],
      ["ich jetzt bin,", "ich jezt bin,"],
      ["und harmonielos", "und harmonienlos"],
      ["eigenen Hause", "eigenen Hausse"],
      ["den Häusern bringt.", "den Häussern bringt."],
      ["tiefem Leid das", "tiefem Laid das"],
      ["ich itzt mit", "ich izt mit"],
      ["flossen, säuselten", "flossen, säusselten"],
      ["überhängender", "überhängenden"],
      // Capitals, the print's ("Du", "Dir" in the letters).
      ["Bellarmin! da mein", "Bellarmin! Da mein"],
      ["Es war ein Feuer", "Es War ein Feuer"],
      // Marks, the print's.
      ["Diotima; neulich", "Diotima! neulich"],
      ["recht, Freundschaften,", "recht; Freundschaften,"],
      ["deinen Brief, du", "deinen Brief du"],
      ["mitgefühlt, die", "mitgefühlt die"],
      ["Genius, hereinglänzt’", "Genius hereinglänzt’"],
      ["lieben Arme, die", "lieben Arme die"],
      ["heiligen Boden, der", "heiligen Boden der"],
      ["erhalten, mein", "erhalten mein"],
      ["Vögel, solange", "Vögel, so lange"],
      ["Diebsgeschichte,", "Diebsgeschichte"],
      ["behalten! Ach!", "behalten. Ach!"],
      ["stiller, zärtlicher", "stiller zärtlicher"],
      ["Vollendungsruhe;", "Vollendungsruhe,"],
      ["wie viel mehr ich", "wie vielmehr ich"],
      ["ertönt’ im Wald ein", "ertönt’ im Wald’ ein"],
      ["mit Seufzen.", "mit Seufzen?"],
      ["schöner, erwiedert’", "schöner; erwiedert’"],
      ["Phantom unsers", "Phantom, unsers"],
      ["künftigen Glüks, hat", "künftigen Glüks hat"],
      ["Laube hab ich", "Laube hab’ ich"],
      ["durchlaufen?", "durchlaufen!"],
      ["wegzubleiben, meinst ich", "wegzubleiben, meinst, ich"],
      ["erfahren, jenes", "erfahren jenes"],
      ["Einmal sah ich", "Einmal sah’ ich"],
      ["geschieden, Diotima, und", "geschieden, Diotima und"],
    ],
  },
];

/** The paragraphs of the last letter's soliloquy after its first, each opened with „ as the print opens it. */
export const SOLILOQUY = [
  "Wie lang ists, dass sie dich entbehren?",
  "Es fallen die Menschen, wie faule Früchte",
  "Ihr Quellen der Erd’!",
  "Auch wir, auch wir sind nicht geschieden",
  "O Seele! Seele! Schönheit der Welt!",
  "Wie der Zwist der Liebenden",
  "Es scheiden und kehren im Herzen",
];

/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit): Hölderlin's
 * periods run long with no ; or : in them, and grouping cuts 16 of 1,192 at a comma.
 */
export const CUT_LIMIT = 0.014;

/** The headings of the books inside the volumes, as the print sets them. */
const BOOK_HEADINGS = ["Erstes Buch.", "Zweites Buch."];
/** A letter's heading, as de.wikisource keys the print's small capitals. */
const LETTER = /^(HYPERION|DIOTIMA) AN (BELLARMIN|DIOTIMA|HYPERION)\.?$/;
/** The heading inside a letter that goes on after a pause (see the header). */
const CONTINUED = "Fortsezung.";

/** A name in small capitals as the label sets it: "HYPERION AN BELLARMIN." → "Hyperion an Bellarmin". */
const letterLabel = (heading) => heading.replace(/\.$/, "").toLowerCase().replace(/(^|\s)(hyperion|bellarmin|diotima)/g, (_, space, name) => space + name[0].toUpperCase() + name.slice(1));

/** The typographic changes `printed` makes over the work, by kind. */
export const EXPECTED = { ss: 22, capitals: 36, dashes: 199, apostrophes: 21, quotes: 4 };

/**
 * The print's typography where de.wikisource keys it otherwise (see the header), each change counted in `counts`.
 */
export function printed(text, counts) {
  const count = (key) => () => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  const ss = count("ss");
  const capitals = count("capitals");
  const dashes = count("dashes");
  const apostrophes = count("apostrophes");
  const quotes = count("quotes");
  return text
    .replace(/ß/g, () => (ss(), "ss"))
    .replace(/(?<!\p{L})([ÄÖÜ])(?=\p{Ll})/gu, (_, capital) => (capitals(), { Ä: "Ae", Ö: "Oe", Ü: "Ue" }[capital]))
    .replace(/(?<=\s|^)[-–](?=\s|$)/g, () => (dashes(), "—"))
    .replace(/[´']/g, () => (apostrophes(), "’"))
    .replace(/[»«]/g, (mark) => (quotes(), mark === "»" ? "„" : "“"));
}

/** A run of wikitext as its paragraphs, each on one line. */
const paragraphsOf = (wikitext) =>
  cleanDeWikitext(wikitext)
    .split(/\n[ \t]*\n/)
    .map((block) => block.replace(/\s+/g, " ").trim())
    .filter(Boolean);

/**
 * A page's text as blocks: its paragraphs, and the stanzas of the song in the 58th letter ({ lines }, set in a <poem>
 * with each line indented further than the one before), de.wikisource's header box, its notes (<ref>: Hölderlin's
 * footnotes and de.wikisource's own) and its "Anmerkungen" section left out.
 */
function pageParagraphs(wikitext, what) {
  const body = wikitext
    .replace(/\{\{Textdaten[\s\S]*?\n\|?\}\}/, "")
    .replace(/<ref>[\s\S]*?<\/ref>/g, "")
    .replace(/\{\{Polytonisch\|([^{}|]*)\}\}/g, "$1")
    .replace(/==\s*Anmerkungen \(Wikisource\)\s*==[\s\S]*$/, "")
    .replace(/<references\s*\/>|\{\{[Rr]eferences\}\}/g, "");
  if (/<ref|\{\{Polytonisch/.test(body)) throw new Error(`${what}: a note or Greek left on the page`);
  return body.split(/(<poem>[\s\S]*?<\/poem>)/).flatMap((part) => {
    if (!part.startsWith("<poem>")) return paragraphsOf(part);
    return part
      .slice("<poem>".length, -"</poem>".length)
      .split(/\n[ \t]*\n/)
      .map((stanza) => ({ lines: stanza.split("\n").map((line) => paragraphsOf(line.replace(/\{\{idt\}\}/g, "")).join(" ")).filter(Boolean) }))
      .filter((stanza) => stanza.lines.length);
  });
}

/**
 * The work as books [{ title, sections: [{ label, scenes }] }] (see the header). `made[v]` applies volume v's errata
 * (errataFor), `counts` gathers the typographic changes.
 */
export function readHyperion(wikitexts, { made, counts }) {
  if (wikitexts.length !== PAGES.length) throw new Error(`${ID}: ${wikitexts.length} pages, not ${PAGES.length}`);
  const soliloquy = SOLILOQUY.map(() => 0);
  return VOLUMES.map((volume, v) => {
    const pages = wikitexts.slice(volume.first, VOLUMES[v + 1]?.first ?? wikitexts.length);
    const sections = [];
    let book = 0;
    let letters = 0;
    for (const [p, wikitext] of pages.entries()) {
      const what = `${ID}: ${PAGES[volume.first + p].title}`;
      let scenes = null;
      for (const paragraph of pageParagraphs(wikitext, what)) {
        if (paragraph === "Vorrede.") {
          if (v !== 0 || sections.length) throw new Error(`${what}: a Vorrede here`);
          sections.push({ label: "Vorrede", scenes: (scenes = [[]]) });
          continue;
        }
        const b = BOOK_HEADINGS.indexOf(paragraph);
        if (b >= 0) {
          if (b !== (v === 0 && sections.length === 1 ? 0 : 1)) throw new Error(`${what}: "${paragraph}" here`);
          book = b;
          letters = 0;
          continue;
        }
        if (LETTER.test(paragraph)) {
          letters += 1;
          sections.push({ label: `${BOOK_HEADINGS[book].slice(0, -1)}, ${letters}. Brief, ${letterLabel(paragraph)}`, scenes: (scenes = [[]]) });
          continue;
        }
        if (!scenes) throw new Error(`${what}: text before a heading: "${paragraph.slice(0, 60)}"`);
        if (paragraph === CONTINUED) {
          scenes.push([]);
          continue;
        }
        if (paragraph.lines) {
          scenes.at(-1).push({ lines: paragraph.lines.map((line) => printed(made[v].apply(line), counts)) });
          continue;
        }
        if (paragraph === "BREAK" || /^\u001e?\s*BREAK\s*\u001e?$/.test(paragraph)) continue;
        let text = printed(made[v].apply(paragraph), counts);
        const k = SOLILOQUY.findIndex((opening) => text.startsWith(opening));
        if (k >= 0) {
          soliloquy[k] += 1;
          text = `„${text}`;
        }
        scenes.at(-1).push(text);
      }
    }
    if (v === 1) soliloquy.forEach((n, k) => {
      if (n !== 1) throw new Error(`${ID}: the soliloquy's paragraph "${SOLILOQUY[k]}" found ${n} times`);
    });
    return {
      title: volume.title,
      sections: sections.map(({ label, scenes }) => ({ label, scenes: scenes.filter((scene) => scene.length).map((scene) => scenesOf(scene, (block) => (block.lines ? block : { text: block }), `${ID}: ${label}`)[0]) })),
    };
  });
}

/** The units of volume `v`, each erratum and typographic count checked over the whole work. */
export function volumeUnits(wikitexts, helpers, v) {
  const made = VOLUMES.map((volume) => errataFor(volume.errata, ID));
  const counts = {};
  const books = readHyperion(wikitexts, { made, counts });
  made.forEach((m) => m.check());
  for (const key of new Set([...Object.keys(counts), ...Object.keys(EXPECTED)])) {
    if ((counts[key] ?? 0) !== (EXPECTED[key] ?? 0)) throw new Error(`${ID}: typography "${key}" made ${counts[key] ?? 0} times, not ${EXPECTED[key] ?? 0}`);
  }
  return books[v].sections.flatMap(({ label, scenes }) => sectionUnits(scenes, helpers, { section: label, what: `${ID}: ${books[v].title}` }));
}

export default {
  id: ID,
  title: "Hyperion oder der Eremit in Griechenland",
  englishTitle: "Hyperion, or the Hermit in Greece",
  language: "de",
  author: "Friedrich Hölderlin",
  category: "novels",
  yearLabel: "1797–1799",
  description:
    "Der junge Grieche Hyperion erzählt seinem Freund Bellarmin in Briefen von seinem Lehrer Adamas, von der Freundschaft mit Alabanda, von seiner Liebe zu Diotima und vom gescheiterten Aufstand der Griechen gegen die Türken 1770, nach dem er, Diotima verloren, als Einsiedler in die Natur heimkehrt.",
  books: VOLUMES.map((volume, v) => ({
    title: volume.title,
    load: () => wsTexts(PAGES, { sha256: REVISIONS, what: ID }),
    units: (wikitexts, helpers) => {
      const units = volumeUnits(wikitexts, helpers, v);
      console.log(`${ID}: ${volume.title}, ${units.length} passages`);
      return units;
    },
  })),
};

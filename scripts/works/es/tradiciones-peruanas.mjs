// Tradiciones peruanas, Ricardo Palma (1872–1910), in the selection Las mejores tradiciones peruanas (Casa Editorial
// Maucci, Barcelona, 1918): Project Gutenberg #77298.
//
// Source: the Gutenberg file of 23 November 2025 (https://www.gutenberg.org/ebooks/77298), transcribed by Chuck Greif
// and Distributed Proofreaders from the Maucci printing (Colección de escritores americanos, directed by Ventura
// García Calderón), read with scripts/works/es/_gutenberg.mjs and pinned by the SHA-256 of the file as fetchText
// returns it (SHA256 below). The spelling is the print's (fué, dió, the preposition a unaccented). Palma died in 1919.
//
// A selection: the Tradiciones run to several hundred pieces in ten series (1872–1910), and the 1918 volume keeps 51
// of them, from Un predicador de lujo to Gethsemaní, the editors choosing, as their preface says, what a handy edition
// could hold. All 51 are kept, one book each, in the volume's order.
//
// Left out: the title page; the editors' preface ("RICARDO PALMA", unsigned, on the author at eighty) and the
// "AUTOBIOGRAFÍA" after it, a letter of Palma's the editors frame and introduce, neither of them a tradición; the
// half-title; under each title, its subtitle in capitals ("CRÓNICA DE LA ÉPOCA DEL VIRREY AMAT", "CUENTO
// DISPARATADO"), which heads the piece as its title does, and Palma's dedication in parentheses ("(A Carlos Toribio
// Robinet)", and Gethsemaní's "En el Album de la Señora Laura de Santa Cruz"); the date "(1870)" after ¡Pues bonita soy
// yo, la Castellanos!, which dates the writing; the closing "FIN"; the four notes after the index ([A]–[D]: La Broma,
// acemita, Cervantes's petition of 1594, zurrón-curriche) with their calls in the text; and the index, the list of
// Peru's viceroys and governors and the publisher's catalogue at the end.
//
// Typography only: the transcription's -- is a dash (—), and italics lose their underscores. The verse Palma quotes
// (coplas, décimas, the Perricholi's romancillo, the pasquines on the palace door, all set indented) keeps its lines,
// a stanza set off from the one before it, and so do the lines the print sets apart, such as the romancillo's title
// in capitals; the text after either starts a new line. Each is a block for groupBlocks (scripts/works/es/
// _prose-verse.mjs), which groups them with groupCut and gives each passage back its line breaks.
//
// Grouping: groupBlocks cuts a sentence longer than a card at its clauses, and after a comma where it has no ; or :
// to cut at (`commas`: the sentence against Leonor Michel that Rudamente, pulidamente, mañosamente copies, among
// others); a fragment too short for a card of its own joins the passage before it (`fragments: "before"`), and it
// throws if anything is left out.
//
// Sections: a tradición is cited by its title, or by its numbered parts ("1", "2"), with the title the print gives a
// part where it has one, in upper and lower case ("1. En que el lector hace conocimiento con una hembra del coco, de
// rechupete y tilín"); what comes before a tradición's first part is cited by its title. A scene break (the print's
// asterisks) ends a passage.

import { cleanInline } from "../../lib/gutenberg.mjs";
import { byScene } from "../../lib/scenes.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "./_prose-verse.mjs";

const ID = 77298;
const SHA256 = "ebd183963e38c6a96fe0daa9be52121434c6d48b0eef04cea0de4f19eff1ca57";
/** A scene break. */
const BREAK = Symbol("break");

/** The 51 tradiciones, in the volume's order, as their headings set them. */
export const TITLES = [
  "Un predicador de lujo", "Las orejas del alcalde", "Una vida por una honra", "¡Beba, padre, que le da la vida!...", "La emplazada",
  "Muerta en vida", "Rudamente, pulidamente, mañosamente", "La gatita de Mari-Ramos que halaga con la cola y araña con las manos",
  "¡A iglesia me llamo!", "El caballero de la Virgen", "Capricho de Limeña", "La niña del antojo", "La llorona del Viernes Santo",
  "Dónde y cómo el diablo perdió el poncho", "La conspiración de la saya y manto", "El ombligo de nuestro padre Adán", "Monja y cartujo",
  "El alcalde de Paucarcolla", "Genialidades de la «Perricholi»", "Mosquita muerta", "La misa negra", "Las clarisas de Trujillo",
  "La camisa de Margarita", "El príncipe del Líbano", "Creo que hay infierno", "Un drama íntimo", "La viudita",
  "El Obispo de los Retruécanos", "Los escrúpulos de Halicarnaso", "Los mosquitos de Santa Rosa", "Motín de limeñas",
  "La gran querella de los barberos", "La proeza de Benites", "Cosas tiene el rey cristiano que parecen de pagano", "La venganza de un cura",
  "Los panecitos de San Nicolás", "Un zapato acusador", "Dos palomitas sin hiel", "Una aventura amorosa del padre Chuecas",
  "Un tenorio americano", "El divorcio de la condesita", "El cigarrero de Huacho", "Zurrón-curriche", "Altivez de limeña",
  "¡Pues bonita soy yo, la Castellanos!", "El latín de una limeña", "Conversión de un libertino", "Un virrey hereje y un campanero bellaco",
  "¡¡Buena laya de fraile!!", "Traslado a Judas", "Gethsemaní",
];
/** The titles of numbered parts, which the print sets in capitals, in upper and lower case. */
const PART_TITLES = new Map([
  ["EN QUE EL LECTOR HACE CONOCIMIENTO CON UNA HEMBRA DEL COCO, DE RECHUPETE Y TILÍN", "En que el lector hace conocimiento con una hembra del coco, de rechupete y tilín"],
  ["MANO DE HISTORIA", "Mano de historia"],
  ["DONDE EL LECTOR HALLARÁ TRES RETRUÉCANOS NO REBUSCADOS, SINO HISTÓRICOS", "Donde el lector hallará tres retruécanos no rebuscados, sino históricos"],
  ["DONDE SE COMPRUEBA QUE A LA LARGA EL TORO FINA EN EL MATADERO Y EL LADRÓN EN LA HORCA", "Donde se comprueba que a la larga el toro fina en el matadero y el ladrón en la horca"],
  ["EN QUE SE COPIA UNA SENTENCIA QUE PUEDE ARDER EN UN CANDIL", "En que se copia una sentencia que puede arder en un candil"],
  ["AZOTES POR UN REPIQUE", "Azotes por un repique"],
  ["EL VIRREY HEREJE", "El virrey hereje"],
  ["LA VENGANZA DE UN CAMPANERO", "La venganza de un campanero"],
]);
const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
/** The calls of the four notes after the index, and how many there are. */
const NOTE_CALL = /\[[A-D]\]/g;
const NOTE_CALLS = 4;
/** The date of writing after ¡Pues bonita soy yo, la Castellanos!. */
const DATE_LINE = "(1870)";

/** The words of a block without its italics, to tell capitals (a subtitle, a part's title) from text. */
const plain = (block) => block.join(" ").replace(/_/g, "").trim();
const inCapitals = (block) => !/\p{Ll}/u.test(plain(block)) && /\p{Lu}{2}/u.test(plain(block));
/** A dedication or a date in parentheses, or Gethsemaní's italic line, under a title. */
const isFront = (block) => /^\(.*\)$/s.test(plain(block)) || /^\s*_[^_]+_$/.test(block.join(" ").trim()) || inCapitals(block);

/**
 * The tradiciones, [{ title, sections: [{ label, items }] }], from the Gutenberg text without its boilerplate. Each
 * item is BREAK or a block for groupBlocks ({ text, verse, before }). Throws when the text is not laid out as
 * checked.
 */
export function tradiciones(text) {
  const calls = (text.match(NOTE_CALL) ?? []).length;
  // The four calls in the text and the four notes after the index.
  if (calls !== 2 * NOTE_CALLS) throw new Error(`tradiciones-peruanas: expected ${NOTE_CALLS} note calls and notes, found ${calls}`);
  const lines = text.replace(NOTE_CALL, "").replace(/\r\n/g, "\n").split("\n");
  const end = lines.lastIndexOf("FIN");
  if (end < 0 || !lines.slice(end + 1).some((line) => line === "ÍNDICE")) throw new Error("tradiciones-peruanas: the volume no longer ends with FIN and the index");
  // The half-title after the autobiography opens the tradiciones.
  let from = lines.indexOf("LAS MEJORES TRADICIONES PERUANAS", lines.indexOf("AUTOBIOGRAFÍA"));
  if (from < 0) throw new Error("tradiciones-peruanas: the half-title is missing");
  const starts = TITLES.map((title) => {
    const at = lines.findIndex((line, i) => i > from && line === title && lines[i - 1] === "" && lines[i + 1] === "");
    if (at < 0 || at > end) throw new Error(`tradiciones-peruanas: the heading of ${title} is missing`);
    from = at;
    return at;
  });
  let dates = 0;
  const found = TITLES.map((title, t) => {
    const blocks = lines
      .slice(starts[t] + 1, starts[t + 1] ?? end)
      .join("\n")
      .split(/\n[ \t]*\n/)
      .map((block) => block.split("\n").filter((line) => line.trim()))
      .filter((block) => block.length);
    // The subtitle, the dedication or Gethsemaní's album line under the title.
    while (blocks.length && isFront(blocks[0])) blocks.shift();
    if (blocks.length && plain(blocks.at(-1)) === DATE_LINE) {
      blocks.pop();
      dates++;
    }
    const sections = [{ label: title, items: [] }];
    let previous = null; // "prose", "verse" or "apart": the kind of the block before
    for (let b = 0; b < blocks.length; b++) {
      const block = blocks[b];
      const numeral = NUMERALS.indexOf(plain(block).replace(/\.$/, ""));
      if (block.length === 1 && numeral >= 0) {
        // A numbered part, with the title the print may give it on the next block.
        let label = String(numeral + 1);
        if (blocks[b + 1] && inCapitals(blocks[b + 1]) && PART_TITLES.has(plain(blocks[b + 1]))) label += `. ${PART_TITLES.get(plain(blocks[++b]))}`;
        else if (blocks[b + 1] && inCapitals(blocks[b + 1]) && !/^\s/.test(blocks[b + 1][0])) throw new Error(`tradiciones-peruanas: an unknown part title in ${title}: ${plain(blocks[b + 1])}`);
        sections.push({ label, items: [] });
        previous = null;
        continue;
      }
      const items = sections.at(-1).items;
      if (block.length === 1 && /^\s*(\*\s*){3,}$/.test(block[0])) {
        items.push(BREAK);
        previous = null;
      } else if (block.every((line) => /^\s{2,}\S/.test(line))) {
        // Verse, a pasquín or a letrero: its lines, a stanza after another set off by a blank line.
        items.push(verseBlock(block.map((line) => cleanInline(line)), previous === "verse" ? "\n\n" : "\n"));
        previous = "verse";
      } else if (inCapitals(block)) {
        // A line the print sets apart, such as the romancillo's title.
        items.push(proseBlock(cleanInline(block.join(" ")), "\n"));
        previous = "apart";
      } else {
        if (block.some((line) => /^\s/.test(line))) throw new Error(`tradiciones-peruanas: a block indented in part in ${title}: ${block[0]}`);
        items.push(proseBlock(cleanInline(block.join(" ")), previous === "verse" || previous === "apart" ? "\n" : " "));
        previous = "prose";
      }
    }
    return { title, sections: sections.filter((s) => s.items.some((item) => item !== BREAK)) };
  });
  if (dates !== 1) throw new Error(`tradiciones-peruanas: expected the one date of writing, found ${dates}`);
  const texts = found.flatMap((t) => t.sections.flatMap((s) => s.items.filter((item) => item !== BREAK).map((item) => item.text)));
  if (texts.some((x) => /[[\]_#*]|--/.test(x))) throw new Error("tradiciones-peruanas: markup left in the text");
  return found;
}

/** The items of a section split at its scene breaks, each run starting a passage (its first block's `before` is moot). */
const scenes = (items) =>
  items.reduce((runs, item) => (item === BREAK ? runs.push([]) : runs.at(-1).push(item), runs), [[]]).filter((run) => run.length);

/**
 * One tradición's units, section by section and scene by scene, the first passage of each scene after the first
 * opening after a hard break (byScene); groupBlocks throws if any text is left out.
 */
export function tradicionUnits({ title, sections }, helpers, quoteStyle) {
  return sections.flatMap(({ label, items }) =>
    byScene(scenes(items), (run) =>
      groupBlocks(run.map((block, i) => (i === 0 ? { ...block, before: " " } : block)), helpers, { what: `tradiciones-peruanas: ${title}, ${label}`, quoteStyle, commas: true, fragments: "before" }).map(
        (unit) => ({ section: label, ...unit }),
      ),
    ),
  );
}

/** The volume's quotation style, from all its tradiciones. */
const quoteStyleOf = (parsed, helpers) =>
  helpers.detectQuoteStyle(parsed.flatMap((t) => t.sections.flatMap((s) => s.items.filter((item) => item !== BREAK).map((item) => item.text))).join(" "));

export default {
  id: "tradiciones-peruanas",
  title: "Tradiciones peruanas",
  englishTitle: "Peruvian Traditions",
  language: "es",
  author: "Ricardo Palma",
  category: "series-canons",
  yearLabel: "1872–1910",
  description: "Desde el sermón del padre Samamé en Huacho hasta Gethsemaní, cincuenta y una tradiciones del Perú virreinal y republicano en la selección de 1918.",
  books: TITLES.map((title, t) => ({
    title,
    load: (helpers) => gutenbergText(helpers, ID, SHA256),
    units: (text, helpers) => {
      const parsed = tradiciones(text);
      return tradicionUnits(parsed[t], helpers, quoteStyleOf(parsed, helpers));
    },
  })),
};

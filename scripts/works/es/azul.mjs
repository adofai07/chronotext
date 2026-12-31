// Azul..., Rubén Darío (Valparaíso, 1888; enlarged 1890): Project Gutenberg #52894.
//
// Source: the Gutenberg file of 25 August 2016 (https://www.gutenberg.org/ebooks/52894), transcribed by Josep Cols
// Canals, Chuck Greif and Distributed Proofreaders from volume IV of Darío's Obras completas (Editorial Mundo Latino,
// Madrid; printed by José Yagües, October 1917; illustrated by Enrique Ochoa), the enlarged text of 1890, read with
// scripts/works/es/_gutenberg.mjs and pinned by the SHA-256 of the file as fetchText returns it (SHA256 below). The
// spelling is the print's (fué, vió, obscuro). Darío died in 1916. The year is the first edition's and the enlarged
// one's, "1888 / 1890", as la-celestina gives the Comedia's and the Tragicomedia's, since the text is the enlarged one.
//
// The whole book is kept, in its order, one book for each tale and for each of the groups the print heads: the ten
// tales from El Rey Burgués to Palomas blancas y garzas morenas; En Chile, Ricardo's twelve pictures of Valparaíso and
// Santiago; La muerte de la emperatriz de la China and A una estrella, the two tales after them; the poems of El año
// lírico; the Sonetos; and the Medallones.
//
// Left out: Juan Valera's two letters to Darío (Madrid, October 1888), which the volume prints before the tales as its
// prologue and which are Valera's, not Darío's; the title page; Enrique Ochoa's illustrations and their captions
// ([Illustration: …], and the last tercet of De invierno, which the transcription sets as the caption of the picture
// before the Sonetos, under no bracket: it is in the sonnet itself); the subtitle under a title, which heads the
// piece as its title does ("(CANTO ALEGRE)", "(CUENTO GRIEGO)", "(CUENTO PARISIENSE)", "(ROMANZA EN PROSA)"); the
// dedication under Caupolicán ("A Enrique Hernández Miyares."); and the index and the colophon at the end. Kept as
// lines of their poems: Autumnal's epigraph ("Eros, Vita, Lumen.") and the "(De Armand Silvestre.)" under Pensamientos
// de otoño.
//
// Typography only: the transcription's -- is a dash (—), and italics lose their underscores; one slip of the
// transcription is put right (ERRATA: "«Hong Kon», 18 de Enero" for "«Hong Kong, 18"). The poems keep their
// lines, a stanza set off from the one before it by a blank line, and so does the quatrain the bird sings in El pájaro
// azul; Robert's letter in La muerte de la emperatriz de la China, set indented, keeps its paragraphs and the
// signature under them on lines of their own; the text after either starts a new line. Each is a block for groupBlocks
// (scripts/works/es/_prose-verse.mjs), which groups them with groupCut and gives each passage back its line breaks. A scene break (the
// print's asterisks, between the movements of a tale or a poem) ends a passage, and the passage after it is marked as
// opening after a hard break (`breakBefore`), which no merge crosses (reviewable in scripts/lib/review.mjs).
//
// Sections: a tale is cited by its title, which the citation shows once; En Chile's pictures and the Medallones by
// the print's numbers and their titles ("8. Un retrato de Watteu", as the print spells it); the poems of El año
// lírico and the Sonetos by their titles, and Estival's three parts by its title and their numbers ("Estival · 2").

import { cleanInline, stripBracketBlocks } from "../../lib/gutenberg.mjs";
import { gutenbergText } from "./_gutenberg.mjs";
import { groupBlocks, proseBlock, verseBlock } from "./_prose-verse.mjs";

const ID = 52894;
const SHA256 = "556c8b2282ceda9d16df9b794826221eda97e29212bb996fa98313e22e7d831e";
/** A scene break. */
const BREAK = Symbol("break");

/**
 * The book's headings in order: [heading line(s) as the text sets them, section label, the book it opens or null].
 * A numbered heading is two lines, the numeral and the title; En Chile and El año lírico have no heading of their own
 * in the text (their names are on Ochoa's pictures), so their first piece opens the book.
 */
const HEADINGS = [
  [["EL REY BURGUÉS"], "El Rey Burgués", "El Rey Burgués"],
  [["EL SÁTIRO SORDO"], "El sátiro sordo", "El sátiro sordo"],
  [["LA NINFA"], "La ninfa", "La ninfa"],
  [["EL FARDO"], "El fardo", "El fardo"],
  [["EL VELO DE LA REINA MAB"], "El velo de la reina Mab", "El velo de la reina Mab"],
  [["LA CANCIÓN DEL ORO"], "La canción del oro", "La canción del oro"],
  [["EL RUBÍ"], "El rubí", "El rubí"],
  [["EL PALACIO DEL SOL"], "El palacio del Sol", "El palacio del Sol"],
  [["EL PÁJARO AZUL"], "El pájaro azul", "El pájaro azul"],
  [["PALOMAS BLANCAS Y GARZAS MORENAS"], "Palomas blancas y garzas morenas", "Palomas blancas y garzas morenas"],
  [["I", "EN BUSCA DE CUADROS"], "1. En busca de cuadros", "En Chile"],
  [["II", "ACUARELA"], "2. Acuarela", null],
  [["III", "PAISAJE"], "3. Paisaje", null],
  [["IV", "AGUA FUERTE"], "4. Agua fuerte", null],
  [["V", "LA VIRGEN DE LA PALOMA"], "5. La Virgen de la Paloma", null],
  [["VI", "LA CABEZA"], "6. La cabeza", null],
  [["VII", "ACUARELA"], "7. Acuarela", null],
  [["VIII", "UN RETRATO DE WATEU"], "8. Un retrato de Watteu", null],
  [["IX", "NATURALEZA MUERTA"], "9. Naturaleza muerta", null],
  [["X", "AL CARBÓN"], "10. Al carbón", null],
  [["XI", "PAISAJE"], "11. Paisaje", null],
  [["XII", "EL IDEAL"], "12. El ideal", null],
  [["LA MUERTE DE LA EMPERATRIZ DE LA CHINA"], "La muerte de la emperatriz de la China", "La muerte de la emperatriz de la China"],
  [["A UNA ESTRELLA"], "A una estrella", "A una estrella"],
  [["PRIMAVERAL"], "Primaveral", "El año lírico"],
  [["ESTIVAL", "I"], "Estival · 1", null],
  [["II"], "Estival · 2", null],
  [["III"], "Estival · 3", null],
  [["AUTUMNAL"], "Autumnal", null],
  [["INVERNAL"], "Invernal", null],
  [["PENSAMIENTOS DE OTOÑO"], "Pensamientos de otoño", null],
  [["A UN POETA"], "A un poeta", null],
  [["ANAGKE"], "Anagke", null],
  [["SONETOS", "CAUPOLICÁN"], "Caupolicán", "Sonetos"],
  [["VENUS"], "Venus", null],
  [["DE INVIERNO"], "De invierno", null],
  [["MEDALLONES", "I", "LECONTE DE LISLE"], "1. Leconte de Lisle", "Medallones"],
  [["II", "CATULLE MENDES"], "2. Catulle Mendes", null],
  [["III", "WALT WHITMAN"], "3. Walt Whitman", null],
  [["IV", "J. J. PALMA"], "4. J. J. Palma", null],
  [["V", "SALVADOR DÍAZ MIRON"], "5. Salvador Díaz Mirón", null],
];
/** The books, in order. */
export const BOOKS = HEADINGS.filter(([, , book]) => book).map(([, , book]) => book);
/** What heads a piece under its title and is left out: the subtitles and Caupolicán's dedication. */
const UNDER_TITLES = new Set(["(CANTO ALEGRE)", "(CUENTO GRIEGO)", "(CUENTO PARISIENSE)", "(ROMANZA EN PROSA)", "A Enrique Hernández Miyares."]);
/** The last tercet of De invierno as the caption of Ochoa's picture before the Sonetos (see the header). */
const CAPTION = ["como una rosa roja que fuera flor de lis;", "abre los ojos; mírame, con su mirar risueño,", "y en tanto cae la nieve del cielo de París."];
/**
 * A slip of the transcription: Suzette reads the letter's dateline, «Hong Kong, 18 de Enero...», as Recaredo has read
 * it a few lines before, and its g came out as a closing quotation mark.
 */
const ERRATA = [["«Hong Kon», 18", "«Hong Kong, 18", 1]];
/** An indented block with a line this long is prose (Robert's letter), not verse. */
const PROSE_LINE = 55;
/** A line no longer than this after a letter's indented paragraphs is its signature (Robert's, "_Robert_.»"). */
const SIGNATURE = 20;

/**
 * The book's pieces, [{ book, sections: [{ label, items }] }], from the Gutenberg text without its boilerplate. Each
 * item is BREAK or a block for groupBlocks ({ text, verse, before }). Throws when the text is not laid out as checked.
 */
export function pieces(text) {
  for (const [wrong, right, times] of ERRATA) {
    if (text.split(wrong).length - 1 !== times) throw new Error(`azul: "${wrong}" does not occur ${times} times`);
    text = text.replaceAll(wrong, right);
  }
  const lines = stripBracketBlocks(text.replace(/\r\n/g, "\n"), ["Illustration"]).split("\n");
  const end = lines.lastIndexOf("INDICE");
  if (end < 0) throw new Error("azul: the index is missing");
  // Each heading's lines on lines of their own, in order, after Valera's letters ("JUAN VALERA" signs the second).
  let from = lines.indexOf("JUAN VALERA");
  if (from < 0) throw new Error("azul: Valera's signature is missing");
  const marks = HEADINGS.map(([heading]) => {
    const at = lines.findIndex((line, i) => i > from && lines[i - 1] === "" && heading.every((part, k) => {
      // The parts of a heading follow each other across blank lines only.
      let j = i;
      for (let n = 0; n < k; n++) {
        j++;
        while (j < lines.length && lines[j] === "") j++;
      }
      return lines[j] === part;
    }));
    if (at < 0 || at > end) throw new Error(`azul: heading ${heading.join(" / ")} not found`);
    let last = at;
    for (let n = 1; n < heading.length; n++) {
      last++;
      while (lines[last] === "") last++;
    }
    from = last;
    return [at, last + 1];
  });
  let captions = 0;
  const sections = HEADINGS.map(([, label, book], h) => {
    const blocks = lines
      .slice(marks[h][1], marks[h + 1]?.[0] ?? end)
      .join("\n")
      .split(/\n[ \t]*\n/)
      .map((block) => block.split("\n").filter((line) => line.trim()))
      .filter((block) => block.length);
    while (blocks.length && UNDER_TITLES.has(blocks[0].join(" ").trim())) blocks.shift();
    if (label === "Anagke") {
      const caption = blocks.pop()?.map((line) => line.trim());
      if (JSON.stringify(caption) !== JSON.stringify(CAPTION)) throw new Error("azul: the caption before the Sonetos is not where it was");
      captions++;
    }
    const items = [];
    let previous = null; // "prose", "verse" or "apart"
    for (const block of blocks) {
      if (block.length === 1 && /^\s*(\*\s*){3,}$/.test(block[0])) {
        items.push(BREAK);
        previous = null;
      } else if (block.every((line) => /^\s{2,}\S/.test(line)) && !block.some((line) => line.trim().length > PROSE_LINE)) {
        items.push(verseBlock(block.map((line) => cleanInline(line)), previous === "verse" ? "\n\n" : "\n"));
        previous = "verse";
      } else if (block.every((line) => /^\s{2,}\S/.test(line))) {
        // A paragraph of Robert's letter, on a line of its own.
        items.push(proseBlock(cleanInline(block.join(" ")), "\n"));
        previous = "apart";
      } else {
        if (block.some((line) => /^\s/.test(line))) throw new Error(`azul: a block indented in part under ${label}: ${block[0]}`);
        // An epigraph or an attribution set alone over a poem keeps a line of its own, and the poem starts a new one;
        // so does the signature under Robert's letter, a short line after it, and the narration after it starts a new
        // one.
        const signature = previous === "apart" && block.length === 1 && block[0].trim().length <= SIGNATURE;
        items.push(proseBlock(cleanInline(block.join(" ")), previous === "verse" || previous === "apart" ? "\n" : " "));
        previous = (book === null && /^[_(]/.test(block[0])) || signature ? "apart" : "prose";
      }
    }
    return { book, label, items };
  });
  if (captions !== 1) throw new Error("azul: the caption before the Sonetos is missing");
  const texts = sections.flatMap((s) => s.items.filter((item) => item !== BREAK).map((item) => item.text));
  if (texts.some((x) => /[[\]_#*]|--/.test(x))) throw new Error("azul: markup left in the text");
  // Sections under the books they belong to.
  return sections.reduce((list, { book, label, items }) => {
    if (book) list.push({ book, sections: [] });
    list.at(-1).sections.push({ label, items });
    return list;
  }, []);
}

/** The items of a section split at its scene breaks, each run starting a passage. */
const scenes = (items) =>
  items.reduce((runs, item) => (item === BREAK ? runs.push([]) : runs.at(-1).push(item), runs), [[]]).filter((run) => run.length);

/**
 * One book's units, section by section and scene by scene, each scene after the first after a hard break; groupBlocks
 * throws if any text is left out.
 */
export function pieceUnits({ book, sections }, helpers, quoteStyle) {
  return sections.flatMap(({ label, items }) =>
    scenes(items).flatMap((run, s) =>
      groupBlocks(run.map((block, i) => (i === 0 ? { ...block, before: " " } : block)), helpers, { what: `azul: ${book}, ${label}`, quoteStyle, fragments: "before" }).map((unit, i) => ({
        section: label,
        ...unit,
        ...(s > 0 && i === 0 ? { breakBefore: true } : {}),
      })),
    ),
  );
}

/** The book's quotation style, from all its pieces. */
const quoteStyleOf = (parsed, helpers) =>
  helpers.detectQuoteStyle(parsed.flatMap((p) => p.sections.flatMap((s) => s.items.filter((item) => item !== BREAK).map((item) => item.text))).join(" "));

export default {
  id: "azul",
  title: "Azul...",
  englishTitle: "Azul",
  language: "es",
  author: "Rubén Darío",
  category: "series-canons",
  yearLabel: "1888 / 1890",
  description: "Desde El Rey Burgués hasta los Medallones de Leconte de Lisle a Díaz Mirón, los cuentos y versos con que Darío abrió el modernismo.",
  books: BOOKS.map((book, b) => ({
    title: book,
    load: (helpers) => gutenbergText(helpers, ID, SHA256),
    units: (text, helpers) => {
      const parsed = pieces(text);
      return pieceUnits(parsed[b], helpers, quoteStyleOf(parsed, helpers));
    },
  })),
};

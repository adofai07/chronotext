// La Celestina (Tragicomedia de Calisto y Melibea), Fernando de Rojas: the Comedia in sixteen autos (Burgos, 1499),
// grown into the Tragicomedia in twenty-one (1502), the text read here.
//
// Source: Spanish Wikisource, "La Celestina (1913)", one page for each part of the play (PAGES: the revision pinned,
// read as MediaWiki renders it with wsRendered in _wikisource.mjs, cached as .cache/web/es/ws/parse-<revid>.json, and
// the SHA-256 of its paragraphs, `pinned`). The text is Julio Cejador y Frauca's edition (Madrid, La Lectura, 1913,
// Clásicos Castellanos), in its old spelling (nueuos, dize, fazer, e) with modern accents; his notes are not
// transcribed. The colophon under Proaza's verses names the printing Cejador followed: Valencia, Juan Joffre, 21
// February 1514.
// Wikisource has the play as the Tragicomedia prints it after its prelims: the Prólogo ("Todas las cosas ser criadas
// a manera de contienda o batalla…"), the "Argumento de toda la obra", the twenty-one autos, the author's closing
// octaves ("Concluye el autor") and the corrector Alonso de Proaza's verses. The preliminaries the Tragicomedia sets
// before the Prólogo, the letter "El autor a un su amigo" and the acrostic octaves "El autor, escusándose de su
// yerro…" (whose initials Proaza's sixth octave tells the reader to join), are not in this source, and so not here.
//
// Cleaning:
//   - the editor's matter goes: the "Refranes y frases proverbiales" Cejador lists after Proaza's verses (the last
//     page from its heading on); two of his note numbers the transcription runs into words ("cuchillada479",
//     "ascuras627", in autos 4 and 6); and his stage directions in parentheses, which the prints do not have
//     ("PÁRMENO.- (Aparte.) Ensañada está mi madre…", "(Aparte. Escondida.)": 13 in all);
//   - the headings go: the title the "Argumento de toda la obra" opens with ("SIGUIESE / LA COMEDIA O TRAGICOMEDIA
//     DE CALISTO Y MELIBEA, COMPUESTA EN REPREHENSIÓN DE LOS LOCOS ENAMORADOS…") and its list of the persons of the
//     play, each auto's heading over its argument ("ARGUMENTO DEL PRIMER AUTO DESTA COMEDIA") and its list of the
//     persons who speak in it ("PÁRMENO, CALISTO, MELIBEA, …"), and the printer's colophon under Proaza's last octave
//     ("TRAGICOMEDIA DE CALISTO E ME- / LIBEA. AGORA NUEUAMENTE REUI- / STA E CORREGIDA…");
//   - each auto's argument stays, as the prints set it before the auto, a paragraph without a speaker, which no merge
//     joins to the auto's first speech: that speech opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs);
//   - a speech keeps its speaker, as the play kind of the English plays sets one ("CALISTO. En esto veo, Melibea, la
//     grandeza de Dios."), for the source's "CALISTO.-"; the songs, which the source heads with the singer's name alone
//     ("CALISTO" over his coplas in auto 8, "LUCRECIA, / MELIBEA" over the song they sing in auto 19), and Sempronio's
//     romance in auto 1, whose name has no ".-" ("SEMPRONIO Mira Nero de Tarpeya…"), are speeches of that speaker;
//   - verse keeps its lines: the lines of Lucan the Prólogo quotes, the songs, the closing octaves and Proaza's,
//     whose headings ("Al lector", "Prosigue e aplica", "Dize el modo que se ha de tener leyendo esta tragicomedia")
//     stay over their stanzas, as printed.
//
// Sections: the Prólogo, the Argumento de toda la obra, the twenty-one autos, "Concluye el autor", and "Alonso de
// Proaza corrector de la impresión", by the titles Wikisource gives their pages, but for the autos: those titles follow
// the edition's headings, which name them in many ways ("Aucto primero", "El segundo aucto" … "El aucto onzeno" …
// "Veynte e un aucto"), so each is labelled by one word and its number, as el-conde-lucanor labels its exemplos, the
// number in Roman figures, as the plays number their scenes and as the autos are cited ("Auto I" … "Auto XXI").
//
// Grouping: the speeches with groupPlayLines (scripts/lib/chunker.mjs, the Spanish helper), as the English plays'
// prose speeches are grouped, each passage opening with its speaker's name and cut, where a speech is longer than a
// card, at the end of a sentence where one will do; the Prólogo, the arguments and the verse with groupBlocks
// (_prose-verse.mjs), which groups as groupProse does after cutting a sentence longer than a card at its clauses and
// keeps the lines of verse. The module throws if any text is left out. A passage that carries on the speech the one
// before it ends with names its speaker again; it records that name, what parted the two (a space inside a paragraph
// of prose) and the marks the cut added (speechSeams, scripts/lib/repeats.mjs), so that a merge of the two reads as
// one speech.

import { speechSeams } from "../../lib/repeats.mjs";
import { groupBlocks, proseBlock, verseBlock } from "./_prose-verse.mjs";
import { pinned, renderedText, wsRendered } from "./_wikisource.mjs";

const ID = "la-celestina";
const TITLE = "La Celestina";
const BASE = "La Celestina (1913)";

/** The pages, in order: [revid, the page's title under BASE, the SHA-256 of its rendered paragraphs]. */
export const PAGES = [
  [1529730, "Prólogo", "2823ccdcae8d492cb8b45f77a0c58d609338b1b8f31e18f4f846fec1a4877caa"],
  [1631138, "Argumento de toda la obra", "2a90ea9fb48a032c10c658de96406036ad5bb191b872efa0d2472f7244d5eede"],
  [1631139, "Aucto primero", "314b3e38d3137cdfae19a9e2a2b80fdc304505aa04f658d30b3ebfe06b2ff48b"],
  [1631140, "El segundo aucto", "f02c9b99787fac4c8c76b4833f3196054d88b42af147014da73e11582ccc7722"],
  [1631141, "El tercer aucto", "204c80c401f963f679a99ba580d86f1aebc711b67f99fcab0a39dc4d2eebd094"],
  [1631142, "El aucto quarto", "971d8f1ab3f2982e9e800cf67ff950069ebd49522cc04068b06ca54878296c62"],
  [1631143, "El aucto quinto", "7437d145126c86d11b7e857c3ff0d51143b6373b37617fba5248a34b8f1de3f9"],
  [1631144, "El aucto sesto", "fa419344bc88fa2456fa3018ba626f508ba7e6c64106b93cdca76e163111c28d"],
  [1631177, "El sétimo aucto", "e4de4c771f503d7d0e28d56313a804e65736f501549473a6cf32a9541967b116"],
  [1631178, "El octavo aucto", "b9643f64bd2b7c80c5b63f62eaa2b413c16a3a6014f60228e6c128dc28aa69dd"],
  [1631212, "El aucto noveno", "33009ff877ca0e82ef524f4e12279fddd00c23610276b74e9dca769ddff3442f"],
  [1631213, "El décimo aucto", "cfd154be1a30458bad3ecf8fccac2bb3fca9ac7b43ae61e61390c00f17e05de8"],
  [1631214, "El aucto onzeno", "a33d5543464e7cbb3859ecb1efd90d59806876bc6d090906d18e40f3a46aa839"],
  [1631215, "El aucto dozeno", "3ad2b334d2874ebafb5b1eb471861c092312756b3310ea48ee4671c3bfec949b"],
  [1631216, "Aucto trezeno", "ccbe29010739edfdb3484cf494ad1521dae3a46b70bdf8b7f318708378fb9386"],
  [1631217, "Aucto quatorzeno", "c60af575fd060f331c93470c1de11dc737bcd26c902e2290f9273e403d29cda7"],
  [1631218, "Aucto dézimoquinto", "a2a2259657349a6018ca88adb9f053a388e06f8dcd71bb2cb8efd5f69c8d0ec1"],
  [1631219, "Aucto décimo sesto", "26ae8ad1d38dbc03bb0cc9463c417bd194b67d503cf043f60ab7dc2122a6723a"],
  [1631220, "Aucto décimo séptimo", "2c6b50af3b6c5bd1e1c29a43531b39edc9285cb19370e89e778d5e3258642739"],
  [1631221, "Aucto décimo octavo", "b774615ce6e0153699980b8cd6ab304e59908b5679605dae6d56afa3df844a17"],
  [1631222, "Aucto décimonono", "48b111b86f8ecffb32ea46bc851221719bdd1e76d1ad22ea4edf8ac9e2ec60b6"],
  [1631223, "El veyteno aucto", "82eb937e6b21ab4c8babacbc8367b26350bed3a649a02413e9fcca156a167d8c"],
  [1631224, "Veynte e un aucto", "abe096268f8cf583e8f56bab87b49c573b57222e7e076d37015b933d1c95664b"],
  [1631225, "Concluye el autor", "0a7045d9f3bfdfb77330f6aa0549b45dc9dae08856f3c70abe5cd2cd1622964b"],
  [1631226, "Alonso de Proaza corrector de la impresión", "382b141a685e4353a4abe65e3aa4697aeb83a577e1007c7479872fa2f97c0237"],
];
/** The autos' numbers, in Roman figures. */
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];
/** The section labels, in order: the pages' titles, but for the twenty-one autos after the first two ("Auto I"). */
export const LABELS = PAGES.map(([, title], i) => (i >= 2 && i < 2 + ROMAN.length ? `Auto ${ROMAN[i - 2]}` : title));

/** The title and the list of persons on the page of the Argumento de toda la obra, around the argument. */
const ARGUMENT_TITLE = ["SIGUIESE", "LA COMEDIA O TRAGICOMEDIA DE CALISTO Y MELIBEA, COMPUESTA EN REPREHENSIÓN DE LOS LOCOS ENAMORADOS, QUE, VENCIDOS EN SU DESORDENADO APETITO, A SUS AMIGAS LLAMAN E DIZEN SER SU DIOS. ASSÍ MESMO FECHA EN AVISO DE LOS ENGAÑOS DE LAS ALCAHUETAS E MALOS E LISONJEROS SIRUIENTES."];
const PERSONS = /^CALISTO, mancebo enamorado\.\n/;
/** An auto's heading over its argument (the eighth's page runs its own title before it). */
const AUTO_HEADING = /^(?:El octauo aucto )?ARGUMENTO DEL [A-ZÁÉÍÓÚ ]+? AUC?TO(?: DESTA COMEDIA)?:? ?/;
/** The list of the persons who speak in an auto. */
const SPEAKERS = /^[A-ZÁÉÍÓÚÑ]+(?:, [A-ZÁÉÍÓÚÑ]+)*\.$/;
/** A speech, as the source sets its speaker. */
const SPEECH = /^([A-ZÁÉÍÓÚÑ]+)\.- ?/;
/** A line that is a singer's name, over a song. */
const SINGER = /^[A-ZÁÉÍÓÚÑ]+,?$/;
/** Sempronio's romance in auto 1, whose name the source sets without ".-". */
const ROMANCE = "SEMPRONIO Mira Nero de Tarpeya";
/** The editor's matter inside the play (see the header), each with how often it occurs. */
const EDITOR = [
  [/(?<=cuchillada)479(?=,)/g, 1],
  [/(?<=ascuras)627(?=\.)/g, 1],
  [/\(Aparte\.(?: Escondida\.)?\) /g, 13],
];
/** The heading of the editor's list of refranes, on the last page, and the colophon's first line before it. */
const REFRANES = "Refranes y frases proverbiales";
const COLOPHON = /^TRAGICOMEDIA DE CALISTO E ME-\n/;

/**
 * U+2063 INVISIBLE SEPARATOR, before a line of a song while it is grouped: groupPlayLines runs a line of a speech that
 * opens in lower case on with the one before it, as prose wrapped by a print, and a song's lines must keep theirs.
 */
const SONG_LINE = "\u2063";
/** How wide a piece of a speech is, at most, for groupPlayLines to cut it at (its `proseWidth`). */
const PIECE = 120;

/** Each page's paragraphs, checked against their pinned digests, and its headings. */
export function pagesOf(htmls) {
  return PAGES.map(([revid, title, sha256], i) => {
    const { headings, paragraphs, missingPages } = renderedText(htmls[i]);
    if (missingPages.length) throw new Error(`${ID}: ${title} has scan pages nobody typed: ${missingPages.join(", ")}`);
    return { title, label: LABELS[i], headings, paragraphs: pinned(paragraphs, sha256, `${ID}: Wikisource revid ${revid} (${title})`) };
  });
}

/** An auto's paragraphs as its argument and its speeches ([{ speaker, lines }]), the editor's matter taken out. */
export function parseAuto({ title, paragraphs }) {
  const [heading, ...rest] = paragraphs;
  if (!AUTO_HEADING.test(heading)) throw new Error(`${ID}: ${title} does not open with its argument's heading`);
  // The argument follows its heading in the same paragraph, or (auto 1) in the next.
  const argument = heading.replace(AUTO_HEADING, "") || rest.shift();
  if (!SPEAKERS.test(rest.shift() ?? "")) throw new Error(`${ID}: ${title} has no list of its speakers after the argument`);
  const speeches = [];
  for (const paragraph of rest) {
    const lines = paragraph.split("\n");
    const speech = SPEECH.exec(paragraph);
    const singers = [];
    while (lines.length && SINGER.test(lines[0]) && !speech) singers.push(lines.shift());
    if (speech) speeches.push({ speaker: speech[1], lines: [paragraph.slice(speech[0].length).split("\n")[0], ...lines.slice(1)] });
    else if (singers.length) speeches.push({ speaker: singers.join(" "), lines });
    else if (paragraph.startsWith(ROMANCE)) speeches.push({ speaker: "SEMPRONIO", lines: [paragraph.slice("SEMPRONIO ".length)] });
    else if (!speeches.length) throw new Error(`${ID}: ${title} has text before its first speech: "${paragraph.slice(0, 60)}"`);
    else speeches.at(-1).lines.push(...lines);
  }
  for (const speech of speeches) speech.lines = speech.lines.filter((line) => line.trim());
  if (speeches.some((speech) => !speech.lines.length && !SINGER.test(speech.speaker))) throw new Error(`${ID}: ${title} has a speech without words`);
  return { argument, speeches: speeches.filter((speech) => speech.lines.length) };
}

/**
 * A run of verse paragraphs as blocks: a heading set over a stanza (a paragraph of one line with no stop) goes with
 * it, a line above it; each stanza after the first starts after a blank line.
 */
function verseBlocks(paragraphs) {
  const blocks = [];
  let heading = null;
  for (const paragraph of paragraphs) {
    const lines = paragraph.split("\n");
    if (lines.length === 1 && !/[.!?;:,]$/.test(paragraph)) {
      if (heading) throw new Error(`${ID}: two headings in a row: "${heading}"`);
      heading = paragraph;
      continue;
    }
    blocks.push(verseBlock(heading ? [heading, ...lines] : lines, blocks.length ? "\n\n" : " "));
    heading = null;
  }
  if (heading) throw new Error(`${ID}: a heading with no stanza: "${heading}"`);
  return blocks;
}

/**
 * The play's units, part by part; throws if anything is left out. `htmls` are the pages' rendered HTML, in the order
 * of PAGES. Units from groupBlocks keep what parts them (a space in prose), since the work's joiner is a line break.
 */
export function buildUnits(htmls, helpers) {
  const found = new Map();
  const pages = pagesOf(htmls).map((page) => {
    let text = page.paragraphs.join("\u001F");
    for (const [re] of EDITOR) {
      found.set(re, (found.get(re) ?? 0) + (text.match(re)?.length ?? 0));
      text = text.replace(re, "");
    }
    return { ...page, paragraphs: text.split("\u001F") };
  });
  for (const [re, count] of EDITOR) if (found.get(re) !== count) throw new Error(`${ID}: ${re} occurs ${found.get(re)} times, not ${count}`);
  const total = (re) => pages.reduce((n, page) => n + (page.paragraphs.join("\n").match(re)?.length ?? 0), 0);
  if (total(/\p{L}\d/gu) || total(/\(Aparte/g)) throw new Error(`${ID}: a note number or a stage direction is left`);
  /** Units of prose or verse blocks, each after the first keeping the space or line break before it. */
  const grouped = (blocks, label) =>
    groupBlocks(blocks, helpers, { what: `${ID} ${label}`, commas: true, fragments: "before" }).map((unit, i) => ({ section: label, ...unit, ...(i > 0 ? { joinBefore: unit.joinBefore ?? " " } : {}) }));
  return pages.flatMap((page) => {
    const { title, label, paragraphs } = page;
    if (title === "Prólogo") {
      // Its two short paragraphs are the lines of Lucan it quotes ("Non puppim retinens, Euro tendente rudentes, / In
      // mediis Echeneis aquis."), one block of verse; the rest is prose, and the prose after the verse starts a line.
      const blocks = [];
      for (const p of paragraphs) {
        const verse = p.length <= 60;
        if (verse && blocks.at(-1)?.verse) blocks[blocks.length - 1] = verseBlock([...blocks.at(-1).text.split("\n"), p], "\n");
        else if (verse) blocks.push(verseBlock([p], "\n"));
        else blocks.push(proseBlock(p, blocks.at(-1)?.verse ? "\n" : " "));
      }
      if (blocks.filter((b) => b.verse).length !== 1) throw new Error(`${ID}: ${title} is not as it was`);
      return grouped(blocks, label);
    }
    if (title === "Argumento de toda la obra") {
      const [a, b, argument, persons, ...more] = paragraphs;
      if (a !== ARGUMENT_TITLE[0] || b !== ARGUMENT_TITLE[1] || !PERSONS.test(persons) || more.length) throw new Error(`${ID}: ${title} is not as it was`);
      return grouped([proseBlock(argument)], label);
    }
    if (title === "Concluye el autor") return grouped(verseBlocks(paragraphs), label);
    if (title === "Alonso de Proaza corrector de la impresión") {
      // The colophon, and the editor's list under its own heading right after it.
      const end = paragraphs.findIndex((p) => COLOPHON.test(p));
      if (end < 0 || !page.headings.some((h) => h.title === REFRANES && h.index === end + 1)) throw new Error(`${ID}: ${title}: no colophon before the refranes`);
      return grouped(verseBlocks(paragraphs.slice(0, end)), label);
    }
    const { argument, speeches } = parseAuto(page);
    // A song's lines (a speech's short lines, where it has more than one) each keep a line of their own.
    const marked = speeches.map(({ speaker, lines }) => ({ speaker, lines: lines.map((line) => (lines.length > 1 && line.length <= 60 ? `${SONG_LINE}${line}` : line)) }));
    const passages = helpers.groupPlayLines(marked, { proseWidth: PIECE }).map((text) => text.replaceAll(SONG_LINE, ""));
    // Every letter of the speeches arrives, in order, once: the passages without the speakers' names they open lines
    // with (a speech cut over two passages names its speaker in both).
    const letters = (text) => text.replace(/[^\p{L}\p{N}]+/gu, "");
    const said = letters(speeches.flatMap(({ lines }) => lines).join(" "));
    const shown = letters(passages.map((text) => text.replace(/(^|\n)[A-ZÁÉÍÓÚÑ]+(?:,? [A-ZÁÉÍÓÚÑ]+)*\. /g, "$1")).join(" "));
    if (said !== shown) throw new Error(`${ID}: ${title}: the passages do not hold the speeches' text`);
    const seams = speechSeams(passages, speeches, { what: `${ID}: ${title}` });
    // The auto's first speech opens after a hard break, so that no merge joins it to the argument.
    return [...grouped([proseBlock(argument)], label), ...passages.map((text, i) => ({ section: label, text, ...seams[i], ...(i === 0 ? { breakBefore: true } : {}) }))];
  });
}

export default {
  id: ID,
  title: TITLE,
  englishTitle: "Celestina",
  language: "es",
  author: "Fernando de Rojas",
  category: "plays-epics",
  format: "play",
  joiner: "\n",
  yearLabel: "1499 / 1502",
  description: "Desde el encuentro de Calisto y Melibea en la huerta hasta el llanto de Pleberio por su hija, la tragicomedia de los amantes y de la vieja Celestina.",
  books: [
    {
      title: TITLE,
      load: async (helpers) => {
        const htmls = [];
        for (const [revid, title] of PAGES) htmls.push((await wsRendered(helpers, revid, { title: `${BASE}/${title}` })).html);
        return htmls;
      },
      units: (htmls, helpers) => {
        const units = buildUnits(htmls, helpers);
        console.log(`${ID}: ${units.length} passages`);
        return units;
      },
    },
  ],
};

// Le Cid, Pierre Corneille (1606–1684): the play first staged in January 1637 and printed that March (Augustin
// Courbé), in the text of Corneille's last edition, "Le Théâtre de P. Corneille, revu et corrigé par l'auteur" (1682),
// where it is a tragedy. `yearLabel` is the first printing's year.
//
// Source: Project Gutenberg #36011, "Œuvres de P. Corneille, Tome 03" (released 1 May 2011, prepared by Hélène de Mink,
// Carlo Traverso and the Online Distributed Proofreading Team from the BnF's page images), read from Gutenberg's
// mirror: the ebook's HTML (pg36011-images.html, cached as .cache/web/fr/gutenberg/pg36011-images.html) and its plain
// text (the build's .cache/gutenberg/36011.txt), each pinned by its SHA-256 (VOLUMES). The text is the HTML's, which
// has the print's œ (the plain text spells it "oe") and whose markup tells a speaker's heading, a direction and a line
// number apart; the plain text is read against it line by line (checkPlain), and the two agree throughout.
//
// Edition: Ch. Marty-Laveaux, "Œuvres de P. Corneille", tome III (Hachette, Les Grands Écrivains de la France, 1862).
// Marty-Laveaux prints the text of 1682 in its spelling ("connoître", "foible", "étoit", "desirs", "siége"), with the
// readings of every edition from 1637 in his notes, and mends a misprint of 1682 from the other editions of
// Corneille's lifetime only where a note says so. The text of 1682 is Corneille's final one: the revision he made for
// the collected edition of 1660 and kept to the last, the play as it is read and staged; the tragicomedy of 1637
// survives only in the variants.
//
// Measured against the print: the archive.org copy of the same volume (oeuvresdepcornei03corn, from the University of
// Ottawa), whose page images were read wherever a witness put the ebook in doubt. The ebook was collated word by word
// and mark by mark with fr.wikisource's transcription of the same edition ("Le Cid/Édition Marty-Laveaux", every page
// validated) and with archive.org's OCR of its copy: every place where the ebook departs from the Wikisource text and
// the OCR does not side with the ebook, and every place where the OCR reads another word, was read on the page image.
// Both files of the ebook depart from the print in eleven places (SPEC.corrections, each with its page), put right:
// spellings the transcription modernised ("pourraient", "avait", "prendrais" for the print's "pourroient", "avoit",
// "prendrois"), three words ("Lorsqu'on perdant" for "Lorsqu'en perdant", "Tu les a" for "Tu les as", "J'eusse peu"
// for "J'eusse pu") and five marks (commas, a colon for a semicolon, a comma for a full stop): about 0.6 departures in
// 1,000 words. Where the ebook and the Wikisource text agree and the OCR alone reads another mark, fourteen places read
// on the page images had the ebook's mark every time; pages 112 and 131, read whole, have no departure. The
// transcribers mended the print's evident misprints, as their note says; their corrections stand.
//
// What is taken: Corneille's Examen, written for the edition of 1660 and printed before the play in every edition to
// 1682, and the five acts, from "Ce poëme a tant d'avantages" to "Laisse faire le temps, ta vaillance et ton roi.".
// Left out: Marty-Laveaux's notice, notes, variants, list of the editions he collated and appendices, and the writings
// on the quarrel of the Cid the volume reprints; the front matter Corneille printed only before 1660 and dropped from
// his final text, the dedication to Madame de Combalet (1637–1656) and the Avertissement with its extract from Mariana
// and two Spanish romances (1648–1656); the list of characters and "La scène est à Séville."; the play's title, its act
// and scene headings, the cast line under each scene's heading and the line that closes each act; and the stage
// directions, as the catalog's plays in verse leave them out, those set between speeches ("(Il lui donne un
// soufflet.)") and those after a speaker's name ("L'INFANTE, à Léonor.", "DON DIÈGUE, mettant l'épée à la main.").
//
// Cleaning, typography only: French spacing is set on every line as it is read (frenchSpacing in
// scripts/lib/french-spacing.mjs); the ebook's footnote calls, page numbers and the line numbers the print sets in its
// margin every five lines go (one the HTML sets as text after its line, "châtiment 235"), and so does the indentation
// of a line. The HTML leaves a few lines without their paragraph, and two lines here and there without the <br>
// between them: each line of its source is a line of verse, and the plain text confirms every line.
//
// Speakers: in capitals, as the print heads their speeches ("CHIMÈNE", "DON DIÈGUE", "L'INFANTE", "LE COMTE"). A scene
// of one character (Don Diègue's "O rage! ô désespoir!", Rodrigue's stances) has no heading over its speech, only the
// cast line naming its speaker (`sole`).
//
// Passages: each scene is grouped on its own with groupPlayLines (scripts/lib/chunker.mjs, bound to French), every line
// of verse on a line of its own, two to six lines or a short exchange to a passage, each speech opening with its
// speaker's name, a passage going on to the end of its sentence; an alexandrine two speakers share stays as the print
// sets it, its second half opening the next speech. A passage that carries on the speech the one before it ends with
// names its speaker again and records what a merge needs to join the two (speechSeams, scripts/lib/repeats.mjs). The
// Examen is prose, with the lines of verse it quotes set apart as the print sets them (Horace's Latin, a line of the
// play), grouped with groupSection (scripts/works/fr/madame-bovary.mjs). Nothing is left out. The text uses no
// abbreviation the French sentence rules do not know, and no passage ends on one.
//
// Sections: "Examen", then each scene, labelled with its act and its number as the print heads them ("ACTE I.",
// "SCÈNE PREMIÈRE.", "SCÈNE II."): "Acte I, scène I" to "Acte V, scène VII".
//
// The reader of the edition (loadVolume, readPlay, checkPlain, corneilleUnits, corneilleBook) is exported for
// horace.mjs, cinna.mjs (tome III) and l-illusion-comique.mjs (tome II).

import { decodeEntities } from "../../lib/html.mjs";
import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { GUTENBERG_MIRROR, gutenbergText } from "../../lib/sources/gutenberg.mjs";
import { pinned } from "../../lib/sources/pin.mjs";
import { carriedSections, groupSection } from "./madame-bovary.mjs";

// ── Corneille in Marty-Laveaux's edition on Gutenberg (shared with horace, cinna and l-illusion-comique) ─────────────

/** The two volumes of Marty-Laveaux's Œuvres de P. Corneille (1862) the plays are read from, each file pinned. */
export const VOLUMES = {
  2: { gutenberg: 34445, sha256: "0122d2319bbe738040027be2940938a0d348658b98372fef71dbf09f4ad34ad3", htmlSha256: "a4d30e9ae33e3d39f6d912a1ecfff2aedf2a8919d8689ccaa7c0700c8014b15a" },
  3: { gutenberg: 36011, sha256: "4007eb3651a3d387521df3136c1b01c9f0bbb424321ba40cf102ddf4b8d50b6c", htmlSha256: "385ef88dc823ac6853457e6fe708015feb1797ee825a9ec2651a50b827233086" },
};

/**
 * Tome `volume` as { text, html }: the plain-text file through the build's fetchText, pinned and without Gutenberg's
 * boilerplate (gutenbergText), and the ebook's HTML from the mirror the build reads Gutenberg from, cached as
 * fr/gutenberg/pg<id>-images.html and pinned.
 */
export async function loadVolume(helpers, { id, volume }) {
  const { gutenberg, sha256, htmlSha256 } = VOLUMES[volume];
  const text = await gutenbergText(helpers, gutenberg, sha256);
  const url = `${GUTENBERG_MIRROR}/cache/epub/${gutenberg}/pg${gutenberg}-images.html`;
  const html = pinned(await helpers.fetchWeb(url, `fr/gutenberg/pg${gutenberg}-images.html`), htmlSha256, `${id}: the HTML of Gutenberg #${gutenberg}`);
  return { text, html };
}

/** The elements with no end tag. */
const VOID_TAGS = new Set(["br", "hr", "img", "meta", "link", "wbr", "col", "input"]);
/** The elements that make a block of their own. */
const BLOCK_TAGS = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "hr", "li", "pre", "table", "img"]);
/** The elements inside a block whose words are kept (a footnote's call, a page number and a line number go). */
const INLINE_TAGS = new Set(["span", "i", "b", "em", "small", "sup", "sub", "a"]);
const classesOf = (attrs) => (/\bclass="([^"]*)"/.exec(attrs)?.[1] ?? "").split(/\s+/).filter(Boolean);

/** The ebook's body, between Gutenberg's header and its footer, as an element tree: { name, classes, children }. */
function bodyTree(html, what) {
  const from = html.indexOf("</header>");
  const to = html.indexOf("<footer", from);
  if (from < 0 || to < 0) throw new Error(`${what}: the ebook's header or footer was not found`);
  const root = { name: "#root", classes: [], children: [] };
  const stack = [root];
  for (const m of html.slice(from + "</header>".length, to).matchAll(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>|([^<]+)/g)) {
    if (m[0].startsWith("<!--")) continue;
    if (m[4] !== undefined) {
      stack.at(-1).children.push(m[4]);
      continue;
    }
    const [, slash, raw, attrs] = m;
    const name = raw.toLowerCase();
    if (slash) {
      const open = stack.pop();
      if (open?.name !== name) throw new Error(`${what}: </${name}> closes <${open?.name}>`);
      continue;
    }
    const node = { name, classes: classesOf(attrs), children: [] };
    stack.at(-1).children.push(node);
    if (!VOID_TAGS.has(name) && !attrs.endsWith("/")) stack.push(node);
  }
  if (stack.length !== 1) throw new Error(`${what}: ${stack.length - 1} elements left open`);
  return root;
}

/**
 * The body's blocks in reading order: each block element, and each run of words and inline elements the
 * transcription sets outside one (a speech's lines it leaves without their <p>), as a paragraph of class "loose".
 */
function blocksOf(root) {
  const blocks = [];
  (function walk(node) {
    let run = [];
    const flush = () => {
      if (run.some((child) => (typeof child === "string" ? child.trim() : child.name !== "br"))) blocks.push({ name: "p", classes: ["loose"], children: run });
      run = [];
    };
    for (const child of node.children) {
      if (typeof child === "string" || INLINE_TAGS.has(child.name) || child.name === "br") run.push(child);
      else {
        flush();
        if (BLOCK_TAGS.has(child.name)) blocks.push(child);
        else walk(child);
      }
    }
    flush();
  })(root);
  return blocks;
}

/** U+0001 and U+0002 around a line number the print sets in the margin, while a block's text is read. */
const NUMBER_OPEN = "\u0001";
const NUMBER_CLOSE = "\u0002";

/**
 * A block's lines: its words with the footnote calls, page numbers and line numbers out, entities decoded, NFC, each
 * <br> a line break, and with `verse` each line of the source a line too (the transcription sets one line of verse to
 * a line, and leaves out the <br> between two here and there); the blanks of each line collapsed, empty lines dropped.
 * Each line comes as { text, number }, `number` the line number the print sets in its margin, or null.
 */
function linesOf(node, { verse = false, what }) {
  let raw = "";
  (function walk(n) {
    for (const child of n.children) {
      if (typeof child === "string") raw += verse ? child : child.replace(/\s+/g, " ");
      else if (child.name === "br") raw += "\n";
      else if (child.classes.includes("pagenum") || child.classes.includes("fnanchor")) continue;
      else if (child.classes.includes("dalign")) raw += `${NUMBER_OPEN}${child.children.join("").trim()}${NUMBER_CLOSE}`;
      else if (INLINE_TAGS.has(child.name)) walk(child);
      else throw new Error(`${what}: a <${child.name}> inside a block`);
    }
  })(node);
  return decodeEntities(raw)
    .normalize("NFC")
    .split("\n")
    .map((line) => {
      let number = null;
      const text = line
        .replace(new RegExp(`${NUMBER_OPEN}([^${NUMBER_CLOSE}]*)${NUMBER_CLOSE}`, "g"), (_, n) => {
          if (number !== null || !/^\d+$/.test(n)) throw new Error(`${what}: a line number "${n}" on "${line}"`);
          number = Number(n);
          return "";
        })
        .replace(/\s+/g, " ")
        .trim()
        // A line number the transcription sets as text, after the line (no line of verse ends on a figure).
        .replace(/ (\d+)$/, (figure, n) => {
          if (!verse) return figure;
          if (number !== null) throw new Error(`${what}: a figure after "${line}"`);
          number = Number(n);
          return "";
        });
      return { text, number };
    })
    .filter((line) => {
      if (!line.text && line.number !== null) throw new Error(`${what}: a line number ${line.number} on no line`);
      return line.text !== "";
    });
}

/** A block's text on one line. */
const textOf = (node, what) => linesOf(node, { what }).map((line) => line.text).join(" ");

/** Roman numerals from one to twenty, as the print numbers its acts and scenes. */
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
/** An act's heading: "ACTE I.". */
const ACT = /^ACTE ([IVX]+)\.?$/;
/** A scene's heading: "SCÈNE PREMIÈRE.", "SCÈNE II.". */
const SCENE = /^SCÈNE (PREMIÈRE|[IVX]+)\.?$/;
/** The line that closes an act: "FIN DU PREMIER ACTE.", "FIN DU CINQUIÈME ET DERNIER ACTE.". */
const ACT_END = /^FIN DU [A-ZÈ ]+ACTE\.$/;
/** The line that closes the play. */
const PLAY_END = "FIN DU CINQUIÈME ET DERNIER ACTE.";
/** A speaker's heading as the print sets it, in capitals: "CHIMÈNE.", "L'INFANTE", "DON DIÈGUE". */
const NAME = /^\p{Lu}[\p{Lu}' -]*\p{Lu}\.?$/u;

/** A block's name and classes, for errors. */
const blockName = (block) => `<${block.name}${block.classes.length ? `.${block.classes.join(".")}` : ""}>`;

/**
 * Replacements in lines, [found, meant, how many times (1 if not given)]: `apply(line)` makes them and counts them,
 * `check()` throws unless each was made as often as it says over the whole work.
 */
function replacements(list, what) {
  const made = list.map(() => 0);
  return {
    apply: (line) =>
      list.reduce((out, [found, meant], i) => {
        const n = out.split(found).length - 1;
        made[i] += n;
        return n ? out.replaceAll(found, meant) : out;
      }, line),
    check: () =>
      list.forEach(([found, , times = 1], i) => {
        if (made[i] !== times) throw new Error(`${what} "${found}" is made ${made[i]} times, not ${times}`);
      }),
  };
}

/**
 * A play of the edition, read from the volume's HTML: { examen, scenes, items }.
 *
 * - `examen`: the paragraphs of Corneille's Examen, [{ text, kind: "prose" | "verse" }], French-spaced: a quotation
 *   of verse he sets apart (the print's indented or small type) is verse, each line a line.
 * - `scenes`: [{ label, cast, speeches: [{ speaker, lines }] }], each line French-spaced, labelled "Acte I, scène II";
 *   the speakers' names in capitals as the print heads their speeches, a direction after a name left out.
 * - `items`: what was read, in order, as both files of the ebook have it, for checkPlain: { examen, play }, the Examen
 *   from its heading and the play from its first act's heading to its last line, each [{ kind, lines }], kinds
 *   "examen" and "verse" for the text kept, and "heading", "cast", "speaker", "direction", "end" and "slip" for what
 *   is left out.
 *
 * `spec`:
 * - `id`; `heading`, the heading that opens the work in the volume (a RegExp on the h2's text);
 * - `slips`, the HTML's faults in the headings, each [what is read, what it stands for] (a scene heading without its
 *   number; a full stop set after a heading or a line, as a paragraph of its own: ""), each met once;
 * - `sole`, { scene label: speaker } for a scene of one character whose speech the print heads with no name (its cast
 *   line names the speaker);
 * - `errata`, [as the HTML reads, as the plain text and the print read, how many times (1 if not given)]: the places
 *   where the ebook's HTML departs from its own plain text and from the print, put right before the two are compared;
 * - `corrections`, [as both files of the ebook read, as the print reads, how many times]: the places where the ebook
 *   departs from the print, read on the page images, put right in the text kept (not in `items`).
 */
export function readPlay(html, spec) {
  const { id, heading, slips = [], sole = {}, errata = [], corrections = [] } = spec;
  const htmlErrata = replacements(errata, `${id}: the erratum`);
  const scan = replacements(corrections, `${id}: the correction`);
  const blocks = blocksOf(bodyTree(html, id));
  const at = (from, test, what) => {
    const k = blocks.findIndex((b, i) => i >= from && test(b));
    if (k < 0) throw new Error(`${id}: ${what} not found`);
    return k;
  };
  const t = at(0, (b) => b.name === "h2" && heading.test(textOf(b, id)), "the work's title");
  const e = at(t, (b) => b.name === "h3" && textOf(b, id) === "EXAMEN.", "the Examen");
  if (blocks.slice(t + 1, e).some((b) => b.name === "h2")) throw new Error(`${id}: the Examen is not the work's`);
  const a = at(e, (b) => b.name === "h2" && ACT.test(textOf(b, id)), "the first act");
  const z = at(a, (b) => b.name === "p" && textOf(b, id) === PLAY_END, "the play's last line");
  const slipsMet = new Set();
  const slip = (read) => {
    const found = slips.find(([s]) => s === read);
    if (found) slipsMet.add(found);
    return found?.[1];
  };

  // The Examen: its paragraphs, to the next heading.
  const examenItems = [{ kind: "heading", lines: ["EXAMEN."] }];
  const examen = [];
  for (let k = e + 1; k < blocks.length && !/^h[1-6]$/.test(blocks[k].name); k++) {
    const block = blocks[k];
    if (block.name === "hr") continue;
    if (block.name !== "p") throw new Error(`${id}: ${blockName(block)} in the Examen`);
    const verse = ["verse", "left30"].some((c) => block.classes.includes(c));
    const lines = linesOf(block, { what: id }).map((line) => htmlErrata.apply(line.text));
    if (!lines.length) continue;
    if (!verse && lines.length > 1) throw new Error(`${id}: a paragraph of the Examen set in lines: "${lines[0]}"`);
    examenItems.push({ kind: "examen", lines });
    examen.push({ text: lines.map((line) => frenchSpacing(scan.apply(line))).join("\n"), kind: verse ? "verse" : "prose" });
  }
  if (!examen.length) throw new Error(`${id}: the Examen is empty`);

  // The play: acts, scenes, cast lines, speeches, directions.
  const items = [];
  const scenes = [];
  let act = 0;
  let scene = null;
  let speech = null;
  for (let b = a; b <= z; b++) {
    const block = blocks[b];
    const where = `${id}: ${scene?.label ?? `the act ${ROMAN[act - 1] ?? "before the first"}`}`;
    if (block.name === "hr") continue;
    const text = textOf(block, where);
    if (block.classes.includes("loose") && slip(text) === "") {
      items.push({ kind: "slip", lines: [text] });
      continue;
    }
    if (block.name === "h2") {
      const m = ACT.exec(text);
      if (!m || m[1] !== ROMAN[act]) throw new Error(`${where}: the heading "${text}" after the act ${ROMAN[act - 1]}`);
      act += 1;
      scene = null;
      speech = null;
      items.push({ kind: "heading", lines: [text] });
      continue;
    }
    if (block.name === "h3") {
      const read = slip(text) ?? text;
      const m = SCENE.exec(read);
      const n = scenes.filter((s) => s.act === act).length + 1;
      if (!m || (m[1] === "PREMIÈRE" ? 1 : ROMAN.indexOf(m[1]) + 1) !== n) throw new Error(`${where}: the heading "${text}" opens the scene ${ROMAN[n - 1]}`);
      scenes.push((scene = { act, label: `Acte ${ROMAN[act - 1]}, scène ${ROMAN[n - 1]}`, cast: null, speeches: [] }));
      speech = null;
      items.push({ kind: "heading", lines: [read] });
      continue;
    }
    if (block.name === "h4") {
      if (!scene || scene.cast !== null) throw new Error(`${where}: a cast line out of place: "${text}"`);
      scene.cast = text;
      items.push({ kind: "cast", lines: [text] });
      continue;
    }
    if (block.name !== "p") throw new Error(`${where}: ${blockName(block)} in the play`);
    if (!text) continue;
    if (ACT_END.test(text)) {
      if (!scene) throw new Error(`${where}: "${text}" closes no act`);
      items.push({ kind: "end", lines: [text] });
      scene = null;
      speech = null;
      continue;
    }
    if (!scene) throw new Error(`${where}: text outside a scene: "${text}"`);
    // A speaker's heading: the name in small capitals first, as the print sets it, then any direction.
    const first = block.children.find((child) => (typeof child === "string" ? child.trim() : !child.classes.includes("pagenum")));
    const named = typeof first === "object" && first.name === "span" && first.classes.includes("smcap");
    const head = named ? textOf(first, where) : null;
    if (named && NAME.test(head) && !block.children.some((child) => child.name === "br")) {
      const speaker = head.replace(/\.$/, "");
      const rest = text.slice(head.length);
      // What follows the name is a direction: ", à Léonor.", " le tire à un coin du théâtre.".
      if (rest && rest !== "." && !/^,? \p{Ll}/u.test(rest)) throw new Error(`${where}: words after the name ${speaker}: "${rest}"`);
      scene.speeches.push((speech = { speaker, lines: [] }));
      items.push({ kind: "speaker", lines: [text] });
      continue;
    }
    if (block.classes.includes("font90")) {
      if (!/^\(.*\)$/.test(text)) throw new Error(`${where}: a direction not in parentheses: "${text}"`);
      items.push({ kind: "direction", lines: [text] });
      continue;
    }
    if (!speech) {
      // The cast line of a scene of one character: the name, and any direction after a comma ("CLINDOR, en prison.").
      const alone = scene.cast?.replace(/(?:, \p{Ll}.*)?\.$/u, "");
      if (!sole[scene.label]) throw new Error(`${where}: a line with no speaker${alone && NAME.test(alone) ? ` (the scene is ${alone}'s alone: list it in \`sole\`)` : ""}: "${text.slice(0, 80)}"`);
      if (sole[scene.label] !== alone) throw new Error(`${where}: the cast line "${scene.cast}" names not ${sole[scene.label]} alone`);
      scene.speeches.push((speech = { speaker: sole[scene.label], lines: [] }));
    }
    const lines = linesOf(block, { verse: true, what: where }).map((line) => ({ ...line, text: htmlErrata.apply(line.text) }));
    speech.lines.push(...lines.map((line) => frenchSpacing(scan.apply(line.text))));
    items.push({ kind: "verse", lines: lines.map((line) => line.text), numbers: lines.map((line) => line.number) });
  }
  if (act !== 5) throw new Error(`${id}: ${act} acts`);
  for (const s of slips) if (!slipsMet.has(s)) throw new Error(`${id}: the slip "${s[0]}" is not met`);
  htmlErrata.check();
  scan.check();
  for (const label of Object.keys(sole)) if (!scenes.some((s) => s.label === label && s.speeches[0]?.speaker === sole[label])) throw new Error(`${id}: ${label} is not spoken by ${sole[label]} alone`);
  for (const s of scenes) {
    if (!s.speeches.length) throw new Error(`${id}: ${s.label} has no speech`);
    for (const sp of s.speeches) if (!sp.lines.length) throw new Error(`${id}: ${s.label} has a speech of ${sp.speaker} with no line`);
  }
  return { examen, scenes, items: { examen: examenItems, play: items } };
}

/** Letters and figures as the plain text and the HTML both write them: œ and æ spelled out, in lower case. */
const plainLetters = (text) =>
  text
    .normalize("NFC")
    .replace(/œ/g, "oe")
    .replace(/Œ/g, "OE")
    .replace(/æ/g, "ae")
    .replace(/Æ/g, "AE")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();
/** A line as the plain text writes it: œ and æ spelled out, a dash as "--", its blanks collapsed (the HTML's line, to compare). */
const plainLine = (text) =>
  text
    .normalize("NFC")
    .replace(/œ/g, "oe")
    .replace(/Œ/g, "OE")
    .replace(/æ/g, "ae")
    .replace(/Æ/g, "AE")
    .replace(/—/g, "--")
    .replace(/\s+/g, " ")
    .trim();

/**
 * The plain text's lines from `from` (a line, trimmed, the first after the index `after`) to the first line that opens
 * with `to` (included), as read
 * against the HTML: each footnote's call ("[247]", "[246-a]") and the line numbers in the margin taken out, the
 * transcribers' _underscores_ for italics too (with `verse`, a figure after a line, which no line of verse ends on, is
 * one even after a single space), blanks collapsed, empty lines dropped, and the notes the file sets after the Examen
 * and after each act ("NOTES:", or "FOOTNOTES:" in tome II, to the next act's heading or the end) left out.
 */
function plainLines(plain, { from, to, after = 0, verse = false, what }) {
  const all = plain.replace(/\r\n?/g, "\n").split("\n");
  const start = all.findIndex((line, i) => i >= after && line.trim() === from);
  const end = all.findIndex((line, i) => i > start && line.trim().startsWith(to));
  if (start < 0 || end < 0) throw new Error(`${what}: "${from}" … "${to}" not found in the plain text`);
  const lines = [];
  let notes = false;
  for (const line of all.slice(start, end + 1)) {
    if (line.trim() === "NOTES:" || line.trim() === "FOOTNOTES:") {
      notes = true;
      continue;
    }
    if (notes && !ACT.test(line.trim()) && !line.trim().startsWith(to)) continue;
    notes = false;
    const text = line
      .replace(/\[\d+(?:-[a-z])?\]/g, "")
      .replace(verse ? /\s+\d+$/ : /\s{2,}\d+$/, "")
      .replace(/_/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (text) lines.push(text);
  }
  return { lines, end };
}

/**
 * Throws unless the play as read from the HTML (readPlay's `items`) is the plain-text file's, line for line: each line
 * of verse one line of the plain text, the same to the letter and the mark (œ aside, which the plain text spells out),
 * and every other block (the Examen's paragraphs, the headings, cast lines, speakers' headings, directions and the
 * lines that close the acts) its lines run together, the same letters and figures. So no line is lost, run into
 * another or split, and nothing is read as text that the file sets as something else, or the other way round.
 */
export function checkPlain(items, plain, { id, examenEnd }) {
  const examenFirst = items.examen[1].lines[0];
  const all = plain.replace(/\r\n?/g, "\n").split("\n");
  // The Examen of this play: the one whose first paragraph opens as the HTML's does.
  const opening = (i) => plainLetters(all.slice(i + 1, i + 6).join(" ").replace(/\[\d+(?:-[a-z])?\]/g, ""));
  const at = all.findIndex((line, i) => line.trim() === "EXAMEN." && opening(i).startsWith(plainLetters(examenFirst).slice(0, 40)));
  if (at < 0) throw new Error(`${id}: the Examen is not found in the plain text`);
  const examen = plainLines(plain, { from: "EXAMEN.", to: examenEnd, after: at, what: id });
  examen.lines.pop();
  const play = plainLines(plain, { from: "ACTE I.", to: PLAY_END, after: examen.end, verse: true, what: id });
  for (const [list, lines] of [[items.examen, examen.lines], [items.play, play.lines]]) {
    let l = 0;
    // The letters of a line of the plain text that a block before has not used: the file may set a scene's heading
    // and its cast on one line ("SCÈNE III. LE COMTE, DON DIÈGUE.").
    let rest = "";
    for (const item of list) {
      if (item.kind === "verse") {
        if (rest) throw new Error(`${id}: the plain text runs "${rest}" into the line "${item.lines[0]}"`);
        for (const line of item.lines) {
          if (plainLine(line) !== lines[l]) throw new Error(`${id}: the line "${line}" is "${lines[l]}" in the plain text`);
          l += 1;
        }
        continue;
      }
      const want = plainLetters(item.lines.join(" "));
      let got = rest;
      const first = l;
      while (got.length < want.length && l < lines.length) got += plainLetters(lines[l++]);
      if (!got.startsWith(want)) throw new Error(`${id}: the ${item.kind} "${item.lines.join(" ").slice(0, 80)}" is "${lines.slice(first, l).join(" ").slice(0, 120)}" in the plain text`);
      rest = got.slice(want.length);
    }
    if (rest) throw new Error(`${id}: the plain text goes on "${rest}"`);
    if (l !== lines.length) throw new Error(`${id}: the plain text goes on "${lines[l]}"`);
  }
}

/** The section of Corneille's Examen, before the play's. */
export const EXAMEN = "Examen";

/**
 * The Examen as units: its paragraphs of prose, with the lines of verse it quotes set apart (each on a line of its
 * own), grouped by groupSection (scripts/works/fr/madame-bovary.mjs), which cuts a sentence longer than a card at its
 * clauses, keeps no passage from ending inside a line of verse, and reads every passage back against the text.
 */
function examenUnits(examen, helpers, { id }) {
  const paragraphs = [];
  for (const paragraph of examen) {
    const previous = paragraphs.at(-1);
    const before = paragraph.kind === "prose" ? (previous && previous.kind !== "prose" ? "\n" : " ") : previous?.kind === "verse" ? "\n\n" : "\n";
    paragraphs.push({ ...paragraph, before });
  }
  carriedSections([{ label: EXAMEN, book: null, paragraphs }], { id, reopened: 0 });
  return groupSection(paragraphs, helpers, { id, section: EXAMEN });
}

/**
 * A scene as units: its speeches grouped by groupPlayLines (scripts/lib/chunker.mjs, bound to French), each line of
 * verse on a line of its own and each speech opening with its speaker's name, with the seams speechSeams records
 * (scripts/lib/repeats.mjs) for a passage that carries on the speech before it.
 */
function sceneUnits(scene, { groupPlayLines }, { id }) {
  const passages = groupPlayLines(scene.speeches);
  const seams = speechSeams(passages, scene.speeches, { what: `${id}: ${scene.label}` });
  return passages.map((text, i) => ({ section: scene.label, text, ...seams[i] }));
}

/** A play read by readPlay as units: the Examen's, then each scene's (a section of its own). */
export function corneilleUnits(read, helpers, { id }) {
  return [...examenUnits(read.examen, helpers, { id }), ...read.scenes.flatMap((scene) => sceneUnits(scene, helpers, { id }))];
}

/**
 * A play's book: its volume loaded, the play read from the HTML (readPlay) and checked against the plain text
 * (checkPlain, from the Examen to the line that ends the play), then grouped (corneilleUnits). `spec` is readPlay's,
 * with `title`, the book's, `volume` (2 or 3) and `examenEnd`, the opening words of the plain text's line after the
 * Examen and its notes.
 */
export function corneilleBook(spec) {
  return {
    title: spec.title,
    load: async (helpers) => {
      const { text, html } = await loadVolume(helpers, spec);
      const read = readPlay(html, spec);
      checkPlain(read.items, text, spec);
      return read;
    },
    units: (read, helpers) => {
      const units = corneilleUnits(read, helpers, spec);
      console.log(`${spec.id}: ${units.length} passages`);
      return units;
    },
  };
}

// ── Le Cid ───────────────────────────────────────────────────────────────────────────────────────────────────────

const TITLE = "Le Cid";

/** The play in tome III, as readPlay and checkPlain read it (see readPlay). */
export const SPEC = {
  id: "le-cid",
  title: TITLE,
  volume: 3,
  heading: /^LE CID\b/,
  examenEnd: "LISTE DES ÉDITIONS",
  sole: { "Acte I, scène IV": "DON DIÈGUE", "Acte I, scène VI": "DON RODRIGUE", "Acte III, scène V": "DON DIÈGUE", "Acte V, scène II": "L'INFANTE" },
  // Where both files of the ebook depart from the print, read on the page images (tome III, the printed page).
  corrections: [
    ["ce défaut que j'ai marqué ailleurs", "ce défaut, que j'ai marqué ailleurs"], // p. 98
    ["Et dans son entretien, je vous vois chaque jour", "Et dans son entretien je vous vois chaque jour"], // p. 109
    ["Mille exemples fameux pourraient l'autoriser", "Mille exemples fameux pourroient l'autoriser"], // p. 111
    ["Je ne le sais que trop: mais si ma vertu cède", "Je ne le sais que trop; mais si ma vertu cède"], // p. 136
    ["s'il avait moins de cœur", "s'il avoit moins de cœur"], // p. 139
    ["Le Comte à m'obéir ne peut perdre sa gloire,", "Le Comte à m'obéir ne peut perdre sa gloire."], // p. 139
    ["Lorsqu'on perdant la force", "Lorsqu'en perdant la force"], // p. 145
    ["si j'en prendrais vengeance", "si j'en prendrois vengeance"], // p. 154
    ["Tu les a prévenus", "Tu les as prévenus"], // p. 163
    ["J'eusse peu donner ordre", "J'eusse pu donner ordre"], // p. 170
    ["Mais enfin, sa clarté montre notre avantage", "Mais enfin sa clarté montre notre avantage"], // p. 174
  ],
};

export default {
  id: SPEC.id,
  title: TITLE,
  englishTitle: "The Cid",
  language: "fr",
  author: "Pierre Corneille",
  category: "plays-epics",
  format: "play",
  joiner: "\n",
  yearLabel: "1637",
  description:
    "Pour venger l'affront fait à son vieux père, Rodrigue tue en duel le comte de Gormas, père de Chimène qu'il aime ; elle demande sa mort au roi de Castille, jusqu'à ce que sa victoire sur les Maures fasse de lui le Cid.",
  books: [corneilleBook(SPEC)],
};

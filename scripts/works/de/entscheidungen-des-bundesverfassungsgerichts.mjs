// Entscheidungen des Bundesverfassungsgerichts: nine decisions that shaped the constitutional law of the Federal
// Republic, from the Elfes judgment on the general freedom of action (16 January 1957) to the climate protection order
// (24 March 2021), one book each, in the order of their dates: Elfes (BVerfGE 6, 32), Lüth (7, 198), Volkszählung (65,
// 1), "Soldaten sind Mörder" (93, 266), Mauerschützen (95, 96), Luftsicherheitsgesetz (115, 118), Lissabon (123, 267),
// NPD-Verbot (144, 20) and Klimaschutz (157, 30).
//
// Rights: decisions and their Leitsätze are amtliche Werke, free of copyright (§ 5 Abs. 1 UrhG), and edicts of
// government, which the US does not protect either. The dataset they are read from is CC0, so no credit is owed.
//
// Source: the court's own HTML pages of the decisions, as the dataset C-BVerfGE holds them byte for byte (Seán Fobbe,
// Zenodo record 16898303, version 2025-08-20, DOI 10.5281/zenodo.16898303), since bundesverfassungsgericht.de does
// not answer the build machine. The nine pages are vendored unchanged under scripts/sources/bverfg/ and checked by
// SHA-256 on every read (DECISIONS in scripts/works/de/_bverfg.mjs, which reads them: decisionBlocks, decisionParts).
//
// Edition: the court's online text, which it publishes for every decision of its Senates since 1998 (born digital:
// Luftsicherheitsgesetz, Lissabon, NPD-Verbot, Klimaschutz) and has retyped for the older ones in its listing of the
// official collection (Elfes, Lüth, Volkszählung, Soldaten, Mauerschützen). It is the court's own publication, not a
// transcription of the BVerfGE volumes, whose print no open scan reproduces, so it was measured against the court's
// other text of each decision instead: the PDF, read from C-BVerfGE's TXT files of the same version, agrees with the
// pages word for word over all that is kept here (about 255,000 words; the TXT of Klimaschutz doubles the letters of
// its bold Leitsätze and Tenor, and there the page's text was found in it letter by letter). A screen of the five retyped decisions against the vocabulary of
// the German corpus finds the court's own slips, a few in their 60,000 words ("undLeiter", "Amsträgern",
// "inbesondere", "russichen"); they stay, as the court publishes them, and so does its typography: the hyphen it
// sets as a dash in the older decisions ("- wie es im Schrifttum vertreten wird -"), the brackets of a pinpoint
// citation, square in the older decisions ("BVerfGE 4, 7 [15 f.]") and angled in the later ones ("<30 f.>"), and the
// angled brackets it sets inside parentheses ("Act 2008 <c. 7>").
//
// What is taken, as the court's page sets it (readDecision): the Leitsätze, the Entscheidungsformel (the Tenor), the
// Gründe and the dissent (Sondervotum) of Soldaten, each paragraph a line; a numbered Leitsatz, a line of the Tenor or
// an item of a list with the number the page shows before it (prepareHtml: the browser numbers a list the court sets
// without labels of its own, as its PDF prints them), and a line the page breaks inside a paragraph (the "b)" of a
// Leitsatz) a line of its own. Left out: the Rubrum (the court's name, the docket numbers, "Im Namen des Volkes", the
// parties and their counsel with their addresses, the judges who sat and the formula that introduces the Tenor, and
// the "Verkündet am …" box the page sets among the Leitsätze of Volkszählung, Luftsicherheitsgesetz and NPD-Verbot),
// the heading lines of the Leitsätze ("Leitsätze / zum Urteil des Ersten Senats vom 16.01.1957 / - 1 BvR 253/56 -",
// Lüth's "BVerfGE 7,198 ff."), the Gliederung that opens the Gründe of NPD-Verbot and Klimaschutz (the decision's table
// of contents), the Randnummern in the margin, the headings of the Gründe (A., I.), which are the section labels, the
// judges' signatures under the Gründe and under the dissent, and the panels after the text (the ECLI, a suggested
// citation). The Klimaschutz decision quotes the Klimaschutzgesetz with its two Anlagen, a table of the sectors and a
// table of the tonnes allowed each sector from 2020 to 2030, which are tables, not running text, and go with their
// two heading lines (ANNEXES).
//
// Cleaning: the retyped decisions to 2006 type the quotation marks straight; they are set as the court's later
// decisions and the BVerfGE set them, „…“ and ‚…‘, and an apostrophe as ’, among them the " the retyping set for one
// ("l"homme", "Goebbels"schen"): 660 marks (germanQuotes). The court's slips in its marks are put right, each named
// in ERRATA: Lüth's open letter lacks its opening mark, a mark is doubled in Lüth and left in a citation in
// Volkszählung, Elfes closes a quotation with two single marks (‘‘), NPD-Verbot opens one with the English “ and leaves
// the Goebbels quotation that ends a speech unclosed. Every „ then closes with a “ in its section. The only other
// errata are four words Klimaschutz's page keeps broken where the court's PDF broke them at a line's end ("vorin-
// dustriellen", "Rahms- torf", "Konzen- tration", "<Gestal- tungs->Freiheit"), which are joined; the court's wording
// is otherwise left as it is.
//
// Sections, within each decision's book: "Leitsätze", "Entscheidungsformel", the Gründe by the court's Gliederung to
// its second level ("Gründe, A.", "Gründe, A. I.", "Gründe, B. II."; Lüth's heading "B. -I." read as B. I.), and the
// dissent by its heading ("Abweichende Meinung der Richterin Dr. Haas"). The headings the page sets inside a quoted
// statute ("(2) ...", "4....") are text. Klimaschutz's last two parts, its costs (D. II.) and its vote (E.), are one
// section (JOINED_PARTS), since the vote is word for word the whole of Mauerschützen's D.
//
// Grouping (decisionUnits): each section's lines are grouped by groupBlocks (scripts/lib/sources/prose-verse.mjs)
// bound to German with the abbreviations the court cites by (ABBREVIATIONS), every line starting a line of its
// passage; a sentence longer than a card is cut at its clauses, or after a comma where no ; or : will do, and one
// whose every ; and comma lies inside a string of citations in brackets is cut there first (bracketPieces); a fragment
// too short to stand alone joins a neighbour. The Leitsätze repeat sentences of the Gründe word for word, and a
// passage that would repeat another is joined to a neighbour or the two are cut again elsewhere (uniqueUnits), so that
// every passage of the work is unique. A passage ends on a sentence or a clause, but where a sentence longer than a
// card was cut at a comma, at a line of a quoted provision or a list that ends without a stop, and on Elfes's "Von
// Rechts wegen" (CUT_LIMIT). uniqueUnits is exported for plenarprotokolle-des-deutschen-bundestages, which makes its
// passages unique the same way.

import { scaled } from "../../lib/languages.mjs";
import { joinable, joinUnits, repeatKey } from "../../lib/repeats.mjs";
import { cutLimits, cutSentence } from "../../lib/sources/long-sentences.mjs";
import { groupBlocks, proseBlock } from "../../lib/sources/prose-verse.mjs";
import { decisionBlocks, decisionHtml, decisionParts } from "./_bverfg.mjs";
import { withAbbreviations } from "./der-untertan.mjs";

const ID = "entscheidungen-des-bundesverfassungsgerichts";

/** The decisions, in the order of their dates: the key in DECISIONS (scripts/works/de/_bverfg.mjs) and the book's title. */
export const BOOKS = [
  { key: "elfes", title: "Elfes (1957)" },
  { key: "lueth", title: "Lüth (1958)" },
  { key: "volkszaehlung", title: "Volkszählung (1983)" },
  { key: "soldaten", title: "Soldaten sind Mörder (1995)" },
  { key: "mauerschuetzen", title: "Mauerschützen (1996)" },
  { key: "luftsicherheitsgesetz", title: "Luftsicherheitsgesetz (2006)" },
  { key: "lissabon", title: "Lissabon (2009)" },
  { key: "npd", title: "NPD-Verbot (2017)" },
  { key: "klimaschutz", title: "Klimaschutz (2021)" },
];

// ── The court's HTML, as its pages show it ─────────────────────────────────────────────────────────────────────

/** U+E000, where the court's HTML breaks a line (<br>), while the page is read: a block's lines are split there. */
const LINE = "\uE000";

/**
 * The decision's text on the court's page (from <div class="text" to the panels after it, <div class="l-widget">),
 * prepared for decisionBlocks: each <br> a LINE, and each item of a numbered list given the number the page shows
 * before it as its `data-aufz`, which decisionBlocks reads as the item's label. A list's items are numbered as the
 * browser numbers them: from the list's `start` (1 where it gives none), one by one, in decimal unless the list (or the
 * item) sets `list-style-type: none`, where the page shows none; an item that has its own `data-aufz` keeps it. The
 * court's PDF of each decision (in C-BVerfGE's PDF and TXT files) numbers them so: the Lüth and Lissabon Leitsätze,
 * whose list gives no style, 1. to 7. and 1. to 4., and the lines of a Tenor set in a list without numbers (Elfes,
 * Soldaten) without. Throws on another list style without labels of its own, an item outside a list or a list left open.
 */
export function prepareHtml(html) {
  const start = html.search(/<div class="text[\s"]/);
  const end = html.indexOf('<div class="l-widget"', start);
  if (start < 0 || end < 0) throw new Error(`${ID}: no decision text on the page`);
  const lists = [];
  const text = html
    .slice(start, end)
    .replace(/<br\s*\/?>/gi, LINE)
    .replace(/<(\/?)(ol|ul|li)\b([^>]*)>/gi, (whole, close, name, attrs) => {
      const tag = name.toLowerCase();
      const style = /list-style-type:\s*([\w-]+)/.exec(attrs)?.[1];
      if (tag !== "li") {
        if (close) lists.pop();
        else lists.push({ n: Number(/\bstart="(\d+)"/.exec(attrs)?.[1] ?? 1), style: tag === "ul" ? "none" : (style ?? "decimal") });
        return whole;
      }
      if (close) return whole;
      const list = lists.at(-1);
      if (!list) throw new Error(`${ID}: an item outside a list`);
      const n = list.n++;
      if (/\bdata-aufz=/.test(attrs) || list.style === "none" || style === "none") return whole;
      if (list.style !== "decimal") throw new Error(`${ID}: a list in the style "${list.style}" whose items have no labels`);
      return `<li data-aufz="${n}. "${attrs}>`;
    });
  if (lists.length) throw new Error(`${ID}: a list left open`);
  return html.slice(0, start) + text + html.slice(end);
}

/** A block's lines: its text split where the page breaks a line, each trimmed, an empty one (a blank line) dropped. */
const linesOf = (text) =>
  text
    .split(LINE)
    .map((line) => line.trim())
    .filter(Boolean);

/** A block's lines with its label (a numbered Leitsatz, a line of the Tenor, an item of a list) before the first. */
function blockLines(block) {
  const lines = linesOf(block.text);
  if (!lines.length) return [];
  if (block.label) lines[0] = `${block.label} ${lines[0]}`;
  return lines;
}

// ── Typography ──────────────────────────────────────────────────────────────────────────────────────────────

/** Where a quotation mark stands open: after the line's start, a space, a bracket or a dash, or an opening mark. */
const OPEN_BEFORE = /[\s(\[<„‚\-–‒—\/]/;
/** Where it stands closed: before the line's end, a space, a stop, a bracket or a dash. */
const CLOSE_AFTER = /[\s.,;:!?)\]>\-–‒—…\/“‘]/;

/**
 * The straight quotation marks the court's retyped older decisions use (Lüth to the Luftsicherheitsgesetz) set as the
 * German marks its later decisions, and the BVerfGE, set: " as „ or “, ' as ‚ or ‘, and an apostrophe as ’. A mark
 * opens where it stands open and before a word (OPEN_BEFORE), closes where it stands after a word and closed
 * (CLOSE_AFTER), and where its place says neither, opens a quotation if none is open and closes the one that is. A '
 * between two letters is an apostrophe (Ku'damm), and so is one that neither opens nor closes a quotation. A section's
 * lines are read in order, as a quotation may run on over several paragraphs (a provision quoted in its Absätze).
 * Gives { lines, marks }, how many marks were set; throws, naming `where`, on a mark that closes nothing or a quotation
 * left open at the section's end.
 */
export function germanQuotes(lines, where) {
  let double = 0;
  let single = 0;
  let marks = 0;
  const out = lines.map((line) =>
    line.replace(/["']/g, (mark, i) => {
      marks++;
      const before = i === 0 ? " " : line[i - 1];
      const after = line[i + 1] ?? " ";
      const opens = OPEN_BEFORE.test(before) && !/\s/.test(after);
      const closes = !OPEN_BEFORE.test(before) && CLOSE_AFTER.test(after);
      // An apostrophe, which the older decisions also type as ": between a letter and a lower-case one (l"homme,
      // Goebbels"schen), or before a hyphen and one (Metzger-Möller"-schen).
      if (/\p{L}/u.test(before) && /^-?\p{Ll}/u.test(line.slice(i + 1, i + 3))) return "’";
      if (mark === "'") {
        if (/\p{L}/u.test(before) && /\p{L}/u.test(after)) return "’";
        if (opens || (!closes && single === 0 && !/\p{L}/u.test(before))) {
          single++;
          return "‚";
        }
        if (single > 0) {
          single--;
          return "‘";
        }
        return "’";
      }
      if (opens || (!closes && double === 0)) {
        double++;
        return "„";
      }
      if (double === 0) throw new Error(`${where}: a closing quotation mark with none open: "${line.slice(Math.max(0, i - 50), i + 20)}"`);
      double--;
      return "“";
    }),
  );
  if (double || single) throw new Error(`${where}: ${double} double and ${single} single quotation(s) left open at the end`);
  return { lines: out, marks };
}

/**
 * The court's slips in its quotation marks, put right on the lines of a decision, by key: [from, to] pairs, each found
 * on exactly one line, once. In the marks, a mark the retyping doubled or left in goes, and one it left out is set
 * where the words make plain where the quotation runs; the court's PDF of each decision has the same slips. Besides
 * the marks, only four words are changed: Klimaschutz's page keeps them broken where the court's PDF broke them at a
 * line's end ("vorin- dustriellen"), which is the PDF's hyphenation and not the court's wording, and they are joined.
 */
export const ERRATA = {
  lueth: [
    // Rn. 4: Lüth's open letter, introduced "u. a. folgendes:" and closed after "zum Boykott bereitzuhalten.", is
    // set without its opening mark.
    ["Das Schwurgericht hat ebensowenig widerlegt, daß Veit Harlan", "\"Das Schwurgericht hat ebensowenig widerlegt, daß Veit Harlan"],
    // Rn. 59: a mark doubled after a quoted word.
    ['als ein "Angriffsverhalten"" wie es', 'als ein "Angriffsverhalten" wie es'],
  ],
  volkszaehlung: [
    // Rn. 211: a mark left in a citation.
    ['37, 150 [153]").', "37, 150 [153])."],
  ],
  elfes: [
    // Rn. 9: the quotation of § 7 Abs. 1 of the Paßgesetz closed with two single marks.
    ["gefährdet; … ‘‘", "gefährdet; … “"],
  ],
  klimaschutz: [
    // Words the court's PDF broke at a line's end, kept broken on the page: Leitsatz 2, Rn. 28, 119 and 122.
    ["gegenüber dem vorin- dustriellen Niveau", "gegenüber dem vorindustriellen Niveau"],
    ["Rahms- torf/Schellnhuber", "Rahmstorf/Schellnhuber"],
    ["auf die Konzen- tration menschlich", "auf die Konzentration menschlich"],
    ["zu verteilender <Gestal- tungs->Freiheit", "zu verteilender <Gestaltungs->Freiheit"],
  ],
  npd: [
    // Rn. 179: a quotation opened with the English mark.
    ["mit den Worten “Ich bin ein Nazi“", "mit den Worten „Ich bin ein Nazi“"],
    // After Rn. 816: the Goebbels quotation that ends the speech the paragraph quotes, left without its closing mark.
    ["Geschlossen marschieren wir in die neue Zeit hinein.", "Geschlossen marschieren wir in die neue Zeit hinein.“"],
  ],
};

/** `lines` with the `errata` ([from, to] pairs) applied, each on exactly one line, once; throws, naming `where`, otherwise. */
export function applyLineErrata(lines, errata = [], where = ID) {
  const out = [...lines];
  for (const [from, to] of errata) {
    const hits = out.flatMap((line, i) => (line.includes(from) ? [i] : []));
    if (hits.length !== 1 || out[hits[0]].split(from).length !== 2) throw new Error(`${where}: the erratum "${from}" is found ${hits.length} times`);
    out[hits[0]] = out[hits[0]].replace(from, to);
  }
  return out;
}

/** The headings of the Gründe that divide them, the court's Gliederung: a capital (A.) or a Roman numeral (I.). */
const PART = /^[A-H]\.$/;
const CHAPTER = /^[IVXL]+\.$/;

/**
 * Parts of the Gründe that make one section, by decision, labelled with both ("Gründe, D. II. und E."): the two lines
 * that close the Klimaschutz decision, its costs (D. II.) and its vote (E.), "Diese Entscheidung ist einstimmig
 * ergangen.", which is word for word the whole of the Mauerschützen decision's D., and the corpus keeps every passage
 * of a work unique.
 */
export const JOINED_PARTS = { klimaschutz: [["Gründe, D. II.", "Gründe, E."]] };

/** The Klimaschutzgesetz's Anlagen as the Klimaschutz decision quotes them: their headings, before its two tables. */
const ANNEXES = ["Anlage 1 (zu den §§ 4 und 5) Sektoren", "Anlage 2 (zu § 4) Zulässige Jahresemissionsmengen"];

/**
 * One decision, read from its vendored page (decisionHtml in _bverfg.mjs): { key, sections: [{ label, lines }], left },
 * the sections as the header describes them, each line a paragraph of the decision as the page sets it, the court's
 * slips in its marks put right (ERRATA) and its straight marks set (germanQuotes); `left` lists what is left out of
 * the parts kept, for the tests: the Leitsätze' heading lines, the lines of the Rubrum the page sets among them, the
 * Gründe's headings and the tables.
 */
export function readDecision(key) {
  const parts = decisionParts(decisionBlocks(prepareHtml(decisionHtml(key))));
  const sections = [];
  const left = [];
  for (const block of parts.leitsaetze) if (block.kind !== "item") left.push(block.text);
  const leitsaetze = parts.leitsaetze.filter((b) => b.kind === "item");
  sections.push({ label: "Leitsätze", lines: leitsaetze.flatMap(blockLines) });
  sections.push({ label: "Entscheidungsformel", lines: parts.tenor.flatMap(blockLines) });
  let part = null;
  let chapter = null;
  for (const block of parts.gruende) {
    const heading = block.kind === "heading" ? block.text.replace(/\s+/g, " ").trim() : null;
    const both = heading && /^([A-H]\.) -?([IVXL]+\.)$/.exec(heading);
    if (heading && (PART.test(heading) || both)) {
      part = both ? both[1] : heading;
      chapter = both ? both[2] : null;
      left.push(heading);
    } else if (heading && CHAPTER.test(heading)) {
      chapter = heading;
      left.push(heading);
    } else if (block.kind === "table") {
      left.push(block.text);
    } else {
      const label = ["Gründe", [part, chapter].filter(Boolean).join(" ")].filter(Boolean).join(", ");
      if (sections.at(-1).label !== label) sections.push({ label, lines: [] });
      sections.at(-1).lines.push(...blockLines(block));
    }
  }
  for (const dissent of parts.sondervoten) {
    const label = dissent.title.replace(/\s+zum\s+.*$/s, "").trim();
    sections.push({ label, lines: dissent.blocks.flatMap(blockLines) });
  }
  // Parts of the Gründe that are one section (JOINED_PARTS).
  for (const labels of JOINED_PARTS[key] ?? []) {
    const at = sections.findIndex((section) => section.label === labels[0]);
    if (at < 0 || sections.slice(at, at + labels.length).map((section) => section.label).join() !== labels.join()) throw new Error(`${ID} ${key}: no sections ${labels.join(", ")}`);
    const label = `${labels[0]} und ${labels.slice(1).map((l) => l.replace(/^Gründe, /, "")).join(" und ")}`;
    sections.splice(at, labels.length, { label, lines: sections.slice(at, at + labels.length).flatMap((section) => section.lines) });
  }
  // The Klimaschutzgesetz's Anlagen go with their tables.
  for (const section of sections) {
    const kept = section.lines.filter((line) => !ANNEXES.includes(line));
    left.push(...section.lines.filter((line) => ANNEXES.includes(line)));
    section.lines = kept;
  }
  // The errata, each found once in the whole decision, then the marks, section by section.
  const flat = sections.flatMap((section, k) => section.lines.map((line) => [k, line]));
  const fixed = applyLineErrata(flat.map(([, line]) => line), ERRATA[key], `${ID} ${key}`);
  for (const section of sections) section.lines = [];
  flat.forEach(([k], i) => sections[k].lines.push(fixed[i]));
  let marks = 0;
  for (const section of sections) {
    if (!section.lines.length) throw new Error(`${ID} ${key}: the section "${section.label}" has no text`);
    const quoted = germanQuotes(section.lines, `${ID} ${key}, ${section.label}`);
    section.lines = quoted.lines;
    marks += quoted.marks;
    // Every „ closes, in its section, with a “ after it.
    let depth = 0;
    for (const ch of section.lines.join("\n")) {
      if (ch === "„") depth++;
      else if (ch === "“" && --depth < 0) throw new Error(`${ID} ${key}, ${section.label}: a “ that closes no „`);
    }
    if (depth) throw new Error(`${ID} ${key}, ${section.label}: ${depth} „ left open`);
  }
  return { key, parts, sections, left, marks };
}

/**
 * The share of the work's passages that may end inside a sentence, for the corpus tests and `node
 * scripts/check-book.mjs entscheidungen-des-bundesverfassungsgerichts --lang=de --cut-limit=0.0065`: a sentence longer
 * than a card with no ; or : to cut it at is cut after a comma (the long periods of Lissabon and Klimaschutz, the
 * strings of citations of NPD-Verbot), a quoted provision or list runs on over lines that end without a stop (the
 * DDR's Grenzgesetz in Mauerschützen, the Volkszählungsgesetz), and Elfes's Tenor ends on "Von Rechts wegen": 43 of
 * the 6,737 passages as cut (0.64%).
 */
export const CUT_LIMIT = 0.0065;

/**
 * The share that may open in lower case, besides an item of a list ("a) …", "bb) …"): those after such a cut, and the
 * lines of a quoted provision that carry its sentence on ("die Wohnungsinhaber oder deren Vertreter …"): 38 (0.56%).
 */
export const START_LIMIT = 0.006;

// ── Grouping ───────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Words whose full stop ends no sentence in the decisions, beyond those the German rules know (scripts/lib/chunker.mjs:
 * Abs., Art. and Kap. before a figure, Nr., Bd., vgl., bzw., ca., Dr., Prof., a single letter as in "S. 12" or "f.", an
 * initial, initials run together as in "z.B." or "i.V.m."): the references the court cites by (Rn., UAbs., Aufl., ff.,
 * Slg., Rs., BGBl., BTDrucks., Drucks., Kurzprot., StenBer., Prot., Sten., Fn., Tab., Abb., Bl., Vol., No., Ed., Az.,
 * Teilbd., Vorbem., Var., Pl., RReg., verb. Rs.), titles (Abg., em., habil.), the abbreviated words of its citations
 * (st. Rspr., insbes., bes., dgl.), the first names it shortens (Cl. Arndt, Dimitris Th. Tsatsos), and Art. before a
 * letter too, as the Treaty of Maastricht numbers its articles (Art. N Abs. 2, Art. F Abs. 3), which the German rules
 * read as no abbreviation before a capital.
 */
export const ABBREVIATIONS = [
  "rn", "uabs", "aufl", "ff", "slg", "rs", "bgbl", "btdrucks", "drucks", "kurzprot", "stenber", "prot", "sten", "fn", "tab",
  "abb", "bl", "vol", "no", "ed", "az", "teilbd", "vorbem", "var", "pl", "rreg", "verb", "abg", "em", "habil", "rspr",
  "insbes", "bes", "dgl", "cl", "th", "hrsg", "anm", "urt", "beschl", "nrn", "buchst", "ziff", "lit", "sog", "gem", "art",
];

/** A passage that ends on one of the text's abbreviations (ABBREVIATIONS, the German rules' own, a single letter), for the tests. */
export const ABBREVIATION_END = new RegExp(`(?<![\\p{L}.])(?:${[...ABBREVIATIONS, "abs", "art", "kap", "nr", "bd", "vgl", "bzw", "ca", "dr", "prof", "st", "\\p{L}"].join("|")})\\.$`, "iu");

/**
 * A line as the pieces grouping is given: the line itself, but where a sentence of it is longer than a card and
 * groupCut cannot cut it into pieces that fit (cutSentence in scripts/lib/sources/long-sentences.mjs, which never
 * cuts inside a parenthesis: a string of citations in brackets holds most of the sentence), that sentence is cut here,
 * after a ; or a comma, outside any quotation, nearest the length groupCut aims at, until each piece fits: outside the
 * brackets where it can, a ; before a comma. Joined with spaces, the pieces are the line again. Gives { pieces, cut },
 * how many cuts.
 */
export function bracketPieces(line, splitSentences) {
  const { card, longest, piece, firstMin, lastMin } = cutLimits("de");
  const pieces = [];
  let from = 0;
  let at = 0;
  let cut = 0;
  for (const sentence of splitSentences(line)) {
    at = line.indexOf(sentence, at);
    if (at < 0) throw new Error(`${ID}: the sentences do not rebuild "${line.slice(0, 60)}…"`);
    const end = at + sentence.length;
    if (sentence.length > card && cutSentence(sentence, { commas: true, lang: "de" }).length === 1) {
      let start = 0;
      while (sentence.length - start > longest) {
        const rest = sentence.length - start;
        const ideal = start + rest / Math.ceil(rest / piece);
        const depth = (to) => (sentence.slice(0, to).match(/\(/g) ?? []).length - (sentence.slice(0, to).match(/\)/g) ?? []).length;
        const points = [...sentence.matchAll(/([;,]) (?=\S)/g)]
          .map((m) => ({ end: m.index + 1, next: m.index + 2, weak: m[1] === ",", inside: depth(m.index) > 0 }))
          .filter((p) => p.end - start >= firstMin && p.end - start <= longest && sentence.length - p.next >= lastMin)
          .filter((p) => (sentence.slice(0, p.end).match(/„/g) ?? []).length === (sentence.slice(0, p.end).match(/“/g) ?? []).length);
        if (!points.length) throw new Error(`${ID}: no ; or comma to cut "${sentence.slice(0, 60)}…" at`);
        const cost = (p) => Math.abs(p.end - ideal) + (p.inside ? 2000 : 0) + (p.weak ? 1000 : 0);
        const best = points.reduce((a, b) => (cost(b) < cost(a) ? b : a));
        pieces.push(line.slice(from, at + best.end));
        from = at + best.next;
        start = best.next;
        cut++;
      }
    }
    at = end;
  }
  pieces.push(line.slice(from));
  return { pieces, cut };
}

/** The longest passage uniqueUnits makes, groupProse's card, and the shortest piece it leaves where it cuts again. */
const CARD = scaled(650, "de");
const SHORTEST = scaled(60, "de");

/**
 * Two neighbouring units of a section, `a` and `b`, cut again elsewhere so that both are unique: at a line's start or
 * between two sentences of a line, and only where none of those will do, after a comma outside a parenthesis or a
 * quotation; but not where they were cut, where both pieces fit on a card and are no shorter than SHORTEST, the cut
 * that leaves the longer piece shortest; not between two units a cut inside a quotation parted (the marks it added).
 * [left, right], or null.
 */
function recut(a, b, options) {
  return recutAt(a, b, options) ?? recutAt(a, b, { ...options, commas: true });
}

function recutAt(a, b, { splitSentences, unique, commas = false }) {
  if (a.closes || b.opens) return null;
  const whole = joinUnits(a, b, " ", "de").text;
  const points = [];
  let offset = 0;
  for (const line of whole.split("\n")) {
    if (offset > 0 && !commas) points.push({ end: offset - 1, seam: "\n" });
    let at = 0;
    for (const sentence of commas ? [] : splitSentences(line)) {
      const start = line.indexOf(sentence, at);
      if (start < 0) break;
      at = start + sentence.length;
      if (at < line.length && line[at] === " ") points.push({ end: offset + at, seam: " " });
    }
    for (const m of commas ? line.matchAll(/, (?=\S)/g) : []) {
      const before = line.slice(0, m.index);
      const count = (re) => (before.match(re) ?? []).length;
      if (count(/\(/g) === count(/\)/g) && count(/„/g) === count(/“/g)) points.push({ end: offset + m.index + 1, seam: " " });
    }
    offset += line.length + 1;
  }
  const fits = points
    .filter(({ end }) => end !== a.text.length)
    .map(({ end, seam }) => ({ left: whole.slice(0, end), right: whole.slice(end + seam.length), seam }))
    .filter(({ left, right }) => left.length <= CARD && right.length <= CARD && left.length >= SHORTEST && right.length >= SHORTEST && unique(left) && unique(right))
    .sort((x, y) => Math.max(x.left.length, x.right.length) - Math.max(y.left.length, y.right.length));
  if (!fits.length) return null;
  const { left, right, seam } = fits[0];
  const { closes, ...first } = a;
  return [
    { ...first, text: left },
    { section: b.section, text: right, ...(seam !== " " ? { joinBefore: seam } : {}), ...(b.closes ? { closes: b.closes } : {}) },
  ];
}

/**
 * The units with no two alike: the Leitsätze repeat sentences of the Gründe word for word (Lissabon's, of C. I.), and
 * the build would join a repeated passage to a neighbour, borrowing a sentence of it where the whole would not fit, by
 * the default sentence rules, which know none of ABBREVIATIONS. Here a repeated unit is joined to the neighbour of its
 * section, before or after it, that makes a unique passage no longer than a card, the shorter of the two (joinUnits,
 * which puts back what the cut took out and drops the marks it added); where neither does, the two are cut again
 * elsewhere (recut). Throws where a repeat is left. `splitSentences` is the module's, with ABBREVIATIONS.
 */
export function uniqueUnits(units, { splitSentences, what = ID }) {
  let list = units.map((unit) => ({ ...unit }));
  for (;;) {
    const counts = new Map();
    for (const unit of list) counts.set(repeatKey(unit.text), (counts.get(repeatKey(unit.text)) ?? 0) + 1);
    const unique = (text) => !counts.has(repeatKey(text));
    const repeated = list.flatMap((unit, i) => (counts.get(repeatKey(unit.text)) > 1 ? [i] : []));
    if (!repeated.length) return list;
    const pairs = (at) => [at - 1, at].map((i) => [i, list[i], list[i + 1]]).filter(([, a, b]) => a && b && a.section === b.section && joinable(a, b));
    const joined = repeated
      .map((at) =>
        pairs(at)
          .map(([i, a, b]) => [i, [joinUnits(a, b, " ", "de")]])
          .filter(([, [whole]]) => whole.text.length <= CARD && unique(whole.text))
          .sort(([, [x]], [, [y]]) => x.text.length - y.text.length)[0],
      )
      .find(Boolean);
    const fix = joined ?? repeated.map((at) => pairs(at).map(([i, a, b]) => [i, recut(a, b, { splitSentences, unique })]).find(([, cut]) => cut)).find(Boolean);
    if (!fix) throw new Error(`${what}: no neighbour makes "${list[repeated[0]].text.slice(0, 60)}…" unique on a card`);
    const [i, replacement] = fix;
    list = [...list.slice(0, i), ...replacement, ...list.slice(i + 2)];
  }
}

/**
 * A decision's units: each section's lines grouped by groupBlocks (scripts/lib/sources/prose-verse.mjs) bound to German
 * with ABBREVIATIONS, every line starting a line of its passage, a sentence longer than a card cut at its clauses, or
 * at a comma where none will do (and inside a parenthesis where nothing else will: bracketPieces), a fragment too
 * short to stand alone joined to a neighbour, and nothing left out; each unit carries its section. A unit that repeats
 * another is joined to a neighbour (uniqueUnits).
 */
export function decisionUnits(decision, helpers) {
  const bound = withAbbreviations(helpers, new Set(ABBREVIATIONS));
  const units = decision.sections.flatMap(({ label, lines }) =>
    groupBlocks(
      lines.flatMap((line) => bracketPieces(line, bound.splitSentences).pieces.map((text, k) => proseBlock(text, k ? " " : "\n"))),
      bound,
      { what: `${ID} ${decision.key}, ${label}`, commas: true, fragments: "before" },
    ).map((unit) => ({ section: label, ...unit })),
  );
  return uniqueUnits(units, { splitSentences: bound.splitSentences, what: `${ID} ${decision.key}` });
}

export default {
  id: ID,
  title: "Entscheidungen des Bundesverfassungsgerichts",
  englishTitle: "Decisions of the Federal Constitutional Court of Germany",
  language: "de",
  author: "Bundesverfassungsgericht",
  category: "history-documents",
  yearLabel: "1957–2021",
  description:
    "Neun Entscheidungen, die das Verfassungsrecht der Bundesrepublik geprägt haben, von der allgemeinen Handlungsfreiheit im Elfes-Urteil über die Ausstrahlungswirkung der Grundrechte, die informationelle Selbstbestimmung, „Soldaten sind Mörder“, die Mauerschützen, den Abschuss entführter Flugzeuge, den Vertrag von Lissabon und das NPD-Verbotsverfahren bis zum Klimaschutz.",
  books: BOOKS.map(({ key, title }) => ({
    title,
    load: () => readDecision(key),
    units: (decision, helpers) => {
      const units = decisionUnits(decision, helpers);
      console.log(`${ID} ${key}: ${units.length} passages`);
      return units;
    },
  })),
};

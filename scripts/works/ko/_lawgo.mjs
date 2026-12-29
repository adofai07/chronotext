// 국가법령정보센터 (www.law.go.kr, 법제처) fetching and parsing, and the grouping of statute text into
// passages, for the Korean work modules (a helper, not a work: the name starts with "_").
//
//   lawUrl({ lsiSeq, efYd })        → the URL of one version's full text (the page the site's own viewer loads)
//   fetchLaw(helpers, law)          → its HTML, paced and cached as .cache/web/ko/lawgo/<lsiSeq>-<efYd>.html
//   parseLaw(html)                  → { name, header, body, supplements, later, notes }: the law's name, its
//                                     header line, the headings and articles of its body in order, its 부칙
//   groupStatute(blocks, helpers)   → passages of a statute's articles (also the constitution's), as units
//   PASSAGE_END                     → where such a passage may end: on a sentence, or on an item of a list
//
// Fetching: the site's robots.txt allows every path, and the build asks for one version at a time, 1.5 s
// after the last uncached request (across build processes), with the build's User-Agent. A version is named
// by its lsiSeq (the site's id of one promulgated text) and efYd (its 시행일), so the cache holds the text a
// build read; a response that is not the version asked for is never cached.
//
// The page sets every article as a <div class="pgroup">, its first line (the label and the text after it) as
// <p class="pty1_p4">, each 항, 호 and 목 after it as <p class="pty1_de2_1">, "pty1_de2h" and "pty1_de3", a
// heading (편, 장, 절, 관) as <p class="gtit">, and each 부칙 in #arDivArea. The page of a version holds what
// was amended between its promulgation and its 시행일 too (the site says so above the text): another act's
// 부칙 after the version's own, and a tag such as <개정 1962. 12. 12.> after a line a later act reworded, or
// the later wording set after the enacted one, marked [전문개정 …] or [본조신설 …]. parseLaw keeps the
// enacted wording where the page has it and lists the rest in `later`, for the module to check.

import { resolve } from "node:path";
import { endsSentence } from "../../lib/chunker.mjs";
import { sentenceEndFor } from "../../lib/corpus-rules.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { scaled } from "../../lib/languages.mjs";
import { WEB_CACHE_DIR, createPacedFetcher } from "./_http.mjs";

export const LAWGO_HOST = "https://www.law.go.kr";

/** The URL of one version's full text, by its lsiSeq and its 시행일 (efYd, "19480717"). */
export const lawUrl = ({ lsiSeq, efYd }) =>
  `${LAWGO_HOST}/LSW/lsInfoR.do?${new URLSearchParams({ lsiSeq: String(lsiSeq), efYd: String(efYd), chrClsCd: "010202", urlMode: "lsInfoP", viewCls: "lsInfoP", ancYnChk: "0" })}`;

/** The cache name of one version. */
export const lawCacheName = ({ lsiSeq, efYd }) => `ko/lawgo/${lsiSeq}-${efYd}.html`;

/**
 * A paced fetcher for law.go.kr: one uncached request every 1.5 s, never in parallel, retried on HTTP
 * 429/503 (createPacedFetcher's options pass through, so tests give their own clock and cache).
 */
export const createLawgoFetcher = (options = {}) =>
  createPacedFetcher({ interval: 1500, stampFile: resolve(options.cacheDir ?? WEB_CACHE_DIR, "ko/lawgo/.last-request"), ...options });

const lawgoFetch = createLawgoFetcher();
/** The fetcher to use: helpers.lawgoFetch when given (tests inject one), else the shared paced one. */
const fetcher = (helpers) => helpers?.lawgoFetch ?? lawgoFetch;

/** The value of the hidden <input id="…"> the page carries its metadata in, or null. */
const hidden = (html, id) => new RegExp(`<input type="hidden" id="${id}" name="${id}" value="([^"]*)"`).exec(html)?.[1] ?? null;

/** Rejects (and so never caches) a page that is not the full text of the version asked for. */
export function checkVersion(html, { lsiSeq, efYd }) {
  if (hidden(html, "lsiSeq") !== String(lsiSeq) || hidden(html, "efYd") !== String(efYd)) {
    throw new Error(`law.go.kr: lsiSeq ${lsiSeq}, efYd ${efYd}: not that version's text (lsiSeq ${hidden(html, "lsiSeq")}, efYd ${hidden(html, "efYd")})`);
  }
  if (!/<div id="conTop"/.test(html) || !/<div class="ct_sub">/.test(html)) throw new Error(`law.go.kr: lsiSeq ${lsiSeq}: no law text on the page`);
}

/** One version's HTML, by { lsiSeq, efYd }, through the paced fetcher and the cache. */
export function fetchLaw(helpers, law) {
  return fetcher(helpers)(helpers, lawUrl(law), lawCacheName(law), { validate: (html) => checkVersion(html, law) });
}

// ── Parsing ──────────────────────────────────────────────────────────────────

/** Paragraph classes of the body: an article's first line, a 항, a 호, a 목. */
const LINE_CLASSES = new Set(["pty1_p4", "pty1_de2_1", "pty1_de2h", "pty1_de3"]);
/** The site's notes beside an article (a 헌법재판소 decision, a 시행일 note): never the law's text. */
const NOTE_CLASS = "pty1_de2";
/** A heading of the body: 제1편 총칙, 제2장 국무원과 국무총리, 제1절 …, 제1관 …, and in the 민법 제1항 협의상 파양. */
const HEADING = /^제\d+(편|장|절|관|항)(?:의\d+)?(?:\s|$)/;
/** An article's label: '제1조', '제7조의2', '제2조(정의)', '제178조 (공용건조물등에의 일수)'. */
const ARTICLE_LABEL = /^제(\d+)조(?:의(\d+))?\s*(?:\(([^()]*(?:\([^()]*\)[^()]*)*)\))?$/;
/** A tag the site sets after text an act changed: <개정 1962. 12. 12.>, [전문개정 2020. 12. 8.], [본조신설 …]. */
const AMENDMENT_TAG = /<(?:개정|신설|삭제)\s*[\d. ,]+>|\[(?:전문개정|본조신설|제목개정|종전[^\]]*?)\s*[\d. ,]+\]/g;
/** An HTML tag, its quoted attributes read whole: the page writes '<' and '>' unescaped inside some (alt="부칙 <법률 …>"). */
const TAG = /<\/?[A-Za-z][^\s>/]*(?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*\/?>/g;

/** Text of an HTML fragment: tags removed (adjacent elements join with nothing), entities decoded, blanks collapsed. */
const textOf = (html) =>
  decodeEntities(html.replace(TAG, ""))
    .replace(/\s+/g, " ")
    .trim();

/** "1948. 7. 17." → "19480717". */
export const dateKey = (date) => {
  const m = /(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?/.exec(date);
  return m ? `${m[1]}${m[2].padStart(2, "0")}${m[3].padStart(2, "0")}` : null;
};

/** The header line '[시행 1948. 7. 17.] [법률 제1호, 1948. 7. 17., 제정]' → its parts. */
export function parseHeader(text) {
  const m = /^\[시행 ([\d. ]+)\]\s*\[법률 제(\d+)호, ([\d. ]+), ([^\]]+)\]$/.exec(text);
  if (!m) throw new Error(`law.go.kr: unexpected header "${text}"`);
  return { text, effective: m[1].trim(), no: Number(m[2]), promulgated: m[3].trim().replace(/,$/, ""), kind: m[4].trim() };
}

/** The <p> elements of an HTML fragment, in order: [{ cls, html }]. */
const paragraphsIn = (html) => [...html.matchAll(/<p(?=[\s>])(?:\s+class="([^"]*)")?[^>]*>([\s\S]*?)<\/p>/g)].map((m) => ({ cls: m[1] ?? "", html: m[2] }));

/** The lines of one paragraph: its <br /> parts as text, each tag of an act taken out and passed to `tagged(tag, text)`. */
function linesOf(html, tagged) {
  return html
    .split(/<br\s*\/?>/i)
    .map((part) => {
      const text = textOf(part);
      return text
        .replace(AMENDMENT_TAG, (tag) => {
          tagged(tag, text);
          return "";
        })
        .replace(/\s+/g, " ")
        .trim();
    })
    .filter(Boolean);
}

/**
 * One version's text from its page (fetchLaw): {
 *   name,         the law's name as the version has it ('정부조직법', '개인정보 보호법')
 *   header,       { text, effective, no, promulgated, kind } from '[시행 …] [법률 제N호, …, 제정]'
 *   body,         [{ heading, level } | { article, number, label, title, lines }] in order: a heading's level
 *                 is 편, 장, 절, 관 or 항; an article's lines are its first line (label and text: '제1조 본법은 …')
 *                 and then each 항, 호 and 목 as printed
 *   supplements,  [{ heading, no, date, act, lines }]: each 부칙 as the page sets it ('부칙 <법률 제1호, 1948. 7.
 *                 17.>'), with its act's number and date when the heading gives them
 *   later,        [{ tag, text }]: each line that carries the tag of an act dated after the promulgation, and
 *                 each later wording set after the enacted article ({ tag: "repeated article" })
 *   notes,        how many of the site's notes beside articles were left out
 * }
 * Tags are taken out of the text. Throws on a paragraph of a kind it does not know.
 */
export function parseLaw(html) {
  const name = hidden(html, "lsNm");
  const header = parseHeader(textOf(/<div class="ct_sub">([\s\S]*?)<\/div>/.exec(html)?.[1] ?? ""));
  const promulgated = dateKey(header.promulgated);
  const start = html.indexOf('<div id="conScroll"');
  const supplementsAt = html.indexOf('<div id="arDivArea">');
  if (!name || start < 0 || supplementsAt < start) throw new Error(`law.go.kr: ${name}: unexpected page layout`);

  const later = [];
  const tagged = (tag, text) => {
    if ((tag.match(/\d{4}\.\s*\d{1,2}\.\s*\d{1,2}/g) ?? []).some((date) => dateKey(date) > promulgated)) later.push({ tag, text });
  };

  const body = [];
  const seen = new Set();
  let notes = 0;
  let current = null;
  let skipping = false;
  for (const { cls, html: inner } of paragraphsIn(html.slice(start, supplementsAt))) {
    if (cls === "gtit") {
      const heading = textOf(inner).replace(AMENDMENT_TAG, "").trim();
      const m = HEADING.exec(heading);
      if (!m) throw new Error(`law.go.kr: ${name}: unexpected heading "${heading}"`);
      body.push({ heading, level: m[1] });
      current = null;
      skipping = false;
      continue;
    }
    if (cls === NOTE_CLASS) {
      notes++;
      continue;
    }
    if (!cls) {
      // The ministry line above the text (소관부처), and empty paragraphs.
      if (textOf(inner) && !/onclick="cptOfiPop/.test(inner)) throw new Error(`law.go.kr: ${name}: unexpected paragraph "${textOf(inner).slice(0, 60)}"`);
      continue;
    }
    if (!LINE_CLASSES.has(cls)) throw new Error(`law.go.kr: ${name}: unknown paragraph class "${cls}"`);
    if (cls === "pty1_p4") {
      const label = textOf(/<label[^>]*>([\s\S]*?)<\/label>/.exec(inner)?.[1] ?? "");
      const m = ARTICLE_LABEL.exec(label);
      if (!m) throw new Error(`law.go.kr: ${name}: unexpected article label "${label}"`);
      const number = `제${m[1]}조${m[2] ? `의${m[2]}` : ""}`;
      const rest = linesOf(inner.replace(/<input[^>]*>/g, "").replace(/<span class="bl">\s*<label[\s\S]*?<\/label>\s*<\/span>/, ""), tagged);
      if (seen.has(number)) {
        // A later wording the site sets after the enacted article: its 항 follow until the next article.
        later.push({ tag: "repeated article", text: [label, ...rest].join(" ") });
        current = null;
        skipping = true;
        continue;
      }
      seen.add(number);
      skipping = false;
      current = { article: number, number: Number(m[1]), label, title: m[3] ?? null, lines: [[label, rest[0]].filter(Boolean).join(" "), ...rest.slice(1)] };
      body.push(current);
      continue;
    }
    if (skipping) continue;
    const lines = linesOf(inner, tagged);
    if (!lines.length) continue;
    if (!current) throw new Error(`law.go.kr: ${name}: a paragraph outside any article: "${lines[0].slice(0, 60)}"`);
    current.lines.push(...lines);
  }

  const supplements = [];
  for (const group of html.slice(supplementsAt).split(/<div class="pgroup">/).slice(1)) {
    const paragraphs = paragraphsIn(group);
    const head = paragraphs.find((p) => p.cls === "pty3");
    if (!head) continue;
    const heading = textOf(head.html).replace(/^부\s+칙/, "부칙");
    const m = /<법률 제(\d+)호,\s*([\d. ]+)>\s*(?:\(([^()]*)\))?/.exec(heading);
    const lines = [];
    for (const { cls, html: inner } of paragraphs) {
      if (cls === "pty3") continue;
      if (!/^pty3_dep\d$/.test(cls)) {
        if (textOf(inner)) throw new Error(`law.go.kr: ${name}: unexpected 부칙 paragraph "${textOf(inner).slice(0, 60)}"`);
        continue;
      }
      lines.push(...linesOf(inner, tagged));
    }
    supplements.push({ heading, no: m ? Number(m[1]) : null, date: m ? m[2].trim() : null, act: m?.[3] ?? null, lines });
  }
  return { name, header, body, supplements, later, notes };
}

// ── Grouping ─────────────────────────────────────────────────────────────────

/** A 호 or 목 of a list: '1. …', '1의2. …', '가. …'. */
export const ITEM = /^(?:\d+(?:의\d+)?|[가-하])\.\s/;

/**
 * Where a passage of a statute may end: on a sentence or clause end, as anywhere in the corpus (sentenceEndFor in
 * scripts/lib/corpus-rules.mjs), or on an item of a list, which a statute writes without a period ('1. 내무부',
 * '2. 소작권의 이동 및 박탈'): an article that ends on its list ends there. For the corpus tests' OWN_ENDINGS
 * and `node scripts/check-book.mjs <id> --ends=<PASSAGE_END.source>`.
 */
export const PASSAGE_END = new RegExp(`(?:${sentenceEndFor("ko").source})$|(?:^|\\n)(?:\\d+(?:의\\d+)?|[가-하])\\.\\s[^\\n]*$`, "u");

/**
 * What a cut costs, by where it falls (see groupStatute): before a block that opens with a heading (a little less
 * than nothing, so that a passage rather ends with its chapter), before any other block (an article, a 부칙
 * article), before a 항, between the items of a list or the sentences of a long line, after a lead-in, and after a
 * line that ends neither a sentence nor an item (a date, a signature, a clause cut off a sentence longer than a
 * card). `itemEnd` is added where the passage before the cut ends on an item of a list rather than a sentence. A
 * cut right after a heading is never made.
 */
const CUT_COST = { chapter: -15, block: 0, paragraph: 40, item: 60, sentence: 60, leadIn: 300, open: 300, itemEnd: 80 };

/**
 * A line that introduces the lines after it, which a cut never parts from it: '… 다음과 같이 개정한다.', '… 다음 각
 * 호와 같다.', '… 다음 각 목의 사항으로 구분한다.', '… 좌와 같다.', or a line ending in a colon. (A lead-in to a list
 * is also known by the item after it.)
 */
const LEAD_IN = /(?:다음과\s*같|다음\s*각\s*(?:호|목)|좌와\s*같)[^.]*\.$|:$/;
/** The first item of a list ('1. …', '가. …'), which stays with what introduces it, even another item ('8. … 구분한다.'). */
const FIRST_ITEM = /^(?:1|가)\.\s/;

/**
 * Passages of a statute (or a constitution), from its blocks in order: [{ headings, lines }], where a block is
 * an article (its headings are the 편, 장, 절 headings set before it, its lines its first line and then each
 * 항, 호 and 목), a preamble or a 부칙 (headings ['부칙']). Every line starts a line of its passage, and a heading
 * stays with the line after it.
 *
 * The cuts are chosen over the whole run at once (dynamic programming), for passages near the language's
 * budgets (groupProse's: 90–240 characters in Korean, up to 488), at the cheapest places (CUT_COST): between
 * blocks, then before a 항, then between the items of a list. A lead-in is never parted from what it introduces,
 * nor a heading from the line after it, and a passage ends on a sentence where it can, or else on an item of a
 * list (an article that ends on its list: PASSAGE_END); only a date or a signature ends one otherwise. A line
 * longer than a card is cut into its sentences, and a sentence longer than a card after a clause's comma nearest
 * its middle (`splitSentences` is the language's, from the module's `units` helpers).
 *
 * A statute in another language numbers its lists otherwise, so a module gives its own: `item`, what opens an item of
 * a list (ITEM is the Korean '1.', '1의2.', '가.'; a German statute's '1.', 'a)', 'aa)', a French code's '1°', 'a)',
 * 'I. –'), and `firstItem`, what opens the first item of one (FIRST_ITEM: '1.', '가.'; '1.', 'a)', 'aa)'; '1°', 'a)',
 * 'I.'), which stays with what introduces it. Both are tested against a line's start. Where they are not given, the
 * Korean ones serve, as they do for a Spanish statute's lines.
 *
 * Returns units [{ text, joinBefore }]: a passage that starts a line follows the one before on a new line
 * (`joinBefore` "\n"), one that starts inside a line after a space.
 */
export function groupStatute(blocks, { splitSentences, lang = "ko", item: itemRe = ITEM, firstItem: firstItemRe = FIRST_ITEM } = {}) {
  // A global or sticky pattern remembers where it last matched, so testing one line after another would skip items.
  for (const [name, re] of [["item", itemRe], ["firstItem", firstItemRe]]) {
    if (!(re instanceof RegExp) || re.global || re.sticky) throw new Error(`groupStatute: ${name} must be a RegExp without the g or y flag`);
  }
  const min = scaled(120, lang);
  const target = scaled(220, lang);
  const max = scaled(320, lang);
  const hardMax = scaled(650, lang);
  const longest = hardMax - 20;

  /** The pieces of one line no longer than `room` (`longest`): its sentences, and a long sentence's clauses. */
  const pieces = (line, room = longest) => {
    if (line.length <= room) return [line];
    return splitSentences(line).flatMap((sentence) => clauses(sentence.trim(), room));
  };
  const clauses = (sentence, room) => {
    if (sentence.length <= room) return [sentence];
    const commas = [...sentence.matchAll(/, (?=\S)/g)].map((m) => m.index + 1).filter((at) => at > 20 && sentence.length - at > 20);
    if (!commas.length) throw new Error(`groupStatute: a sentence of ${sentence.length} characters with no comma to cut at: "${sentence.slice(0, 60)}…"`);
    const at = commas.sort((a, b) => Math.abs(a - sentence.length / 2) - Math.abs(b - sentence.length / 2))[0];
    return [...clauses(sentence.slice(0, at), room), ...clauses(sentence.slice(at + 1), room)];
  };

  // Atoms, the lines and the pieces of long lines: { text, seam, cost, heading, item, ends, sentence }. `seam`
  // joins an atom to the one before it ("\n" or " "), `cost` is that of a cut before it (Infinity where none may
  // be made), `ends` whether a passage may end on it, on a sentence (`sentence`) or on an item of a list.
  const atoms = [];
  for (const block of blocks) {
    const lines = [...block.headings.map((text) => ({ text, heading: true })), ...block.lines.map((text) => ({ text, heading: false }))];
    lines.forEach((line, i) => {
      let parts = pieces(line.text);
      // No cut follows a heading, so a block's headings share a passage with the first piece of its first line, which
      // must leave them room: a German unit's heading carries its title ("§ 305 Einbeziehung Allgemeiner
      // Geschäftsbedingungen in den Vertrag") under the headings of the law's structure it opens. A heading no longer
      // than the 20 characters `longest` leaves (a Korean "제1조(목적)") never needs this.
      if (i === block.headings.length && i > 0) {
        const room = hardMax - block.headings.reduce((sum, heading) => sum + heading.length + 1, 0);
        if (parts[0].length > room) parts = [...pieces(parts[0], room), ...parts.slice(1)];
      }
      parts.forEach((text, k) => {
        const previous = atoms.at(-1);
        let cost;
        if (!previous) cost = 0;
        else if (previous.heading) cost = Infinity;
        else if (!previous.ends) cost = CUT_COST.open;
        else if (LEAD_IN.test(previous.text)) cost = CUT_COST.leadIn;
        else if (k > 0) cost = CUT_COST.sentence;
        else if (i === 0) cost = block.headings.length ? CUT_COST.chapter : CUT_COST.block;
        // A list stays with what introduces it ('… 다음과 같다.', '좌에 열거한 자는 …', or the item a sublist opens under).
        else if (itemRe.test(line.text) && (!previous.item || firstItemRe.test(line.text))) cost = CUT_COST.leadIn;
        else if (itemRe.test(line.text)) cost = CUT_COST.item;
        else cost = CUT_COST.paragraph;
        const item = itemRe.test(line.text);
        const sentence = !line.heading && endsSentence(text, lang);
        const ends = sentence || (!line.heading && item && k === parts.length - 1);
        atoms.push({ text, seam: k > 0 ? " " : "\n", cost, heading: line.heading, item, ends, sentence });
      });
    });
  }
  if (!atoms.length) return [];

  // A passage's cost by its length: steep below `min`, gentle above `max`, and a little for any distance from
  // `target`. best[j]: the least cost of passages covering atoms 0…j-1, with a cut before atom j.
  const sizeCost = (length) => (length < min ? (min - length) * 1.5 : 0) + (length > max ? (length - max) * 0.3 : 0) + Math.abs(length - target) * 0.05;
  const best = [0];
  const from = [0];
  for (let j = 1; j <= atoms.length; j++) {
    best[j] = Infinity;
    // A passage rather ends on a sentence than on an item of a list, where the next article still fits.
    const endCost = (j === atoms.length ? 0 : atoms[j].cost) + (atoms[j - 1].ends && !atoms[j - 1].sentence ? CUT_COST.itemEnd : 0);
    if (endCost === Infinity) continue;
    let length = 0;
    for (let i = j - 1; i >= 0; i--) {
      length += atoms[i].text.length + (i < j - 1 ? atoms[i + 1].seam.length : 0);
      if (length > hardMax) break;
      if (best[i] === Infinity) continue;
      const cost = best[i] + sizeCost(length) + endCost;
      if (cost < best[j]) {
        best[j] = cost;
        from[j] = i;
      }
    }
  }
  if (best[atoms.length] === Infinity) throw new Error(`groupStatute: no way to cut "${atoms[0].text.slice(0, 40)}…" into passages`);
  const cuts = [];
  for (let j = atoms.length; j > 0; j = from[j]) cuts.unshift([from[j], j]);
  return cuts.map(([i, j], n) => ({
    text: atoms.slice(i, j).reduce((text, atom, k) => (k === 0 ? atom.text : `${text}${atom.seam}${atom.text}`), ""),
    ...(n > 0 ? { joinBefore: atoms[i].seam } : {}),
  }));
}

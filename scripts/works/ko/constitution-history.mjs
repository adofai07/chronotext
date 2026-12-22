// 대한민국 헌법 변천사 (The Constitution of the Republic of Korea and Its Amendments, 1948–1987): the
// constitution of 1948 in full, then each of its nine amendments as what it changed, from the 제헌 헌법 of
// 1948. 7. 17. to the 제9차 개정 of 1987. 10. 29.
//
// Licence: the constitution is not protected by copyright in Korea (저작권법 제7조 제1호), and Korean Wikisource
// marks the ten texts {{PD-South Korea-exempt}}. As with the other works from Korean Wikisource, no credit is
// shown in the reader; the source is named here.
//
// Source: Korean Wikisource, the Hangul texts 대한민국헌법 (제1호) … 대한민국헌법 (제10호), one page per
// version of the constitution (헌법 제1호 to 제10호), each pinned to a revision (VERSIONS) and fetched in one
// api.php batch (wsBatch, cached under .cache/web/ko/ws/). The pages carry no source of their own; their layout
// and their notes are those of the 국가법령정보센터 (law.go.kr): the 전문, the articles under their 장, 절 and 관
// headings, each 항 and 호 on a line of its own, and the 부칙 of every version up to the page's, each headed
// '부칙 <헌법 제N호, date>'. The infobox ({{대한민국 법령}}) gives each page's number, which the build checks,
// and whether the version was an 일부개정 or a 전부개정.
//
// Text: the pages' wikitext through cleanWikitext (scripts/works/ko/_wikisource.mjs), with the {{대한민국 법령}}
// infobox, the photograph and the {{위키백과}} link left out, and everything after the 부칙 ('연혁', '법령체계도').
// The site's notes are taken out of the text: the tags after an amended article, 항 or heading ([전문개정
// 1952.7.7], [본조신설 1954.11.29], <개정 1954.11.29>, <신설 1960.6.15>), and what a version deleted ('삭제
// <1960.6.15>': a deleted article, 항 or 절 is left out, as the version's own text has none). The 부칙 headings'
// act numbers and dates ('<헌법 제2호, 1952.7.7>') go too: the section label carries the date.
//
// What is kept: the 제헌 헌법 whole: its 전문, its ten chapters (제10장 부칙 included) and the promulgation
// that closes it ('대한민국국회의장은 … 이에 공포한다.', the date and the signature). For each of the nine
// amendments, only what it changed: the articles whose text it changed or that it added, its 전문 if it gave
// a new one (1962, 1972, 1980, 1987), and its own 부칙. An article is compared with every article of the
// version before by its text alone, without its number and the site's tags, so an article the amendment only
// renumbered or moved is not repeated. KEPT lists how many articles each version adds, which the build checks.
// Each kept article is set under the headings of its 장, 절 and 관 in that version, each heading where it
// changes, so a passage of an amendment says where in the constitution it belongs.
//
// The ten pages were transcribed one by one, and a few articles an amendment did not touch read differently
// from one page to the next ('범죄의 현행·범인의' in 1948 and '범죄의 현행범인의' in 1960, '조직된 법원' in 1962
// and '구성된 법원' in 1969). For a partial amendment (일부개정: 1952, 1954, both of 1960, 1969) the pages mark
// every article the amendment changed or added with a tag of its date, and the build checks that exactly those
// articles are kept; the six untagged differences, listed in VARIANTS with both readings, are the
// transcriptions', not the amendments', and are not kept. The whole revisions (1962, 1972, 1980, 1987) carry no
// tags: there every article whose text differs is kept.
//
// Passages: groupStatute (scripts/works/ko/_lawgo.mjs) cuts each version between articles where it can, else
// before a 항, else between the items of a list, into passages near the Korean budgets; every article, 항, 호
// and heading starts a line, a heading stays with the article after it and a lead-in with its list. A passage
// ends on a sentence, or, where an article ends on its list (the 국무회의's matters, '1. 국정의 기본계획과 정부의
// 일반정책' …), on its last item: PASSAGE_END, the rule the corpus tests need for this work. The 1948 promulgation
// ends its section on the signature.
//
// Labels: one section per version, '제헌 헌법 (1948. 7. 17.)' and '제1차 개정 (1952. 7. 7.)' to '제9차 개정
// (1987. 10. 29.)', the date of its promulgation (the date of its 부칙's heading, and for 1948 the date the
// promulgation gives).

import { groupStatute } from "./_lawgo.mjs";
import { cleanWikitext, templateParams, wsBatch } from "./_wikisource.mjs";

/**
 * Where a passage may end: on a sentence, or on an item of a list, which a statute writes without a period ('1.
 * 내무부'). For the corpus tests' OWN_ENDINGS and `node scripts/check-book.mjs <id> --ends=<PASSAGE_END.source>`.
 */
export { PASSAGE_END } from "./_lawgo.mjs";

const ID = "constitution-history";

/** The ten versions, 헌법 제1호 … 제10호: the revision of its Wikisource page and its section's label. */
export const VERSIONS = [
  [1, 418800, "제헌 헌법 (1948. 7. 17.)"],
  [2, 407853, "제1차 개정 (1952. 7. 7.)"],
  [3, 407855, "제2차 개정 (1954. 11. 29.)"],
  [4, 407857, "제3차 개정 (1960. 6. 15.)"],
  [5, 407859, "제4차 개정 (1960. 11. 29.)"],
  [6, 407861, "제5차 개정 (1962. 12. 26.)"],
  [7, 407863, "제6차 개정 (1969. 10. 21.)"],
  [8, 407865, "제7차 개정 (1972. 12. 27.)"],
  [9, 407867, "제8차 개정 (1980. 10. 27.)"],
  [10, 407850, "제9차 개정 (1987. 10. 29.)"],
].map(([n, revid, label]) => ({ n, revid, label, title: `대한민국헌법 (제${n}호)` }));

/** How many articles each version's section holds (by 호수): the 제헌 헌법's 103, then those each amendment changed or added. */
export const KEPT = { 1: 103, 2: 21, 3: 27, 4: 46, 5: 0, 6: 120, 7: 4, 8: 69, 9: 87, 10: 70 };

/**
 * Articles an amendment did not touch whose text differs from the page before only by the transcription (see
 * the header), by 호수: [article, the reading of the version before, this version's reading]. Each reading must
 * occur once in the article and account for the whole difference, or the build throws.
 */
export const VARIANTS = {
  4: [
    ["제9조", "범죄의 현행·범인의", "범죄의 현행범인의"],
    ["제15조", "법률의 정하는 바에 의하여 상당한", "법률이 정하는 바에 의하여 상당한"],
    ["제35조", "집회를 공고한다.", "집회를 공고한다,"],
    ["제49조", "현행범을 제외한 외에는", "현행범을 제한 외에는"],
  ],
  5: [["제56조", "30일까지에 그 후임자를 선거한다.", "30일까지에 그 후임자를 선거한다"]],
  7: [["제96조", "법관으로 조직된 법원", "법관으로 구성된 법원"]],
};

/** The site's tags after amended text, with their dates: [전문개정 1952.7.7], <개정 1954.11.29, 1960.6.15>, <1960.6.15>. */
const TAG = /\s*(?:\[(?:전문개정|본조신설)\s*[\d.\s,]+\]|<(?:개정|신설)?\s*[\d.\s,]+>)/g;
/** Text with its tags taken out. */
const untagged = (text) => text.replace(TAG, "").replace(/\s+/g, " ").trim();
/** "1952. 7. 7." or "1952.7.7" → "1952.7.7". */
const compactDate = (date) => date.replace(/\s+/g, "").replace(/\.$/, "");
/** "1952.7.7" → "1952. 7. 7.", as the labels write a date. */
const labelDate = (date) => `${compactDate(date).split(".").join(". ")}.`;
/** An article's text for comparison: its lines without their tags and blanks. */
const keyOf = (lines) => lines.join("").replace(/\s+/g, "");

/**
 * One version's page: {
 *   n, kind,        its 호수 and whether it was enacted (제정) or a partial (일부개정) or whole (전부개정) revision
 *   effective,      its 시행일 as the infobox gives it ("1948.7.17")
 *   preamble,       the 전문, one paragraph
 *   articles,       [{ number, path, lines, tags, key }]: each article not deleted, with the headings above it
 *                   (장, 절, 관; null where a heading was deleted), its lines without tags or deleted 항, the
 *                   dates of the tags it carries and its comparison key
 *   supplements,    [{ no, date, lines }]: each 부칙 the page sets ('부칙 <헌법 제2호, 1952.7.7>')
 *   promulgation,   the lines under the 부칙 heading before any 부칙 (in 1948: the promulgation)
 * }
 */
export function parseVersion(wikitext, version) {
  const info = templateParams(wikitext, "대한민국 법령");
  if (Number(info?.호수) !== version.n) throw new Error(`${ID}: revision ${version.revid} is 헌법 제${info?.호수}호, expected 제${version.n}호`);
  const text = cleanWikitext(wikitext, { indent: "keep", angle: false, templates: { "대한민국 법령": () => "" } });
  const result = { n: version.n, kind: info.제정개정구분, effective: compactDate(info.시행일자), preamble: null, articles: [], supplements: [], promulgation: [] };
  let section = null;
  let path = [];
  let current = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const top = /^==(?!=)\s*(.*?)\s*(?<!=)==$/.exec(line);
    if (top) {
      section = top[1];
      path = [];
      current = null;
      continue;
    }
    if (section === "전문") {
      if (result.preamble !== null) throw new Error(`${ID}: 제${version.n}호: a second paragraph in the 전문`);
      result.preamble = untagged(line);
      continue;
    }
    if (section !== "조문" && section !== "부칙") continue;
    const heading = /^(={3,5})\s*(.*?)\s*=+$/.exec(line);
    if (heading) {
      const level = heading[1].length - 3;
      const title = untagged(heading[2]);
      path = [...path.slice(0, level), /^제\d+(?:장|절|관) 삭제$/.test(title) ? null : title];
      current = null;
      continue;
    }
    const article = /^\* (제\d+조(?:의\d+)?)\s*(.*)$/.exec(line);
    if (article) {
      current = { number: article[1], path: [...path], raw: [article[2]] };
      result.articles.push(current);
      continue;
    }
    const supplement = /^\* 부칙\s*(.*)$/.exec(line);
    if (supplement && section === "부칙") {
      const m = /<헌법 제(\d+)호,\s*([\d.\s]+)>\s*$/.exec(supplement[1]);
      if (!m) throw new Error(`${ID}: 제${version.n}호: unexpected 부칙 heading "${line}"`);
      current = { no: Number(m[1]), date: compactDate(m[2]), raw: [] };
      result.supplements.push(current);
      continue;
    }
    const continued = /^:+\s*(.*)$/.exec(line);
    if (section === "부칙" && !current && !/^[*=]/.test(line)) {
      // The 1948 page sets its promulgation under the 부칙 heading, with no 부칙 of its own above it.
      result.promulgation.push(untagged(continued ? continued[1] : line));
      continue;
    }
    if (continued && current) {
      current.raw.push(continued[1]);
      continue;
    }
    throw new Error(`${ID}: 제${version.n}호: unexpected line "${line.slice(0, 60)}"`);
  }
  if (!result.preamble) throw new Error(`${ID}: 제${version.n}호: no 전문`);
  const kept = (raw) => raw.map(untagged).filter((line) => line && line !== "삭제");
  result.articles = result.articles
    .map(({ raw, ...article }) => ({ ...article, lines: kept(raw), tags: raw.flatMap((line) => line.match(TAG) ?? []).flatMap((tag) => tag.match(/\d{4}\.\s*\d{1,2}\.\s*\d{1,2}/g).map(compactDate)) }))
    .filter((article) => article.lines.length)
    .map((article) => ({ ...article, key: keyOf(article.lines) }));
  result.supplements = result.supplements.map(({ raw, ...supplement }) => ({ ...supplement, lines: kept(raw) }));
  return result;
}

/**
 * What a version adds to the one before it (see the header): { preamble, articles, supplement }, with
 * `preamble` null when the 전문 is unchanged. Checks a partial revision's articles against its tags.
 */
export function changes(version, previous) {
  const supplement = version.supplements.find((s) => s.no === version.n);
  if (!supplement) throw new Error(`${ID}: 제${version.n}호 has no 부칙 of its own`);
  const before = new Set(previous.articles.map((article) => article.key));
  const variants = VARIANTS[version.n] ?? [];
  for (const [number, was, is] of variants) {
    const now = version.articles.find((article) => article.number === number);
    const then = previous.articles.find((article) => article.number === number);
    if (!now || !then || then.key.split(keyOf([was])).length !== 2 || then.key.replace(keyOf([was]), keyOf([is])) !== now.key) {
      throw new Error(`${ID}: 제${version.n}호 ${number}: the variant "${was}" → "${is}" is not the only difference`);
    }
  }
  const unchanged = new Set(variants.map(([number]) => number));
  const articles = version.articles.filter((article) => !before.has(article.key) && !unchanged.has(article.number));
  if (version.kind === "일부개정") {
    const tagged = version.articles.filter((article) => article.tags.includes(supplement.date)).map((article) => article.number);
    const kept = articles.map((article) => article.number);
    if (tagged.join() !== kept.join()) throw new Error(`${ID}: 제${version.n}호: articles changed ${kept.join(" ")}, tagged ${tagged.join(" ")}`);
  }
  return { preamble: keyOf([version.preamble]) === keyOf([previous.preamble]) ? null : version.preamble, articles, supplement };
}

/**
 * Blocks for groupStatute: the 전문, then each article under the headings of its path that differ from the
 * article before it in the section, then the closing lines (the 1948 promulgation, or a 부칙 under the heading
 * '부칙', a block per 부칙 article: '제1조 이 헌법은 …').
 */
export function versionBlocks({ preamble, articles, closing }) {
  const blocks = preamble ? [{ headings: [], lines: [preamble] }] : [];
  let shown = [];
  for (const article of articles) {
    const level = article.path.findIndex((title, i) => title !== shown[i]);
    const headings = level < 0 ? [] : article.path.slice(level).filter(Boolean);
    shown = article.path;
    const [first, ...rest] = article.lines;
    blocks.push({ headings, lines: [`${article.number} ${first}`, ...rest] });
  }
  if (closing.heading === null) blocks.push({ headings: [], lines: closing.lines });
  else {
    let next = null;
    closing.lines.forEach((line, i) => {
      const number = Number(/^제(\d+)조(?=\s)/.exec(line)?.[1] ?? NaN);
      const opens = i === 0 || (Number.isFinite(number) && (next === null || number === next));
      if (Number.isFinite(number) && opens) next = number + 1;
      if (opens) blocks.push({ headings: i === 0 ? [closing.heading] : [], lines: [line] });
      else blocks.at(-1).lines.push(line);
    });
  }
  return blocks;
}

/** Every version's section: { label, blocks, kept } in order, from the ten pages (wsBatch results by revid). */
export function sections(pages) {
  const versions = VERSIONS.map((version) => {
    const page = pages.get(version.revid);
    if (page.title !== version.title) throw new Error(`${ID}: revision ${version.revid} is "${page.title}", expected "${version.title}"`);
    return parseVersion(page.content, version);
  });
  return VERSIONS.map((version, i) => {
    const parsed = versions[i];
    let part;
    if (i === 0) {
      // 단기 4281년 is 1948: the promulgation's date is the 시행일 the infobox gives, and the label's.
      if (parsed.kind !== "제정" || parsed.promulgation.length !== 3 || parsed.promulgation[1] !== "단기 4281년 7월 17일" || parsed.effective !== "1948.7.17") {
        throw new Error(`${ID}: 제1호 is not the text enacted and promulgated on 1948. 7. 17.`);
      }
      part = { preamble: parsed.preamble, articles: parsed.articles, closing: { heading: null, lines: parsed.promulgation } };
      if (version.label !== `제헌 헌법 (${labelDate(parsed.effective)})`) throw new Error(`${ID}: 제1호: its label is not dated ${parsed.effective}`);
    } else {
      const { preamble, articles, supplement } = changes(parsed, versions[i - 1]);
      part = { preamble, articles, closing: { heading: "부칙", lines: supplement.lines } };
      if (version.label !== `제${i}차 개정 (${labelDate(supplement.date)})`) throw new Error(`${ID}: 제${version.n}호: its 부칙 is dated ${supplement.date}, not as its label`);
    }
    if (part.articles.length !== KEPT[version.n]) throw new Error(`${ID}: 제${version.n}호: ${part.articles.length} articles kept, expected ${KEPT[version.n]}`);
    return { label: version.label, blocks: versionBlocks(part), kept: part.articles.length, preamble: Boolean(part.preamble) };
  });
}

export default {
  id: ID,
  title: "대한민국 헌법 변천사",
  englishTitle: "The Constitution of the Republic of Korea and Its Amendments, 1948–1987",
  language: "ko",
  author: "대한민국",
  category: "history-documents",
  yearLabel: "1948–1987",
  description: "1948년 제헌 헌법의 전문부터 1987년 제9차 개정 헌법의 부칙까지, 제헌 헌법 전체와 아홉 차례의 개정이 바꾸거나 새로 넣은 조문.",
  joiner: "\n",
  books: [
    {
      title: "대한민국 헌법 변천사",
      load: (helpers) => wsBatch(helpers, { revids: VERSIONS.map((version) => version.revid) }, { name: ID }),
      units: (pages, { splitSentences }) =>
        sections(pages).flatMap(({ label, blocks }) => groupStatute(blocks, { splitSentences }).map((unit) => ({ section: label, ...unit }))),
    },
  ],
};

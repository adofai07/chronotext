// 대한민국 주요 법률 제정 연대기 (Landmark Laws of the Republic of Korea as Enacted): twenty-seven laws of the
// Republic of Korea in the wording they were enacted in, in the order of their promulgation, from the
// 정부조직법 (법률 제1호, 1948. 7. 17.) to the 중대재해 처벌 등에 관한 법률 (법률 제17907호, 2021. 1. 26.), one book
// per law.
//
// Licence: statutes are not protected by copyright in Korea (저작권법 제7조 제1호), and the work credits the
// 국가법령정보센터, which serves the texts (`credit`).
//
// Source: 국가법령정보센터 (www.law.go.kr, 법제처), one page per law, the enacted version's full text in Hangul
// (chrClsCd 010202): https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=<lsiSeq>&efYd=<시행일>&chrClsCd=010202
// &urlMode=lsInfoP&viewCls=lsInfoP&ancYnChk=0, fetched and parsed by scripts/works/ko/_lawgo.mjs and cached as
// .cache/web/ko/lawgo/<lsiSeq>-<efYd>.html. LAWS pins each law by its lsiSeq and 시행일, and the build checks
// the page's name, 법률 번호, 공포일 and '제정' against them. The lsiSeq of each enacted version was read from
// the site's 연혁 list of the law; the 남녀고용평등법 (법률 제3989호, 1987. 12. 4.) from the 연혁 of its successor,
// the 남녀고용평등과 일ㆍ가정 양립 지원에 관한 법률 (lsId 000130), where it is the first entry (lsiSeq 2267).
//
// Text: each article's label and text as the page sets them ('제1조 본법은 …', '제2조(정의) 이 법에서 …'),
// each 항, 호 and 목 on a line of its own, and the 편, 장 and 절 headings, each on a line before the article it
// heads. Left out: the site's notes beside articles (헌법재판소 decisions, 시행일 notes), the ministry line,
// the 부칙 heading's act number and date ('<법률 제1호, 1948. 7. 17.>'), and what the page adds from acts
// amended between a law's promulgation and its 시행일, so that each law reads as enacted: another act's 부칙
// set after the law's own (the 건축법's in the 장애인차별금지법, the 국민연금법's in the 가족관계의 등록 등에 관한
// 법률, 법률 제1212호's in the 상법), and the one line such an act reworded, 부칙 제7조 of the 상법 <개정 1962. 12.
// 12.>, which lies outside the part of the 상법 the work keeps (the build throws if a reworded line would be
// kept). The page sets the enacted wording of the 장애인차별금지법's 제3조제15호, which the 건축법 amended before
// the law took effect, so it stays as enacted.
//
// Errata: most of these laws were enacted in 국한문 (Hanja and Hangul), and the page's Hangul text is the site's
// reading of it. Read against the site's 국한문 text of the same versions (chrClsCd 010201), character by character, the
// Hangul text of the parts kept here gets 27 readings wrong, which ERRATA puts right: a Hanja entered as the KS X
// 1001 duplicate of another reading (數 read 삭: '점삭제' for 點數制, '삭차의' for 數次의; 參 read 삼: '소삼케' for
// 召參케; 狀 read 장: '원장으로' for 原狀으로, '성장' for 性狀), and a Hanja that opens a word read without the
// 두음법칙 ('녀자' for 女子, '로점' for 露店, '례에' for 例에). One character the page lost is restored too:
// '①?유아보육법' in the 국민기초생활보장법's 부칙 is the 영유아보육법. The 국한문 pages served only that check;
// the build reads the Hangul pages.
//
// What is kept: a law of at most 60 articles whole, with its 부칙; a longer law from its start through its
// 총칙, ending at the last chapter boundary (a 편 or 장) at or before its 60th article, without the 부칙 (the
// 형법 to the end of 제1편 제2장 죄, 40 articles; the 민법 to the end of 제1편 제2장 인, 30; KEPT lists every
// law's count, which the build checks).
//
// Passages: groupStatute (scripts/works/ko/_lawgo.mjs) cuts each law between articles where it can, else
// before a 항, else between the items of a list, into passages near the Korean budgets; every article, 항,
// 호 and heading starts a line, a heading stays with the article after it and a lead-in with its list. A passage
// ends on a sentence, or, where an article ends on a list that a statute writes without periods ('1. 내무부'),
// on its last item: PASSAGE_END, the rule the corpus tests need for this work.
//
// Labels: one book and one section per law, both '<공포일> <name> (법률 제N호)': '1948. 7. 17. 정부조직법 (법률
// 제1호)'. The name is the law's as enacted ('공공기관의정보공개에관한법률', '개인정보 보호법').

import { applyErrata } from "./_ko-text.mjs";
import { fetchLaw, groupStatute, parseLaw } from "./_lawgo.mjs";

/**
 * Where a passage may end: on a sentence, or on an item of a list, which a statute writes without a period ('1.
 * 내무부'). For the corpus tests' OWN_ENDINGS and `node scripts/check-book.mjs <id> --ends=<PASSAGE_END.source>`.
 */
export { PASSAGE_END } from "./_lawgo.mjs";

const ID = "landmark-laws";

/**
 * The laws, in the order of their promulgation: the name the enacted version has, its 법률 번호, its 공포일,
 * the site's lsiSeq of the enacted version, and its 시행일 (efYd).
 */
export const LAWS = [
  ["정부조직법", 1, "1948. 7. 17.", 5751, "19480717"],
  ["국가보안법", 10, "1948. 12. 1.", 7221, "19481201"],
  ["국적법", 16, "1948. 12. 20.", 4319, "19481220"],
  ["농지개혁법", 31, "1949. 6. 21.", 976, "19490621"],
  ["지방자치법", 32, "1949. 7. 4.", 6749, "19490815"],
  ["교육법", 86, "1949. 12. 31.", 5396, "19491231"],
  ["근로기준법", 286, "1953. 5. 10.", 4963, "19530809"],
  ["형법", 293, "1953. 9. 18.", 62390, "19531003"],
  ["형사소송법", 341, "1954. 9. 23.", 59297, "19540530"],
  ["민법", 471, "1958. 2. 22.", 58431, "19600101"],
  ["민사소송법", 547, "1960. 4. 4.", 4788, "19600701"],
  ["도로교통법", 941, "1961. 12. 31.", 6229, "19620120"],
  ["상법", 1000, "1962. 1. 20.", 58093, "19630101"],
  ["산업재해보상보험법", 1438, "1963. 11. 5.", 7257, "19640101"],
  ["의료보험법", 1623, "1963. 12. 16.", 7680, "19640317"],
  ["국민복지연금법", 2655, "1973. 12. 24.", 7830, "19740101"],
  ["주택임대차보호법", 3379, "1981. 3. 5.", 60308, "19810305"],
  ["최저임금법", 3927, "1986. 12. 31.", 2263, "19861231"],
  ["남녀고용평등법", 3989, "1987. 12. 4.", 2267, "19880401"],
  ["헌법재판소법", 4017, "1988. 8. 5.", 106049, "19880901"],
  ["공공기관의정보공개에관한법률", 5242, "1996. 12. 31.", 3403, "19980101"],
  ["국민기초생활보장법", 6024, "1999. 9. 7.", 60019, "20001001"],
  ["장애인차별금지 및 권리구제 등에 관한 법률", 8341, "2007. 4. 10.", 78034, "20080411"],
  ["가족관계의 등록 등에 관한 법률", 8435, "2007. 5. 17.", 79004, "20080101"],
  ["개인정보 보호법", 10465, "2011. 3. 29.", 111327, "20110930"],
  ["부정청탁 및 금품등 수수의 금지에 관한 법률", 13278, "2015. 3. 27.", 169583, "20160928"],
  ["중대재해 처벌 등에 관한 법률", 17907, "2021. 1. 26.", 228817, "20220127"],
].map(([name, no, promulgated, lsiSeq, efYd]) => ({ name, no, promulgated, lsiSeq, efYd }));

/** A law of at most this many articles is kept whole; a longer one is cut at a chapter boundary at or before it. */
export const WHOLE_LIMIT = 60;

/** How many articles of each law the work keeps (by 법률 번호), and whether it keeps the 부칙 (the whole laws). */
export const KEPT = {
  1: 47, 10: 6, 16: 16, 31: 25, 32: 51, 86: 14, 286: 49, 293: 40, 341: 59, 471: 30, 547: 46, 941: 54, 1000: 45, 1438: 37,
  1623: 54, 2655: 23, 3379: 8, 3927: 30, 3989: 23, 4017: 40, 5242: 24, 6024: 51, 8341: 50, 8435: 19, 10465: 57, 13278: 24,
  17907: 16,
};

/**
 * The Hangul text's misreadings of the 국한문, and a lost character, by 법률 번호 (see the header): [from, to, count?],
 * applied to the lines the work keeps (joined with "\n"); each must match exactly `count` times (once by default).
 */
export const ERRATA = {
  31: [
    ["토지현장에", "토지현상에"], // 土地現狀에
    ["우선삼획케", "우선참획케"], // 優先參劃케
    ["점삭제", "점수제", 2], // 點數制
    ["소삼케", "소참케"], // 召參케
    ["년부로", "연부로", 2], // 年賦로
    ["립모", "입모", 2], // 立毛
  ],
  286: [
    ["녀자가", "여자가", 2], // 女子가
    ["리력", "이력"], // 履歷
  ],
  341: [["작성 년월일", "작성 연월일"]], // 作成 年月日
  941: [
    ["사상자삭", "사상자수"], // 死傷者數
    ["원장으로 회복", "원상으로 회복", 2], // 原狀으로 回復
    ["량단으로", "양단으로"], // 兩端으로
    ["로상주차장", "노상주차장"], // 路上駐車場
    ["로점", "노점"], // 露店
  ],
  1438: [
    ["삭차의", "수차의"], // 數次의
    ["삭등급", "수등급", 2], // 數等級
    ["처분의 례에", "처분의 예에"], // 處分의 例에
  ],
  1623: [["류산", "유산"]], // 流産
  4017: [
    ["성장 또는 상황", "성상 또는 상황"], // 性狀 또는 狀況
    ["대법원장의 례에", "대법원장의 예에"], // 大法院長의 例에
    ["대법관의 례에", "대법관의 예에"], // 大法官의 例에
  ],
  // A character the page lost: the 영유아보육법 (1991), which the 부칙 amends.
  6024: [["①?유아보육법중", "①영유아보육법중"]],
};

/** Supplements of other acts each law's page sets after its own (removed): by 법률 번호, their acts' numbers. */
export const OTHER_ACTS = { 1000: [1212], 8341: [8974], 8435: [8541] };

/** The citation label of a law: '1948. 7. 17. 정부조직법 (법률 제1호)'. */
export const label = (law) => `${law.promulgated} ${law.name} (법률 제${law.no}호)`;

/**
 * The part of a law's body the work keeps: all of it when it has at most WHOLE_LIMIT articles, else everything
 * before the last run of headings that opens a 편 or 장 with at most WHOLE_LIMIT articles before it (a 절 or 관
 * when no 편 or 장 does): the 상법 ends before '제2편 상행위' and the '제1장 통칙' under it. Returns { body, whole }.
 */
export function keptBody(body, name) {
  const articles = body.filter((item) => item.article).length;
  if (articles <= WHOLE_LIMIT) return { body, whole: true };
  for (const levels of ["편장", "절관"]) {
    let count = 0;
    let cut = -1;
    body.forEach((item, i) => {
      if (item.article) count++;
      else if (body[i - 1]?.article && count <= WHOLE_LIMIT) {
        // A run of headings starts here: a boundary of the level asked for when any heading of the run has it.
        let end = i;
        while (body[end] && !body[end].article) end++;
        if (body.slice(i, end).some((heading) => levels.includes(heading.level))) cut = i;
      }
    });
    if (cut > 0) return { body: body.slice(0, cut), whole: false };
  }
  throw new Error(`${ID}: ${name}: no chapter boundary at or before article ${WHOLE_LIMIT}`);
}

/**
 * The blocks of one law for groupStatute: each article with the headings set before it, then (for a whole law)
 * its 부칙, a block per 부칙 article ('제1조 (시행일) …') under the heading '부칙', or the 부칙's own chapter
 * heading where it has one ('제6장 부칙 <제31호,1949. 6. 21.>' in the 농지개혁법: '제6장 부칙').
 */
export function lawBlocks(law, parsed) {
  const { body, whole } = keptBody(parsed.body, law.name);
  const blocks = [];
  let headings = [];
  for (const item of body) {
    if (item.heading) headings.push(item.heading);
    else {
      blocks.push({ headings, lines: item.lines });
      headings = [];
    }
  }
  if (headings.length) throw new Error(`${ID}: ${law.name}: headings after the last article kept: ${headings.join(", ")}`);
  const kept = blocks.length;
  if (whole) {
    const [own, ...others] = parsed.supplements;
    if (!own || (own.no !== null && own.no !== law.no)) throw new Error(`${ID}: ${law.name}: the first 부칙 is not the law's own (${own?.heading})`);
    const otherActs = others.map((s) => s.no);
    if (otherActs.join() !== (OTHER_ACTS[law.no] ?? []).join()) throw new Error(`${ID}: ${law.name}: other acts' 부칙 ${otherActs.join(", ")}, expected ${(OTHER_ACTS[law.no] ?? []).join(", ")}`);
    let lines = [...own.lines];
    let heading = "부칙";
    const chapter = /^(제\d+장 부칙)\s*<[^<>]*>$/.exec(lines[0]);
    if (chapter) {
      heading = chapter[1];
      lines = lines.slice(1);
    }
    // A 부칙 article opens with the next number's label ('제2조 (다른 법률의 개정) …', '제49조 본법 …'); a line of
    // another law's amendment that names an article ('제4조제1호중 …', '제34조 및 제35조를 삭제한다.') does not.
    let next = null;
    lines.forEach((line, i) => {
      const number = Number(/^제(\d+)조(?:의\d+)?(?=\s|\()/.exec(line)?.[1] ?? NaN);
      const opens = i === 0 || (Number.isFinite(number) && (next === null || number === next));
      if (Number.isFinite(number) && opens) next = number + 1;
      if (opens) blocks.push({ headings: i === 0 ? [heading] : [], lines: [line] });
      else blocks.at(-1).lines.push(line);
    });
  }
  return { blocks, kept, whole };
}

/** One law's page, parsed and checked against LAWS. */
export function readLaw(law, html) {
  const parsed = parseLaw(html);
  const { header } = parsed;
  if (parsed.name !== law.name || header.no !== law.no || header.promulgated !== law.promulgated || header.kind !== "제정") {
    throw new Error(`${ID}: lsiSeq ${law.lsiSeq} is "${parsed.name}" ${header.text}, expected ${law.name} 제${law.no}호 of ${law.promulgated}`);
  }
  return parsed;
}

/** The blocks with a law's ERRATA applied to their lines (headings included), each line staying in its place. */
export function fixBlocks(law, blocks) {
  const lines = blocks.flatMap((block) => [...block.headings, ...block.lines]);
  const fixed = applyErrata(lines.join("\n"), ERRATA[law.no] ?? [], `${ID} ${law.name}`).split("\n");
  if (fixed.length !== lines.length) throw new Error(`${ID}: ${law.name}: errata changed the number of lines`);
  let at = 0;
  const take = (list) => list.map(() => fixed[at++]);
  return blocks.map((block) => ({ headings: take(block.headings), lines: take(block.lines) }));
}

/** One law's units: its passages, in the section of its label. */
function lawUnits(law, html, { splitSentences }) {
  const parsed = readLaw(law, html);
  const { blocks: raw, kept } = lawBlocks(law, parsed);
  const blocks = fixBlocks(law, raw);
  if (kept !== KEPT[law.no]) throw new Error(`${ID}: ${law.name}: ${kept} articles kept, expected ${KEPT[law.no]}`);
  const text = blocks.flatMap((block) => block.lines).join("\n");
  for (const { tag, text: line } of parsed.later) {
    const words = line.replace(/<[^<>]*>|\[[^\]]*\]/g, "").trim();
    if (text.includes(words)) throw new Error(`${ID}: ${law.name}: a line a later act reworded (${tag}) would be kept: "${words.slice(0, 60)}"`);
  }
  return groupStatute(blocks, { splitSentences }).map((unit) => ({ section: label(law), ...unit }));
}

export default {
  id: ID,
  title: "대한민국 주요 법률 제정 연대기",
  englishTitle: "Landmark Laws of the Republic of Korea as Enacted, 1948–2021",
  language: "ko",
  author: "대한민국",
  category: "history-documents",
  yearLabel: "1948–2021",
  description: "1948년 정부조직법(법률 제1호)부터 2021년 중대재해 처벌 등에 관한 법률까지, 제정 당시의 조문으로 읽는 대한민국의 주요 법률 스물일곱 편.",
  credit: { text: "국가법령정보센터(법제처)", url: "https://www.law.go.kr" },
  joiner: "\n",
  books: LAWS.map((law) => ({
    title: label(law),
    load: (helpers) => fetchLaw(helpers, law),
    units: (html, helpers) => lawUnits(law, html, helpers),
  })),
};

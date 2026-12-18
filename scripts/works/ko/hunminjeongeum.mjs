// 훈민정음 (訓民正音, Hunminjeongeum): the 해례본 of 1446, in 漢文, and the 언해본 of 1459, in Middle Korean, as two
// books of one work. The 해례본 is a book in classical Chinese (`language: "lzh"`): it is cut and merged by that
// language's budgets and joiner, while the work and its 언해본 are Korean.
//
// Sources: Korean Wikisource's page-by-page transcriptions of two public-domain scans of the National Library of
// Korea on Wikimedia Commons, each page pinned by revid (an anonymous edit has already turned one faithful reading
// into an emended one, so the pinned text and the ERRATA below are the reference, not the live pages):
// - 해례본: 페이지:조선어학회 훈민정음.pdf/3–68 (page 10 is blank), the 1946 reprint by 조선어학회 of the 간송본, whose
//   first two leaves were restored in 1940 (CNTS-00047969667). The text is the print's: its variant Hanja (彂, 為,
//   隂, 㝎, 𡈽, 𠕅, 𤨏, 弾, 軽, 鴈, 脩, 盖 …), its 句讀 circles as 。 and ， (in the 예의, a circle set under its character
//   as 、, as the transcription has it), its letters as compatibility jamo and its Old Hangul examples with their 방점.
//   The print's 覃 is one glyph on every page, which the transcription writes as 覃 in the 예의 and as 𫟛 after it;
//   it is 覃 throughout (ONE_GLYPH).
//   Where the 1946 print reads otherwise than other editions, the print is kept: 便於日用矣 (the 1940 restoration's
//   矣; the 언해본 has 耳), 兼乎動静者 (兼互 elsewhere), 'ㄹ。半舌。音', and 쾌 with no 방점 and no circle after it.
//   Left out: the opening and closing titles (訓民正音) and the 解例 headings, which are the section labels. The
//   honorific line breaks (擡頭: 是殆天啓 / 聖心, 我 / 殿下, 遂 / 命, 之 / 大智, 一朝 / 制作) are joined, and the honorific
//   blank before 世子 is closed up; the 정인지 서's 臣, printed small, is set at the size of the text.
// - 언해본: 페이지:훈민정음 석보상절 월인천강지곡.pdf/3–32, the 世宗御製訓民正音 that opens 월인석보 권1 (1459), in
//   the Library's copy CNTS-00047969663, an undated and worn impression. It is 51 segments, each the 구결문 (the
//   Hanja text, each Hanja followed by its 동국정운 reading, with Hangul 구결; set large in the print), the 협주
//   (glosses of its words, set small after it; not every segment has one) and the 언해문 (the translation, set on
//   new lines, indented). All three layers are kept, each on a line of its own, and the segments of a passage are
//   set apart by a blank line. The text is unspaced, as printed (the blank before 皇帝 in a 협주 is closed up as in
//   the 해례본), with 방점 as the tone marks U+302E 〮 and U+302F 〯 after their syllable, and the 齒頭 and 正齒
//   letters of the last segments as the conjoining initials ᅎᅔᅏᄼᄽ and ᅐᅕᅑᄾᄿ. The closing title (訓民正音) is
//   left out.
//
// Proofreading: every page of both transcriptions was read against its scan (the Commons page images at 1,920
// px), letter by letter, the 해례본's circles and both books' readings and 방점 included where the worn print shows
// them. HAERYE_ERRATA and EONHAE_ERRATA list each correction by scan page; each must match exactly as often as it
// says. In the 해례본, 26 of its 65 pages had errors, most of them inherited from the digital text the
// transcription was built from (瞥 for 彆, 戾 for 唳, 雙 for 隻, 䨱 for 覆, 㸃 for 點 nine times, 旴 for 吁, 則 for
// 卽, 文 for 之, 彈 for the print's 弾, circles added or dropped, the 방점 of 채 left out). The 언해본's slips are
// systematic: 並's reading typed as 發's (버ᇙ), and 平's too, and the 齒頭 and 正齒 letters flattened to ㅈㅊㅉㅅㅆ;
// besides, a few syllables are dropped or mistyped (故, ᄒᆞ twice, ㅡ와, 옛, 급, 처 for 첫) and a few 방점 added or
// left out. One misprint of the scanned print is kept as printed: 發's reading in the ㅁ segment is 셩, the reading
// of the 聲 after it (p. 14). 並's reading shows as a single worn tick on the scan; it is set as the two dots of the
// 上聲 that 동국정운 gives it.
//
// Passages: the 해례본's prose is grouped as classical Chinese (30–80 characters, sentences ending at 。); the
// 어제 서문 is one passage; the 예의 is one entry per line, grouped by class of letter (牙音 … 半齒音, then the
// vowels), and its closing rules as prose; each 訣 is grouped by couplets of its seven-character lines, one line
// per line, the first group opening with its 訣曰. The 언해본's segments are never split: two or three short ones
// make a passage, and a long one may stand alone. Lengths are as a reader counts them (an Old Hangul syllable is
// one character, a tone mark none). A passage ends where its text ends a sentence, an entry, a couplet or a
// segment (PASSAGE_END).
//
// Licence: the 1446 and 1459 texts and the 1946 reprint (which adds no commentary) are public domain; the
// transcriptions add no copyrightable expression.

import { PROSE_DEFAULTS } from "../../lib/chunker.mjs";
import { OLD_SYLLABLE, readerLength, scaled } from "../../lib/languages.mjs";
import { cleanWikitext, splitHeadings, wsBatch } from "./_wikisource.mjs";
import { applyErrata, keepPlayable, normalizeKo } from "./_ko-text.mjs";

export const HAERYE_INDEX = "조선어학회 훈민정음.pdf";
export const EONHAE_INDEX = "훈민정음 석보상절 월인천강지곡.pdf";

/** The 해례본's Page-namespace pages by scan page, pinned by revid (page 10 is blank). */
export const HAERYE_PAGES = {
  3: 471976, 4: 471977, 5: 471978, 6: 471979, 7: 471980, 8: 471981, 9: 471982, 11: 471984, 12: 471985, 13: 471986,
  14: 471987, 15: 471988, 16: 471989, 17: 471990, 18: 471991, 19: 471992, 20: 471993, 21: 471994, 22: 471995,
  23: 471998, 24: 471999, 25: 472000, 26: 472001, 27: 472002, 28: 472003, 29: 472004, 30: 472005, 31: 472007,
  32: 472011, 33: 472014, 34: 472015, 35: 472016, 36: 472017, 37: 472018, 38: 472020, 39: 472021, 40: 472022,
  41: 472023, 42: 472024, 43: 472025, 44: 472026, 45: 472027, 46: 472028, 47: 472029, 48: 472031, 49: 472032,
  50: 472033, 51: 472034, 52: 472035, 53: 472036, 54: 472037, 55: 472038, 56: 472039, 57: 472040, 58: 472041,
  59: 472042, 60: 472043, 61: 472044, 62: 472045, 63: 472046, 64: 472047, 65: 472048, 66: 472049, 67: 472050,
  68: 472051,
};

/** The 언해본's Page-namespace pages by scan page, pinned by revid. */
export const EONHAE_PAGES = {
  3: 429936, 4: 343547, 5: 343552, 6: 343553, 7: 343554, 8: 343555, 9: 343556, 10: 343557, 11: 343558, 12: 343559,
  13: 343560, 14: 343561, 15: 343562, 16: 343563, 17: 343564, 18: 343565, 19: 343567, 20: 343568, 21: 343569,
  22: 343570, 23: 343571, 24: 343572, 25: 343573, 26: 343574, 27: 343575, 28: 343576, 29: 343577, 30: 343578,
  31: 343579, 32: 343580,
};

/**
 * Corrections to the 해례본's transcription by scan page, each read on the scan: [from, to] or [from, to, count],
 * applied to the page's cleaned text.
 */
export const HAERYE_ERRATA = {
  // The restored leaf prints a circle after 半舌, none after 音 (an anonymous edit of 2025 moved it).
  6: [["ㄹ。半舌音。如閭字初彂聲", "ㄹ。半舌。音如閭字初彂聲"]],
  // No circle after 終聲.
  8: [["終聲。復用初聲", "終聲復用初聲"]],
  // A circle under 書; the print has 點; no circle after 二則.
  9: [["則並書終聲同", "則並書、終聲同"], ["左加一㸃則去聲", "左加一點則去聲"], ["二則、上聲", "二則上聲"], ["入聲加㸃同", "入聲加點同"]],
  // 畫, as in 加畫 before; 戾 is printed with 戶 and 犬.
  13: [["無加劃之義焉", "無加畫之義焉"], ["而不𢨾", "而不戾"]],
  // An ASCII comma and a space for the circle.
  14: [["喉而實, 如木", "喉而實，如木"]],
  24: [["具焉, 天之用", "具焉，天之用"]],
  // 乎, unlike the 互 of 動静互根 two lines before; no circle after 腎.
  25: [["兼互動静者", "兼乎動静者"], ["肝心脾肺腎，質之成也", "肝心脾肺腎質之成也"]],
  26: [["終聲之，復用初聲者", "終聲之復用初聲者"]],
  27: [["亦此義也。旴。", "亦此義也。吁。"]],
  31: [["全清聲是君斗瞥", "全清聲是君斗彆"]],
  // The print's 弾, a variant kept like 軽 and 彂.
  33: [["如彈丸", "如弾丸"]],
  // 쾌 has no 방점 and no circle after it in this print (뀨 has one).
  39: [["而為쾌〮。虯字", "而為쾌虯字"]],
  43: [["君業出則亦可合", "君業出卽亦可合"]],
  // A circle where the transcription has a space.
  50: [["縱者在初聲之右 ㅣㅏㅑㅓㅕ是也", "縱者在初聲之右，ㅣㅏㅑㅓㅕ是也"]],
  51: [["ᄧᅡᆨ為雙", "ᄧᅡᆨ為隻"], ["소다〮為䨱物", "소다〮為覆物"]],
  // 點; a circle after 上聲, as after 平聲 and 去聲; the circle after 穀 is set under it, a 讀, as after 柱.
  53: [["加一㸃為去聲，二㸃為上聲，無㸃為平聲", "加一點為去聲，二點為上聲，無點為平聲"], ["或似上聲如낟〯為穀", "或似上聲，如낟〯為穀"], ["如낟〯為穀。깁〯", "如낟〯為穀，깁〯"], ["其加㸃則", "其加點則"]],
  // No circle after 言; the one under 語 is kept.
  55: [["兒童之言，𨘢野之語，或有之", "兒童之言𨘢野之語，或有之"]],
  57: [["音因左㸃四聲分", "音因左點四聲分"], ["一去二上無㸃平", "一去二上無點平"], ["語入無㝎亦加㸃", "語入無㝎亦加點"]],
  // 채 has the 去聲 dot of 체 before it.
  59: [["채為鞭", "채〮為鞭"]],
  60: [["그력為雁", "그력為鴈"]],
  // The 用字例 ends with no circle; 盖, as everywhere else.
  62: [["별〯為星之類。", "별〯為星之類"], ["蓋外國", "盖外國"]],
  63: [["假中國文字以通其用", "假中國之字以通其用"]],
  // The circle after 焉 is set to the right, a 句, and ends the sentence.
  64: [["萬一焉，癸亥冬", "萬一焉。癸亥冬"]],
  65: [["風聲鶴戾", "風聲鶴唳"]],
  66: [["修撰臣成三問", "脩撰臣成三問"], ["副修撰臣李塏", "副脩撰臣李塏"]],
  67: [["大智，蓋有待", "大智，盖有待"]],
};

/**
 * Corrections to the 언해본's transcription by scan page, each read on the scan, applied to the page's wikitext once
 * the small readings ({{*|…}}) are plain text.
 */
export const EONHAE_ERRATA = {
  // The 협주 opens with the Hanja it glosses.
  5: [["공〮ᄂᆞᆫ〮젼ᄎᆡ〮라〮", "故공〮ᄂᆞᆫ〮젼ᄎᆡ〮라〮"]],
  // 並 is read 뼝 with 上聲 (in the 구결문 and its 협주).
  8: [["並뼈ᇰ〮書셩ᄒᆞ면〮", "並뼈ᇰ〯書셩ᄒᆞ면〮"], ["並뼈ᇰ〮書셩는〮", "並뼈ᇰ〯書셩는〮"]],
  // The 구결문 ends 聲셩ᄒᆞ니라 like every other.
  9: [["聲셔ᇰ니〮라〮", "聲셔ᇰᄒᆞ니〮라〮"]],
  10: [["聲셔ᇰ니〮라〮", "聲셔ᇰᄒᆞ니〮라〮"], ["並버ᇙ〮書", "並뼈ᇰ〯書"]],
  12: [["並버ᇙ〮書", "並뼈ᇰ〯書"]],
  // No 방점 on ᄀᆞᆯ, as on pages 9 and 11.
  13: [["ᄀᆞᆯ〮ᄫᅡ〮", "ᄀᆞᆯᄫᅡ〮"]],
  // The print gives 發 the reading of the 聲 after it, 셩: a misprint, kept.
  14: [["彌밍ㆆ字ᄍᆞᆼ〮初총發버ᇙ〮", "彌밍ㆆ字ᄍᆞᆼ〮初총發셔ᇰ"], ["並버ᇙ〮書", "並뼈ᇰ〯書"]],
  15: [["ᄀᆞᆯ〮ᄫᅡ〮", "ᄀᆞᆯᄫᅡ〮"]],
  16: [["並버ᇙ〮書", "並뼈ᇰ〯書"], ["ᄀᆞᆯ〮ᄫᅡ〮", "ᄀᆞᆯᄫᅡ〮"]],
  17: [["並버ᇙ〮書", "並뼈ᇰ〯書"]],
  18: [["ᄀᆞᆯ〮ᄫᅡ〮", "ᄀᆞᆯᄫᅡ〮"]],
  // 첫, with its final ㅅ under 처, as on page 26.
  24: [["ㅇᄅᆞᆯ連", "ㅇᄅᆞᆯ〮連"], ["下ᅘᅡᆼ〯ᄒᆞ면則", "下ᅘᅡᆼ〯ᄒᆞ면〮則"], ["다시〮처〮소리〮", "다시〮첫〮소리〮"]],
  25: [["並버ᇙ〮書", "並뼈ᇰ〯書"]],
  // The 언해문 names all six vowels of the 구결문.
  26: [["ㆍ와〮ㅗ와〮", "ㆍ와〮ㅡ와〮ㅗ와〮"]],
  27: [["ㅣ와〮ㅏ와〮", "ㅣ와ㅏ와〮"]],
  28: [["去컹聲", "去컹〮聲"]],
  // 平 is read 뼝; 急 급.
  29: [["平버ᇙ聲", "平뼈ᇰ聲", 2], ["急급〮ᄒᆞ니라", "急급〮ᄒᆞ니〮라〮"], ["急그〮은〮", "急급〮은〮"]],
  30: [["소리〮예〮니〮쏘리〮", "소리〮옛〮니〮쏘리〮"], ["ㅈㅊㅉㅅㅆ字", "ᅎᅔᅏᄼᄽ字"]],
  31: [["ㅈㅊㅉㅅㅆ字ᄍᆞᆼ〮ᄂᆞᆫ〮齒", "ᅎᅔᅏᄼᄽ字ᄍᆞᆼ〮ᄂᆞᆫ〮齒"], ["ㅈㅊㅉㅅㅆ字ᄍᆞᆼ〮ᄂᆞᆫ〮用", "ᅐᅕᅑᄾᄿ字ᄍᆞᆼ〮ᄂᆞᆫ〮用"], ["ㅈㅊㅉㅅㅆ字ᄍᆞᆼ〮ᄂᆞᆫ正", "ᅐᅕᅑᄾᄿ字ᄍᆞᆼ〮ᄂᆞᆫ〮正"]],
};

/** The 해례본's honorific line breaks (擡頭), joined: [the text around the break, how many]. */
export const TAITOU = [["是殆天啓\n\n聖心", 1], ["我\n\n殿下", 2], ["書矣，遂\n\n命", 1], ["開物成務之\n\n大智", 1], ["一朝\n\n制作", 1]];

/** The 해례본's glyphs the transcription writes two ways where the print has one: [as written, as set, how many]. */
export const ONE_GLYPH = [["𫟛", "覃", 8]];

/** The 해례본's sections: its 解例 headings, and the label each gets. */
const HAERYE_HEADINGS = { 制字解: "제자해", 初聲解: "초성해", 中聲解: "중성해", 終聲解: "종성해", 合字解: "합자해", 用字例: "용자례" };

/** Where the 정인지 서 begins (inside the 用字例 heading's text, after its examples). */
const JEONG_INJI = "有天地自然之聲";

/** The compatibility jamo the two books write as letters, 사잇소리 and particles ('君군ㄷ字', '字ᄍᆞᆼ〮ㅣ라〮'). */
export const LETTERS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣㅸㅿㆁㆅㆆㆇㆈㆉㆊㆋㆌㆍㆎ";

/** The 齒頭 and 正齒 letters, written alone as conjoining initials. */
export const SIBILANTS = { chidu: "ᅎᅔᅏᄼᄽ", jeongchi: "ᅐᅕᅑᄾᄿ" };

const HAN = "\\p{Script=Han}";
/** A seven-character line of a 訣. */
const VERSE_LINE = new RegExp(`^${HAN}{7}$`, "u");

// ── Loading ──────────────────────────────────────────────────────────────────

/** The pinned pages of one book: [{ n, revid, content }] in page order, each checked to be the page it should be. */
export async function loadPages(helpers, index, pins) {
  const entries = Object.entries(pins).map(([n, revid]) => ({ n: Number(n), revid }));
  const batch = await wsBatch(helpers, { revids: entries.map((p) => p.revid) }, { name: index === HAERYE_INDEX ? "hunminjeongeum-haerye" : "hunminjeongeum-eonhae" });
  return entries.map(({ n, revid }) => {
    const page = batch.get(revid);
    if (page.title !== `페이지:${index}/${n}`) throw new Error(`hunminjeongeum: revid ${revid} is "${page.title}", expected 페이지:${index}/${n}`);
    return { n, revid, content: page.content };
  });
}

/** A page's body: no header or footer, section marks or comments; `runsOn` when it ends with {{upe}}. */
function pageBody(content) {
  const body = content
    .replace(/<noinclude>[\s\S]*?<\/noinclude>/g, "")
    .replace(/<section\b[^>]*\/>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();
  const runsOn = /\{\{upe\}\}$/.test(body);
  return { body: body.replace(/\{\{upe\}\}$/, ""), runsOn };
}

const errataFor = (table, n) => (table[n] ?? []).map(([from, to, count]) => [from.normalize("NFC"), to.normalize("NFC"), ...(count ? [count] : [])]);

/** Joins pages, cleaned by `clean(body, n)`: a page that ends with {{upe}} runs on into the next, else a paragraph ends. */
function joinPages(pages, clean) {
  let out = "";
  let glue = "";
  for (const page of pages) {
    const { body, runsOn } = pageBody(page.content);
    out += glue + clean(body, page.n);
    glue = runsOn ? "" : "\n\n";
  }
  return out;
}

// ── 해례본 ───────────────────────────────────────────────────────────────────

/** The small 臣 of the 정인지 서 ({{*|臣}}) is the text's; 왼쪽 여백 only indents. */
const HAERYE_TEMPLATES = { "*": (t) => t.positional[0] ?? "", "왼쪽 여백/s": () => "", "왼쪽 여백/e": () => "" };

/**
 * The 해례본 as sections: [{ label, prose: [paragraph], lines?: [entry], verse?: [line] }] in order, the text
 * cleaned, normalised and corrected. `lines` are the 예의's entries; `verse` a 訣's lines (訣曰 not included).
 */
export function haeryeSections(pages) {
  const text = joinPages(pages, (body, n) => applyErrata(normalizeKo(cleanWikitext(body, { templates: HAERYE_TEMPLATES }), { middleDot: false }), errataFor(HAERYE_ERRATA, n), `hunminjeongeum 해례본 p. ${n}`));
  let joined = text.replace(/\n{3,}/g, "\n\n");
  for (const [around, count] of TAITOU) joined = applyErrata(joined, [[around, around.replace(/\n\n/, ""), count]], "hunminjeongeum 擡頭");
  joined = applyErrata(joined, ONE_GLYPH, "hunminjeongeum 覃");
  const parts = splitHeadings(joined);
  const sections = [];
  for (const part of parts) {
    const paras = part.body.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
    if (part.level === 0) {
      // 訓民正音 / the 어제 서문 / the 예의's entries / its closing rules.
      if (paras[0] !== "訓民正音") throw new Error(`hunminjeongeum: the 해례본 opens with "${paras[0]}"`);
      const [preface, ...rest] = paras.slice(1);
      const lines = rest.filter((p) => /^(?:[ㄱ-ㆎ]。|並書。)/.test(p));
      const rules = rest.filter((p) => !lines.includes(p));
      if (rules.length !== 1 || !rules[0].startsWith("終聲復用初聲")) throw new Error(`hunminjeongeum: the 예의 ends unexpectedly: ${JSON.stringify(rules)}`);
      sections.push({ label: "어제 서문", prose: [preface] }, { label: "예의", lines, prose: rules });
    } else if (part.title === "訓民正音解例") {
      if (part.body) throw new Error("hunminjeongeum: text under the 訓民正音解例 heading");
    } else if (HAERYE_HEADINGS[part.title]) {
      const label = HAERYE_HEADINGS[part.title];
      if (label === "용자례") {
        // The examples, the 정인지 서, and the closing title.
        const start = paras.findIndex((p) => p.startsWith(JEONG_INJI));
        if (start !== 1 || paras.at(-1) !== "訓民正音") throw new Error("hunminjeongeum: the 用字例 and 정인지 서 are not where expected");
        sections.push({ label, prose: paras.slice(0, 1) }, { label: "정인지 서", prose: paras.slice(1, -1) });
        continue;
      }
      const verse = paras.filter((p) => VERSE_LINE.test(p));
      const prose = paras.filter((p) => !VERSE_LINE.test(p));
      if (prose.length !== 1 || !prose[0].endsWith("訣曰")) throw new Error(`hunminjeongeum: ${label} is not one paragraph and its 訣`);
      sections.push({ label, prose: [prose[0].slice(0, -2)], verse });
    } else throw new Error(`hunminjeongeum: unknown heading "${part.title}"`);
  }
  return sections;
}

/** Each line's 五音 group in the 예의: a new group starts at these letters (ㄷ 舌音, ㅂ 脣音 … ㅛ the vowels from ㅣ). */
const YEUI_GROUPS = ["ㄷ", "ㅂ", "ㅈ", "ㆆ", "ㆍ", "ㅛ"];

/**
 * Groups whole blocks (couplets, segments) into passages of at most `maxBlocks` blocks each, as near to `target`
 * reader characters as they can be: the grouping with the least sum of squared distances from it. A block is
 * never split. Returns arrays of blocks.
 */
export function groupBlocks(blocks, { target, maxBlocks }) {
  const lengths = blocks.map((b) => readerLength(b, true));
  // best[i]: the best grouping of the first i blocks, its last group starting at `from`.
  const best = [{ cost: 0, from: -1 }];
  for (let i = 1; i <= blocks.length; i++) {
    best[i] = { cost: Infinity, from: -1 };
    let length = 0;
    for (let j = i - 1; j >= Math.max(0, i - maxBlocks); j--) {
      length += lengths[j];
      const cost = best[j].cost + (length - target) ** 2;
      if (cost < best[i].cost) best[i] = { cost, from: j };
    }
  }
  const groups = [];
  for (let i = blocks.length; i > 0; i = best[i].from) groups.unshift(blocks.slice(best[i].from, i));
  return groups;
}

/**
 * The 해례본's passages: [{ section, text, joinBefore? }]. `groupProse` is the lzh-bound helper. Throws if it would
 * leave out a sentence.
 */
export function haeryeUnits(sections, { groupProse }) {
  const units = [];
  const dropped = [];
  const prose = (paragraph) => groupProse([paragraph], { maxSentences: 12, minKeep: 100, onDrop: (text) => dropped.push(text) });
  for (const section of sections) {
    const add = (text, joinBefore) => units.push({ section: section.label, text, ...(joinBefore === undefined ? {} : { joinBefore }) });
    if (section.label === "어제 서문") {
      add(section.prose[0]);
      continue;
    }
    if (section.lines) {
      let group = [];
      for (const line of section.lines) {
        if (group.length && YEUI_GROUPS.includes(line[0])) {
          add(group.join("\n"), "\n");
          group = [];
        }
        group.push(line);
      }
      add(group.join("\n"), "\n");
    }
    for (const paragraph of section.prose) prose(paragraph).forEach((text, i) => add(text, i === 0 ? "\n" : ""));
    if (section.verse) {
      if (section.verse.length % 2) throw new Error(`hunminjeongeum: ${section.label}'s 訣 has an odd number of lines`);
      const couplets = [];
      for (let i = 0; i < section.verse.length; i += 2) couplets.push(`${section.verse[i]}\n${section.verse[i + 1]}`);
      groupBlocks(couplets, { target: 56, maxBlocks: 4 }).forEach((group, i) => add(`${i === 0 ? "訣曰\n" : ""}${group.join("\n")}`, "\n"));
    }
  }
  if (dropped.length) throw new Error(`hunminjeongeum: the 해례본's grouping would leave out ${JSON.stringify(dropped)}`);
  return units;
}

// ── 언해본 ───────────────────────────────────────────────────────────────────

/**
 * The 언해본's layers, in order: [{ layer: "K" | "N" | "E", text }] (구결문, 협주, 언해문). In the transcription the
 * 구결문 is {{더크게|…}}, the 언해문 {{왼쪽 여백|2em|{{더크게|…}}}} (or between {{왼쪽 여백/s}} and {{왼쪽 여백/e}}
 * where it crosses a page), and the 협주 the plain text after a 구결문.
 */
export function eonhaeRuns(pages) {
  const text = joinPages(pages, (body, n) => {
    const plain = normalizeKo(body.replace(/\{\{\*\|([^|{}]*)\|?\}\}/g, "$1").replace(/\{\{여백\|[^{}]*\}\}/g, "").replace(/\{\{nop\}\}/g, ""), { middleDot: false });
    return applyErrata(plain, errataFor(EONHAE_ERRATA, n), `hunminjeongeum 언해본 p. ${n}`);
  });
  const runs = [];
  const stack = [];
  let indented = false;
  for (let i = 0; i < text.length; ) {
    const rest = text.slice(i);
    let m;
    if ((m = /^\{\{왼쪽 여백\/s\|[^{}]*\}\}/.exec(rest))) indented = true;
    else if ((m = /^\{\{왼쪽 여백\/e\}\}/.exec(rest))) indented = false;
    else if ((m = /^\{\{왼쪽 여백\|[^|{}]*\|/.exec(rest))) stack.push("E");
    else if ((m = /^\{\{더크게\|/.exec(rest))) stack.push("K");
    else if ((m = /^\}\}/.exec(rest))) {
      if (!stack.pop()) throw new Error(`hunminjeongeum: an unopened }} in the 언해본 near "${text.slice(Math.max(0, i - 20), i)}"`);
    } else if ((m = /^\s+/.exec(rest))) {
      // Layers are set apart by line breaks, which are not text.
    } else if (/^\{\{|^\[\[|^</.test(rest)) throw new Error(`hunminjeongeum: unexpected markup in the 언해본: "${rest.slice(0, 30)}"`);
    else {
      const layer = indented || stack.includes("E") ? "E" : stack.includes("K") ? "K" : "N";
      const ch = String.fromCodePoint(text.codePointAt(i));
      if (runs.at(-1)?.layer === layer) runs.at(-1).text += ch;
      else runs.push({ layer, text: ch });
      i += ch.length;
      continue;
    }
    i += m[0].length;
  }
  if (stack.length || indented) throw new Error("hunminjeongeum: the 언해본's templates do not close");
  return runs;
}

/** The 언해본's closing title, left out. */
const EONHAE_CLOSING = "訓훈〮民민正져ᇰ〮音ᅙᅳᆷ".normalize("NFC");

/**
 * The 언해본's segments: [{ label, k, n?, e? }] in order (label: 어제 서문, 예의, 한음 치성), the closing title left
 * out. A segment opens with its 구결문; its 협주 and 언해문 follow.
 */
export function eonhaeSegments(runs) {
  const segments = [];
  for (const run of runs) {
    if (run.layer === "K") segments.push({ k: run.text });
    else {
      const segment = segments.at(-1);
      const key = run.layer === "N" ? "n" : "e";
      if (!segment || segment[key] !== undefined || (key === "n" && segment.e !== undefined)) throw new Error(`hunminjeongeum: a ${key === "n" ? "협주" : "언해문"} out of place: "${run.text.slice(0, 30)}"`);
      segment[key] = run.text;
    }
  }
  const closing = segments.pop();
  if (closing.k !== EONHAE_CLOSING || closing.n || closing.e) throw new Error(`hunminjeongeum: the 언해본 ends with "${closing.k}"`);
  let label = "어제 서문";
  for (const segment of segments) {
    if (segment.k.startsWith("ㄱᄂᆞᆫ〮牙".normalize("NFC"))) label = "예의";
    if (segment.k.startsWith("漢한〮音".normalize("NFC"))) label = "한음 치성";
    segment.label = label;
  }
  return segments;
}

/** A segment as text: its 구결문, 협주 and 언해문, each on a line of its own. */
export const segmentText = ({ k, n, e }) => [k, n, e].filter(Boolean).join("\n");

/**
 * The 언해본's passages, section by section: at most three whole segments each (two or three short ones, or a long
 * one alone), as near to the Korean passage target as they can be (groupProse's, 165 reader characters), set apart
 * by a blank line.
 */
export function eonhaeUnits(segments) {
  const units = [];
  for (const label of [...new Set(segments.map((s) => s.label))]) {
    const texts = segments.filter((s) => s.label === label).map(segmentText);
    for (const group of groupBlocks(texts, { target: scaled(PROSE_DEFAULTS.target, "ko"), maxBlocks: 3 })) units.push({ section: label, text: group.join("\n\n"), joinBefore: "\n\n" });
  }
  return units;
}

// ── Both books ───────────────────────────────────────────────────────────────

/**
 * Keeps the playable units, as keepPlayable does for an Old Hangul work with the books' letters allowed. The 齒頭
 * and 正齒 letters are conjoining initials written alone, which keepPlayable would take for broken syllables, so
 * they are checked as the letters they are.
 */
export function keepLetters(units, onDrop) {
  const lone = new RegExp(`[${SIBILANTS.chidu}${SIBILANTS.jeongchi}](?![\\u1160-\\u11A7\\uD7B0-\\uD7C6])`, "g");
  const checked = units.map((unit) => ({ ...unit, text: unit.text.replace(lone, "ㅈ"), original: unit }));
  return keepPlayable(checked, { oldHangul: true, allowJamo: LETTERS, onDrop: (unit, reason) => onDrop?.(unit.original, reason) }).map(({ original, ...unit }) => ({
    ...unit,
    text: original.text,
  }));
}

/** Tone marks dropped, for matching endings. */
const untoned = (text) => text.replace(/[〮〯]/g, "");

/** How the 언해본's 언해문 end (tone marks aside): every segment ends on one of these. */
export const EONHAE_ENDINGS = ["니라", "ᄊᆞ미", "달아", "ᄒᆞᆯᄊᆡ", "이셔도", "너겨", "노니", "가지라", "쓰고", "쓰라", "ᄂᆞ니", "리오", "이오", "ᄡᅳ고"].map((e) => e.normalize("NFC"));

/** `word` as a pattern that allows a tone mark after each of its syllables. */
const toned = (word) => word.match(OLD_SYLLABLE).map((s) => `${s}[〮〯]?`).join("");

/**
 * What a passage of this work ends on (tested against its trimmed text): in the 해례본, a sentence (。), an entry of
 * the 예의 (…初彂聲, …中聲), the 예의's last rule (…促急), the 어제 서문 (…日用矣), the 용자례 (…之類), the 정인지 서
 * (…謹書) or a line of a 訣; in the 언해본, the end of a segment's 언해문.
 */
export const PASSAGE_END = new RegExp(`(?:[。！？]|初彂聲|中聲|促急|日用矣|之類|謹書|\\n${HAN}{7}|(?:${EONHAE_ENDINGS.map(toned).join("|")}))$`, "u");

export default {
  id: "hunminjeongeum",
  title: "훈민정음",
  englishTitle: "Hunminjeongeum",
  language: "ko",
  author: "세종, 정인지 등",
  category: "history-documents",
  yearLabel: "1446–1459",
  description: "세종이 만든 스물여덟 글자의 원리와 쓰임을 집현전 학사들이 풀이한 해례본과, 어제 서문과 예의를 당대 우리말로 옮긴 언해본.",
  oldHangul: true,
  books: [
    {
      title: "해례본",
      language: "lzh",
      load: (helpers) => loadPages(helpers, HAERYE_INDEX, HAERYE_PAGES),
      units: (pages, helpers) => {
        const units = keepLetters(haeryeUnits(haeryeSections(pages), helpers), (unit, reason) => {
          throw new Error(`hunminjeongeum: a 해례본 passage is unplayable (${reason}): "${unit.text.slice(0, 40)}"`);
        });
        console.log(`hunminjeongeum: 해례본 ${units.length} passages`);
        return units;
      },
    },
    {
      title: "언해본",
      load: (helpers) => loadPages(helpers, EONHAE_INDEX, EONHAE_PAGES),
      units: (pages) => {
        const segments = eonhaeSegments(eonhaeRuns(pages));
        for (const segment of segments.slice(1)) {
          if (!segment.e || !EONHAE_ENDINGS.some((ending) => untoned(segment.e).endsWith(ending))) throw new Error(`hunminjeongeum: a segment ends unexpectedly: "${segmentText(segment).slice(-30)}"`);
        }
        const units = keepLetters(eonhaeUnits(segments), (unit, reason) => {
          throw new Error(`hunminjeongeum: an 언해본 passage is unplayable (${reason}): "${unit.text.slice(0, 40)}"`);
        });
        console.log(`hunminjeongeum: 언해본 ${segments.length} segments in ${units.length} passages`);
        return units;
      },
    },
  ],
};

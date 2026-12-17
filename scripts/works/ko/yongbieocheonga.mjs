// 용비어천가 (龍飛御天歌, Songs of the Dragons Flying to Heaven), 권제, 정인지 and 안지, made 1445 and printed
// 1447: the 125 장 of 국문가사 in Old Hangul, each with its 漢詩.
//
// Sources:
// - The songs: Korean Wikisource 「용비어천가」, pinned at revid 471112 (2026-11-30, still the latest revision), the
//   only complete digital text of the 125 songs in their own spelling (Old Hangul, 방점, Hanja). It is crowd-edited
//   from 2006 on, and most of its 방점 were added in December 2025 by one account, with no source given. Only its
//   {{옛한글 인라인}} lines are read: the page's 한문 (copied from the 실록 in 2025), its readings ({{윗주}}), its
//   현대어 translations and its 序 and 箋 are left out. The transcription's word spacing (the print runs on, with
//   句讀 circles) and its compatibility jamo after a Hanja ('四祖ㅣ', '先考ㆆ', '狄人ㅅ') are kept.
// - The 漢詩: 세종실록 권147 樂譜 「龍飛御天歌」 (its own note says 此只錄其詩: the 漢詩 of all 125 장, without the
//   songs), in 국사편찬위원회's 조선왕조실록 원문 XML on data.go.kr (dataset 15053647, file version 20260821) under
//   공공누리 제1유형 (free use and changes with the source credited, hence `credit`). Its one file 2nd_wda_300.xml
//   (the 樂譜 of 세종실록) is vendored byte for byte in scripts/sources/yongbieocheonga/ and pinned by SHA-256, taken
//   over the text with LF line ends so a CRLF checkout still matches: data.go.kr serves the 143 MB archive under a
//   download id that changes with each revision, and the licence allows redistributing the file as it is. The
//   punctuation is NIKH's (，after each line, 。 closing each half), set in full width as in the classical-Chinese
//   works.
//
// Proofreading: every song line with every 방점, and every 漢詩, was read against the scans of the 1659 순치본 (a
// re-cut of the 1447 edition; 국립한글박물관's copy, public domain) on Wikimedia Commons, File:용비어천가 권1-2.djvu
// … 권9-10.djvu, and the text follows that print. The 방점 were read a second time column by column, each column
// cut wide enough to show the dots on both sides of its rule (in some columns they sit left of it), with every
// doubtful dot looked at closely. SONG_ERRATA and HANSHI_ERRATA list each change with its scan page ("1-2/43" is
// page 43 of 권1-2.djvu): wrong Hanja and syllables of the transcription, its 방점, the places where the 실록's copy
// of a 漢詩 reads otherwise than the printed book, and NIKH's artefacts (a stray 〉, an entity escaped twice, its
// bracketed insertion [願]). Where the print's 방점 differ from the usual tone of a word (43장 ·ᄒᆞᆫ, 98장 셔ᄫᅳᆳ),
// the print is followed. By design, a Hanja the print gives in a variant form of the same character (旣 既, 嘆 歎,
// 黙 默) keeps its source's form; only a different character is corrected. Where the print is too worn to read a
// 방점, the transcription's is kept (UNREADABLE lists those places).
//
// Left out: the 주해 (the 1447 commentary, about 230,000 Hanja, of which no proofread transcription exists), the
// glosses set small between the lines, the 右第N章 closing each 장 and the 실록's 【此章…】 notes, the 序, the 箋
// and the 跋.
//
// Passages: one per 장, its song lines (one per line) and then its 漢詩, one half per line, each half the
// counterpart of the song line in the same place. Sections: one per 장, "제1장" … "제125장", as the work is cited,
// so that no merge joins two 장.

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { wsBatch } from "./_wikisource.mjs";
import { HANJA, afterHanja, applyErrata, keepPlayable, normalizeKo } from "./_ko-text.mjs";
import { childLevels, parseXml, paragraphText, textParagraphs } from "../lzh/_hdb-xml.mjs";

/** The pinned revision of 「용비어천가」 on Korean Wikisource. */
export const REVID = 471112;
const PAGE_TITLE = "용비어천가";

export const SOURCE = fileURLToPath(new URL("../../sources/yongbieocheonga/2nd_wda_300.xml", import.meta.url));
/** SHA-256 of 2nd_wda_300.xml as data.go.kr ships it (its line ends are LF). */
const SOURCE_SHA256 = "36f5535d5ff42a15b8d4421374d38789b093a635f2938f0c225930a05289f32f";
/** The level of 2nd_wda_300.xml that holds the 漢詩 (樂譜 / 龍飛御天歌 / 龍飛御天歌). */
const HANSHI_LEVEL = "wda_30016002";

export const CHAPTERS = 125;
/** How many lines a 장 has: two (the Chinese precedent and the Joseon parallel), but one in 제1장 and three in 제125장. */
export const linesOf = (n) => (n === 1 ? 1 : n === CHAPTERS ? 3 : 2);

/** The compatibility jamo the songs write after a Hanja, as particles or 사잇소리. */
const AFTER_HANJA = "ㄱㄷㄹㅅㅣㆆㅿ";

// A syllable as the text writes it once normalised: initial and vowel jamo (and finals), or a modern syllable and
// any old final.
const SYLLABLE = "(?:[\\u1100-\\u115E\\uA960-\\uA97C]+[\\u1161-\\u11A7\\uD7B0-\\uD7C6]+|[\\uAC00-\\uD7A3])[\\u11A8-\\u11FF\\uD7CB-\\uD7FB]*";
const PRINT_MARK = new RegExp(`([·:])(${SYLLABLE})`, "gu");

/**
 * The print's notation as the text writes it: a 방점 is written before its syllable, '·' for one dot and ':' for two
 * (as the scans show them, to the syllable's left), and becomes the tone mark after the syllable, U+302E 〮 or
 * U+302F 〯: fromPrint("·ᄇᆞ·라ᅀᆞ") is "ᄇᆞ〮라〮ᅀᆞ".
 */
export const fromPrint = (text) => text.normalize("NFC").replace(PRINT_MARK, (_, mark, syllable) => `${syllable}${mark === "·" ? "〮" : "〯"}`);

/**
 * Corrections of the songs against the 순치본, each [장, from, to, scan page, note?] in the print's notation (see
 * fromPrint). `from` must occur exactly once in the 장's lines (joined with "\n") as they stand when it is applied,
 * so a revised source is caught.
 */
export const SONG_ERRATA = [
  // Words: a wrong Hanja or syllable.
  [7, "帝祐", "帝祜", "1-2/42", "the 漢詩 has 爰示帝祜"],
  [10, "·ᄇᆞ·ᄅᆞᅀᆞ", "·ᄇᆞ·라ᅀᆞ", "1-2/127", "the same verb as in line 1 and 38장"],
  [33, "說疑", "設疑", "5-6/44"],
  [82, "혀·근 션", "져·근 션", "9-10/67"],
  [92, "至孝ㅣ ·뎌·려", "至孝ㅣ ·뎌·러", "9-10/90", "·뎌러·ᄒᆞ- as in 5장"],
  [95, "傲色 엇더·니", "傲色 잇더·니", "9-10/99"],
  [112, "莽龍衣", "蟒龍衣", "9-10/202"],
  [118, "多助之室", "多助之至", "9-10/208"],
  [121, "滾職", "袞職", "9-10/212"],
  [123, "讖口", "讒口", "9-10/214"],
  [124, "邪設", "邪說", "9-10/216"],
  // 방점: a dot the print has and the transcription lacks, a dot it lacks, or one dot for two.
  [9, "奉天討罪실ᄊᆡ", "奉天討罪실·ᄊᆡ", "1-2/48"],
  [9, "千里人民이", "千里人民·이", "1-2/48"],
  [12, "더을·ᄊᆡ 倒戈", "더을ᄊᆡ 倒戈", "1-2/156"],
  [14, "聖孫·이 一怒", "聖孫이 一怒", "3-4/26"],
  [17, ":놀·라샤", "·놀·라샤", "3-4/38"],
  [17, "官吏·의 다시언", "官吏·의 다·시언", "3-4/38"],
  [19, "구·든 城", "구든 城", "3-4/111"],
  [19, "·ᄭᅬ 한", "ᄭᅬ 한", "3-4/112"],
  [19, "기·드·리·시·니", "기·드·리시·니", "3-4/112"],
  [20, "얼우시·고", "얼·우시·고", "3-4/116"],
  [20, "기·피시·니", "기·피시니", "3-4/117"],
  [21, "누·비·즁", "누·비:즁", "3-4/118"],
  [21, "海東黎民·을 니ᄌᆞ·시·리", "海東黎民·을 니ᄌᆞ·시리", "3-4/118"],
  [22, "니·러나·시릴", "니·러·나·시릴", "3-4/120"],
  [22, "ᄒᆞᆫ 갈·해", "ᄒᆞᆫ 갈해", "3-4/120"],
  [22, "火德之王ᄋᆞᆯ", "火德之王·ᄋᆞᆯ", "3-4/120"],
  [22, "알·외ᅀᆞ·ᄫᆞ·니", "알·외ᅀᆞᄫᆞ·니", "3-4/120"],
  [22, "ᄉᆞᆯ·ᄫᆞ·니", "ᄉᆞᆯᄫᆞ니", "3-4/120"],
  [24, "자ᄇᆞ·시·니", "자ᄇᆞ·시니", "3-4/123"],
  [26, "글·ᄫᅡᆯ·로", "·글·ᄫᅡᆯ·로", "3-4/152"],
  [32, "담·뵈·ᄅᆞᆯ", "담·뵈ᄅᆞᆯ", "5-6/25"],
  [33, "도·라·오시·니", "도·라·오시니", "5-6/44"],
  [35, ":알ᄊᆡ", ":알·ᄊᆡ", "5-6/63"],
  [36, "兄·이 ·디·여", "兄·이 디·여", "5-6/77"],
  [36, "·채 ·텨", "·채 텨", "5-6/77"],
  [36, ":다 디·니", ":다 디니", "5-6/77"],
  [39, ":긔 아·니 어·리", "긔 아·니 어·리", "5-6/94"],
  [39, "·ᄒᆞ시·니 :님", "·ᄒᆞ시니 :님", "5-6/95"],
  [40, "도·라·오시·니", "도라·오시·니", "5-6/99"],
  [42, "西幸·이 ᄒᆞ마", "西幸·이 ᄒᆞ·마", "5-6/163"],
  [42, "東寧·을 ᄒᆞ마", "東寧을 ᄒᆞ·마", "5-6/163"],
  [43, "山 :두 놀·이 ᄒᆞᆫ", "山 :두 ·놀·이 ·ᄒᆞᆫ", "5-6/175", "line 1 has no dots by 도 and ᄒᆞᆫ; line 2 has them by 놀 and ᄒᆞᆫ"],
  [43, ":뵈시·니ᅌᅵ·다", ":뵈시·니ᅌᅵ다", "5-6/175"],
  [43, "天縱之才·ᄅᆞᆯ", "天縱之才:ᄅᆞᆯ", "5-6/175", "two dots, where line 1 has one by 事ᄅᆞᆯ"],
  [45, "百姓·을", "百姓을", "5-6/182"],
  [50, "디:니ᅌᅵ·다", "디·니ᅌᅵ·다", "7-8/3"],
  [50, ":어엿·비 너", "·어엿비 너", "7-8/3"],
  [51, ":녜·와", "·녜·와", "7-8/29"],
  [51, "나·ᅀᅡ오·니", "나·ᅀᅡ오니", "7-8/29"],
  [54, "머·추·어시·니", "머·추어시·니", "7-8/53"],
  [55, "左右·에 좇", "左右에 좇", "7-8/58"],
  [56, "編戶ㅣ러·니", "編戶ㅣ러니", "7-8/59"],
  [56, "後·에 厚恩", "後에 厚恩", "7-8/59"],
  [57, "·긼 :ᄀᆞ", "긼 :ᄀᆞ", "7-8/78"],
  [57, "百姓·이 ·큰", "百姓·이 큰", "7-8/78"],
  [57, "·쏘시·니 府中", "·쏘시니 府中", "7-8/78"],
  [57, ":샐 ·쏘시·니 긼", ":샐 쏘시·니 긼", "7-8/78"],
  [57, ":ᄀᆞ·ᅀᅢᆺ", ":ᄀᆞᅀᅢᆺ", "7-8/78"],
  [58, "·셕·슬", "셕·슬", "7-8/83"],
  [60, "無窮·ᄒᆞ실", "無窮ᄒᆞ실", "7-8/114"],
  [62, "도ᄌᆞ·기 :겨신", "도ᄌᆞ기 :겨신", "7-8/116"],
  [62, "·드·러오", "·드러오", "7-8/116"],
  [63, "받ᄌᆞ·ᄫᆞ·니", "받ᄌᆞᄫᆞ·니", "7-8/120"],
  [64, ":업·게 ᄒᆞ시·니", ":업게 ·ᄒᆞ시·니", "7-8/122"],
  [68, ":밀·므·를 마", ":밀·므를 마", "7-8/149"],
  [69, "·브·리 비·취", "·브·리 ·비·취", "7-8/150"],
  [70, "天錫勇智·ᄒᆞ·샤", "天錫勇智ᄒᆞ샤", "7-8/155"],
  [70, "應時·ᄒᆞ·야 나·니", "應時·ᄒᆞ·야 나니", "7-8/155"],
  [71, ":하·ᅀᆞᄫᆞ·니", ":하ᅀᆞᄫᆞ·니", "7-8/163"],
  [71, "聖主ㅣ실·ᄊᆡ", "聖主ㅣ실ᄊᆡ", "7-8/164"],
  [73, "田制·를", "田制를", "7-8/173"],
  [75, "突厥·이 入寇", "突厥이 入寇", "7-8/193"],
  [75, "女直·이 來庭", "女直이 來庭", "7-8/194"],
  [76, ":모·딘 相", "·모딘 相", "7-8/195"],
  [77, "富庶·를 ·보시·니", "富庶를 보시·니", "7-8/201"],
  [77, "주·규·려커·늘", "주·규려커·늘", "7-8/201"],
  [77, "天地之量·이실", "天地之量이실", "7-8/201"],
  [77, "爵祿·ᄋᆞᆯ ·주시·니", "爵祿·ᄋᆞᆯ 주시·니", "7-8/202"],
  [78, "·ᅀᆞᄫᆞ·리", "·ᅀᆞᄫᆞ리", "9-10/3"],
  [78, "赤心·ᄋᆞ·로", "赤心·ᄋᆞ로", "9-10/3"],
  [81, ":머·르시·니", "·머·르시·니", "9-10/64"],
  [83, "·자ᄒᆞ·로", "자ᄒᆞ·로", "9-10/71"],
  [84, "누·ᄫᅳᆫ", "누ᄫᅳᆫ", "9-10/72"],
  [84, "이·ᄫᅳᆫ", "이ᄫᅳᆫ", "9-10/72"],
  [87, "·치·ᅘᅧ시·니", "·치ᅘᅧ시·니", "9-10/79"],
  [88, "ᄂᆞᆯ·이시·니", "ᄂᆞᆯ·이시니", "9-10/82"],
  [88, ":엇더·ᄒᆞ", "엇더·ᄒᆞ", "9-10/82"],
  [89, "이·ᄫᅳᆫ 나모", "이ᄫᅳᆫ 나모", "9-10/85"],
  [90, "일·훔 :엇더·ᄒᆞ시·니", "일·훔 :엇더ᄒᆞ시·니", "9-10/87"],
  [91, "여·희·신 누ᇈ·므", "여·희·신 ·누ᇈ·므", "9-10/89"],
  [95, "·좃·ᄉᆞᄫᆞ·니", "·좃·ᄉᆞ·ᄫᆞ·니", "9-10/99"],
  [98, ":님·그ᇟ", ":님:그ᇟ", "9-10/115"],
  [98, ":셔ᄫᅳᆳ :뷘", "셔ᄫᅳᆳ ·뷘", "9-10/115", "no dots by 셔 and one by 뷘, though both have two elsewhere in the book"],
  [100, "·믈 우·희ᇫ", "믈 우·희ᇫ", "9-10/150"],
  [101, ":뷔·어시·늘", ":뷔·어시늘", "9-10/153"],
  [102, "病·을", "病을", "9-10/154"],
  [109, "山脊에 :몯", "山脊·에 :몯", "9-10/197"],
  [109, "ᄆᆞ·리 ·사·ᄅᆞᆯ", "·ᄆᆞ·리 ·사·ᄅᆞᆯ", "9-10/198"],
  [114, "·이 ·ᄠᅳ·들", "·이 ᄠᅳ·들", "9-10/205"],
  [118, "叛·ᄒᆞᄂᆞ·니", "叛ᄒᆞᄂᆞ·니", "9-10/209"],
  [125, "千世 ·우·희 미·리 定", "千世 우·희 미리 定", "9-10/217"],
];

/**
 * Corrections of the 실록's 漢詩 to the printed book, each [장, from, to, scan page, note?], applied to a 장's 漢詩 as
 * NIKH punctuates it (in full width): the words where the 실록 reads otherwise, and NIKH's artefacts.
 */
export const HANSHI_ERRATA = [
  [3, "肇造丕基，今我始祖，慶興是宅，肇開鴻業。", "肇造丕基。今我始祖，慶興是宅，慶興是宅，肇開鴻業。", "1-2/23", "the 실록 drops the repeated 慶興是宅, and NIKH runs the two halves into one sentence"],
  [7, "赤爵御書", "赤爵銜書", "1-2/43", "the 주해 glosses 銜, 胡甘切"],
  [7, "大蛇御鵲", "大蛇銜鵲", "1-2/43"],
  [17, "其敢留之", "其敢留只", "3-4/38", "the 주해: 只, 語已辭也"],
  [19, "欲見以俟", "欲見以竢", "3-4/112", "the 주해: 竢, 通作俟"],
  [21, "匪百衲師", "匪白衲師", "3-4/118"],
  [22, "赤帝〉將興", "赤帝將興", "3-4/120", "a stray 〉 in NIKH's text"],
  [59, "&#x2263D；", "\u{2263D}", "7-8/113", "NIKH escapes the entity twice (&amp;#x2263D;), the 주해: 𢘽, 懼也"],
  [78, "孰不思懷", "孰不懷思", "9-10/3", "the rhyme is 斯 思"],
  [90, "兄第謀多", "兄弟謀多", "9-10/87"],
  [119, "兄第縱相瘉", "兄弟縱相瘉", "9-10/210"],
  [119, "此意[願]毋忘", "此意願毋忘", "9-10/210", "NIKH's bracket around a character it supplies"],
];

/**
 * Places where the 순치본 is too worn, blotted or cramped to read a 방점, so the transcription's is kept: [장, the
 * words (print notation, as kept), scan page, what the scan shows].
 */
export const UNREADABLE = [
  [12, "·처ᇫ나·래", "1-2/156", "no dot shows at the worn head of the column"],
  [12, "兇謀ㅣ ·날·로", "1-2/156", "the dot of 로 runs into the column rule"],
  [29, "救·호·려 ·나·샤", "5-6/12", "나 is worn and shows no dot"],
  [36, "·쏘·샤 :세", "5-6/77", "faint at the foot of the column: the dots of 세 cannot be made out"],
  [47, "어·늬 구·더", "5-6/191", "faint: the dot of 늬 cannot be made out"],
  [52, "마·치시·면", "7-8/33", "마 falls in a repaired tear"],
  [57, "과·ᄒᆞᅀᆞ·ᄫᆞ·니", "7-8/78", "worn at the foot of the column"],
  [58, "자ᄇᆞ·시·니", "7-8/83", "faint at the foot of the column"],
  [60, "·ᄠᅳᆮ :몰·라 :몯", "7-8/114", "worn at the foot of the column"],
  [66, ":이ᄅᆞ시·릴·ᄊᆡ", "7-8/128", "faint: the dot of ᄊᆡ cannot be made out"],
  [67, ":뷔어·ᅀᅡ", "7-8/148", "an ink blot covers 뷔; one dot shows"],
  [108, ":도·ᄫᆞ시", "9-10/192", "로 and 도 share one cell at the foot of the column and one dot shows; kept as :도, as :돕- is everywhere else"],
];

const CN_DIGITS = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
/** A Chinese numeral up to 999 ("一百二十五" → 125, "十" → 10). */
export function chineseNumber(text) {
  const m = /^(?:([一二三四五六七八九])百)?(?:([一二三四五六七八九])?十)?([一二三四五六七八九])?$/.exec(text);
  if (!m || !text) throw new Error(`yongbieocheonga: "${text}" is not a Chinese numeral`);
  return (m[1] ? 100 * CN_DIGITS[m[1]] : 0) + (text.includes("十") ? 10 * (CN_DIGITS[m[2]] ?? 1) : 0) + (m[3] ? CN_DIGITS[m[3]] : 0);
}

/** The songs of the page's wikitext: Map(장 → its lines), each line as its {{옛한글 인라인}} has it, normalised. */
export function parseSongs(wikitext) {
  const songs = new Map();
  const parts = wikitext.split(/^==\s*제\s*(\d+)\s*장\s*==\s*$/m);
  for (let i = 1; i < parts.length; i += 2) {
    const n = Number(parts[i]);
    // The 장 runs to the next heading of its level (제125장 to the licence).
    const body = parts[i + 1].split(/^==[^=]/m)[0];
    const lines = [...body.matchAll(/\{\{옛한글 인라인\|([^{}|]*)\}\}/g)].map((m) => normalizeKo(m[1], { middleDot: false }).replace(/\s+/g, " ").trim());
    if (songs.has(n)) throw new Error(`yongbieocheonga: 제${n}장 twice`);
    songs.set(n, lines);
  }
  if (songs.size !== CHAPTERS) throw new Error(`yongbieocheonga: ${songs.size} 장 on the page`);
  for (let n = 1; n <= CHAPTERS; n++) {
    if (songs.get(n)?.length !== linesOf(n)) throw new Error(`yongbieocheonga: 제${n}장 has ${songs.get(n)?.length ?? 0} song lines, expected ${linesOf(n)}`);
  }
  return songs;
}

/** The pinned page's wikitext. */
export async function loadPage(helpers) {
  const page = (await wsBatch(helpers, { revids: [REVID] }, { name: "yongbieocheonga" })).get(REVID);
  if (page.title !== PAGE_TITLE) throw new Error(`yongbieocheonga: revid ${REVID} is "${page.title}", expected ${PAGE_TITLE}`);
  return page.content;
}

/** 2nd_wda_300.xml, checked against its pinned SHA-256 (taken with LF line ends). */
export function loadSillok(file = SOURCE) {
  const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const actual = createHash("sha256").update(text, "utf8").digest("hex");
  if (actual !== SOURCE_SHA256) throw new Error(`${file}: SHA-256 ${actual}, expected ${SOURCE_SHA256}`);
  return text;
}

const findLevel = (level, id) => {
  if (level.attrs?.id === id) return level;
  for (const child of childLevels(level)) {
    const found = findLevel(child, id);
    if (found) return found;
  }
  return undefined;
};

/**
 * The 漢詩 of the 실록's 樂譜: Map(장 → text) as NIKH punctuates it, in full width, without the 右第N章 closing each
 * and the 【此章…】 notes. NIKH escapes one entity twice ('&amp;#x2263D;'), which the XML reader turns into the text
 * '&#x2263D；' (its ';' set in full width with the rest): HANSHI_ERRATA mends it.
 */
export function parseHanshi(xml) {
  const level = findLevel(parseXml(xml), HANSHI_LEVEL);
  if (!level) throw new Error(`yongbieocheonga: no level ${HANSHI_LEVEL} in the 실록 XML`);
  const [heading, ...paragraphs] = textParagraphs(level).map((p) => paragraphText(p)).filter(Boolean);
  if (heading !== "⊙《龍飛御天歌》") throw new Error(`yongbieocheonga: the 樂譜 opens "${heading}"`);
  // The volume's closing line follows the last 장.
  if (paragraphs.pop() !== "世宗莊憲大王實錄卷第一百四十七") throw new Error("yongbieocheonga: the 樂譜 does not close its volume");
  const hanshi = new Map();
  for (const text of paragraphs) {
    // NIKH supplies one digit of one number in brackets: 右第[九]十八章.
    const m = /^○(.+?)右第([一二三四五六七八九十百[\]]+)章(?:【[^【】]*】)?$/.exec(text);
    if (!m) throw new Error(`yongbieocheonga: unexpected 樂譜 paragraph "${text.slice(0, 40)}"`);
    const n = chineseNumber(m[2].replace(/[[\]]/g, ""));
    if (n !== hanshi.size + 1) throw new Error(`yongbieocheonga: 右第${m[2]}章 out of order`);
    hanshi.set(n, m[1]);
  }
  if (hanshi.size !== CHAPTERS) throw new Error(`yongbieocheonga: ${hanshi.size} 漢詩 in the 樂譜`);
  return hanshi;
}

/** One table's entries for 장 n, applied to its text in order, each exactly once. */
const correct = (table, n, text, convert, label) =>
  applyErrata(text, table.filter(([at]) => at === n).map(([, from, to]) => [convert(from), convert(to)]), `yongbieocheonga ${label} 제${n}장`);

/** What a song line may hold: Hangul, conjoining jamo and tone marks, Hanja, the jamo after a Hanja, spaces. */
const SONG_LINE = new RegExp(`^[가-힣ᄀ-ᇿꥠ-꥿ힰ-퟿〮〯${HANJA}${AFTER_HANJA} ]+$`, "u");
/** A half of a 漢詩: Hanja and NIKH's marks, closed by 。. */
const HANSHI_HALF = new RegExp(`^[${HANJA}，！]+。$`, "u");

/** The 125 passages, in order: [{ section, text }], each 장's song lines and then its 漢詩 halves, one per line. */
export function buildUnits(wikitext, xml) {
  const songs = parseSongs(wikitext);
  const hanshi = parseHanshi(xml);
  for (const [n] of [...SONG_ERRATA, ...HANSHI_ERRATA]) if (!(n >= 1 && n <= CHAPTERS)) throw new Error(`yongbieocheonga: an erratum for 제${n}장`);
  const units = [];
  for (let n = 1; n <= CHAPTERS; n++) {
    const song = correct(SONG_ERRATA, n, songs.get(n).join("\n"), fromPrint, "song").split("\n");
    const poem = correct(HANSHI_ERRATA, n, hanshi.get(n), (text) => text, "漢詩");
    const halves = poem.match(/[^。]+。/g) ?? [];
    if (halves.join("") !== poem || halves.length !== song.length) {
      throw new Error(`yongbieocheonga: 제${n}장's 漢詩 has ${halves.length} halves for ${song.length} song lines`);
    }
    const odd = [...song.filter((line) => !SONG_LINE.test(line)), ...halves.filter((half) => !HANSHI_HALF.test(half))];
    if (odd.length) throw new Error(`yongbieocheonga: 제${n}장 has an unexpected character in "${odd[0]}"`);
    units.push({ section: `제${n}장`, text: [...song, ...halves].join("\n") });
  }
  const dropped = [];
  const kept = keepPlayable(units, { oldHangul: true, allowJamo: afterHanja(AFTER_HANJA), onDrop: (unit, reason) => dropped.push(`${unit.section} (${reason})`) });
  if (dropped.length) throw new Error(`yongbieocheonga: unplayable ${dropped.join(", ")}`);
  return kept;
}

export default {
  id: "yongbieocheonga",
  title: "용비어천가",
  englishTitle: "Songs of the Dragons Flying to Heaven",
  language: "ko",
  author: "권제, 정인지, 안지",
  category: "plays-epics",
  yearLabel: "1445–1447",
  description: "목조에서 태종에 이르는 여섯 용의 사적을 중국 제왕의 옛일과 짝지어 노래하며 조선 건국을 기린 백스물다섯 장의 악장과 그 한시.",
  oldHangul: true,
  credit: { text: "국사편찬위원회 조선왕조실록 원문(세종실록 악보), 공공누리 제1유형", url: "https://www.data.go.kr/data/15053647/fileData.do" },
  books: [
    {
      title: "용비어천가",
      load: async (helpers) => ({ wikitext: await loadPage(helpers), xml: loadSillok() }),
      units: ({ wikitext, xml }) => {
        const units = buildUnits(wikitext, xml);
        console.log(`yongbieocheonga: ${units.length} 장, ${SONG_ERRATA.length + HANSHI_ERRATA.length} corrections against the 순치본 scans`);
        return units;
      },
    },
  ],
};

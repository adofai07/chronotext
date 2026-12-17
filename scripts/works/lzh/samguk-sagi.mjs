// 삼국사기 (三國史記, The History of the Three Kingdoms), compiled by 김부식 and ten others at King
// Injong's command and presented in 1145: the classical-Chinese original (漢文, language "lzh").
//
// Source: 국사편찬위원회 (NIKH) 한국사데이터베이스's punctuated 원문, as published on data.go.kr
// (dataset 15053635, "교육부 국사편찬위원회_한국사데이터베이스 정보_삼국사기 원문", file version 20261030)
// under 공공누리 제1유형 (출처표시: free use and changes with the source credited, hence `credit`). The text
// is the 1512 정덕본 with NIKH's 2015 punctuation (표점). The ZIP is vendored byte for byte in
// scripts/sources/samguk-sagi/ and pinned by SHA-256: data.go.kr serves the file under a download id that
// changes with each revision (the dataset is at its fifth, and lists only two earlier files), so no URL
// stays put, and the licence allows redistribution. To update it, download the dataset page's file
// and re-pin SOURCE_SHA256 (the errata and labels below throw if the text moved).
//
// Scope: the annals (본기) and biographies (열전) as four books: 신라본기 (권1–12), 고구려본기 (권13–22),
// 백제본기 (권23–28) and 열전 (권41–50). Left out: the chronological tables (연표, 권29–31), the treatises
// (잡지, 권32–40: rites, music, dress, geography and office lists), the table of contents and memorial
// (sg_000), the colophon (sg_051) and each volume's 선찬 header (the compilers' titles and the volume
// heading). Sections are a reign or a biography, cited by volume and Korean name ("제1권 · 시조 혁거세
// 거서간", "제45권 · 온달"); NIKH's per-entry Korean headings ("시조 혁거세가 즉위하다") are editorial
// and not shown.
//
// Text (see _hdb-xml.mjs): the 원주 (the compilers' own interlinear notes) stay, in （…）; NIKH's 교감주
// (collation notes) and DB주석 (editor's remarks) go; NIKH's ASCII marks become their full-width forms
// (", " → "，", ". " → "。"), since classical Chinese runs on with no spaces, and a “…” NIKH nests in
// another becomes ‘…’, its usual inner marks; glyphs Unicode lacks (<newChar>) become the character
// NIKH's own notes and translation identify (NEW_CHARS). The ERRATA repair NIKH's punctuation where it
// is plainly broken (an ASCII " or a ':' for ”, swapped or missing quotation marks, a paragraph
// missing its final 。, which would run one entry into the next: the build throws on any such paragraph
// before a dated entry), remove one editorial insertion and set the one glyph NIKH describes in
// brackets; the words are never changed.
//
// Grouping: each reign or biography is grouped on its own with the classical-Chinese budgets (about
// 30–80 characters, one to four short sentences): an annal entry is often a single sentence ("四年，夏
// 四月辛丑朔，日有食之。"), so passages run across the entries of a reign. A short note stays whole and
// with the sentence it follows, an introduction ("論曰。") with what it introduces, a reign's opening
// line ("眞聖王立。") with the sentence after it, a verse in regular lines (the 太平頌 진덕왕 sent to
// 唐, 乙支文德's poem) whole. The few notes too long for one passage (the 沸流 account of 백제's founding)
// run over passages, closed at the end of one ("…。）") and reopened at the start of the next ("（…"),
// as a quotation is; a fragment such a cut leaves short joins the passage before it. The few sentences
// too long for one passage (tribute and officer lists) are cut at a clause.

import { fileURLToPath } from "node:url";
import { scaled } from "../../lib/languages.mjs";
import { childLevels, groupWithNotes, isClassicalChinese, levelParagraphs, loadVolumes, mainTitle, regularVerseSpans } from "./_hdb-xml.mjs";

const SOURCE = fileURLToPath(new URL("../../sources/samguk-sagi/sg-wonmun-20261030.zip", import.meta.url));
const SOURCE_SHA256 = "fa0b80e7f4f555e000eba584656a7862ee15ca35c977e47ad5bd1a126adefa20";

/** The four books and their volumes (卷), first and last. */
const BOOKS = [
  { title: "신라본기", volumes: [1, 12] },
  { title: "고구려본기", volumes: [13, 22] },
  { title: "백제본기", volumes: [23, 28] },
  { title: "열전", volumes: [41, 50] },
];

/** The level each volume opens with: the compilers' titles and the volume heading, not the history. */
const VOLUME_HEADER = "宣撰";

/**
 * Each reign or biography (an XML level2) → [its title in the XML, the Korean label]. The labels are
 * the names' Korean readings, as in NIKH's own Korean headings: a founder is "시조 …" as in the
 * original headings (始祖赫居世居西干), a reign told over two volumes is "상" and "하" as the volume
 * headings have it (文武王上 and 文武王下, 寳臧王上 and 寳蔵王下, like 金庾信上, 中 and 下), and the
 * descendants NIKH files under 김유신 and 연개소문 go by their own names. A title that no longer matches throws, so a revised source cannot shift labels.
 */
const SECTIONS = {
  sg_001_0020: ["赫居世 居西干", "시조 혁거세 거서간"],
  sg_001_0030: ["南解 次次雄", "남해 차차웅"],
  sg_001_0040: ["儒理 尼師今", "유리 이사금"],
  sg_001_0050: ["脫解 尼師今", "탈해 이사금"],
  sg_001_0060: ["婆娑 尼師今", "파사 이사금"],
  sg_001_0070: ["祇摩 尼師今", "지마 이사금"],
  sg_001_0080: ["逸聖 尼師今", "일성 이사금"],
  sg_002_0020: ["阿達羅 尼師今", "아달라 이사금"],
  sg_002_0030: ["伐休 尼師今", "벌휴 이사금"],
  sg_002_0040: ["奈解 尼師今", "나해 이사금"],
  sg_002_0050: ["助賁 尼師今", "조분 이사금"],
  sg_002_0060: ["沾解 尼師今", "첨해 이사금"],
  sg_002_0070: ["味鄒 尼師今", "미추 이사금"],
  sg_002_0080: ["儒禮 尼師今", "유례 이사금"],
  sg_002_0090: ["基臨 尼師今", "기림 이사금"],
  sg_002_0100: ["訖解 尼師今", "흘해 이사금"],
  sg_003_0020: ["奈勿 尼師今", "나물 이사금"],
  sg_003_0030: ["實聖 尼師今", "실성 이사금"],
  sg_003_0040: ["訥祇 麻立干", "눌지 마립간"],
  sg_003_0050: ["慈悲 麻立干", "자비 마립간"],
  sg_003_0060: ["炤知 麻立干", "소지 마립간"],
  sg_004_0020: ["智證 麻立干", "지증 마립간"],
  sg_004_0030: ["法興王", "법흥왕"],
  sg_004_0040: ["眞興王", "진흥왕"],
  sg_004_0050: ["眞智王", "진지왕"],
  sg_004_0060: ["眞平王", "진평왕"],
  sg_005_0020: ["善德王", "선덕왕"],
  sg_005_0030: ["眞德王", "진덕왕"],
  sg_005_0040: ["太宗 武烈王", "태종 무열왕"],
  sg_006_0020: ["文武王", "문무왕 상"],
  sg_007_0020: ["文武王", "문무왕 하"],
  sg_008_0020: ["神文王", "신문왕"],
  sg_008_0030: ["孝昭王", "효소왕"],
  sg_008_0040: ["聖德王", "성덕왕"],
  sg_009_0020: ["孝成王", "효성왕"],
  sg_009_0030: ["景德王", "경덕왕"],
  sg_009_0040: ["惠恭王", "혜공왕"],
  sg_009_0050: ["宣德王", "선덕왕"],
  sg_010_0020: ["元聖王", "원성왕"],
  sg_010_0030: ["昭聖王", "소성왕"],
  sg_010_0040: ["哀莊王", "애장왕"],
  sg_010_0050: ["憲德王", "헌덕왕"],
  sg_010_0060: ["興德王", "흥덕왕"],
  sg_010_0070: ["僖康王", "희강왕"],
  sg_010_0080: ["閔哀王", "민애왕"],
  sg_010_0090: ["神武王", "신무왕"],
  sg_011_0020: ["文聖王", "문성왕"],
  sg_011_0030: ["憲安王", "헌안왕"],
  sg_011_0040: ["景文王", "경문왕"],
  sg_011_0050: ["憲康王", "헌강왕"],
  sg_011_0060: ["定康王", "정강왕"],
  sg_011_0070: ["眞聖王", "진성왕"],
  sg_012_0020: ["孝恭王", "효공왕"],
  sg_012_0030: ["神德王", "신덕왕"],
  sg_012_0040: ["景明王", "경명왕"],
  sg_012_0050: ["景哀王", "경애왕"],
  sg_012_0060: ["敬順王", "경순왕"],
  sg_013_0020: ["東明聖王", "시조 동명성왕"],
  sg_013_0030: ["琉璃王", "유리왕"],
  sg_014_0020: ["大武神王", "대무신왕"],
  sg_014_0030: ["閔中王", "민중왕"],
  sg_014_0040: ["慕本王", "모본왕"],
  sg_015_0020: ["太祖大王", "태조대왕"],
  sg_015_0030: ["次大王", "차대왕"],
  sg_016_0020: ["新大王", "신대왕"],
  sg_016_0030: ["故國川王", "고국천왕"],
  sg_016_0040: ["山上王", "산상왕"],
  sg_017_0020: ["東川王", "동천왕"],
  sg_017_0030: ["中川王", "중천왕"],
  sg_017_0040: ["西川王", "서천왕"],
  sg_017_0050: ["烽上王", "봉상왕"],
  sg_017_0060: ["美川王", "미천왕"],
  sg_018_0020: ["故國原王", "고국원왕"],
  sg_018_0030: ["小獸林王", "소수림왕"],
  sg_018_0040: ["故國壤王", "고국양왕"],
  sg_018_0050: ["廣開土王", "광개토왕"],
  sg_018_0060: ["長壽王", "장수왕"],
  sg_019_0020: ["文咨王", "문자왕"],
  sg_019_0030: ["安藏王", "안장왕"],
  sg_019_0040: ["安原王", "안원왕"],
  sg_019_0050: ["陽原王", "양원왕"],
  sg_019_0060: ["平原王", "평원왕"],
  sg_020_0020: ["嬰陽王", "영양왕"],
  sg_020_0030: ["영류왕(榮留王)", "영류왕"],
  sg_021_0020: ["寶臧王", "보장왕 상"],
  sg_022_0020: ["寶藏王", "보장왕 하"],
  sg_023_0020: ["溫祚王", "시조 온조왕"],
  sg_023_0030: ["多婁王", "다루왕"],
  sg_023_0040: ["己婁王", "기루왕"],
  sg_023_0050: ["蓋婁王", "개루왕"],
  sg_023_0060: ["肖古王", "초고왕"],
  sg_024_0020: ["仇首王", "구수왕"],
  sg_024_0030: ["沙伴王·古尒王", "사반왕·고이왕"],
  sg_024_0040: ["責稽王", "책계왕"],
  sg_024_0050: ["汾西王", "분서왕"],
  sg_024_0060: ["比流王", "비류왕"],
  sg_024_0070: ["契王", "계왕"],
  sg_024_0080: ["近肖古王", "근초고왕"],
  sg_024_0090: ["近仇首王", "근구수왕"],
  sg_024_0100: ["枕流王", "침류왕"],
  sg_025_0020: ["辰斯王", "진사왕"],
  sg_025_0030: ["阿莘王", "아신왕"],
  sg_025_0040: ["腆支王", "전지왕"],
  sg_025_0050: ["久爾辛王", "구이신왕"],
  sg_025_0060: ["毗有王", "비유왕"],
  sg_025_0070: ["蓋鹵王", "개로왕"],
  sg_026_0020: ["文周王", "문주왕"],
  sg_026_0030: ["三斤王", "삼근왕"],
  sg_026_0040: ["東城王", "동성왕"],
  sg_026_0050: ["武寧王", "무령왕"],
  sg_026_0060: ["聖王", "성왕"],
  sg_027_0020: ["威德王", "위덕왕"],
  sg_027_0030: ["惠王", "혜왕"],
  sg_027_0040: ["法王", "법왕"],
  sg_027_0050: ["武王", "무왕"],
  sg_028_0020: ["義慈王", "의자왕"],
  sg_041_0020: ["金庾信 上", "김유신 상"],
  sg_042_0020: ["金庾信 中", "김유신 중"],
  sg_043_0020: ["金庾信 下", "김유신 하"],
  sg_043_0030: ["元述", "김원술"],
  sg_043_0040: ["允中, 允文", "김윤중·김윤문"],
  sg_043_0060: ["巖", "김암"],
  sg_044_0020: ["乙支文德", "을지문덕"],
  sg_044_0030: ["居柒夫", "거칠부"],
  sg_044_0040: ["居道", "거도"],
  sg_044_0050: ["異斯夫", "이사부"],
  sg_044_0060: ["金仁問", "김인문"],
  sg_044_0070: ["金良圖", "김양도"],
  sg_044_0080: ["金陽", "김양"],
  sg_044_0090: ["金昕", "김흔"],
  sg_044_0100: ["黑齒常之", "흑치상지"],
  sg_044_0110: ["張保皐·鄭年", "장보고·정년"],
  sg_044_0120: ["斯多含", "사다함"],
  sg_045_0020: ["乙巴素", "을파소"],
  sg_045_0030: ["金后稷", "김후직"],
  sg_045_0040: ["祿眞", "녹진"],
  sg_045_0050: ["密友·紐由", "밀우·유유"],
  sg_045_0060: ["明臨荅夫", "명림답부"],
  sg_045_0070: ["昔于老", "석우로"],
  sg_045_0080: ["朴堤上", "박제상"],
  sg_045_0090: ["貴山", "귀산"],
  sg_045_0100: ["溫達", "온달"],
  sg_046_0020: ["强首", "강수"],
  sg_046_0030: ["崔致遠", "최치원"],
  sg_046_0040: ["薛聰", "설총"],
  sg_046_0050: ["崔承祐", "최승우"],
  sg_046_0060: ["崔彦撝", "최언위"],
  sg_046_0070: ["金大問", "김대문"],
  sg_046_0080: ["朴仁範·元傑·巨仁·金雲卿·金垂訓", "박인범·원걸·거인·김운경·김수훈"],
  sg_047_0020: ["奚論", "해론"],
  sg_047_0030: ["素那", "소나"],
  sg_047_0040: ["驟徒", "취도"],
  sg_047_0050: ["訥崔", "눌최"],
  sg_047_0060: ["薛罽頭", "설계두"],
  sg_047_0070: ["金令胤", "김영윤"],
  sg_047_0080: ["官昌", "관창"],
  sg_047_0090: ["金歆運", "김흠운"],
  sg_047_0100: ["裂起", "열기"],
  sg_047_0110: ["仇近", "구근"],
  sg_047_0120: ["丕寧子", "비령자"],
  sg_047_0130: ["竹竹", "죽죽"],
  sg_047_0140: ["匹夫", "필부"],
  sg_047_0150: ["階伯", "계백"],
  sg_048_0020: ["向德", "향덕"],
  sg_048_0030: ["聖覺", "성각"],
  sg_048_0040: ["實兮", "실혜"],
  sg_048_0050: ["勿稽子", "물계자"],
  sg_048_0060: ["百結先生", "백결선생"],
  sg_048_0070: ["劍君", "검군"],
  sg_048_0080: ["金生", "김생"],
  sg_048_0090: ["姚克一", "요극일"],
  sg_048_0100: ["率居", "솔거"],
  sg_048_0110: ["知恩", "효녀 지은"],
  sg_048_0120: ["薛氏女", "설씨녀"],
  sg_048_0130: ["都彌", "도미"],
  sg_049_0020: ["倉助利", "창조리"],
  sg_049_0030: ["蓋蘇文", "개소문"],
  sg_049_0040: ["男生·男建·男産", "남생·남건·남산"],
  sg_049_0050: ["獻誠", "헌성"],
  sg_050_0020: ["弓裔", "궁예"],
  sg_050_0030: ["甄萱", "견훤"],
};

/**
 * <newChar href="KC…"/> glyphs → the character they are a form of, from NIKH's notes and translation:
 * 莫離支 (막리지) and "願使不離"; 奮擊 and 奮拳 ("맹렬히 공격", "주먹을 쥐고"); 手燒薪槱 (the 신라본기
 * wording NIKH cites at 석우로); 嶢, 효공왕's name, which the 을해목활자본 prints (NIKH's 교감주).
 */
const NEW_CHARS = { KC04373: "離", KC06159: "奮", KC05664: "槱", KC07421: "嶢" };

/**
 * Exact fixes per article (applied after the text is extracted; each must match once). All repair
 * NIKH's punctuation or markup, never the words:
 * - a quotation mark typed as another key: '"' (sg_015), ':' next to it (sg_042), ‘ for ； (sg_020)
 *   and ， for ’ (sg_027);
 * - a speech or edict left open where the narration resumes (sg_005 罪三也, sg_011 明知朕懐, sg_019 the
 *   梁 edict, sg_023 the 北史/隋書 quotation in the note);
 * - quotation marks set one clause off (sg_047, sg_048);
 * - a paragraph that ends without its final 。, so that it would run into the next entry (sg_004 前路,
 *   sg_009 雨土, sg_026 即位, sg_027 威德王 14年, sg_049 獻誠), ends on ， instead (sg_010 民多疫死, sg_028 當遣相送，”), or
 *   ends on a stray 一 that the 주자본 lacks (NIKH's 교감주), kept as printed (sg_023: "…南斗。一。"
 *   rather than "一二十八年");
 * - a doubled mark (sg_021 鼓噪，。);
 * - "(春三月)", NIKH's bracketed date for an entry it split from the one before (sg_018), and
 *   "(日+幸)", its description of a glyph with no code point, set as 曉: the reading NIKH's 교감주
 *   gives from the 성암본, as KC07421 is set as the 을해목활자본's 嶢 (sg_045, "中心則曉然").
 */
const ERRATA = {
  sg_004_0040_0110: [["奉迎興輪寺前路", "奉迎興輪寺前路。"]],
  sg_005_0040_0380: [["罪三也。以四支解", "罪三也。”以四支解"]],
  sg_009_0040_0270: [["三月，雨土", "三月，雨土。"]],
  sg_010_0060_0290: [["民多疫死，", "民多疫死。"]],
  sg_011_0020_0460: [["明知朕懐。越七日王薨", "明知朕懐。”越七日王薨"]],
  sg_015_0020_0510: [["爲我計之。\"左右皆曰", "爲我計之。”左右皆曰"]],
  sg_018_0020_0081: [["(春三月)", ""]],
  sg_019_0020_0400: [["開府儀同三司。", "開府儀同三司。”"]],
  sg_020_0020_0220: [["樂浪等道‘右十二軍", "樂浪等道；右十二軍"]],
  sg_021_0020_0221: [["鼓噪，。", "鼓噪。"]],
  sg_023_0020_0010: [["遂爲東夷強國。未知孰是。）", "遂爲東夷強國。”未知孰是。）"]],
  sg_023_0050_0040: [["滎惑犯南斗。一", "滎惑犯南斗。一。"]],
  sg_026_0040_0010: [["三斤王薨即位", "三斤王薨即位。"]],
  sg_027_0020_0050: [["十四年秋九月遣使入陳朝貢", "十四年秋九月遣使入陳朝貢。"]],
  sg_027_0050_0020: [["士當軍無退。，豈敢奔退", "士當軍無退。’豈敢奔退"]],
  sg_028_0020_0400: [["當遣相送，”", "當遣相送。”"]],
  sg_042_0020_0150: [["以酬厥功，如何。：", "以酬厥功，如何。”"]],
  sg_045_0100_0010: [["(日+幸)", "曉"]],
  sg_047_0070_0080: [["士卒之常分也。”丈夫臨事自决，何必從衆。“遂赴敵陣", "士卒之常分也。丈夫臨事自决，何必從衆。”遂赴敵陣"]],
  sg_048_0080_0050: [
    ["洪灌曰，非是，此乃新羅人金生所書也。“二人笑曰，”天下除右軍，焉有妙筆如此哉。“洪灌屢言之", "洪灌曰，“非是，此乃新羅人金生所書也。”二人笑曰，“天下除右軍，焉有妙筆如此哉。”洪灌屢言之"],
  ],
  sg_049_0050_0030: [["摩支又譲獻誠", "摩支又譲獻誠。"]],
};

/** A sentence longer than this is broken at its clauses (a passage's cap, less two added quotation marks). */
const LONGEST = scaled(650, "lzh") - 2;
/** groupProse's minKeep for classical Chinese: a paragraph's first sentence shorter than this joins the next. */
const MIN_KEEP = scaled(40, "lzh");
/** A passage that a cut inside a note or quotation leaves shorter than this joins the passage across the cut. */
const SHORT = scaled(80, "lzh");

/** An annal entry opens with its date: a year ("十一年，"), a season ("春，") or a month ("十一月，", "閏月"). */
const DATED = /^(?:[一二三四五六七八九十]+年|[春夏秋冬]|閏?[正一二三四五六七八九十]+月|閏月)/;
/** How a paragraph ends before a dated entry: a sentence end (and its closing marks), or NIKH's lacuna marks. */
const ENDED = /(?:[。！？][”’）]*|[■□▣])$/;

/**
 * Throws where a paragraph runs into the dated entry after it ("…滎惑犯南斗。一" + "二十八年" would read
 * as year 128), as classical Chinese joins them with no space: an erratum must end it.
 */
function checkEntries(paragraphs) {
  for (const [i, { id, text }] of paragraphs.entries()) {
    const next = paragraphs[i + 1];
    if (next && DATED.test(next.text) && !ENDED.test(text)) {
      throw new Error(`samguk-sagi: ${id} ends "…${text.slice(-12)}" without a sentence end, before the dated entry ${next.id} (add an erratum)`);
    }
  }
}

const volumeOf = (id) => Number(/^sg_(\d+)/.exec(id)[1]);

/** One book's passages: each reign or biography of its volumes, grouped on its own. */
function bookUnits(book, volumes, { groupProse, splitSentences }) {
  const [first, last] = book.volumes;
  const used = new Set();
  const dropped = [];
  const units = [];
  for (let n = first; n <= last; n++) {
    const volume = volumes.get(n);
    if (!volume) throw new Error(`samguk-sagi: volume ${n} is missing from the source`);
    for (const level of childLevels(volume)) {
      const title = mainTitle(level);
      if (title === VOLUME_HEADER) continue;
      const id = level.attrs.id;
      const section = SECTIONS[id];
      if (!section) throw new Error(`samguk-sagi: ${id} "${title}" has no label in SECTIONS`);
      if (section[0] !== title) throw new Error(`samguk-sagi: ${id} is "${title}", not "${section[0]}"`);
      used.add(id);
      const paragraphs = levelParagraphs(level, { newChars: NEW_CHARS, errata: ERRATA, used, label: "samguk-sagi" });
      checkEntries(paragraphs);
      const onDrop = (text) => dropped.push(`${id}: ${text.slice(0, 40)}… (${text.length})`);
      const keep = (text) => regularVerseSpans(text, { longest: LONGEST });
      const options = { quoteStyle: "curly", longest: LONGEST, glueBelow: MIN_KEEP, shortBelow: SHORT, keep, onDrop };
      // Each passage keeps the marks added where it was cut (opens, closes), so a later join can drop them.
      for (const passage of groupWithNotes(groupProse, splitSentences, paragraphs.map((p) => p.text), options)) {
        units.push({ section: `제${n}권 · ${section[1]}`, ...passage });
      }
    }
  }
  const unused = [...Object.keys(SECTIONS), ...Object.keys(ERRATA)].filter((id) => volumeOf(id) >= first && volumeOf(id) <= last && !used.has(id));
  if (unused.length) throw new Error(`samguk-sagi ${book.title}: never used ${unused.join(", ")}`);
  if (dropped.length) console.warn(`samguk-sagi ${book.title}: ${dropped.length} passage(s) left out as too long:\n  ${dropped.join("\n  ")}`);
  const foreign = units.filter((u) => !isClassicalChinese(u.text));
  if (foreign.length) throw new Error(`samguk-sagi ${book.title}: unexpected characters in "${foreign[0].text.slice(0, 60)}"`);
  return units;
}

export default {
  id: "samguk-sagi",
  title: "삼국사기",
  englishTitle: "Samguk Sagi",
  language: "lzh",
  author: "김부식",
  category: "history-documents",
  yearLabel: "1145",
  description: "김부식 등이 왕명으로 엮은 신라·고구려·백제의 역사, 본기와 열전의 원문(한문).",
  credit: { text: "국사편찬위원회 한국사데이터베이스 원문, 공공누리 제1유형", url: "https://www.data.go.kr/data/15053635/fileData.do" },
  books: BOOKS.map((book) => ({
    title: book.title,
    load: () => loadVolumes(SOURCE, SOURCE_SHA256),
    units: (volumes, helpers) => bookUnits(book, volumes, helpers),
  })),
};

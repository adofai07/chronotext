// 日米安全保障条約等特別委員会 会議録 (1960): the minutes of the 衆議院's special committee on the new Japan–US
// security treaty in the 34th session of the Diet, from its first sitting on 1960-02-13, through the
// questioning of 岸信介's cabinet on the treaty, the 極東 it covers, prior consultation and the 行政協定, to the
// night of 1960-05-19, when its last sitting broke up in uproar: its 37 sittings (第1号–第37号) and the two days
// of public hearings (公聴会 第1号, 第2号: 5-13 and 5-14), 39 sections in date order.
//
// Rights: the minutes record statements made in public in the Diet, which 著作権法 Art. 40(1) lets anyone use, in any
// way, except in a compilation of one speaker's statements. The US has no such exception, so it is served under the
// exception the README records, and taken down if a rights holder objects.
//
// Source: the 国立国会図書館 国会会議録検索システム API (https://kokkai.ndl.go.jp/api/), read with
// scripts/works/ja/_ndl.mjs: each sitting's record by its issueID (SITTINGS; cached as
// .cache/web/ja/kokkai/meeting-<issueID>.json), checked to be the committee's (or its 公聴会's) of that date and
// number. The session's 附録 record (第0号, no date and no text) is not a sitting and is not listed.
// Licence: statements in the Diet may be used freely (著作権法第40条第1項; the article excepts a collection of
// one speaker's statements, and a committee's record is many speakers'), and the library asks for the source to
// be shown: `credit`.
// Caution: the library's help page (https://kokkai.ndl.go.jp/help.html, 2. 収録内容) says that the text of the
// records of the 1st to the 144th session (1947–1998), which these 1960 sittings are among, was made by reading
// the page images by machine, and may have characters wrong or left out
// ('画像中の文字を機械的に読み取って生成したテキストデータについては、誤字・脱字が含まれている場合があります').
// The errata below put right only the quotation marks, so the reader is told: `caution: "machine-read"`.
//
// Text: every speech of each sitting, in order, as the record gives it: its spelling, its numerals, and its notes
// on the room ('〔「異議なし」と呼ぶ者あり〕', '（拍手）', '（笑声）', '〔発言する者、離席する者多く、議場騒然、聴取不能〕')
// and the recorded times ('午前十一時三十一分休憩'), which are part of the record. The words the committee struck
// from it stay struck, as the record prints them: '━━━━━━━━━━'. Left out: each sitting's opening matter (the
// record's 会議録情報: the members present, the government's delegates, the agenda), and the rules the record sets
// between items of business ('————◇—————', speechParagraphs). Normalised: NFC, and five notes the record sets
// in ［ or ］ where it means 〔 〕 ('［発言する者多し〕') are set in 〔〕 like the others (BRACKET_SLIP).
// Errata (ERRATA): the record's quotation marks are read from the 1960 print, and 31 speeches have one that
// was misread or lost, which would leave a quotation open to the end of a turn or close one never opened. The
// mark is restored where the words make plain where the quotation runs: a 」 the reading took for 上, し or 一
// ('「訓練用集成図上と書いて' → '「訓練用集成図」と書いて'), a 」 or 「 left out where a document read out ends or
// begins ('…状態であった。」こうなっておる'), and four stray marks go ('内閣調査「室', 'とれ」ない'). Every speech is
// then checked to open and close its 「」 and 『』 in pairs. Its other slips stay (帝国主養, 明二十月).
//
// Layout, as constituent-assembly-1948 lays out the 1948 Korean assembly: every turn opens a line with its
// speaker as the record prints it, after ○ and before a full-width space ('○小澤委員長　これより会議を開きます。',
// '○岸国務大臣　…', '○中村参考人　…', '○高橋（通）政府委員　…'); a passage that goes on with a long turn has no
// label, as in the record. Each line the record starts (a paragraph of a speech, a note, a recorded time) starts
// a line of the passage. Passages are grouped by groupProse over the turns of each sitting (groupRecord in
// scripts/works/ja/_kokkai-text.mjs), so a passage ends at a sentence's end; a note or a recorded time runs on
// into the sentence after it, as does a turn that ends on one. Nothing is left out: of the 69 spoken sentences longer than
// a card's 325 characters, the 26 up to 350 are passages of their own and the 43 longer ones (up to 611) are cut
// after the comma nearest their middle (LONGEST). Each passage records how it meets the one before
// (`joinBefore`): on a new line where a line starts, with nothing inside a line. So the passages that end without
// a sentence's end are those cuts, one sentence the record prints without its 。 (第14号), and each sitting's last,
// which ends on its recorded time or on '〔休憩後は会議を開くに至らなかった〕'.
//
// Labels: one section per sitting, by its number and date: '第1号（2月13日）', and '公聴会第1号（5月13日）' for
// the hearings, which are numbered on their own.

import { endsSentence, keepMarks } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";
import { applyErrata } from "../ko/_ko-text.mjs";
import { groupRecord } from "./_kokkai-text.mjs";
import { kokkaiMeeting, speechBody, speechParagraphs } from "./_ndl.mjs";

const ID = "anpo-1960";

/** The committee, and its public hearings, as the API names them. */
const COMMITTEE = "日米安全保障条約等特別委員会";
const HEARING = `${COMMITTEE}公聴会`;

/** The 39 sittings in date order, by issueID: 第1号–第34号, the two 公聴会, 第35号–第37号. */
export const SITTINGS = [
  "103404961X00119600213", "103404961X00219600219", "103404961X00319600223", "103404961X00419600226", "103404961X00519600308",
  "103404961X00619600311", "103404961X00719600315", "103404961X00819600316", "103404961X00919600322", "103404961X01019600325",
  "103404961X01119600401", "103404961X01219600405", "103404961X01319600406", "103404961X01419600407", "103404961X01519600408",
  "103404961X01619600411", "103404961X01719600413", "103404961X01819600414", "103404961X01919600415", "103404961X02019600419",
  "103404961X02119600420", "103404961X02219600421", "103404961X02319600426", "103404961X02419600427", "103404961X02519600428",
  "103404961X02619600502", "103404961X02719600503", "103404961X02819600504", "103404961X02919600506", "103404961X03019600507",
  "103404961X03119600509", "103404961X03219600510", "103404961X03319600511", "103404961X03419600512", "103404962X00119600513",
  "103404962X00219600514", "103404961X03519600517", "103404961X03619600518", "103404961X03719600519",
];

/** A sitting's section label: '第1号（2月13日）', '公聴会第1号（5月13日）'. */
export function labelOf(meeting) {
  const [, month, day] = meeting.date.split("-").map(Number);
  return `${meeting.nameOfMeeting === HEARING ? "公聴会" : ""}${meeting.issue}（${month}月${day}日）`;
}

/**
 * The record's misread or lost quotation marks, by speechID: [from, to] pairs, each matching exactly once in the
 * speech (NFC). Sitting and speech order are in the comments.
 */
const ERRATA = {
  // 第2号 #34, 第4号 #37, 第8号 #218 (the government's view on the 極東, read out), 第10号 #36.
  "103404961X00219600219_034": [["実際問題と別の問題だよと呼ぶ者あり", "実際問題と別の問題だよ」と呼ぶ者あり"]],
  "103404961X00419600226_037": [["いう「極東の範囲には", "いう「極東」の範囲には"]],
  "103404961X00819600316_218": [["政府委員　新条約の条約区域は", "政府委員　「新条約の条約区域は"]],
  "103404961X01019600325_036": [["どこの領土ですか。「中国の領土", "どこの領土ですか。」「中国の領土"]],
  // 第15号 #33: the quotation resumes after the speaker's aside with an inner quotation.
  "103404961X01519600408_033": [["意味です。「大東亜共栄圏」を再現", "意味です。「「大東亜共栄圏」を再現"]],
  // 第16号 #81, #97, #247, #253.
  "103404961X01619600411_081": [["「一又は二以上」の外部の国", "「一又は二以上の外部の国"]],
  "103404961X01619600411_097": [["「憲法上の規定上、すなわち", "「憲法上の規定」、すなわち"]],
  "103404961X01619600411_247": [["いかなる措置をとるかを決定する。こういうふうな条項", "いかなる措置をとるかを決定する。」こういうふうな条項"]],
  "103404961X01619600411_253": [["脅威が生じたときは一というふうに", "脅威が生じたときは」というふうに"]],
  // 第17号 #146, #182, #223.
  "103404961X01719600413_146": [["「「戦闘作戦行動しとは", "「「戦闘作戦行動」とは"]],
  "103404961X01719600413_182": [["（二、三日待つ必要はないよ", "（「二、三日待つ必要はないよ"]],
  "103404961X01719600413_223": [["（ｂ）設備及び装置」", "（ｂ）「設備及び装置」"]],
  // 第18号 #69, 第20号 #208 (the speaker breaks into the document he reads), 第21号 #8.
  "103404961X01819600414_069": [["「訓練用集成図上と書いて", "「訓練用集成図」と書いて"]],
  "103404961X02019600419_208": [["統合幕僚会議議長は、——これは日本の", "統合幕僚会議議長は、」——これは日本の"]],
  "103404961X02119600420_008": [["読んでみますが、京城にまで", "読んでみますが、「京城にまで"]],
  // 第26号 #169, 第27号 #2 and #62: stray marks.
  "103404961X02619600502_169": [["閣議できめる、「きまったことを", "閣議できめる、きまったことを"]],
  "103404961X02719600503_002": [["内閣調査「室が", "内閣調査室が"]],
  "103404961X02719600503_062": [["武力行為がとれ」ない", "武力行為がとれない"]],
  // 第28号 #241, #245, #303.
  "103404961X02819600504_241": [["協議の上解職するものとする。上こう書いて", "協議の上解職するものとする。」こう書いて"]],
  "103404961X02819600504_245": [["代表取締役なりが、こうしておいて", "代表取締役なりが、「こうしておいて"]],
  "103404961X02819600504_303": [["「福祉の条件上というのは", "「福祉の条件」というのは"]],
  // 第29号 #117, 第30号 #16 and #24.
  "103404961X02919600506_117": [["書いてあるだけでございます私が念を押したら", "書いてあるだけでございます」私が念を押したら"]],
  "103404961X03019600507_016": [["読んでみます。」合衆国は", "読んでみます。「合衆国は"]],
  "103404961X03019600507_024": [["総理は、地上部隊の戦闘部隊は", "総理は、「地上部隊の戦闘部隊は"]],
  // 第31号 #40 and #62: a newspaper and a weather record, read out.
  "103404961X03119600509_040": [["念いりに点検していた。こういうふうに", "念いりに点検していた。」こういうふうに"]],
  "103404961X03119600509_062": [["全天の四割をおおう状態であった。こうなって", "全天の四割をおおう状態であった。」こうなって"]],
  // 第33号 #35, 第34号 #4 (a stray mark), 第37号 #21, #38 and #104.
  "103404961X03319600511_035": [["第八条は、日本国政府は", "第八条は、「日本国政府は"]],
  "103404961X03419600512_004": [["帝国主養だ、」だ、", "帝国主養だ、だ、"]],
  // #21 quotes the title of the 1957 joint announcement and two pieces of it: the title's 「 is lost, and the
  // second piece's closing mark stands after the committee's name instead of at the piece's end only.
  "103404961X03719600519_021": [
    ["これに基づいて、安全保障に関する日米委員会", "これに基づいて、「安全保障に関する日米委員会"],
    ["「安全保障に関する日米委員会」と呼称される。」", "「安全保障に関する日米委員会と呼称される。」"],
  ],
  "103404961X03719600519_038": [["出入する権利を与えられている。そうして第三項に", "出入する権利を与えられている。」そうして第三項に"]],
  "103404961X03719600519_104": [["打ち切り」まだある、休憩」", "打ち切り」「まだある、休憩」"]],
};

/** True when `text` opens and closes its 「」 and 『』 in pairs, nested. */
export function quotesPaired(text) {
  const stack = [];
  for (const ch of text) {
    if (ch === "「" || ch === "『") stack.push(ch);
    else if (ch === "」" || ch === "』") {
      if (stack.pop() !== (ch === "」" ? "「" : "『")) return false;
    }
  }
  return stack.length === 0;
}

/** A note on a line of its own that the record opens or closes with ［ or ］ where it means 〔 〕. */
const BRACKET_SLIP = /^[［〔]([^［］〔〕]*)[］〕]$/;
/**
 * The longest sentence kept whole, as a passage of its own. The corpus allows 0.2% of a work's passages over 325
 * characters and 0.5% ending mid-sentence: 26 spoken sentences run from 325 characters to this, and the 43
 * longer ones are cut at a comma, each cut ending a passage mid-sentence, besides the 39 sittings' last passages.
 */
const LONGEST = scaled(700, "ja");
/** Marks where a line of the record starts, while groupProse joins a turn's lines with nothing. */
const LINE = "\u0001";

/**
 * A sitting's turns: each speech record's paragraphs, the first opening with its speaker's heading, after the
 * opening matter. Checks the record: the committee's (or its hearing's), of the issueID's date, number 第N号,
 * opening with the 会議録情報 and then speeches that each open with a heading.
 */
export function sittingTurns(meeting, issueID) {
  const number = Number(issueID.slice(10, 13));
  const date = `${issueID.slice(13, 17)}-${issueID.slice(17, 19)}-${issueID.slice(19, 21)}`;
  if (meeting.issueID !== issueID || meeting.nameOfHouse !== "衆議院" || ![COMMITTEE, HEARING].includes(meeting.nameOfMeeting)) {
    throw new Error(`${ID}: ${issueID} is not the committee's record`);
  }
  if (meeting.date !== date || meeting.issue !== `第${number}号` || meeting.session !== 34) throw new Error(`${ID}: ${issueID} is ${meeting.issue} of ${meeting.date}`);
  const [front, ...records] = meeting.speechRecord;
  if (front.speechOrder !== 0 || front.speaker !== "会議録情報") throw new Error(`${ID}: ${issueID} does not open with its 会議録情報`);
  let slips = 0;
  const turns = records.map((record, i) => {
    if (record.speechOrder !== i + 1 || !/^○/.test(record.speech) || speechBody(record) === record.speech) throw new Error(`${ID}: ${issueID} speech ${i + 1} has no heading`);
    const errata = ERRATA[record.speechID];
    const speech = errata ? applyErrata(record.speech.normalize("NFC"), errata, `${ID} ${record.speechID}`) : record.speech.normalize("NFC");
    if (!quotesPaired(speech)) throw new Error(`${ID}: ${record.speechID} leaves a quotation unpaired: ${speech.slice(0, 60)}`);
    return speechParagraphs(speech).map((line) => {
      const slip = BRACKET_SLIP.exec(line);
      if (!slip || (line.startsWith("〔") && line.endsWith("〕"))) return line;
      slips++;
      return `〔${slip[1]}〕`;
    });
  });
  return { turns, slips };
}

/**
 * A sitting's passages, as units { text, joinBefore? }: groupRecord over its turns, each a paragraph whose lines
 * are marked with LINE; a mark inside a passage becomes a line break, and one where a passage starts is how it
 * meets the one before (a line break, the work's joiner, or nothing inside a line).
 */
export function sittingUnits(turns, helpers) {
  const passages = groupRecord(
    turns.map((lines) => lines.map((line) => `${LINE}${line}`).join("")),
    helpers,
    { id: ID, longest: LONGEST, marks: true },
  );
  return passages.map((passage, i) => {
    const startsLine = /^「?\u0001/.test(passage.text);
    const text = passage.text.replace(/^(「?)\u0001/, "$1").replaceAll(LINE, "\n");
    // With the 「」 grouping added at its edges, for a later merge (keepMarks).
    return { text, ...(i > 0 && !startsLine ? { joinBefore: "" } : {}), ...keepMarks(passage, text) };
  });
}

export default {
  id: ID,
  title: "日米安全保障条約等特別委員会 会議録",
  englishTitle: "Minutes of the House of Representatives Special Committee on the Japan–US Security Treaty (1960)",
  language: "ja",
  author: "衆議院",
  category: "history-documents",
  yearLabel: "1960",
  description: "1960年2月13日の第1号から5月19日の第37号まで、新安保条約の承認をめぐる衆議院特別委員会の質疑と2日間の公聴会の全記録。",
  credit: { text: "国会会議録検索システム（国立国会図書館）", url: "https://kokkai.ndl.go.jp/" },
  caution: "machine-read",
  joiner: "\n",
  books: [
    {
      title: "日米安全保障条約等特別委員会 会議録",
      load: async (helpers) => {
        const meetings = [];
        for (const issueID of SITTINGS) meetings.push({ issueID, meeting: await kokkaiMeeting(helpers, issueID) });
        return meetings;
      },
      units: (meetings, helpers) => {
        let slips = 0;
        const units = meetings.flatMap(({ issueID, meeting }) => {
          const sitting = sittingTurns(meeting, issueID);
          slips += sitting.slips;
          return sittingUnits(sitting.turns, helpers).map((unit) => ({ section: labelOf(meeting), ...unit }));
        });
        const labels = new Set(units.map((unit) => unit.section));
        if (labels.size !== SITTINGS.length) throw new Error(`${ID}: ${labels.size} sections, expected ${SITTINGS.length}`);
        const cut = units.filter((unit) => !endsSentence(unit.text, "ja")).length;
        console.log(`${ID}: ${units.length} passages, ${cut} not ending on a sentence end (${((cut / units.length) * 100).toFixed(2)}%), ${slips} bracket slips set right`);
        return units;
      },
    },
  ],
};

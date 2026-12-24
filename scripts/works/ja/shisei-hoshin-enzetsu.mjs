// 歴代内閣総理大臣 施政方針演説 (the General Policy Speeches of the Prime Ministers of Japan): every 施政方針演説
// a prime minister gave in the 衆議院 under the 1947 constitution, from 片山哲's in the 1st session (1947-07-01)
// to 高市早苗's in the 221st (2026-02-20), 92 speeches in date order: one for each 常会 (ordinary session) that
// had one, 72 with 芦田均's of 1948-03-20, his own cabinet's policy given in the session 片山哲's speech had
// opened, and the 20 a prime minister gave in a 特別会 or 臨時会 (special or extraordinary session: 1949, 1953,
// 1970, 1973, 1984, 1990 …). Three 常会 had none, each dissolved before a speech (the 14th, 54th and 117th), and
// so did the 220th (2026). 32 prime ministers. A book for each era (昭和, 平成, 令和), a section for each speech.
//
// Rights: 著作権法 Art. 40(1) lets anyone use a political speech given in public, in any way, except in a compilation
// of one speaker's speeches; this work gathers every prime minister's. The US has no such exception, so it is
// served under the exception the README records, and taken down if a rights holder objects.
//
// Source: the 国立国会図書館 国会会議録検索システム API (https://kokkai.ndl.go.jp/api/), read with
// scripts/works/ja/_ndl.mjs: the 衆議院 本会議 record of each sitting, by its issueID (SPEECHES; cached as
// .cache/web/ja/kokkai/meeting-<issueID>.json). The speech is the prime minister's records in it, listed by their
// order. The first is the one after the 議長 (once the 副議長) gives him the floor for the 施政方針
// ('内閣総理大臣より、施政方針に関し、発言を求められております。これを許します。'), which is checked; the rest
// go on with it where the 議長's call to order cut it (their heading ends '（続）': 1948-01-22, 1948-03-20,
// 1949-04-04, 1950-01-23, and 2019-01-28, where 安倍晋三's speech is split at '御静粛に。'). The calls to order are
// the 議長's, not the speech, and are left out. The prime minister gives the same speech in the 参議院 the same
// day; the 衆議院's record is the one used.
// Licence: statements in the Diet may be used freely (著作権法第40条第1項; the article excepts a collection of
// one speaker's statements, and this one gathers 32 speakers'), and the library asks for the source to be
// shown: `credit`.
// Caution: the library's help page (https://kokkai.ndl.go.jp/help.html, 2. 収録内容) says that the text of the
// records of the 1st to the 144th session (1947–1998) was made by reading the page images by machine, and may have
// characters wrong or left out
// ('画像中の文字を機械的に読み取って生成したテキストデータについては、誤字・脱字が含まれている場合があります').
// That is 64 of the 92 speeches, from 片山哲's of 1947 to 橋本龍太郎's of 1998-02-16, and the module mends none of
// their words, so the reader is told: `caution: "machine-read"`.
//
// Text: the record as the library publishes it, with its spelling (國, 盡, つて in the 1940s and 1950s, as the
// records print them), its numerals ('二〇二五年', 'Ｇ20') and its two slips (a stray ＾ in 1993, a ， in 1994).
// Left out: each record's heading ('○内閣総理大臣（安倍晋三君）　', with its '（続）'), the rules the record sets
// between items of business (speechBody, speechParagraphs), and the record's notes on the chamber (RECORD_NOTE:
// 1,284 '（拍手）', '（発言する者多し）', '〔発言する者多し〕', '（拍手、笑声）' …, and in 1950-11-24 '（発言する者多く、
// 議場騒然、聽取不能）' after 吉田茂's first words, whose '……' still marks the gap): they are the stenographers'
// account of the room, not the speech. A paragraph is a line the record indents; paragraphs run together in a
// passage, as Japanese prose does here.
//
// Flagged cases: 1957-02-04 (26th session) is 石橋内閣's policy, read by 岸信介 as 内閣総理大臣臨時代理 while
// 石橋湛山 was ill, as its first sentence says: labelled '1957.2.4 岸信介（臨時代理）'. In the 183rd session
// (2013) 安倍晋三 opened with a 所信表明演説 on 1-28 and gave the 施政方針演説 with the budget on 2-28: only the
// second is a 施政方針演説. The 2nd session has two (片山哲 1948-01-22, 芦田均 1948-03-20), both here.
//
// Grouping (groupRecord in scripts/works/ja/_kokkai-text.mjs, which anpo-1960 uses too): groupProse over each
// speech's paragraphs, with nothing left out: a sentence too long for a card (two here, of 323 and 463 characters)
// is cut after the comma nearest its middle. Every character of a speech is checked to arrive in its passages.
//
// Labels: '<date> <prime minister>' ('1947.7.1 片山哲'), the date without leading zeros and the name as the
// record gives it (佐藤榮作, 田中角榮).

import { endsSentence } from "../../lib/chunker.mjs";
import { groupRecord } from "./_kokkai-text.mjs";
import { continuesSpeech, kokkaiMeeting, speechBody, speechParagraphs } from "./_ndl.mjs";

const ID = "shisei-hoshin-enzetsu";

/**
 * The 92 speeches in date order: [issueID of the 衆議院 本会議 sitting, the speechOrder of each of the prime
 * minister's records that make up the speech, the prime minister as the record names him, the session's kind].
 */
export const SPEECHES = [
  ["100105254X00819470701", [3], "片山哲", "特別会"],
  ["100205254X00419480122", [5, 7], "片山哲", "常会"],
  ["100205254X02719480320", [3, 5, 7], "芦田均", "常会"],
  ["100505254X01119490404", [3, 5], "吉田茂", "特別会"],
  ["100605254X00619491108", [3], "吉田茂", "臨時会"],
  ["100705254X01119500123", [9, 11], "吉田茂", "常会"],
  ["100805254X00319500714", [3], "吉田茂", "臨時会"],
  ["100905254X00319501124", [3], "吉田茂", "臨時会"],
  ["101005254X00519510126", [3], "吉田茂", "常会"],
  ["101205254X00319511012", [3], "吉田茂", "臨時会"],
  ["101305254X00619520123", [4], "吉田茂", "常会"],
  ["101505254X00519521124", [4], "吉田茂", "特別会"],
  ["101505254X02219530130", [5], "吉田茂", "特別会"],
  ["101605254X00719530616", [3], "吉田茂", "特別会"],
  ["101905254X00519540127", [7], "吉田茂", "常会"],
  ["102105254X00719550122", [3], "鳩山一郎", "常会"],
  ["102205254X01219550425", [7], "鳩山一郎", "特別会"],
  ["102405254X00419560130", [3], "鳩山一郎", "常会"],
  ["102605254X00419570204", [5], "岸信介", "常会"],
  ["102705254X00119571101", [21], "岸信介", "臨時会"],
  ["102805254X00419580129", [3], "岸信介", "常会"],
  ["103005254X00219580930", [3], "岸信介", "臨時会"],
  ["103105254X00919590127", [9], "岸信介", "常会"],
  ["103405254X00319600201", [16], "岸信介", "常会"],
  ["103605254X00319601021", [3], "池田勇人", "臨時会"],
  ["103805254X00319610130", [5], "池田勇人", "常会"],
  ["103905254X00319610928", [3], "池田勇人", "臨時会"],
  ["104005254X00519620119", [3], "池田勇人", "常会"],
  ["104305254X00219630123", [3], "池田勇人", "常会"],
  ["104605254X00319640121", [3], "池田勇人", "常会"],
  ["104805254X00419650125", [14], "佐藤榮作", "常会"],
  ["105105254X01019660128", [3], "佐藤榮作", "常会"],
  ["105505254X00319670314", [3], "佐藤榮作", "特別会"],
  ["105805254X00219680127", [14], "佐藤榮作", "常会"],
  ["106105254X00219690127", [3], "佐藤榮作", "常会"],
  ["106305254X00319700214", [3], "佐藤榮作", "特別会"],
  ["106505254X00219710122", [3], "佐藤榮作", "常会"],
  ["106805254X00319720129", [20], "佐藤榮作", "常会"],
  ["107105254X00319730127", [3], "田中角榮", "特別会"],
  ["107205254X00819740121", [5], "田中角榮", "常会"],
  ["107505254X00219750124", [9], "三木武夫", "常会"],
  ["107705254X00219760123", [11], "三木武夫", "常会"],
  ["108005254X00219770131", [4], "福田赳夫", "常会"],
  ["108405254X00319780121", [9], "福田赳夫", "常会"],
  ["108705254X00219790125", [4], "大平正芳", "常会"],
  ["109105254X00219800125", [3], "大平正芳", "常会"],
  ["109405254X00219810126", [11], "鈴木善幸", "常会"],
  ["109605254X00219820125", [3], "鈴木善幸", "常会"],
  ["109805254X00219830124", [3], "中曽根康弘", "常会"],
  ["110105254X00319840206", [7], "中曽根康弘", "特別会"],
  ["110205254X00619850125", [3], "中曽根康弘", "常会"],
  ["110405254X00219860127", [11], "中曽根康弘", "常会"],
  ["110805254X00219870126", [3], "中曽根康弘", "常会"],
  ["111205254X00219880125", [3], "竹下登", "常会"],
  ["111405254X00319890210", [4], "竹下登", "常会"],
  ["111805254X00319900302", [3], "海部俊樹", "特別会"],
  ["112005254X00619910125", [9], "海部俊樹", "常会"],
  ["112305254X00119920124", [9], "宮澤喜一", "常会"],
  ["112605254X00119930122", [15], "宮澤喜一", "常会"],
  ["112905254X00719940304", [3], "細川護煕", "常会"],
  ["113205254X00119950120", [36], "村山富市", "常会"],
  ["113605254X00119960122", [15], "橋本龍太郎", "常会"],
  ["114005254X00119970120", [13], "橋本龍太郎", "常会"],
  ["114205254X01219980216", [3], "橋本龍太郎", "常会"],
  ["114505254X00119990119", [15], "小渕恵三", "常会"],
  ["114705254X00320000128", [3], "小渕恵三", "常会"],
  ["115105254X00120010131", [14], "森喜朗", "常会"],
  ["115405254X00420020204", [9], "小泉純一郎", "常会"],
  ["115605254X00420030131", [3], "小泉純一郎", "常会"],
  ["115905254X00120040119", [20], "小泉純一郎", "常会"],
  ["116205254X00120050121", [21], "小泉純一郎", "常会"],
  ["116405254X00120060120", [18], "小泉純一郎", "常会"],
  ["116605254X00220070126", [3], "安倍晋三", "常会"],
  ["116905254X00120080118", [9], "福田康夫", "常会"],
  ["117105254X00620090128", [3], "麻生太郎", "常会"],
  ["117405254X00420100129", [3], "鳩山由紀夫", "常会"],
  ["117705254X00120110124", [14], "菅直人", "常会"],
  ["118005254X00120120124", [13], "野田佳彦", "常会"],
  ["118305254X00820130228", [4], "安倍晋三", "常会"],
  ["118605254X00120140124", [10], "安倍晋三", "常会"],
  ["118905254X00520150212", [3], "安倍晋三", "常会"],
  ["119005254X00620160122", [3], "安倍晋三", "常会"],
  ["119305254X00120170120", [9], "安倍晋三", "常会"],
  ["119605254X00120180122", [9], "安倍晋三", "常会"],
  ["119805254X00120190128", [19, 21], "安倍晋三", "常会"],
  ["120105254X00120200120", [9], "安倍晋三", "常会"],
  ["120405254X00120210118", [9], "菅義偉", "常会"],
  ["120805254X00120220117", [10], "岸田文雄", "常会"],
  ["121105254X00120230123", [10], "岸田文雄", "常会"],
  ["121305254X00220240130", [3], "岸田文雄", "常会"],
  ["121705254X00120250124", [8], "石破茂", "常会"],
  ["122105254X00220260220", [16], "高市早苗", "特別会"],
].map(([issueID, orders, pm, kind]) => ({ issueID, orders, pm, kind }));

/** The speech 岸信介 read for 石橋湛山 as 内閣総理大臣臨時代理: its label says so. */
const ACTING = { "102605254X00419570204": "臨時代理" };

/** The eras, each a book: the first day of each (平成 began on 1989-01-08, 令和 on 2019-05-01). */
export const ERAS = [
  ["昭和", "1926-12-25"],
  ["平成", "1989-01-08"],
  ["令和", "2019-05-01"],
];
export const eraOf = (date) => ERAS.findLast(([, from]) => date >= from)[0];

/** "1947-07-01" → "1947.7.1". */
export const dateLabel = (date) => date.split("-").map((part, i) => (i === 0 ? part : String(Number(part)))).join(".");

// ── The speeches ─────────────────────────────────────────────────────────────

/**
 * A note of the record on the chamber, in （） or 〔〕: applause, laughter, interjections and what was shouted
 * ('（「異議なし」と呼ぶ者あり）'), uproar, a member leaving his seat, a map or photograph shown.
 */
export const RECORD_NOTE = /[（〔][^（）〔〕]*?(?:拍手|笑声|呼ぶ者|と呼ぶ|発言する者|發言する者|議場騒然|聴取不能|聽取不能|離席|退席|着席|示す)[^（）〔〕]*[）〕]/g;

/** The 議長 giving the prime minister the floor for the 施政方針: '…施政方針に関し（について）、発言を求められております。' */
const FLOOR = /施政(?:の)?方針(?:に関|について)/;

/**
 * One speech from its sitting's record: { date, label, era, paragraphs }, without the record's notes. Checks
 * the sitting (衆議院 本会議), the speaker of each record, that the 議長 gave the floor for the 施政方針 just
 * before the first, and that each further record goes on with the speech ('（続）').
 */
export function speechOf(meeting, { issueID, orders, pm }) {
  if (meeting.issueID !== issueID || meeting.nameOfHouse !== "衆議院" || meeting.nameOfMeeting !== "本会議") throw new Error(`${ID}: ${issueID} is not a 衆議院 本会議 record`);
  const records = orders.map((order) => meeting.speechRecord.find((r) => r.speechOrder === order));
  records.forEach((record, i) => {
    if (!record || record.speaker !== pm) throw new Error(`${ID}: ${issueID} speech ${orders[i]} is not ${pm}'s (${record?.speaker})`);
    if (continuesSpeech(record) !== i > 0) throw new Error(`${ID}: ${issueID} speech ${orders[i]} ${i > 0 ? "does not go on with" : "goes on with"} an earlier one`);
  });
  const floor = meeting.speechRecord.find((r) => r.speechOrder === orders[0] - 1);
  if (!floor || !/^○(?:副)?議長/.test(floor.speech) || !FLOOR.test(floor.speech)) throw new Error(`${ID}: ${issueID}: the 議長 does not give ${pm} the floor for the 施政方針`);
  const paragraphs = records
    .flatMap((record) => speechParagraphs(speechBody(record).normalize("NFC")))
    .map((paragraph) => paragraph.replace(RECORD_NOTE, "").trim())
    .filter(Boolean);
  const left = paragraphs.find((paragraph) => /[（〔][^（）〔〕]*(?:拍手|発言|發言|騒然)/.test(paragraph));
  if (left) throw new Error(`${ID}: ${issueID} keeps a note: ${left.slice(0, 60)}`);
  const date = meeting.date;
  return { date, era: eraOf(date), label: `${dateLabel(date)} ${pm}${ACTING[issueID] ? `（${ACTING[issueID]}）` : ""}`, paragraphs };
}

/** Every speech of an era ([{ entry, speech }], in date order) as units, a section each. */
const eraUnits = (speeches, helpers) => speeches.flatMap(({ speech }) => groupRecord(speech.paragraphs, helpers, { id: ID }).map((text) => ({ section: speech.label, text })));

/** Every speech, read once from its sitting's record (cached) for all three eras: [{ entry, speech }]. */
let loaded;
const loadSpeeches = (helpers) =>
  (loaded ??= (async () => {
    const speeches = [];
    for (const entry of SPEECHES) speeches.push({ entry, speech: speechOf(await kokkaiMeeting(helpers, entry.issueID), entry) });
    const dates = speeches.map(({ speech }) => speech.date);
    if (dates.some((date, i) => i > 0 && date <= dates[i - 1])) throw new Error(`${ID}: the speeches are not in date order`);
    const labels = new Set(speeches.map(({ speech }) => speech.label));
    if (labels.size !== speeches.length) throw new Error(`${ID}: two speeches share a label`);
    return speeches;
  })());

export default {
  id: ID,
  title: "歴代内閣総理大臣 施政方針演説",
  englishTitle: "General Policy Speeches of the Prime Ministers of Japan",
  language: "ja",
  author: "歴代内閣総理大臣",
  category: "history-documents",
  yearLabel: "1947–2026",
  description: "1947年の片山哲から2026年の高市早苗まで、歴代の内閣総理大臣が衆議院本会議で述べた施政方針演説92編。",
  credit: { text: "国会会議録検索システム（国立国会図書館）", url: "https://kokkai.ndl.go.jp/" },
  caution: "machine-read",
  books: ERAS.map(([era]) => ({
    title: era,
    load: async (helpers) => (await loadSpeeches(helpers)).filter(({ speech }) => speech.era === era),
    units: (speeches, helpers) => {
      const units = eraUnits(speeches, helpers);
      const cut = units.filter((u) => !endsSentence(u.text, "ja")).length;
      console.log(`${ID}: ${era}: ${speeches.length} speeches, ${units.length} passages, ${cut} not ending on a sentence end`);
      return units;
    },
  })),
};

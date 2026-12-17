// 대한민국 역대 대통령 연설 (Speeches of the Presidents of the Republic of Korea): the inaugural
// addresses, New Year addresses and messages, 3·1절 and 광복절 addresses, and speeches to the National
// Assembly (시정연설, 연두교서, 국정연설, the openings of each Assembly) of the thirteen presidents from
// 이승만 (1948) to 윤석열 (2024), one book per president, one section per speech.
//
// Source: 대통령기록관 (Presidential Archives), 대통령기록포털 '연설기록'
// (https://www.pa.go.kr/research/contents/speech/index.jsp), through the JSON list endpoint behind the
// site's mobile "more" button: GET https://www.pa.go.kr/portal/research/speech/mList.do?damPst=<name>
// &pageIndex=1&pageUnit=2000&recordCountPerPage=2000, one cached request per president (13 requests,
// .cache/web/ko/presidential-speeches/). Each record carries the speech as light HTML (artcont), the
// title (artsubject), the date (fullDate: "1948.07.24", or only "1950.04" / "1952" for some of
// 이승만's) and the archive's source note. Checked 2026-12-17: 9,683 records, 9,268 of them texts (연설문);
// the archive's own note says the texts keep the spelling of their day.
//
// Licence: the archive marks the speech texts 공공누리 제3유형 (출처표시 + 변경금지): the site footer, the
// per-speech mark it showed until 2019 ('연설문 콘텐츠에 대해서 자유로운 이용이 가능하며, 변형 등 2차적
// 저작물의 작성은 금지됩니다') and the 2022 footer. The user decided (2026-12) to publish the work on that
// licence as an accepted risk, like the 1961 개역한글판: the text is kept verbatim, the work is taken down
// on complaint, and the user is asking the archive for permission. Attribution is the work's `credit`.
//
// Verbatim: every word of a speech stays as the archive gives it: its spelling (이승만's 오날, 모다,
// 잇슴; 박정희's -읍니다), Hanja glosses ('애호(愛護)'), punctuation, numbering, headings inside the
// speech ('<공산당과의 투쟁>', '1. 인사말'), salutations, the dateline and signature that close some of
// 이승만's ('대한민국 30년 7월24일' / '대한민국 대통령 이승만') and the archive's typos and lost characters
// ('8?15', '창조경제?문화융성'). Nothing is dropped for being unplayable, and no sentence is dropped for
// being long: a sentence longer than a card is cut at its commas (groupSpeech). Only the layout
// changes: the HTML becomes text and entities are decoded, while a '<…>' that is not an HTML element
// stays text (htmlToText); lines the archive breaks inside a sentence (윤석열's teleprompter-style
// lines, 최규하's wrapped paragraphs) are joined with a space; a heading line ('<경제>', '2. 경제부흥')
// opens a passage on a line of its own, and the closing dateline and signature keep their lines
// (paragraphsOf, groupSpeech). Every character of a speech is checked to arrive in its passages.
// Left out, as not part of the speech (scripts/works/README.md: only the work itself):
// - the title block 27 bodies open with: the title as the text sets it and the date, which the section
//   label carries (TITLE_LINES); a slogan set over a speech stays, on its own line ('희망(希望)의 정치
//   창조(創造)의 정치', SLOGANS);
// - the archive's source note after 이승만's speeches ('(『대통령이승만박사담화집』, 공보처, 1953)'), and
//   the 週報 editor's note after one ('(이대통령 각하의 첫 방송요지)', EDITOR_NOTES);
// - in two records that hold two of the 담화집's items, the second item's source note and date, and in
//   one of them the second item itself, a statement that is not the speech (TWO_ITEMS);
// - the footnotes two of 박근혜's speeches end on, with their markers ('보도1)') (FOOTNOTES);
// - C1 control characters (U+0080–U+009F), the archive's mojibake, invisible on its pages (htmlToText).
//
// Sections: one per speech, in date order, labelled "<date> <title>": the archive's date without its
// leading zeros ("1948.7.24"; "1955.7" or "1952" where it gives no more) and its title without Hanja
// glosses or a bracketed subtitle ("1993.2.25 제14 대통령 취임사"; titleOf). The labels, not the text, fix
// the archive's metadata errors: most of 박근혜's dates are a day early, and one title misspells 광복절
// (DATE_ERRATA, TITLE_ERRATA).
//
// Selection, by title (the archive's speechEvent tags are unreliable):
// - 취임사 (the president's own inauguration), 3·1절 (in February or March), 광복절 (8·15, 광복/해방 N주년,
//   in August; and the 8·15 addresses titled by the founding of the state), 신년사 (New Year addresses
//   and messages, 년두사, 신년 국정연설), 국회 (시정연설 and the 1950s 시정방침/예산교서, 연두교서, 국정연설,
//   speeches to the Assembly, not 전국회원대회 and not foreign parliaments): GENRES; and nine speeches of
//   these kinds whose titles do not say so, each read (INCLUDED);
// - all of 최규하's speeches (eight months in office), and of 윤보선's only his 1960 inaugural (the other two
//   records are 조선일보 reports);
// - never: press conferences (even the New Year ones that hold only the opening address), interviews, Q&A,
//   receptions and meals (신년인사회 too), joint communiqués (NOT_A_SPEECH); greetings to the civil service
//   at 시무식 and 설 greetings, which GENRES does not take for New Year addresses; party-political items
//   (PARTY: 민주정의당 평생동지에게 보내는 신년사, 총재 연설, campaign broadcasts); texts in English;
//   newspaper reports; audio and video records (catnm ≠ 연설문);
// - two mis-filed records (EXCLUDED) and the duplicates (DUPLICATES): the archive holds some speeches
//   twice, from two source books (이승만's year-only records are a second transcription of the dated
//   ones, 문재인's 2019 addresses come from two collections); the dated copy from a source book stays,
//   and of two such copies the full one. Any other pair of speeches sharing a third of their wording
//   stops the build.

import { resolve } from "node:path";
import { endsSentence } from "../../lib/chunker.mjs";
import { decodeEntities } from "../../lib/html.mjs";
import { scaled } from "../../lib/languages.mjs";
import { createPacedFetcher, WEB_CACHE_DIR } from "./_http.mjs";
import { applyErrata, stripHanjaGlosses } from "./_ko-text.mjs";

const ID = "presidential-speeches";

/** The thirteen presidents in the archive, in order of office: one book and one cached request each. */
export const PRESIDENTS = [
  ["이승만", "rhee-syngman"],
  ["윤보선", "yun-po-sun"],
  ["박정희", "park-chung-hee"],
  ["최규하", "choi-kyu-hah"],
  ["전두환", "chun-doo-hwan"],
  ["노태우", "roh-tae-woo"],
  ["김영삼", "kim-young-sam"],
  ["김대중", "kim-dae-jung"],
  ["노무현", "roh-moo-hyun"],
  ["이명박", "lee-myung-bak"],
  ["박근혜", "park-geun-hye"],
  ["문재인", "moon-jae-in"],
  ["윤석열", "yoon-suk-yeol"],
].map(([name, slug], i) => ({ name, cacheName: `ko/${ID}/${String(i + 1).padStart(2, "0")}-${slug}.json` }));

// ── Fetching ─────────────────────────────────────────────────────────────────

const LIST_URL = "https://www.pa.go.kr/portal/research/speech/mList.do";
/** Every record of one president (all of them fit in one page of 2,000). */
export const listUrl = (name) => `${LIST_URL}?${new URLSearchParams({ damPst: name, pageIndex: "1", pageUnit: "2000", recordCountPerPage: "2000" })}`;
/** A government server: one uncached request every 3 s, never in parallel. */
const paFetch = createPacedFetcher({ interval: 3000, stampFile: resolve(WEB_CACHE_DIR, `ko/${ID}/.last-request`) });

/** Rejects (and so never caches) a response that is not the full JSON list. */
function checkList(text) {
  const list = JSON.parse(text);
  if (!Array.isArray(list.resultList) || list.resultList.length !== list.resultCnt) {
    throw new Error(`${ID}: expected ${list.resultCnt} records, got ${list.resultList?.length}`);
  }
}

async function loadRecords(helpers, { name, cacheName }) {
  const { resultList } = JSON.parse(await paFetch(helpers, listUrl(name), cacheName, { validate: checkList }));
  const other = resultList.find((record) => record.damPst !== name);
  if (other) throw new Error(`${ID}: the list for ${name} holds a record of ${other.damPst} (${other.artid})`);
  return resultList;
}

// ── Selection ────────────────────────────────────────────────────────────────

/** Not speeches: press conferences, interviews, Q&A, receptions and meals, guest books, joint communiqués. */
const NOT_A_SPEECH = /회견|인터뷰|대담|간담회|문답|오찬|만찬|다과|사전환담|모두\s*(?:발언|말씀|연설)|방명록|리셉션|인사회|교례회|하례|법회|공동성명|신문발표/;
/** Party-political items: party members and conventions, the party president's addresses, campaign broadcasts. */
const PARTY = /당원|전당대회|창당|총재|동지에게|민주정의당|민주자유당|신한국당|민주공화당|자유당|국민의힘|선거\s*지원|지원\s*방송/;
/** Foreign parliaments and parliamentary unions: the 국회 genre is the National Assembly of Korea. */
const FOREIGN_ASSEMBLY = /(?:일본|헝가리(?:공화국)?|몽골)\s*국회|국회의원연맹/;

/** [genre, test(title, month, day)], tried in order. */
const GENRES = [
  // The president's own inauguration: "제5대 대통령 취임식 대통령 취임사", "제18대 대통령 취임식".
  ["취임사", (title) => /^(?:제\s*\d+\s*대?\s*)?(?:[가-힣]{3}\s*)?대통령\s*취임\s*(?:사|식)/.test(title)],
  // 3·1절 (3·1, 3ㆍ1, 3.1, 삼일), in February or March (or a year-only date).
  ["3·1절", (title, month) => /3\s*[.·ㆍ・․]?\s*1\s*절|삼일절/.test(title) && [undefined, "02", "03"].includes(month)],
  // 광복절 in August, and the 8·15 addresses titled by the founding of the state (1948, 1949, 1998).
  [
    "광복절",
    (title, month, day) =>
      (/광복절|광복\s*제?\s*\d+\s*주년|해방\s*\d+\s*주년|8\s*[.·ㆍ・․]\s*15/.test(title) && [undefined, "08"].includes(month)) ||
      (month === "08" && day === "15" && /정부\s*수립|대한민국\s*\d+\s*년/.test(title)),
  ],
  // New Year addresses and messages: 신년사, 년두사, 신년 메시지 (멧세지, 메세이지), 신년 인사 (not 인사회), 신년 국정연설, 새해 ….
  [
    "신년사",
    (title) =>
      /신년사|[년연]두사|新年|年頭|신년\s*(?:축하\s*)?(?:메시지|멧세지|메세이지|메세지|하사|연설|국정\s*연설|인사(?!\s*회))|신년축하사|신년만복|새해를\s*(?:맞|마지)|새해\s*국정|새해.{0,12}(?:메시지|인사(?!\s*회))/.test(title),
  ],
  // The National Assembly: 시정연설 (시정방침, 예산교서 in the 1950s), 연두교서, 국정연설, speeches to the 국회 (not 전국회원대회).
  ["국회", (title) => /시정\s*(?:연설|방침)|예산\s*교서|연두\s*교서|국정\s*연설|(?<!전)국회.*(?:연설|치사|축사)/.test(title) && !FOREIGN_ASSEMBLY.test(title)],
];

/** Speeches whose titles do not name their kind, each read: artid → [genre, what it is]. */
const INCLUDED = {
  1310493: ["3·1절", "'기미독립운동 정신' (1949.3.1), the address on the 30th anniversary of 3·1"],
  1310565: ["신년사", "'용기와 신념과 천우로 만난을 극복, 1950년을 희망으로 환영' (1950.1.1), the New Year broadcast"],
  1310594: ["국회", "'4283년도(1950년) 예산에 대한 대통령 연설' (1950.4), the budget message to the 국회"],
  1310702: ["신년사", "'4285년을 맞이하며' (1952.1.1), the New Year messages to the civil service and to the nation"],
  1310792: ["국회", "'제15회 정기국회 개회식에 보내는 서한' (1952.12.20), the message to the opening of the session"],
  1310848: ["광복절", "'독립절 기념사' (1953.8.15): 이승만 called 광복절 독립절"],
  1305389: ["국회", "'시국수습에 관한 대통령교서' (1964.6.26), delivered to the 국회 in person"],
  1307417: ["광복절", "'제44주년 광부절 경축사' (1989.8.15): the archive misspells 광복절"],
  1401837: ["신년사", "'2018 신년 산행 SNS 메시지' (2018.1.1), the New Year's Day message, like the 2019–2022 새해 메시지"],
};

/**
 * Records left out by hand, each checked by reading it: the title puts it in a genre its text is not in.
 */
const EXCLUDED = {
  1310434: "'제38회 3·1절 리대통령 기념사' (1957) is a statement on the exchange rate and the black market",
  1311125: "'3·1절 기념식전의 질서정연함에 대하여' (1956.3.2) thanks the crowd for the ceremony's order: a statement, not the address",
};

/**
 * The archive's second copies of a speech: dropped artid → the copy kept. 이승만's year-only records are
 * an older transcription of speeches the archive also has, dated, from the state's 담화집 (1310407 is
 * another translation of the 1952 8·15 statement; 1310394 is the first of the two 1952 New Year
 * messages in 1310702); 1310343, the fuller but garbled 1950 광복절 text, gives way to the 담화집's;
 * the 담화집's shortened 1949 3·1절 address (1310494) gives way to the full one in the 훈화록; 문재인's
 * 2019 addresses are in both his 연설문집 and a later selection.
 */
const DUPLICATES = {
  1310337: 1310580,
  1310343: 1310612,
  1310377: 1310640,
  1310386: 1310674,
  1310394: 1310702,
  1310401: 1310720,
  1310402: 1310721,
  1310407: 1310765,
  1310416: 1310766,
  1310432: 1311106,
  1310494: 1310493,
  1401931: 1400838,
  1401934: 1400976,
};
/** Different translations share few word runs, so this pair is not held to the similarity check. */
const TRANSLATIONS = new Set(["1310407"]);

/** The genre a record's title (and date) puts it in, or INCLUDED does, or null. */
export function genreOf({ artid, artsubject: title, fullDate: date }) {
  if (INCLUDED[artid]) return INCLUDED[artid][0];
  const [, month, day] = date.split(".");
  return GENRES.find(([, test]) => test(title, month, day))?.[0] ?? null;
}

/** Why a text record is left out, whatever its genre, or null. */
export function exclusionOf(record) {
  const { artid, artsubject: title } = record;
  if (EXCLUDED[artid]) return EXCLUDED[artid];
  if (DUPLICATES[artid]) return `a second copy of ${DUPLICATES[artid]}`;
  if (NOT_A_SPEECH.test(title)) return "not a speech";
  if (PARTY.test(title)) return "party-political";
  const text = htmlToText(record.artcont);
  if (/(?:^|\n)\s*(?:질문|답변)\s*:/.test(text)) return "questions and answers";
  if ((text.match(/[A-Za-z]/g) ?? []).length > (text.match(/[가-힣]/g) ?? []).length) return "in English";
  if (/\(출처\s*:[^)]*일보/.test(text)) return "a newspaper report";
  return null;
}

/** Hangul 8-grams, to find two copies of one speech. */
function shingles(text) {
  const hangul = text.replace(/[^가-힣]/g, "");
  const set = new Set();
  for (let i = 0; i + 8 <= hangul.length; i++) set.add(hangul.slice(i, i + 8));
  return set;
}
/** The share of the smaller text's 8-grams that the other has. */
function overlap(a, b) {
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let shared = 0;
  for (const gram of small) if (large.has(gram)) shared++;
  return small.size ? shared / small.size : 0;
}

/**
 * One president's speeches in the work, in date order: [{ record, genre }]. Throws when a listed
 * duplicate is missing or unlike the copy kept, or when two kept speeches share a third of their 8-grams.
 */
export function selectSpeeches(records, president) {
  const texts = records.filter((record) => record.catnm === "연설문");
  const byId = new Map(texts.map((record) => [record.artid, record]));
  const genreFor = (record) =>
    president === "최규하" ? "전체" : president === "윤보선" ? (/취임사/.test(record.artsubject) && record.fullDate === "1960.08.13" ? "취임사" : null) : genreOf(record);
  const chosen = texts.map((record) => ({ record, genre: genreFor(record) })).filter(({ record, genre }) => genre && !exclusionOf(record));
  const lost = texts.find((record) => INCLUDED[record.artid] && exclusionOf(record));
  if (lost) throw new Error(`${ID}: ${lost.artid} is in INCLUDED but left out: ${exclusionOf(lost)}`);
  // The copies left out must be what DUPLICATES says they are.
  for (const [dropped, kept] of Object.entries(DUPLICATES)) {
    const a = byId.get(dropped);
    const b = byId.get(String(kept));
    if (!a !== !b) throw new Error(`${ID}: duplicate pair ${dropped}/${kept}: only one of them is in the archive`);
    if (!a) continue;
    const share = overlap(shingles(htmlToText(a.artcont)), shingles(htmlToText(b.artcont)));
    if (!TRANSLATIONS.has(dropped) && share < 0.3) throw new Error(`${ID}: ${dropped} shares only ${share.toFixed(2)} of its wording with ${kept}`);
  }
  const grams = chosen.map(({ record }) => shingles(htmlToText(record.artcont)));
  for (let i = 0; i < chosen.length; i++) {
    for (let j = i + 1; j < chosen.length; j++) {
      const share = overlap(grams[i], grams[j]);
      if (share >= 0.35) throw new Error(`${ID}: ${chosen[i].record.artid} and ${chosen[j].record.artid} share ${share.toFixed(2)} of their wording (add to DUPLICATES?)`);
    }
  }
  return chosen.sort((a, b) => sortKey(a).localeCompare(sortKey(b)) || a.record.artid.localeCompare(b.record.artid));
}

/** A year-only or month-only date sorts where its genre falls in the year (3·1절 on 3.1, 광복절 on 8.15). */
function sortKey({ record, genre }) {
  const [year, month, day] = fullDateOf(record).split(".");
  const [m, d] = { "3·1절": ["03", "01"], 광복절: ["08", "15"], 신년사: ["01", "01"] }[genre] ?? ["00", "00"];
  return `${year}.${month ?? m}.${day ?? (month ? "00" : d)}`;
}

// ── HTML → text ──────────────────────────────────────────────────────────────

/** Named entities beyond scripts/lib/html.mjs's table, as the archive's bodies use them. */
const EXTRA_ENTITIES = {
  middot: "·", sdot: "⋅", sim: "∼", deg: "°", times: "×", rarr: "→", larr: "←", uarr: "↑", darr: "↓", rArr: "⇒",
  uacute: "ú", aacute: "á", iacute: "í", oacute: "ó", agrave: "à", egrave: "è", igrave: "ì", atilde: "ã",
};
/** The HTML elements in the bodies; any other '<…>' is text ('<민국의 안전>', '<임을 위한 행진곡>'). */
const TAG = /<\/?(?:p|br|div|span|font|a|b|i|u|strong|em|o:p|center|sup|sub|table|tbody|tr|td|th|ul|ol|li|h[1-6]|img|hr|meta|link|v:[a-z]+|w:[a-z]+)\b[^<>]*>/gi;
const BLOCK_TAG = /<\/?(?:p|br|div|li|tr|h[1-6]|center|table)\b[^<>]*>/gi;

/** C1 control characters: mojibake in two bodies ('뮤\x88r의 실책', '들\x86却?격양가소리도'), shown as nothing. */
const C1_CONTROLS = /[\u0080-\u009F]/g;

/**
 * A body's displayed text, one line per line the archive's page shows: <br>, <p> and <div> break
 * lines, other tags go, entities are decoded, invisible characters go and blanks collapse. Raw
 * newlines are spaces, as on the page, except in a body with no block tags at all, whose lines are its
 * raw ones.
 */
export function htmlToText(html) {
  let text = String(html ?? "")
    .replace(/<!--[\s\S]*?-->|<!\[(?:if|endif)[^\]]*\]>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/\r\n?/g, "\n");
  if (new RegExp(BLOCK_TAG.source, "i").test(text)) text = text.replace(/\n/g, " ");
  text = text.replace(BLOCK_TAG, "\n").replace(TAG, "");
  text = decodeEntities(text.replace(/&([a-z]+);/gi, (entity, name) => EXTRA_ENTITIES[name] ?? entity));
  return text
    .replace(/[\u200B\uFEFF]/g, "")
    .replace(C1_CONTROLS, "")
    .split("\n")
    .map((line) => line.replace(/[ \t\u00A0\u3000]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

// ── The speech's own lines ───────────────────────────────────────────────────

/** Letters and digits only, for comparing a line with the title. */
const bare = (text) => stripHanjaGlosses(text).replace(/[^가-힣0-9]/g, "");
/**
 * The archive's source note after 이승만's speeches, on a line of its own or after the last sentence:
 * '(『대통령이승만박사담화집』 2, 공보실, 1956)', '(金珖燮 편, 『이대통령훈화록』, 중앙문화협회, 1950)', '(『週報』, 40)'.
 */
const SOURCE_NOTE = /\s*\((?=[^()]*(?:대통령이승만박사담화집|이대통령훈화록|週報|주보|財政))[^()]*\)$/;
/** A line that is only a source note. */
const isSourceNote = (line) => SOURCE_NOTE.test(line) && !line.replace(SOURCE_NOTE, "");
/** The 週報 editor's note after one speech's last sentence: artid → the note. */
const EDITOR_NOTES = { 1310565: "(이대통령 각하의 첫 방송요지)" };
/**
 * Two records hold two of the 담화집's items, each closed by its source note, the second under its own
 * title and date. In 1310702 both are the speech, the 1952 New Year messages to the civil service and to
 * the nation: the second's title stays, as a heading, and its date goes. In 1310848 the second is another
 * statement of that day, on handicrafts, and goes. artid → the second item's title and date lines, and
 * whether it stays.
 */
const TWO_ITEMS = {
  1310702: { title: "연두사(年頭辭)", date: "(1952.1.1)", keep: true },
  1310848: { title: "일용품을 자족자급하라, 수공업 기계화에 대하여", date: "(1953.8.15)", keep: false },
};
/**
 * Two of 박근혜's speeches end on footnotes (a newspaper cited, the figures behind a sentence): the
 * notes go with their markers in the text.
 */
const FOOTNOTES = {
  1400218: { notes: 2, markers: [["보도1)", "보도"], ["제도2)", "제도"]] },
  1400332: { notes: 1, markers: [["있습니다.1)", "있습니다."]] },
};
/**
 * The title block some bodies open with, which the section label already gives: the title as the
 * text sets it ('제70주년 광복절 경축사' under the archive's '제70주년 광복절 중앙경축식'), the date
 * ('2012. 1. 2'), a post's headline that its first sentence repeats ('<임인년 새해가 밝았습니다.>').
 * artid → the lines, in order from the top, or [n, …lines] for lines below n lines that stay (a
 * slogan set over the title: SLOGANS).
 */
const TITLE_LINES = {
  1305396: ["1964년 9월 7일"],
  1314485: [1, "제73주년 3·1절(節) 기념사"],
  1314532: [1, "제14대 국회(國會) 개원식(開院式) 연설", "1992.6.29"],
  1314543: [1, "제47주년 광복절(光復節)경축사", "1992.8.15"],
  1308920: ["국회 개원 연설"],
  1310324: ["<2009년>", "대통령 신년 인사", "2009년 01월 01일"],
  1310325: ["2009 신년 국정 연설", "2009년 01월 02일"],
  1330524: ["신년국정연설", "2012. 1. 2"],
  1400002: ["제94주년 3.1절 기념식"],
  1400047: ["제68주년 광복절 경축사"],
  1400092: ["2014년도 예산안 정부 시정연설"],
  1400106: ["2014년 신년사"],
  1400123: ["제95주년 3·1절 기념사"],
  1400165: ["제69주년 광복절 경축사"],
  1400218: ["2015년도 예산안 대통령 시정연설"],
  1400253: ["제96주년 3.1절 기념사"],
  1400332: ["제70주년 광복절 경축사"],
  1400369: ["2016년도 예산안 대통령 시정연설"],
  1400391: ["2016년 신년사 영상메시지"],
  1400392: ["국군 장병 새해 영상메시지"],
  1400402: ["국정에 관한 국회 연설"],
  1400405: ["제 97주년 3.1 절 기념사"],
  1400440: ["제20대 국회 개원 연설문"],
  1400459: ["제71주년 광복절 경축사"],
  1400490: ["2017년도 예산안 대통령 시정연설"],
  1401348: ["<격변의 한 해를 보내고, 신축년 새해를 맞았습니다.>"],
  1401580: ["<임인년 새해가 밝았습니다.>"],
};

/** Slogans set over a speech, under or over its title block: they stay, as a heading line. */
const SLOGANS = {
  1314485: "소이(小異)를 버리고 대동단결(大同團結)을",
  1314532: "희망(希望)의 정치 창조(創造)의 정치",
  1314543: "선진(先進)·통일(統一)로 광복(光復)을 완성",
  1400001: "희망의 새 시대를 열겠습니다.",
  1400047: "대한민국, 위대한 여정은 계속 됩니다",
};

/** A line that looks like the speech's title ('2009 신년 국정 연설'): each must be in TITLE_LINES. */
const looksLikeTitle = (line, title) => {
  const [a, b] = [bare(line), bare(titleOf(title))];
  return line.length <= 60 && !endsSentence(line, "ko") && a.length > 0 && (a.includes(b) || (b.includes(a) && a.length >= b.length * 0.6));
};

/**
 * The speech's lines: without its title block (TITLE_LINES), without a second item's source note and
 * date or the second item itself (TWO_ITEMS), and without the archive's source note, editor's note or
 * footnotes at the end. Throws when a body opens with a title line TITLE_LINES does not list, or has a
 * source note inside that TWO_ITEMS does not. `counts` tallies what went.
 */
export function speechLines(record, counts = {}) {
  const lines = htmlToText(record.artcont).split("\n");
  const block = TITLE_LINES[record.artid];
  if (block) {
    const at = typeof block[0] === "number" ? block[0] : 0;
    const expected = block.filter((line) => typeof line === "string");
    const found = lines.splice(at, expected.length);
    // NFC only to compare: the bodies use compatibility ideographs (復 U+F966), which the text keeps.
    if (found.join("\n").normalize("NFC") !== expected.join("\n").normalize("NFC")) throw new Error(`${ID}: ${record.artid} opens with ${JSON.stringify(found)}, not ${JSON.stringify(expected)}`);
    counts.title = (counts.title ?? 0) + expected.length;
  }
  if (lines.slice(0, 3).some((line) => looksLikeTitle(line, record.artsubject))) {
    throw new Error(`${ID}: ${record.artid} opens with a title line (${JSON.stringify(lines.slice(0, 3))}): add it to TITLE_LINES`);
  }
  const slogan = SLOGANS[record.artid];
  if (slogan && lines[0].normalize("NFC") !== slogan.normalize("NFC")) throw new Error(`${ID}: ${record.artid} opens with ${JSON.stringify(lines[0])}, not its slogan`);
  const inner = lines.findIndex((line, i) => i < lines.length - 1 && isSourceNote(line));
  const two = TWO_ITEMS[record.artid];
  if ((inner >= 0) !== Boolean(two)) throw new Error(`${ID}: ${record.artid} ${two ? "has no second item" : `has a source note inside (${JSON.stringify(lines[inner])})`}: see TWO_ITEMS`);
  if (two) {
    const found = lines.slice(inner + 1, inner + 3).join("\n");
    if (found.normalize("NFC") !== `${two.title}\n${two.date}`.normalize("NFC")) throw new Error(`${ID}: ${record.artid}'s second item opens with ${JSON.stringify(found)}`);
    counts.source = (counts.source ?? 0) + 1;
    if (two.keep) {
      lines.splice(inner + 2, 1);
      lines.splice(inner, 1);
      counts.title = (counts.title ?? 0) + 1;
    } else {
      counts.items = (counts.items ?? 0) + 1;
      lines.splice(inner);
    }
  }
  const footnotes = FOOTNOTES[record.artid];
  if (footnotes) {
    const notes = lines.splice(lines.length - footnotes.notes);
    if (!notes.every((line) => /^\d\)\s/.test(line))) throw new Error(`${ID}: ${record.artid} does not end on ${footnotes.notes} footnotes`);
    lines.splice(0, lines.length, ...applyErrata(lines.join("\n"), footnotes.markers, `${ID}: ${record.artid}`).split("\n"));
    counts.footnotes = (counts.footnotes ?? 0) + footnotes.notes;
  }
  const last = lines.length - 1;
  if (SOURCE_NOTE.test(lines[last])) {
    lines[last] = lines[last].replace(SOURCE_NOTE, "");
    if (!lines[last]) lines.pop();
    counts.source = (counts.source ?? 0) + 1;
  }
  const note = EDITOR_NOTES[record.artid];
  if (note) {
    if (!lines.at(-1).endsWith(` ${note}`)) throw new Error(`${ID}: ${record.artid} does not end on ${note}`);
    lines[lines.length - 1] = lines.at(-1).slice(0, -note.length - 1);
    counts.notes = (counts.notes ?? 0) + 1;
  }
  return lines;
}

// ── Paragraphs ───────────────────────────────────────────────────────────────

/** A line that ends a sentence. */
const ENDS_SENTENCE = /[.?!…。][”’"'」』)\]〉》]*$/;
/** A line that ends a sentence or a clause (',' ';' ':'): never a heading. */
const ENDS_LINE = /[.?!…。,;:][”’"'」』)\]〉》]*$/;
/** Headings the speeches set on a line: '<외교,국방>', '【 재정운용 기조 】', '[ 새로운 도전 ]', '■ …', '- … -', '1. 인사말', 'Ⅱ. …'. */
const MARKED_HEADING = /^(?:[<〈《【\[].*[>〉》】\]]|[■□◆◇○●▶▷※].*|-\s.*\s-|(?:\d{1,2}|[IVX]{1,4}|[Ⅰ-Ⅻ]|[가나다라마바사아자차카타파하])\s*[.)]\s*\S.{0,40})$/;
/** A short line that ends like a noun ('국방', '경제부흥', '통일 정책', '1964년 9월 7일'), not like a word that runs on. */
const RUNS_ON = /[을를은는이가의에로와과도고며서면자나여써게께지만던든요까니야등및한할된될인다]$/;
/** Closing lines after 이승만's speeches: datelines ('단기 4288년 1월 1일'), signatures, '끗', '이상'. */
const CLOSING = /^(?:(?:대한민국|단기)\s*\S+\s*년.{0,30}|일월일일|(?:대한민국\s*)?대통령\s*[이리]승만\)?|[이리]승만|대한민국\s*대통령|끗|이상)$/;
const isClosing = (line) => line.length <= 40 && CLOSING.test(stripHanjaGlosses(line));

/**
 * The speech as paragraphs: [{ text, heading?, closing? }]. A line that does not end a sentence and is
 * not a heading runs on into the next line, joined with a space (the archive's hard wraps). A heading
 * is a marked line (MARKED_HEADING) or, unless most of the speech's lines break inside sentences (a
 * teleprompter's), a line of at most 20 characters that ends like a noun; it stays its own paragraph.
 * Closing lines (dateline, signature) at the end are their own paragraphs too. With `slogan`, the
 * first line is a heading whatever it looks like, and so are the lines in `headings`.
 */
export function paragraphsOf(lines, { slogan = false, headings = [] } = {}) {
  // The closing block: trailing lines that are datelines, signatures or end marks.
  let end = lines.length;
  while (end > 1 && isClosing(lines[end - 1])) end--;
  const body = lines.slice(0, end);
  const open = body.filter((line, i) => i < body.length - 1 && !ENDS_SENTENCE.test(line)).length;
  // Teleprompter-style speeches break most lines inside sentences: there, only marked lines are headings.
  const teleprompter = open > body.length * 0.3;
  const isHeading = (line) =>
    !ENDS_LINE.test(line) && line.length > 1 && (MARKED_HEADING.test(line) || (!teleprompter && line.length <= 20 && !RUNS_ON.test(line) && quotesBalanced(line)));
  const paragraphs = [];
  let current = null;
  const given = new Set(headings.map((line) => line.normalize("NFC")));
  for (const [i, line] of body.entries()) {
    if ((slogan && i === 0) || given.has(line.normalize("NFC")) || isHeading(line)) {
      if (current) paragraphs.push(current);
      paragraphs.push({ text: line, heading: true });
      current = null;
      continue;
    }
    // A wrap inside a word joins without a space: before a particle or an ending ('…보완책' / '을 취한',
    // '대의명분' / '에 입각한', '예상되' / '는 농어촌'), after a lone syllable ('역' / '사상 가장 훌륭한').
    if (current) current.text += /^[을를에는](?=\s)/.test(line) || /^[가-힣]$/.test(current.text) ? line : ` ${line}`;
    else current = { text: line };
    if (ENDS_SENTENCE.test(line)) {
      paragraphs.push(current);
      current = null;
    }
  }
  if (current) paragraphs.push(current);
  for (const line of lines.slice(end)) paragraphs.push({ text: line, closing: true });
  return paragraphs;
}

/** True when the quotation marks of `text` are paired (“” "" 「」 『』 ‘’). */
function quotesBalanced(text) {
  const count = (re) => (text.match(re) ?? []).length;
  return count(/“/g) === count(/”/g) && count(/"/g) % 2 === 0 && count(/「/g) === count(/」/g) && count(/『/g) === count(/』/g) && count(/‘/g) <= count(/’/g);
}

// ── Passages ─────────────────────────────────────────────────────────────────

/** Korean character budgets (scripts/lib/chunker.mjs's PROSE_DEFAULTS, scaled). */
const MIN = scaled(120, "ko");
const TARGET = scaled(220, "ko");
const MAX = scaled(320, "ko");
const MAX_SENTENCES = 4;
const HARD_MAX = scaled(650, "ko");
/** A passage shorter than this joins a neighbour. */
const MIN_KEEP = scaled(70, "ko");

/** A sentence-final '1.' or '1964.' (a list number or a date: '1. 민주주의를', '1964. 9. 7.') is not a sentence. */
const NUMBER_DOT = /(?:^|\s)(?:\d{1,4}|[IVX]{1,4}|[Ⅰ-Ⅻ]|[가나다라마바사아자차카타파하])\.$/;
/** Where a long sentence may be cut, best first: after a comma, after a connective ending. */
const COMMA_CUT = /,["'”’]?\s/g;
const ENDING_CUT = /(?:며|고|니|나|서|면|되|데|여|써|록|자)\s/g;

/** A particle that carries on the sentence of a quotation before it ("‘…낫다.’ 는 말까지"). */
const AFTER_QUOTE = /^(?:는|은|라는|이라는|라고|이라고|고|며|와|과|를|을|의|에|로|으로|도|란|이란)\s/;

/**
 * A paragraph's sentences, with list numbers and dates kept with what follows them, and a quotation
 * kept with the particle after it.
 */
function sentencesOf(text, splitSentences) {
  const out = [];
  for (const sentence of splitSentences(text)) {
    const previous = out.at(-1);
    if (previous && (NUMBER_DOT.test(previous) || (/[”’"'」』]$/.test(previous) && AFTER_QUOTE.test(sentence)))) out[out.length - 1] += ` ${sentence}`;
    else out.push(sentence);
  }
  return out;
}

/**
 * A sentence longer than a card, cut into the fewest pieces of at most HARD_MAX characters, as even as
 * the cut points allow: after a comma where there is one, else after a connective ending, else at a
 * space. Every character stays; the pieces are joined again with a space.
 */
export function cutSentence(sentence) {
  if (sentence.length <= HARD_MAX) return [sentence];
  const pieces = Math.ceil(sentence.length / (HARD_MAX * 0.75));
  const size = sentence.length / pieces;
  const cutsOf = (re) => [...sentence.matchAll(re)].map((m) => m.index + m[0].length - 1);
  const out = [];
  let start = 0;
  while (sentence.length - start > HARD_MAX) {
    const target = start + size;
    const within = (at) => at > start + MIN && at - start <= HARD_MAX && sentence.length - at > MIN_KEEP;
    const best = (cuts) => cuts.filter(within).sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0];
    const at = best(cutsOf(COMMA_CUT)) ?? best(cutsOf(ENDING_CUT)) ?? best(cutsOf(/\s/g));
    if (at === undefined) break;
    out.push(sentence.slice(start, at));
    start = at + 1;
  }
  out.push(sentence.slice(start));
  return out;
}

/**
 * Groups one speech's paragraphs into passages, as groupProse does (1–4 sentences, about MIN–MAX
 * characters, a paragraph boundary ends a passage once it has MIN; never ending inside a quotation
 * while it can stretch to HARD_MAX), except that nothing is ever left out: a heading opens the passage
 * of the text it heads, on its own line; closing lines end the last passage, each on its own line; a
 * sentence longer than HARD_MAX is cut at its commas (cutSentence); and a passage shorter than
 * MIN_KEEP joins a neighbour. Throws if a character went missing. Returns units { text, joinBefore }:
 * each passage after the first keeps what separated it from the one before (a line break where a
 * heading or the closing lines meet it, else a space), so a later merge of the two reads the same.
 */
export function groupSpeech(paragraphs, splitSentences) {
  const units = paragraphs.flatMap((p, para) => {
    if (p.heading || p.closing) return [{ text: p.text, para, heading: p.heading, closing: p.closing, ends: !p.heading }];
    return sentencesOf(p.text, splitSentences).flatMap((sentence) => {
      const pieces = cutSentence(sentence);
      return pieces.map((text, i) => ({ text, para, ends: i < pieces.length - 1 ? /,["'”’]?$/.test(text) : true, piece: i < pieces.length - 1 }));
    });
  });
  const joinerOf = (previous, unit) => (previous.heading || unit.heading || unit.closing ? "\n" : " ");
  const passages = [];
  let buffer = [];
  const text = (list) => list.map((u, i) => (i === 0 ? u.text : joinerOf(list[i - 1], u) + u.text)).join("");
  const flush = () => {
    if (buffer.length) passages.push(buffer);
    buffer = [];
  };
  for (const [i, unit] of units.entries()) {
    if (buffer.length) {
      const last = buffer.at(-1);
      const length = text(buffer).length;
      const next = length + 1 + unit.text.length;
      const open = !quotesBalanced(text(buffer));
      const sentences = buffer.filter((u) => !u.heading && !u.piece).length;
      const wantsBreak = (unit.para !== last.para && length >= MIN) || sentences >= MAX_SENTENCES || (next > MAX && length >= MIN_KEEP);
      if (unit.closing) {
        // Closing lines always end the speech's last passage.
      } else if (unit.heading && !last.heading && last.ends && !open) {
        // A heading opens a passage.
        flush();
      } else if (wantsBreak && last.ends && !last.heading && (!open || next > HARD_MAX)) {
        flush();
      } else if (next > HARD_MAX) {
        // Forced: carry trailing headings into the next passage, so none ends a passage.
        let carry = 0;
        while (carry < buffer.length - 1 && buffer[buffer.length - 1 - carry].heading) carry++;
        const carried = buffer.splice(buffer.length - carry, carry);
        flush();
        buffer.push(...carried);
      }
    }
    buffer.push(unit);
    // Inside a paragraph, a passage that has reached TARGET ends at a sentence's end.
    const following = units[i + 1];
    if (following && following.para === unit.para && !following.closing && unit.ends && !unit.heading && !unit.piece && text(buffer).length >= TARGET && quotesBalanced(text(buffer))) flush();
  }
  flush();
  // A short passage joins the next (a lead-in, a salutation) or, at the end, before a heading or when
  // that is too long, the one before.
  for (let i = 0; i < passages.length; i++) {
    if (passages.length < 2 || text(passages[i]).length >= MIN_KEEP) continue;
    const fits = (j) => j >= 0 && j < passages.length && text(j < i ? [...passages[j], ...passages[i]] : [...passages[i], ...passages[j]]).length <= HARD_MAX;
    const forward = fits(i + 1) && !(passages[i + 1][0].heading && !passages[i].at(-1).heading && fits(i - 1));
    const j = forward ? i + 1 : fits(i - 1) ? i - 1 : -1;
    if (j < 0) continue;
    passages.splice(Math.min(i, j), 2, j < i ? [...passages[j], ...passages[i]] : [...passages[i], ...passages[j]]);
    i = Math.min(i, j) - 1;
  }
  const out = passages.map((list, i) => ({ text: text(list), ...(i > 0 ? { joinBefore: joinerOf(passages[i - 1].at(-1), list[0]) } : {}) }));
  const squeeze = (list) => list.map((unit) => unit.text).join("").replace(/\s+/g, "");
  if (squeeze(out) !== squeeze(paragraphs)) throw new Error(`${ID}: grouping lost text near "${paragraphs[0]?.text.slice(0, 40)}"`);
  return out;
}

// ── Labels ───────────────────────────────────────────────────────────────────

/** Names a kind of speech: the end of a title that needs no subtitle. */
const GENRE_WORD = /(?:사|연설|연설문|메시지|멧세지|메세이지|교서|인사|방침|성명|담화|서신|친서|말씀|유시|훈시|식)$/;

/**
 * A speech's title for its label: the archive's, without Hanja glosses, with 3·1 written one way,
 * and without a subtitle in brackets when the title already names the speech ('제14 대통령
 * 취임사(우리 다 함께 신한국으로)' → '제14 대통령 취임사'); when only the brackets name it, they are the
 * title ('함께 뭉쳐서 자강전진 외모막자 (해방 3주년 기념사)' → '해방 3주년 기념사').
 */
export function titleOf(subject) {
  let title = stripHanjaGlosses(subject)
    .replace(/\([\u3400-\u9FFF]+$/, "")
    .replace(/ㆍ/g, "·")
    .replace(/3\s*[.·]\s*1\s*절/g, "3·1절")
    .replace(/\s+/g, " ")
    .trim();
  for (let m; (m = /^(.+?)\s*\(([^()]*(?:\([^()]*\))?[^()]*)\)$/.exec(title)); ) {
    const [, main, sub] = m;
    if (sub.length < 6) break;
    if (GENRE_WORD.test(main)) title = main;
    else if (GENRE_WORD.test(sub.replace(/\s*\([^()]*\)$/, ""))) title = sub.replace(/\s*\([^()]*\)$/, "");
    else break;
  }
  return title;
}

/**
 * The archive's dates that are wrong, for the labels and the order: most of 박근혜's records are dated a
 * day early (the inauguration on 2013.2.24, 3·1절 on 2.28, the 2017 budget speech on 2016.10.23).
 * artid → [the archive's date, the day of the speech]; the 신년사 of 2013.12.31 and 2015.12.31 keep
 * theirs, which may be the day they were released.
 */
const DATE_ERRATA = {
  1400001: ["2013.02.24", "2013.02.25"],
  1400002: ["2013.02.28", "2013.03.01"],
  1400047: ["2013.08.14", "2013.08.15"],
  1400123: ["2014.02.28", "2014.03.01"],
  1400218: ["2014.10.28", "2014.10.29"],
  1400332: ["2015.08.14", "2015.08.15"],
  1400369: ["2015.10.26", "2015.10.27"],
  1400402: ["2016.02.15", "2016.02.16"],
  1400405: ["2016.02.29", "2016.03.01"],
  1400440: ["2016.06.12", "2016.06.13"],
  1400490: ["2016.10.23", "2016.10.24"],
};
/** The archive's titles that are wrong, for the labels: artid → [the archive's word, the right one]. */
const TITLE_ERRATA = { 1307417: ["광부절", "광복절"] };

/** A record's date ("1948.07.24"), with DATE_ERRATA applied; throws when an erratum no longer applies. */
function fullDateOf({ artid, fullDate }) {
  const erratum = DATE_ERRATA[artid];
  if (!erratum) return fullDate;
  if (erratum[0] !== fullDate) throw new Error(`${ID}: ${artid} is dated ${fullDate}, not ${erratum[0]}: check DATE_ERRATA`);
  return erratum[1];
}

/** A record's title, with TITLE_ERRATA applied; throws when an erratum no longer applies. */
function subjectOf({ artid, artsubject }) {
  const erratum = TITLE_ERRATA[artid];
  if (!erratum) return artsubject;
  if (!artsubject.includes(erratum[0])) throw new Error(`${ID}: ${artid}'s title has no ${erratum[0]}: check TITLE_ERRATA`);
  return artsubject.replace(erratum[0], erratum[1]);
}

/** "1948.07.24" → "1948.7.24", "1950.04" → "1950.4". */
export const dateOf = (fullDate) => fullDate.split(".").map((part, i) => (i === 0 ? part : String(Number(part)))).join(".");

/** The section label: "<date> <title>" ("1948.7.24 대통령 취임사"). */
export const labelOf = (record) => `${dateOf(fullDateOf(record))} ${titleOf(subjectOf(record))}`;

// ── The work ─────────────────────────────────────────────────────────────────

function speechUnits(president, records, { splitSentences }) {
  const counts = {};
  const speeches = selectSpeeches(records, president);
  const labels = new Set();
  const units = speeches.flatMap(({ record }) => {
    const section = labelOf(record);
    if (labels.has(section)) throw new Error(`${ID}: two speeches of ${president} are labelled "${section}"`);
    labels.add(section);
    counts.controls = (counts.controls ?? 0) + (record.artcont.match(C1_CONTROLS) ?? []).length;
    const two = TWO_ITEMS[record.artid];
    const paragraphs = paragraphsOf(speechLines(record, counts), { slogan: Boolean(SLOGANS[record.artid]), headings: two?.keep ? [two.title] : [] });
    return groupSpeech(paragraphs, splitSentences).map((unit) => ({ section, ...unit }));
  });
  const genres = Object.entries(Object.groupBy(speeches, ({ genre }) => genre)).map(([genre, list]) => `${list.length} ${genre}`).join(", ");
  console.log(
    `${ID}: ${president}: ${speeches.length} speeches (${genres}), ${units.length} passages; left out ` +
      `${counts.title ?? 0} title lines, ${counts.source ?? 0} source notes, ${counts.notes ?? 0} editor's notes, ` +
      `${counts.footnotes ?? 0} footnotes, ${counts.items ?? 0} second items, ${counts.controls} control characters`,
  );
  return units;
}

export default {
  id: ID,
  title: "대한민국 역대 대통령 연설",
  englishTitle: "Speeches of the Presidents of the Republic of Korea",
  language: "ko",
  author: "역대 대통령",
  category: "history-documents",
  yearLabel: "1948–2024",
  description: "이승만부터 윤석열까지 역대 대통령 열세 명의 취임사와 신년사, 3·1절·광복절 기념사, 국회 연설, 그리고 최규하의 연설 전부.",
  credit: { text: "대통령기록관 연설기록, 공공누리 제3유형(출처표시·변경금지)", url: "https://www.pa.go.kr/research/contents/speech/index.jsp" },
  books: PRESIDENTS.map((president) => ({
    title: president.name,
    load: (helpers) => loadRecords(helpers, president),
    units: (records, helpers) => speechUnits(president.name, records, helpers),
  })),
};

/** Internals, for tests and debugging. */
export const internals = {
  GENRES, NOT_A_SPEECH, PARTY, INCLUDED, EXCLUDED, DUPLICATES, TITLE_LINES, SLOGANS, TWO_ITEMS, EDITOR_NOTES, FOOTNOTES, DATE_ERRATA, TITLE_ERRATA,
  CLOSING, MARKED_HEADING, sentencesOf, quotesBalanced, sortKey,
};

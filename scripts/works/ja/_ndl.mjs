// The 国立国会図書館 国会会議録検索システム API (https://kokkai.ndl.go.jp/api/) for the Japanese work
// modules (a helper, not a work: the name starts with "_").
//
// Three kinds of request, all with recordPacking=json and paged by startRecord and maximumRecords:
//   meeting_list  meetings with their speeches' order, speaker and speechID, but no text (≤ 100 a page)
//   meeting       meetings with every speech's text (≤ 10 a page)
//   speech        single speeches with their text (≤ 100 a page)
//
//   kokkaiPage(helpers, kind, params)       → one page of JSON, as the API sends it
//   kokkaiSearch(helpers, kind, params)     → every record of a search, across its pages
//   kokkaiMeeting(helpers, issueID)         → one meeting with all its speeches, pinned by its issueID
//   kokkaiSpeech(helpers, speechID)         → one speech, pinned by its speechID
//   createKokkaiFetcher(options)            → the paced fetcher they share (tests give their own clock and cache)
// Reading:
//   speechBody(record)     → the speech without its heading (○, the speaker as printed, a full-width space)
//   continuesSpeech(record) → true for the rest of a speech the chair interrupted (its heading ends in （続）)
//   speechParagraphs(text) → its paragraphs, split where the record starts a line
//
// The API's terms ask for one request at a time and a few seconds between them: every uncached
// request waits 3 s after the last one (across build processes) and is cached under
// .cache/web/ja/kokkai/, so a rebuild sends none. Speeches and meetings are named by their IDs, but
// the API serves a record's current text, which the library may correct after publishing it (its
// updateTime changes): the cache keeps a build's copy fixed, and a module that needs an exact text
// should check what it reads.

import { resolve } from "node:path";
import { WEB_CACHE_DIR, createPacedFetcher, shortHash } from "../ko/_http.mjs";

export const KOKKAI_API = "https://kokkai.ndl.go.jp/api";
/** The most records one page may hold, by kind (the API refuses more). */
export const KOKKAI_PAGE_LIMIT = { meeting_list: 100, meeting: 10, speech: 100 };
/** The array each kind's records come in. */
const RECORDS = { meeting_list: "meetingRecord", meeting: "meetingRecord", speech: "speechRecord" };

/** The pause the API's terms ask for between two requests, in ms. */
export const KOKKAI_INTERVAL = 3000;

/**
 * A paced fetcher for the API: one uncached request every KOKKAI_INTERVAL ms, never in parallel,
 * retried on HTTP 429/503 (createPacedFetcher's options pass through, so tests give their own clock
 * and cache; the time of the last request is kept beside the cache).
 */
export const createKokkaiFetcher = (options = {}) =>
  createPacedFetcher({ interval: KOKKAI_INTERVAL, stampFile: resolve(options.cacheDir ?? WEB_CACHE_DIR, "ja/kokkai/.last-request"), ...options });

/** The shared paced fetcher. */
const ndlFetch = createKokkaiFetcher();
/** The fetcher to use: helpers.ndlFetch when given (tests inject one), else the shared paced one. */
const fetcher = (helpers) => helpers?.ndlFetch ?? ndlFetch;

/** The URL of one request; the parameters keep the order given, then recordPacking. */
export const kokkaiUrl = (kind, params) => {
  if (!RECORDS[kind]) throw new Error(`kokkai: unknown kind "${kind}"`);
  return `${KOKKAI_API}/${kind}?${new URLSearchParams({ ...stringParams(params), recordPacking: "json" })}`;
};

const stringParams = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v != null && v !== "").map(([k, v]) => [k, String(v)]));

/**
 * Rejects (and so never caches) a response that is not JSON or is the API's error answer, which
 * comes as { message, details } (e.g. "検索条件が入力されていません").
 */
function validateApi(text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`kokkai API: not JSON: ${text.slice(0, 120)}`);
  }
  if (json.message || !("numberOfRecords" in json)) {
    throw new Error(`kokkai API error: ${json.message ?? "no numberOfRecords"}${json.details ? ` (${[].concat(json.details).join("; ")})` : ""}`);
  }
}

/** The cache name of one request: ja/kokkai/<kind>-<hash of the parameters>.json, or `name` when given. */
export const kokkaiCacheName = (kind, params, name) => name ?? `ja/kokkai/${kind}-${shortHash(JSON.stringify(stringParams(params)), 16)}.json`;

/**
 * One page of a request as the API sends it: { numberOfRecords, numberOfReturn, startRecord,
 * nextRecordPosition, meetingRecord | speechRecord }. `params` are the API's own (nameOfHouse,
 * nameOfMeeting, sessionFrom, from, any, speaker, issueID, speechID, startRecord, maximumRecords …).
 */
export async function kokkaiPage(helpers, kind, params, { name } = {}) {
  const max = Number(params.maximumRecords ?? 0);
  if (max > KOKKAI_PAGE_LIMIT[kind]) throw new Error(`kokkai: maximumRecords ${max} is over the ${kind} limit of ${KOKKAI_PAGE_LIMIT[kind]}`);
  return JSON.parse(await fetcher(helpers)(helpers, kokkaiUrl(kind, params), kokkaiCacheName(kind, params, name), { validate: validateApi }));
}

/**
 * Every record of a search, page by page at the kind's largest page size: the records in the
 * API's order. Throws when the pages do not add up to numberOfRecords (a record published or
 * withdrawn between two pages shifts the rest), or when there are more than `limit` (a mistyped
 * search should not download the whole archive).
 */
export async function kokkaiSearch(helpers, kind, params, { limit = 3000 } = {}) {
  const records = [];
  let start = 1;
  let total;
  for (;;) {
    const page = await kokkaiPage(helpers, kind, { ...params, startRecord: start, maximumRecords: KOKKAI_PAGE_LIMIT[kind] });
    total ??= page.numberOfRecords;
    if (total > limit) throw new Error(`kokkai: ${total} records for ${JSON.stringify(params)}, over the limit of ${limit}`);
    if (page.numberOfRecords !== total) throw new Error(`kokkai: the search changed between pages (${total} → ${page.numberOfRecords} records)`);
    records.push(...(page[RECORDS[kind]] ?? []));
    if (!page.nextRecordPosition) break;
    start = page.nextRecordPosition;
  }
  if (records.length !== total) throw new Error(`kokkai: got ${records.length} of ${total} records for ${JSON.stringify(params)}`);
  return records;
}

/** One meeting with the text of every speech, by its issueID ("121705254X00120250124": 衆議院 本会議, 2025-01-24). */
export async function kokkaiMeeting(helpers, issueID) {
  if (!/^\w{21}$/.test(issueID)) throw new Error(`kokkai: bad issueID "${issueID}"`);
  const page = await kokkaiPage(helpers, "meeting", { issueID, maximumRecords: 1 }, { name: `ja/kokkai/meeting-${issueID}.json` });
  const meeting = page.meetingRecord?.[0];
  if (page.numberOfRecords !== 1 || meeting?.issueID !== issueID) throw new Error(`kokkai: no meeting ${issueID}`);
  return meeting;
}

/** One speech by its speechID: the meeting's issueID and the speech's order ("121705254X00120250124_008"). */
export async function kokkaiSpeech(helpers, speechID) {
  if (!/^\w{21}_\d{3}$/.test(speechID)) throw new Error(`kokkai: bad speechID "${speechID}"`);
  const page = await kokkaiPage(helpers, "speech", { speechID, maximumRecords: 1 }, { name: `ja/kokkai/speech-${speechID}.json` });
  const speech = page.speechRecord?.[0];
  if (page.numberOfRecords !== 1 || speech?.speechID !== speechID) throw new Error(`kokkai: no speech ${speechID}`);
  return speech;
}

// ── Reading ──────────────────────────────────────────────────────────────────

/**
 * A post with the speaker's name in brackets, as plenary sittings and 参議院 committees print it:
 * '内閣総理大臣（安倍晋三君）', '議長（松岡駒吉君）', '委員長（山本順三君）'.
 */
const POST_AND_NAME = /[^\s（）、。]{0,20}（[^\s（）]+君）/;
/**
 * The speaker's surname and part in the meeting, as 衆議院 committees print it: '小澤委員長',
 * '岸国務大臣', '中村参考人', '田村公述人', with a letter of the given name in brackets where two
 * members share the surname: '高橋（通）政府委員'. Nothing marks where it ends, so it is taken only
 * when a space or '（続）' follows before any punctuation, which keeps it from running into the words
 * of a speech whose heading has no space after it.
 */
const SURNAME_AND_PART = /[^\s（）、。]{1,20}(?:（[^\s（）]{1,2}）[^\s（）、。]{1,20})?(?=[ \u3000]|（続）)/;
/** A member's name alone, as plenary sittings print it: '福永健司君'. */
const MEMBER_NAME = /[^\s（）、。]{1,20}?君/;

/**
 * The heading a speech record opens with: '○' (or '◯'), then the speaker as printed (POST_AND_NAME,
 * SURNAME_AND_PART or MEMBER_NAME, tried in that order), then '（続）' when the chair's interruption
 * split the speech, then usually a full-width space, which the older plenary records often leave out:
 * the first and last forms end at '君）' or '君' and so need none. (\s takes in the full-width space.)
 */
const SPEECH_HEADING = new RegExp(`^[○◯](?:${POST_AND_NAME.source}|${SURNAME_AND_PART.source}|${MEMBER_NAME.source})(?:[ \\u3000]*（続）)?[ \\u3000]*`);

/**
 * A speech's words without the heading the record opens with (SPEECH_HEADING). Takes a record or its
 * `speech` text; a text without the heading (a meeting's opening matter) is returned as it is.
 */
export function speechBody(record) {
  const text = typeof record === "string" ? record : record.speech;
  return String(text).replace(SPEECH_HEADING, "");
}

/** True when a record goes on with a speech the chair interrupted: its heading ends in '（続）', after a space or not. */
export const continuesSpeech = (record) => /^[○◯][^\s\u3000]*?[ \u3000]*（続）/.test(typeof record === "string" ? record : record.speech);

/** A line of the record that is only a rule between items of business ('————◇—————', '―――――'). */
const RULE_LINE = /^[\u2014\u2015\u2500\uFF0D\-◇◆]+$/;

/**
 * A speech's paragraphs. The record breaks a line (CRLF or LF) where the printed record starts a
 * new one, and a paragraph's first line is indented with a full-width space, so a line that opens
 * with one starts a paragraph and any other line continues the one before. Blanks at either end of a
 * line are dropped, and so are the rules the record sets between items of business (RULE_LINE), which
 * are layout, not words; nothing else is changed, so the record's notes (〔拍手〕, （拍手）) stay.
 */
export function speechParagraphs(text) {
  const paragraphs = [];
  for (const line of String(text).replace(/\r\n?/g, "\n").split("\n")) {
    const body = line.replace(/^[\u3000 \t]+/, "").replace(/[\u3000 \t]+$/, "");
    if (!body || RULE_LINE.test(body)) continue;
    const starts = /^[\u3000 ]/.test(line) || paragraphs.length === 0;
    if (starts) paragraphs.push(body);
    else paragraphs[paragraphs.length - 1] += body;
  }
  return paragraphs;
}

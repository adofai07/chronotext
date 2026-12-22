// Tests for the 国会会議録 API helper, scripts/works/ja/_ndl.mjs.
//
// Nothing here touches the network: the fetching suites give the helper a fake API, either as
// helpers.ndlFetch directly or behind the paced fetcher with a fake fetch, a fake clock and a cache in
// a temporary folder.

import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  KOKKAI_API,
  KOKKAI_INTERVAL,
  KOKKAI_PAGE_LIMIT,
  continuesSpeech,
  createKokkaiFetcher,
  kokkaiCacheName,
  kokkaiMeeting,
  kokkaiPage,
  kokkaiSearch,
  kokkaiSpeech,
  kokkaiUrl,
  speechBody,
  speechParagraphs,
} from "./_ndl.mjs";

const tmp = mkdtempSync(join(tmpdir(), "ja-ndl-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** The ideographic (full-width) space the records indent with, written out so that it cannot be lost to an editor. */
const IDEO = String.fromCharCode(0x3000);
const ISSUE = "121705254X00120250124";

function fakeResponse(status, body = "") {
  return { ok: status >= 200 && status < 300, status, headers: { get: () => null }, text: async () => body };
}

/**
 * A fake API holding `total` speech records: answers a speech or meeting_list search page by
 * startRecord and maximumRecords as the API does, and a lookup by issueID or speechID.
 */
function fakeApi(total = 0) {
  const requests = [];
  const speech = (i) => ({ speechID: `${ISSUE}_${String(i).padStart(3, "0")}`, speechOrder: i, speaker: "石破茂", speech: `○内閣総理大臣（石破茂君）${IDEO}第${i}` });
  const answer = (url) => {
    const { pathname, searchParams } = new URL(url);
    const q = Object.fromEntries(searchParams);
    requests.push({ kind: pathname.split("/").at(-1), ...q });
    if (q.issueID) {
      const meetingRecord = q.issueID === ISSUE ? [{ issueID: ISSUE, session: 217, nameOfHouse: "衆議院", nameOfMeeting: "本会議", issue: "第1号", date: "2025-01-24", speechRecord: [speech(0), speech(8)] }] : [];
      return JSON.stringify({ numberOfRecords: meetingRecord.length, numberOfReturn: meetingRecord.length, startRecord: 1, nextRecordPosition: null, meetingRecord });
    }
    if (q.speechID) {
      const speechRecord = q.speechID.startsWith(ISSUE) ? [speech(Number(q.speechID.slice(-3)))] : [];
      return JSON.stringify({ numberOfRecords: speechRecord.length, numberOfReturn: speechRecord.length, startRecord: 1, nextRecordPosition: null, speechRecord });
    }
    const start = Number(q.startRecord ?? 1);
    const max = Number(q.maximumRecords ?? 30);
    const records = Array.from({ length: Math.max(0, Math.min(max, total - start + 1)) }, (_, i) => speech(start + i));
    const next = start + records.length <= total ? start + records.length : null;
    const key = pathname.endsWith("/speech") ? "speechRecord" : "meetingRecord";
    return JSON.stringify({ numberOfRecords: total, numberOfReturn: records.length, startRecord: start, nextRecordPosition: next, [key]: records });
  };
  return { requests, answer };
}

/** helpers whose ndlFetch answers from the fake API and records each cache name it was given. */
function fakeHelpers(total) {
  const api = fakeApi(total);
  const names = [];
  const ndlFetch = async (helpers, url, name, { validate } = {}) => {
    names.push(name);
    const text = api.answer(url);
    validate?.(text);
    return text;
  };
  return { helpers: { ndlFetch }, requests: api.requests, names };
}

describe("kokkaiUrl and kokkaiCacheName", () => {
  it("asks for JSON, leaves out empty parameters and keeps the URL ASCII", () => {
    const url = kokkaiUrl("speech", { nameOfHouse: "衆議院", nameOfMeeting: "本会議", any: "施政方針", speaker: null, from: "", sessionFrom: 217 });
    expect(url.startsWith(`${KOKKAI_API}/speech?`)).toBe(true);
    expect(Object.fromEntries(new URL(url).searchParams)).toEqual({ nameOfHouse: "衆議院", nameOfMeeting: "本会議", any: "施政方針", sessionFrom: "217", recordPacking: "json" });
    expect(url).not.toMatch(/[^\x20-\x7e]/);
    expect(() => kokkaiUrl("speeches", {})).toThrow(/unknown kind "speeches"/);
  });

  it("names a request's cache entry by a hash of its parameters, the same however they are typed", () => {
    expect(kokkaiCacheName("speech", { any: "施政方針", sessionFrom: 217 })).toBe(kokkaiCacheName("speech", { any: "施政方針", sessionFrom: "217", from: null }));
    expect(kokkaiCacheName("speech", { any: "施政方針" })).toMatch(/^ja\/kokkai\/speech-[0-9a-f]{16}\.json$/);
    expect(kokkaiCacheName("speech", { any: "所信表明" })).not.toBe(kokkaiCacheName("speech", { any: "施政方針" }));
  });
});

describe("kokkaiPage", () => {
  it("refuses a page larger than the API allows", async () => {
    const { helpers } = fakeHelpers(5);
    await expect(kokkaiPage(helpers, "meeting", { maximumRecords: 11 })).rejects.toThrow(/over the meeting limit of 10/);
    expect((await kokkaiPage(helpers, "speech", { maximumRecords: 100 })).numberOfReturn).toBe(5);
  });

  it("does not cache the API's error answer", async () => {
    const cacheDir = join(tmp, "error");
    const ndlFetch = createKokkaiFetcher({ cacheDir, interval: 0, sleep: async () => {}, fetchImpl: async () => fakeResponse(200, JSON.stringify({ message: "検索条件が入力されていません" })) });
    await expect(kokkaiPage({ ndlFetch }, "speech", {}, { name: "ja/kokkai/x.json" })).rejects.toThrow(/kokkai API error: 検索条件が入力されていません/);
    expect(existsSync(join(cacheDir, "ja/kokkai/x.json"))).toBe(false);
  });
});

describe("createKokkaiFetcher", () => {
  it("waits KOKKAI_INTERVAL between uncached requests and serves repeats from the cache", async () => {
    let t = 1_000_000;
    const sleeps = [];
    const api = fakeApi(3);
    const seen = [];
    const ndlFetch = createKokkaiFetcher({
      cacheDir: join(tmp, "paced"),
      now: () => t,
      sleep: async (ms) => (sleeps.push(ms), (t += ms)),
      fetchImpl: async (url, init) => (seen.push(init.headers["User-Agent"]), fakeResponse(200, api.answer(url))),
    });
    await kokkaiPage({ ndlFetch }, "speech", { any: "一" });
    await kokkaiPage({ ndlFetch }, "speech", { any: "二" });
    await kokkaiPage({ ndlFetch }, "speech", { any: "一" });
    expect(KOKKAI_INTERVAL).toBe(3000);
    expect(sleeps).toEqual([3000]);
    expect(seen).toEqual(["chrono-text-build/1.0 (+https://github.com/adofai07/chronotext)", "chrono-text-build/1.0 (+https://github.com/adofai07/chronotext)"]);
  });
});

describe("kokkaiSearch", () => {
  it("pages through every record at the kind's largest page size", async () => {
    const { helpers, requests } = fakeHelpers(250);
    const records = await kokkaiSearch(helpers, "speech", { nameOfHouse: "衆議院" });
    expect(records.length).toBe(250);
    expect(records.at(-1).speechOrder).toBe(250);
    expect(requests.map((q) => [q.startRecord, q.maximumRecords])).toEqual([["1", "100"], ["101", "100"], ["201", "100"]]);
    const { helpers: meetings, requests: meetingRequests } = fakeHelpers(25);
    expect((await kokkaiSearch(meetings, "meeting", { nameOfHouse: "衆議院" })).length).toBe(25);
    expect(meetingRequests.map((q) => q.maximumRecords)).toEqual(["10", "10", "10"]);
    expect(KOKKAI_PAGE_LIMIT.meeting_list).toBe(100);
  });

  it("refuses a search larger than its limit and one that changes between pages", async () => {
    await expect(kokkaiSearch(fakeHelpers(250).helpers, "speech", {}, { limit: 200 })).rejects.toThrow(/250 records .* over the limit of 200/);
    let total = 150;
    const ndlFetch = async (helpers, url) => {
      const page = JSON.parse(fakeApi(total).answer(url));
      total += 1; // a record published between two pages
      return JSON.stringify(page);
    };
    await expect(kokkaiSearch({ ndlFetch }, "speech", {})).rejects.toThrow(/changed between pages \(150 → 151 records\)/);
  });

  it("finds nothing without error", async () => {
    expect(await kokkaiSearch(fakeHelpers(0).helpers, "meeting_list", { any: "該当なし" })).toEqual([]);
  });
});

describe("kokkaiMeeting and kokkaiSpeech", () => {
  it("look one record up by its ID, cached under that ID", async () => {
    const { helpers, names, requests } = fakeHelpers();
    const meeting = await kokkaiMeeting(helpers, ISSUE);
    expect(meeting).toMatchObject({ issueID: ISSUE, session: 217, issue: "第1号", date: "2025-01-24" });
    expect(meeting.speechRecord.length).toBe(2);
    const speech = await kokkaiSpeech(helpers, `${ISSUE}_008`);
    expect(speech.speechOrder).toBe(8);
    expect(names).toEqual([`ja/kokkai/meeting-${ISSUE}.json`, `ja/kokkai/speech-${ISSUE}_008.json`]);
    expect(requests.map((q) => [q.kind, q.recordPacking])).toEqual([["meeting", "json"], ["speech", "json"]]);
  });

  it("refuse a malformed ID and throw when the record is not there", async () => {
    const { helpers } = fakeHelpers();
    await expect(kokkaiMeeting(helpers, "1217")).rejects.toThrow(/bad issueID/);
    await expect(kokkaiSpeech(helpers, ISSUE)).rejects.toThrow(/bad speechID/);
    await expect(kokkaiMeeting(helpers, "121705254X00120250125")).rejects.toThrow(/no meeting 121705254X00120250125/);
    await expect(kokkaiSpeech(helpers, "121705254X00120250125_001")).rejects.toThrow(/no speech/);
  });
});

describe("speechBody and continuesSpeech", () => {
  it("drop the heading, with or without the space after it", () => {
    expect(speechBody({ speech: `○内閣総理大臣（石破茂君）${IDEO}今年は戦後八十年` })).toBe("今年は戦後八十年");
    expect(speechBody("○国務大臣（吉田茂君）先般サンフランシスコにおいて")).toBe("先般サンフランシスコにおいて");
    expect(speechBody(`○福永健司君${IDEO}国務大臣の演説に対する質疑は延期し`)).toBe("国務大臣の演説に対する質疑は延期し");
    expect(speechBody(`◯議長（額賀福志郎君）${IDEO}これより会議を開きます。`)).toBe("これより会議を開きます。");
  });

  it("drop a 衆議院 committee's heading: the surname, a letter of the given name where two share it, and the speaker's part", () => {
    const records = [
      { speaker: "小澤佐重喜", speakerPosition: null, speech: `○小澤委員長${IDEO}ただいま皆さんから委員長に御推薦いただきまして` },
      { speaker: "鍛冶良作", speakerPosition: null, speech: `○鍛冶委員${IDEO}これより会議を開きます。\r\n${IDEO}私が年長者でありますので` },
      { speaker: "岸信介", speakerPosition: "内閣総理大臣", speech: `○岸国務大臣${IDEO}外交の交渉及び条約、協定等を` },
      { speaker: "高橋通敏", speakerPosition: "外務事務官（条約局長）", speech: `○高橋（通）政府委員${IDEO}ただいまの点でございますが` },
      { speaker: "中村哲", speakerRole: "参考人", speech: `○中村参考人${IDEO}私は社会党推薦の参考人ということになっておりますが` },
      { speaker: "田村幸策", speakerRole: "公述人", speech: `○田村公述人${IDEO}お呼び出しを、受けましたのですが` },
      { speaker: "横田信夫", speakerPosition: "日本電信電話公社副総裁", speech: `○横田説明員${IDEO}お答えいたします。` },
    ];
    expect(records.map(speechBody)).toEqual([
      "ただいま皆さんから委員長に御推薦いただきまして",
      `これより会議を開きます。\r\n${IDEO}私が年長者でありますので`,
      "外交の交渉及び条約、協定等を",
      "ただいまの点でございますが",
      "私は社会党推薦の参考人ということになっておりますが",
      "お呼び出しを、受けましたのですが",
      "お答えいたします。",
    ]);
    expect(speechBody(`○山田証人${IDEO}記憶しておりません。`)).toBe("記憶しておりません。");
    expect(speechBody(`○林（修）政府委員（続）${IDEO}条約の出し方でございますが`)).toBe("条約の出し方でございますが");
    expect(continuesSpeech(`○林（修）政府委員（続）${IDEO}条約の出し方でございますが`)).toBe(true);
    expect(speechBody(`○委員長（山本順三君）${IDEO}ただいまから委員会を開会いたします。`)).toBe("ただいまから委員会を開会いたします。");
  });

  it("end a heading without its space at the 君） or 君, not at a space further on", () => {
    expect(speechBody("○議長（林讓治君）福永君の動議に御異議ありませんか。")).toBe("福永君の動議に御異議ありませんか。");
    expect(speechBody(`○議長（林讓治君）日程第一${IDEO}国家公務員法の一部を改正する法律案`)).toBe(`日程第一${IDEO}国家公務員法の一部を改正する法律案`);
    expect(speechBody(`○福永健司君国務大臣の演説に対する質疑は延期し、明日${IDEO}定刻より`)).toBe(`国務大臣の演説に対する質疑は延期し、明日${IDEO}定刻より`);
  });

  it("drop the （続） of a speech the chair interrupted, and tell such a record apart", () => {
    const rest = `○内閣総理大臣（安倍晋三君）（続）${IDEO}日本企業に`;
    expect(speechBody(rest)).toBe("日本企業に");
    expect(continuesSpeech({ speech: rest })).toBe(true);
    expect(continuesSpeech(`○内閣総理大臣（安倍晋三君）${IDEO}平成最後の施政方針演説を`)).toBe(false);
    // The 1953 財政演説 sets the space before the （続）.
    const spaced = `○国務大臣（向井忠晴君）${IDEO}（続）その改善につき`;
    expect(speechBody(spaced)).toBe("その改善につき");
    expect(continuesSpeech(spaced)).toBe(true);
    expect(continuesSpeech(`○鍛冶委員${IDEO}これより会議を開きます。（続）`)).toBe(false);
  });

  it("leave a meeting's opening matter as it is", () => {
    expect(speechBody("令和七年一月二十四日（金曜日）")).toBe("令和七年一月二十四日（金曜日）");
  });
});

describe("speechParagraphs", () => {
  it("starts a paragraph at each indented line and drops the rules between items of business", () => {
    const text = [`今年は戦後八十年。`, `${IDEO}昭和の元号に`, `続く行。（拍手）`, `${IDEO}${IDEO}${IDEO}${IDEO}${IDEO}―――――――――――――`, `${IDEO}${IDEO}${IDEO}${IDEO}${IDEO}————◇—————`, ""].join("\r\n");
    expect(speechParagraphs(text)).toEqual(["今年は戦後八十年。", "昭和の元号に続く行。（拍手）"]);
  });

  it("keeps the record's notes", () => {
    expect(speechParagraphs(`${IDEO}${IDEO}${IDEO}${IDEO}〔内閣総理大臣石破茂君登壇〕`)).toEqual(["〔内閣総理大臣石破茂君登壇〕"]);
  });
});

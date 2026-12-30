// Tests for the shared Korean helpers in scripts/works/ko/_*.mjs.
//
// Everything that would touch the network gets a fake fetcher. The "real sources" suites read only
// from .cache/web (they never download): they are skipped when the cache is missing, e.g. on a fresh
// clone, and run against the pinned Wikisource revisions and OKHC slices once a build has cached them.

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { groupProse } from "../../lib/chunker.mjs";
import { scaled } from "../../lib/languages.mjs";
import { GAP, alignChars, buildVocab, coreToken, foldChar, rejoinWraps, respaceFromTwin, wrapDecision, wrapWidth } from "./_align.mjs";
import { USER_AGENT, cachePath, createPacedFetcher, fetchRange, retryAfterMs, shortHash } from "./_http.mjs";
import {
  BREAK,
  afterHanja,
  angleQuotes,
  applyErrata,
  dropLines,
  groupSceneUnits,
  groupScenes,
  hanjaReadingPairs,
  isBreak,
  keepPlayable,
  malformedOldHangul,
  normalizeKo,
  splitScenes,
  stripHanjaGlosses,
  unplayable,
} from "./_ko-text.mjs";
import { OKHC_RANGES, OKHC_URL, normalizeBody, okhcLocate, okhcNumber, okhcRecords, okhcScan, okhcSliceName, okhcVerifyFile, parseRecord } from "./_okhc.mjs";
import {
  cleanWikitext,
  extractTransclusion,
  joinPages,
  normalizeTitle,
  paragraphs,
  splitHeadings,
  templateName,
  templateParams,
  wsBatch,
  wsBatchCacheNames,
  wsGet,
  wsPages,
  wsParse,
  wsRaw,
  wsSubpages,
} from "./_wikisource.mjs";

// scripts/build-books.mjs loads every scripts/works/<language>/*.mjs whose name does not start with
// "_" as a work module, and vitest cannot be imported outside its runner. So this file exports no
// works, and outside vitest its test functions do nothing.
export default [];
const inert = {
  afterAll: () => {},
  beforeAll: () => {},
  describe: Object.assign(() => {}, { skipIf: () => () => {} }),
  expect: () => {},
  it: Object.assign(() => {}, { each: () => () => {} }),
};
const { afterAll, beforeAll, describe, expect, it } = process.env.VITEST ? await import("vitest") : inert;

const tmp = process.env.VITEST ? mkdtempSync(join(tmpdir(), "ko-helpers-")) : tmpdir();
afterAll(() => rmSync(tmp, { recursive: true, force: true }));
const noSleep = async () => {};
const nonBlank = (s) => s.replace(/\s/g, "");

// ── _ko-text ─────────────────────────────────────────────────────────────────

describe("normalizeKo", () => {
  it("composes to NFC, never NFKC", () => {
    expect(normalizeKo("가")).toBe("가");
    expect(normalizeKo("豈")).toBe("豈"); // compatibility ideograph → unified
    expect(normalizeKo("ᄊᆞ인")).toContain("ᆞ"); // arae-a is kept
    expect(normalizeKo("Ａ１")).toBe("Ａ１"); // NFKC would make this "A1"
  });
  it("cleans BOM, zero-width spaces, line ends and wide blanks", () => {
    expect(normalizeKo("﻿가​나\r\n다\r라　마 바")).toBe("가나\n다라 마 바");
  });
  it("folds full-width ! and ?, dash artefacts and ㆍ", () => {
    expect(normalizeKo("뭐？ 아！")).toBe("뭐? 아!");
    expect(normalizeKo("솔도 도미도―--- 어서 오게―- 끝――-")).toBe("솔도 도미도―― 어서 오게―― 끝――");
    expect(normalizeKo("조각글ㆍ1")).toBe("조각글·1");
    expect(normalizeKo("조각글ㆍ1", { middleDot: false })).toBe("조각글ㆍ1");
    expect(normalizeKo("―-", { dashes: false })).toBe("―-");
  });
  it("reads a lone ㅡ as a dash only when asked", () => {
    expect(normalizeKo("말인가ㅡ텅스텐")).toBe("말인가ㅡ텅스텐");
    expect(normalizeKo("말인가ㅡ텅스텐 ㄱㅡ", { jamoDash: true })).toBe("말인가―텅스텐 ㄱㅡ");
  });
});

describe("Hanja glosses", () => {
  it("strips all-Hanja glosses after Hangul", () => {
    expect(stripHanjaGlosses("쌍두취 행진곡(雙頭鷲行進曲)이 울렸다")).toBe("쌍두취 행진곡이 울렸다");
    expect(stripHanjaGlosses("진심 갈력(盡心竭力)하던 것")).toBe("진심 갈력하던 것");
    expect(stripHanjaGlosses("포석정 (鮑石亭)에서")).toBe("포석정에서");
    expect(stripHanjaGlosses("황룡사（皇龍寺）")).toBe("황룡사");
    expect(stripHanjaGlosses("상하(上·下)")).toBe("상하");
    expect(stripHanjaGlosses("낫〔鎌〕과 들판〔平野〕")).toBe("낫과 들판");
    expect(stripHanjaGlosses("궐련[卷煙]을")).toBe("궐련을");
    expect(stripHanjaGlosses("궐련[卷煙]을", { square: false })).toBe("궐련[卷煙]을");
  });
  it("keeps asides, marks and bare Hanja", () => {
    for (const keep of ["(이제부터는 고려 왕 왕건을 가리킨다)", "……(三行略)……", "도다나(戶 :찬장)", "德不孤 必有隣", "吳와 그는", "(一九二六年五月十日~)"]) {
      expect(stripHanjaGlosses(keep)).toBe(keep);
    }
  });
  it("turns 漢字[한글] into the reading", () => {
    expect(hanjaReadingPairs("電車[전차]가 喜劇[희극]을 낳어")).toBe("전차가 희극을 낳어");
    expect(hanjaReadingPairs("生[생]의 伴侶[반여]")).toBe("생의 반여");
    expect(hanjaReadingPairs("櫻 [앵]과 氏［씨］")).toBe("앵과 씨");
    expect(hanjaReadingPairs("日比谷[ 일 비곡]")).toBe("일 비곡");
    expect(hanjaReadingPairs("궐련[卷煙]")).toBe("궐련[卷煙]");
  });
});

describe("applyErrata and dropLines", () => {
  it("applies exact, counted replacements in order", () => {
    const text = "여?는 줄 여?는 줄 여?는 줄. 일뽢 왔다.";
    expect(applyErrata(text, [["여?는", "여깄는", 3], ["일뽢", "일쯕"]])).toBe("여깄는 줄 여깄는 줄 여깄는 줄. 일쯕 왔다.");
    expect(applyErrata("a b c", [["b ", ""], ["a c", "ac"]])).toBe("ac");
  });
  it("throws on drift: missing, too many, bad entries", () => {
    expect(() => applyErrata("가나", [["다", "라"]], "sangnoksu")).toThrow(/sangnoksu: "다" found 0 time/);
    expect(() => applyErrata("가가", [["가", "나"]])).toThrow(/found 2 time\(s\), expected 1/);
    expect(() => applyErrata("가", [["", "나"]])).toThrow(/bad entry/);
  });
  it("drops whole lines by exact text or RegExp, strictly", () => {
    const text = "희생화\n본문 첫 줄\n출전: 개벽\n(끝)";
    expect(dropLines(text, ["희생화", /^출전:/, "(끝)"])).toBe("본문 첫 줄");
    expect(() => dropLines(text, ["없는 줄"])).toThrow(/no line matched 없는 줄/);
    expect(dropLines(text, ["없는 줄"], { strict: false })).toBe(text);
  });
});

describe("angleQuotes", () => {
  it("turns ASCII inner-speech brackets into 〈〉 and doubled ones into 《》", () => {
    expect(angleQuotes("<오늘은 쓸까? 왕건을 찌를까?>")).toBe("〈오늘은 쓸까? 왕건을 찌를까?〉");
    expect(angleQuotes("<한 줄\n넘는 말>")).toBe("〈한 줄\n넘는 말〉");
    expect(angleQuotes("<<동아일보>>에")).toBe("《동아일보》에");
  });
});

describe("unplayable", () => {
  const cases = [
    ["찾을 길이 었다", "private-use character"],
    ["깨진 � 글자", "replacement character"],
    [`앞${BREAK}뒤`, "control character"],
    ["풍금 소릴 들으시구 여?는 줄 아셨군요?", "lost syllable (?)"],
    ["그 ?볕에서 죽두룩", "lost syllable (?)"],
    ["해쓱해서?오빠!?하고", "lost syllable (?)"],
    ["샤오꽈(小?), 다시", "unreadable Hanja (?)"],
    ["수리재(□述嶺)에", "placeholder □"],
    ["경훈(景〇)이", "placeholder 〇"],
    ["ㅓ떤 사람", "stray jamo"],
    ["윤음(綸音)ㄹ 내리고", "stray jamo"],
    ["찾아오는 친ㄱ도 없고", "stray jamo"],
    ["외삼촌 ᄊᆞ인 기분", "conjoining jamo (Old Hangul)"],
    ["그가 {자본론}을 읽었다", "markup"],
    ["[[겅성드뭇하다|겅성드뭇한]] 석산", "markup"],
    ["<span>본문</span>", "markup"],
    ["'''굵게'''", "markup"],
    ["&nbsp;들여쓰기", "markup"],
  ];
  it.each(cases)("flags %j", (text, reason) => expect(unplayable(text)).toBe(reason));

  const fine = [
    "이 흙이 누구의 것이냐?고.",
    "「왜 그러니 ? 」 하고 물었다.",
    "몸채는 ㄱ자로 꺾였다. ㄷ자형 집이다.",
    "그럴 테―ㄴ데. 여편네 ─ ㄴ가? 무―ㄹ ㅅ !",
    "신문사 뒤ㅅ문ㅅ간에 牧草ㅅ내가",
    "一九四〇年 가을",
    "〈검은돌〉 집에서, 《동아일보》에 실린 글",
    "○○일보사에서 주최하는",
  ];
  it.each(fine)("keeps %j", (text) => expect(unplayable(text)).toBe(false));

  it("takes per-work exceptions", () => {
    expect(unplayable(" '가'자에 ㄱ허면 '각' 허구.")).toBe("stray jamo");
    expect(unplayable(" '가'자에 ㄱ허면 '각' 허구.", { allowJamo: "ㄱㄴ" })).toBe(false);
    expect(unplayable("그것은 ㄱㄴ과 ㅏㅑㅓㅕ를 수로", { allowJamo: /ㄱㄴ과 ㅏㅑㅓㅕ/g })).toBe(false);
    expect(unplayable("뒤ㅅ문", { saiSiot: false })).toBe("stray jamo");
    expect(unplayable("술을먹었는가?그는", { questionMarks: false })).toBe(false);
    expect(unplayable({ text: "여?는" })).toBe("lost syllable (?)");
    expect(unplayable("&#x2263D;는")).toBe("markup"); // a hexadecimal entity too
  });
  it("allows compatibility jamo right after a Hanja, as the 15th-century texts write particles (afterHanja)", () => {
    const old = (text, allowJamo) => unplayable(text, { oldHangul: true, allowJamo });
    const particles = afterHanja("ㄱㄷㄹㅅㅣㆆㅿ");
    for (const text of ["四祖ㅣ 便安히", "先考ㆆ ᄠᅳᆮ", "狄人ㅅ 서리예", "英主ㅿ 알시니"]) {
      expect(old(text), text).toBe("stray jamo");
      expect(old(text, particles), text).toBe(false);
    }
    // The same jamo after a Hangul syllable, or jamo not listed, are still stray.
    expect(old("한ㅣ 나라", particles)).toBe("stray jamo");
    expect(old("四祖ㅏ", particles)).toBe("stray jamo");
    expect(old("四祖ㅣ ㆍ", particles)).toBe("stray jamo");
    // allowJamo may combine rules.
    expect(old("四祖ㅣ ㆍ", [particles, "ㆍ"])).toBe(false);
    expect(() => afterHanja("a")).toThrow(/not compatibility jamo/);
  });
  it("accepts whole Old Hangul syllables only when the work opts in", () => {
    const old = (text) => unplayable(text, { oldHangul: true });
    const fine = [
      "외삼촌 ᄊᆞ인 기분", // L V T
      "ᄆᆞᄋᆞᆷ과 ᄯᅳᆮ", // several syllables in a run, mixed with modern ones
      "ᄒᆞᆫ〮 나라", // a tone mark after a syllable
      "가〯 나ᇫ".normalize("NFC"), // a modern syllable with a tone mark, and with an old final (NFC keeps 나 + ᇫ)
      "ꥸᅡ ᄀힰ 가ퟋ", // Jamo Extended-A and -B
      "ᄀ가", // L+ V+ as Unicode allows
      "외〮外또ᇢ〯道ᅟᅵᆫᄃᆞᆯ〮", // the choseong filler opening a syllable with no initial (월인천강지곡 其99)
      "ᅟᅮᆫ ᅟᅥᆸ ᅟᅡ", // with or without a final
    ];
    for (const text of fine) {
      expect(old(text), text).toBe(false);
      expect(unplayable(text), text).toBe(/[ᄀ-ᇿꥠ-꥿ힰ-퟿]/.test(text) ? "conjoining jamo (Old Hangul)" : false);
    }
    const bad = [
      ["ᄒ 나라", "malformed Old Hangul"], // a lead with no vowel
      ["ᆞᆫ 나라", "malformed Old Hangul"], // a vowel with no lead
      ["가ᄀ", "malformed Old Hangul"], // a lead left after a syllable
      ["ᆫ다", "malformed Old Hangul"], // a stray final
      ["ᅟ 소리", "malformed Old Hangul"], // a choseong filler that opens no syllable
      ["ᄀᅠ", "malformed Old Hangul"], // the jungseong filler is not a vowel
      ["ᅟᅠᆫ", "malformed Old Hangul"], // nor after the choseong filler
      ["ᅵᆫᄃᆞᆯ", "malformed Old Hangul"], // a syllable with no initial needs the filler
      ["〮 나라", "malformed Old Hangul"], // a tone mark with no syllable
      ["ᄒᆞᆫ〮〮", "malformed Old Hangul"], // two tone marks
      ["꥽ᅡ", "malformed Old Hangul"], // an unassigned code point in the jamo blocks
      ["ㅎㆍㄴ 나라", "stray jamo"], // compatibility jamo, ㆍ included
      ["ᄒᆞᆫㆍ", "stray jamo"],
      ["ᄒᆞᆫ □", "placeholder □"],
      ["ᄒᆞ", "private-use character"], // a syllable in a font's private-use slot
    ];
    for (const [text, reason] of bad) expect(old(text), text).toBe(reason);
    expect(unplayable("ᄒᆞᆫ·나라", { oldHangul: true })).toBe(false);
    expect(malformedOldHangul("ᄒᆞᆫ 나라 ᄒ")).toBe("ᄒ");
    expect(malformedOldHangul("한 나라")).toBeNull();
  });
  it("keepPlayable filters and reports", () => {
    const dropped = [];
    const kept = keepPlayable([{ text: "좋은 문장." }, { text: "여?는 줄" }, "ㅓ떤"], { onDrop: (u, r) => dropped.push(r) });
    expect(kept).toEqual([{ text: "좋은 문장." }]);
    expect(dropped).toEqual(["lost syllable (?)", "stray jamo"]);
  });
  it("keepPlayable passes the widest seam of a gap on to the unit after it, in the same section", () => {
    const unit = (text, joinBefore, section = "1") => ({ section, text, ...(joinBefore ? { joinBefore } : {}) });
    const units = [unit("노래를 부른다."), unit("여?는 노래\n둘째 줄", "\n"), unit("그는 웃었다.", " "), unit("여?는 줄", " "), unit("다음 장.", " ", "2")];
    expect(keepPlayable(units)).toEqual([unit("노래를 부른다."), unit("그는 웃었다.", "\n"), unit("다음 장.", " ", "2")]);
  });
  it("keepPlayable passes a hard break on to the unit after the gap, in the same section", () => {
    const unit = (text, breakBefore, section = "1") => ({ section, text, ...(breakBefore ? { breakBefore } : {}) });
    const units = [unit("앞 장면."), unit("여?는 줄", true), unit("뒤 장면.", false), unit("여?는 줄", true, "1"), unit("다음 장.", false, "2")];
    expect(keepPlayable(units)).toEqual([unit("앞 장면."), unit("뒤 장면.", true), unit("다음 장.", false, "2")]);
  });
});

describe("scenes", () => {
  it("splits paragraphs at BREAK and drops empty scenes", () => {
    expect(splitScenes([BREAK, "a", "b", BREAK, BREAK, "c", BREAK])).toEqual([["a", "b"], ["c"]]);
    expect(isBreak(BREAK)).toBe(true);
  });
  it("groups each scene separately with one quote style", () => {
    const calls = [];
    const fake = (paras, options) => {
      calls.push({ paras, options });
      return [paras.join(" ")];
    };
    expect(groupScenes(fake, ["『가자.』", BREAK, "나는 갔다."], { min: 1 })).toEqual(["『가자.』", "나는 갔다."]);
    expect(calls.map((c) => c.options.quoteStyle)).toEqual(["whiteCorner", "whiteCorner"]);
    expect(calls[0].options.min).toBe(1);
  });
  it("opens each scene after the first after a hard break, which no merge crosses", () => {
    const fake = (paras) => paras.map((p) => p);
    expect(groupSceneUnits(fake, [BREAK, "가.", "나.", BREAK, BREAK, "다.", BREAK, "라."])).toEqual([
      { text: "가." },
      { text: "나." },
      { text: "다.", breakBefore: true },
      { text: "라.", breakBefore: true },
    ]);
    expect(groupScenes(fake, ["가.", BREAK, "다."])).toEqual(["가.", "다."]);
  });
  it("never lets a passage span a break with the real groupProse", () => {
    const sentence = (n) => `이것은 ${n}번째 문장으로 장면 안에서 계속 이어지는 이야기의 한 부분이다.`;
    const scene1 = [sentence(1), sentence(2), sentence(3)];
    const scene2 = [sentence(4), sentence(5)];
    const passages = groupScenes((p, o) => groupProse(p, { lang: "ko", ...o }), [...scene1, BREAK, ...scene2]);
    expect(passages.some((p) => p.includes("3번째") && p.includes("4번째"))).toBe(false);
    expect(passages.join(" ")).toBe([...scene1, ...scene2].join(" "));
  });
});

// ── _http ────────────────────────────────────────────────────────────────────

function fakeResponse(status, body = "", headers = {}) {
  return { ok: status >= 200 && status < 300, status, headers: { get: (k) => headers[k.toLowerCase()] ?? null }, text: async () => body };
}

function fakeClock() {
  let t = 1_000_000;
  const sleeps = [];
  return { now: () => t, sleep: async (ms) => (sleeps.push(ms), (t += ms)), sleeps, advance: (ms) => (t += ms) };
}

describe("retryAfterMs", () => {
  it("reads seconds and HTTP dates", () => {
    expect(retryAfterMs("5")).toBe(5000);
    expect(retryAfterMs("1.5")).toBe(1500);
    expect(retryAfterMs(new Date(10_000).toUTCString(), 4_000)).toBe(6000);
    expect(retryAfterMs("soon")).toBe(null);
    expect(retryAfterMs(null)).toBe(null);
  });
});

describe("createPacedFetcher", () => {
  const make = (fetchImpl, clock, extra = {}) =>
    createPacedFetcher({ cacheDir: join(tmp, `pace-${Math.random()}`), fetchImpl, sleep: clock.sleep, now: clock.now, ...extra });

  it("caches, sends the build's User-Agent and spaces uncached requests", async () => {
    const clock = fakeClock();
    const seen = [];
    const get = make(async (url, init) => (seen.push([url, init.headers["User-Agent"]]), fakeResponse(200, `body of ${url}`)), clock);
    expect(await get(undefined, "https://x/a", "ko/a.txt")).toBe("body of https://x/a");
    expect(await get(undefined, "https://x/a", "ko/a.txt")).toBe("body of https://x/a"); // cached
    clock.advance(500);
    await get(undefined, "https://x/b", "ko/b.txt");
    expect(seen).toEqual([["https://x/a", USER_AGENT], ["https://x/b", USER_AGENT]]);
    expect(clock.sleeps).toEqual([1000]); // 1.5 s after the first request, 0.5 s had passed
  });

  it("refetches when the build refreshes", async () => {
    const clock = fakeClock();
    let n = 0;
    const get = make(async () => fakeResponse(200, `v${++n}`), clock);
    expect(await get({}, "https://x", "ko/r.txt")).toBe("v1");
    expect(await get({ refresh: true }, "https://x", "ko/r.txt")).toBe("v2");
    expect(await get({}, "https://x", "ko/r.txt")).toBe("v2");
  });

  it("retries 429 honouring Retry-After, then gives up after 3 retries", async () => {
    const clock = fakeClock();
    const replies = [fakeResponse(429, "", { "retry-after": "7" }), fakeResponse(503), fakeResponse(200, "ok")];
    const get = make(async () => replies.shift(), clock, { interval: 0 });
    expect(await get(undefined, "https://x", "ko/429.txt")).toBe("ok");
    expect(clock.sleeps).toEqual([7000, 4000]); // Retry-After, then the backoff for attempt 2

    const always = make(async () => fakeResponse(429, "", { "retry-after": "1" }), fakeClock(), { interval: 0 });
    await expect(always(undefined, "https://x", "ko/never.txt")).rejects.toThrow(/HTTP 429/);
  });

  it("refuses an over-long Retry-After, fails fast on other errors and never caches failures", async () => {
    const clock = fakeClock();
    const long = make(async () => fakeResponse(429, "", { "retry-after": "3600" }), clock, { interval: 0 });
    await expect(long(undefined, "https://x", "ko/long.txt")).rejects.toThrow(/Retry-After 3600 s/);
    let calls = 0;
    const cacheDir = join(tmp, "fail");
    const missing = createPacedFetcher({ cacheDir, fetchImpl: async () => (calls++, fakeResponse(404)), sleep: noSleep, interval: 0 });
    await expect(missing(undefined, "https://x", "ko/404.txt")).rejects.toThrow(/HTTP 404/);
    expect(calls).toBe(1);
    expect(existsSync(join(cacheDir, "ko/404.txt"))).toBe(false);
  });

  it("does not cache a response that fails validation", async () => {
    const cacheDir = join(tmp, "validate");
    const get = createPacedFetcher({ cacheDir, fetchImpl: async () => fakeResponse(200, '{"error":{}}'), sleep: noSleep, interval: 0 });
    const validate = (text) => {
      if (JSON.parse(text).error) throw new Error("api error");
    };
    await expect(get(undefined, "https://x", "ko/v.json", { validate })).rejects.toThrow(/api error/);
    expect(existsSync(join(cacheDir, "ko/v.json"))).toBe(false);
  });

  it("retries network errors", async () => {
    let n = 0;
    const get = createPacedFetcher({ cacheDir: join(tmp, "net"), sleep: noSleep, interval: 0, fetchImpl: async () => (++n < 3 ? Promise.reject(new Error("ECONNRESET")) : fakeResponse(200, "late")) });
    expect(await get(undefined, "https://x", "ko/n.txt")).toBe("late");
  });
});

describe("fetchRange", () => {
  it("sends a Range header and checks the length", async () => {
    let headers;
    const helpers = { fetchBytes: async (url, name, opts) => ((headers = opts.headers), Buffer.from("abcde")) };
    expect((await fetchRange(helpers, "https://x", "ko/r.bin", 10, 14)).toString()).toBe("abcde");
    expect(headers).toEqual({ Range: "bytes=10-14" });
  });
  it("throws and drops the cache entry when a server ignores Range", async () => {
    const cacheDir = join(tmp, "range");
    const file = cachePath("ko/whole.bin", cacheDir);
    const helpers = {
      // Like the build's fetchBytes: caches whatever came back with HTTP 200.
      fetchBytes: async () => {
        mkdirSync(join(cacheDir, "ko"), { recursive: true });
        writeFileSync(file, "whole file");
        return Buffer.from("whole file");
      },
    };
    await expect(fetchRange(helpers, "https://x", "ko/whole.bin", 0, 3, { cacheDir })).rejects.toThrow(/got 10 bytes, expected 4/);
    expect(existsSync(file)).toBe(false);
  });
});

// ── _okhc ────────────────────────────────────────────────────────────────────

/** One JSONL line for `id`, padded to exactly `size` bytes including its "\n". */
function recordLine(id, body, size, extra = {}) {
  const base = { id: `gongu:${id}`, url: "u", year: 1924, text: body.replace(/\r/g, "").replace(/^ /gm, ""), content: { body, title: "제목" }, metadata: { author: "작가" }, ...extra };
  const bare = Buffer.byteLength(JSON.stringify({ ...base, pad: "" })) + 1;
  if (size < bare) throw new Error("size too small");
  return `${JSON.stringify({ ...base, pad: "x".repeat(size - bare) })}\n`;
}

describe("OKHC records", () => {
  it("normalises ids, names and bodies", () => {
    expect(okhcNumber("gongu:9002094")).toBe(9002094);
    expect(okhcNumber(9002094)).toBe(9002094);
    expect(() => okhcNumber("x")).toThrow(/bad id/);
    expect(okhcSliceName(9002094)).toBe(`ko/okhc/9002094-${OKHC_RANGES[9002094][0]}-${OKHC_RANGES[9002094][1]}.jsonl`);
    expect(() => okhcSliceName(1)).toThrow(/not in OKHC_RANGES/);
    expect(normalizeBody("﻿제목\r\n\r\n 본문\r\r\n끝")).toBe("제목\n\n 본문\n끝");
    const r = parseRecord(recordLine(9002094, "제목\r\n 본문", 200).trimEnd());
    expect(r).toMatchObject({ id: "gongu:9002094", n: 9002094, title: "제목", author: "작가", year: 1924, body: "제목\n 본문" });
  });

  it("fetches each record's range, verifies it and keeps the order given", async () => {
    const cacheDir = join(tmp, "okhc");
    const ids = [9002094, "gongu:9000404"];
    const requested = [];
    const helpers = {
      fetchBytes: async (url, name, { headers }) => {
        requested.push([url, name, headers.Range]);
        const n = Number(/okhc\/(\d+)-/.exec(name)[1]);
        const [s, e] = OKHC_RANGES[n];
        return Buffer.from(recordLine(n, `본문 ${n}`, e - s + 1));
      },
    };
    const records = await okhcRecords(helpers, ids, { cacheDir });
    expect([...records.keys()]).toEqual(ids);
    expect(records.get("gongu:9000404").body).toBe("본문 9000404");
    expect(requested[0]).toEqual([OKHC_URL, okhcSliceName(9002094), `bytes=${OKHC_RANGES[9002094][0]}-${OKHC_RANGES[9002094][1]}`]);
  });

  it("rejects a slice holding the wrong record, a cut line or an unknown id", async () => {
    const [s, e] = OKHC_RANGES[9002094];
    const size = e - s + 1;
    const wrongId = { fetchBytes: async () => Buffer.from(recordLine(9002095, "x", size)) };
    await expect(okhcRecords(wrongId, [9002094], { cacheDir: join(tmp, "o1") })).rejects.toThrow(/hold gongu:9002095/);
    const noNewline = { fetchBytes: async () => Buffer.from(recordLine(9002094, "x", size).replace(/\n$/, " ")) };
    await expect(okhcRecords(noNewline, [9002094], { cacheDir: join(tmp, "o2") })).rejects.toThrow(/not one whole line/);
    await expect(okhcRecords({}, [123], { cacheDir: join(tmp, "o3") })).rejects.toThrow(/no byte range/);
  });

  it("scans and locates records in a full file", () => {
    const file = join(tmp, "mini.jsonl");
    const lines = [recordLine(1, "가", 300), recordLine(2, "나", 350), recordLine(3, "다", 320)];
    writeFileSync(file, lines.join(""));
    const ranges = okhcLocate(file, [3, "gongu:1"]);
    expect(ranges).toEqual({ 1: [0, 299], 3: [650, 969] });
    const bytes = readFileSync(file).subarray(650, 970).toString();
    expect(JSON.parse(bytes).id).toBe("gongu:3");
    expect(okhcScan(file, (r) => r.body === "나").map((h) => h.n)).toEqual([2]);
    expect(okhcVerifyFile(file)).toMatchObject({ size: 970, ok: false });
  });
});

// ── _wikisource: cleaning ────────────────────────────────────────────────────

const HEADER = `{{머리말
|제목 = [[상록수]]
|지은이 = [[저자:심훈|심훈]]
|부제 = 제10장
|설명 = 1935년 《동아일보》 연재. {{위키백과 인용|상록수 (소설)}} [[w:심훈|심훈]]
}}
__NOTOC__`;

describe("templates", () => {
  it("normalises template names", () => {
    expect(templateName(" 틀:PD-old-70 ")).toBe("pd-old-70");
    expect(templateName("Template:문단_그림")).toBe("문단 그림");
  });
  it("reads the parameters of a nested header", () => {
    const p = templateParams(`${HEADER}\n본문`, "머리말");
    expect(p.부제).toBe("제10장");
    expect(p.제목).toBe("[[상록수]]");
    expect(p.설명).toContain("{{위키백과 인용|상록수 (소설)}}");
    expect(templateParams("본문", "머리말")).toBe(null);
  });
});

describe("cleanWikitext", () => {
  it("removes page furniture and keeps the text", () => {
    const text = `${HEADER}

첫 문단이 여기 있다.
줄이 바뀌어도 같은 문단이다.<ref>편집자 주</ref>

둘째 문단.<ref name="a"/> [[분류:소설]] {{PD-old-50}}
{{꼬리말|이전=[[a]]}}
<!-- 주석 -->
== 라이선스 ==
{{PD-old-70}}
이 저작물은 퍼블릭 도메인입니다.`;
    expect(cleanWikitext(text)).toBe("첫 문단이 여기 있다.\n줄이 바뀌어도 같은 문단이다.\n\n둘째 문단.");
  });

  it("cuts at every kind of tail heading", () => {
    for (const tail of ["== 라이선스 ==", "= 라이센스 =", "==저작권==", "== 주석 ==", "== 각주 ==", "= 주해 =", "==바깥 고리==", "== 참고 =="]) {
      expect(cleanWikitext(`본문.\n${tail}\n꼬리`)).toBe("본문.");
    }
    expect(cleanWikitext("본문.\n== 1 ==\n둘째", { tail: true })).toBe("본문.\n== 1 ==\n둘째");
  });

  it("unwraps links and display templates", () => {
    expect(cleanWikitext("[[저자:심훈|심훈]]과 [[상록수]], [[w:서울|서울]], [[파일:a.jpg|thumb|[[b]] 그림]]끝 [https://x.org 링크] [https://y.org]")).toBe("심훈과 상록수, 서울, 끝 링크");
    expect(cleanWikitext("{{드러냄표|이것|sesame}}은 {{larger|큰}} {{c|가운데}} {{right|─ 동급생 안명환}} {{더더크게|1}}")).toBe("이것은 큰 가운데 ─ 동급생 안명환 1");
    expect(cleanWikitext("{{sic|틀린|맞는}}")).toBe("틀린");
    expect(cleanWikitext("{{sic|틀린|맞는}}", { sic: "corrected" })).toBe("맞는");
    expect(cleanWikitext("밤의 延長이옵기에{{긴 줄표|2}}")).toBe("밤의 延長이옵기에――");
    expect(cleanWikitext("{{윗주|노아|&bull; &bull;}} {{자간|0.5em|著}}者")).toBe("노아 著者");
    expect(cleanWikitext("{{오른쪽|offset=2em|{{가늘게|一九三八&bull;一〇}}}}")).toBe("一九三八•一〇");
  });

  it("throws on unknown templates unless told otherwise", () => {
    expect(() => cleanWikitext("가{{이상한 틀|x}}나")).toThrow(/unknown template\(s\) \{\{이상한 틀\}\}/);
    expect(cleanWikitext("가{{이상한 틀|x}}나", { unknownTemplates: "drop" })).toBe("가나");
    expect(cleanWikitext("가{{이상한 틀|x|y}}나", { unknownTemplates: "keep-text" })).toBe("가x y나");
    const templates = { 더크게: (t) => `\n\n== ${t.positional[0]} ==\n\n` };
    expect(splitHeadings(cleanWikitext("{{가운데|{{더크게|序詩}}}}\n죽는 날까지", { templates }))).toEqual([{ level: 2, title: "序詩", body: "죽는 날까지" }]);
  });

  it("drops bold and italic quotes, keeps names", () => {
    expect(cleanWikitext("'''팔달''': 아저씨 ''정말''요")).toBe("팔달: 아저씨 정말요");
    expect(cleanWikitext("'''DOUGHTY DOG<ref>용감한 개</ref>'''")).toBe("DOUGHTY DOG");
  });

  it("handles <br>, <poem> and indents per option", () => {
    expect(cleanWikitext("가<br />\n나<br>다")).toBe("가\n나\n다");
    expect(cleanWikitext("가<br />나", { br: "paragraph" })).toBe("가\n\n나");
    expect(cleanWikitext("가<br />나", { br: "space" })).toBe("가 나");
    expect(cleanWikitext("<poem>하나\n둘\n\n셋</poem>", { poem: "line" })).toBe("하나\n둘\n\n셋");
    expect(cleanWikitext("<poem>하나\n둘</poem>")).toBe("하나\n\n둘");
    expect(cleanWikitext("편지:\n:사랑하는 이여\n:잘 있소")).toBe("편지:\n\n사랑하는 이여\n\n잘 있소");
    expect(cleanWikitext(":노래 한 줄\n::둘째 줄", { indent: "line" })).toBe("노래 한 줄\n둘째 줄");
    expect(cleanWikitext(";팔달\n:아저씨", { indent: "keep" })).toBe(";팔달\n:아저씨");
  });

  it("turns scene-break markers into BREAK", () => {
    for (const marker of ["<center>*</center>", "<center><nowiki>*</nowiki></center>", "<nowiki><center>*</center></nowiki>", "<center>🙝🙟</center>", "{{문단 그림}}", "*", "* * *", "{{***|2|char=☆}}"]) {
      const out = paragraphs(cleanWikitext(`앞 장면.\n\n${marker}\n\n뒤 장면.`));
      expect(out, marker).toEqual(["앞 장면.", BREAK, "뒤 장면."]);
    }
  });

  it("strips only whitelisted tags and keeps <…> speech as 〈…〉", () => {
    expect(cleanWikitext('<div class=prose>\n&nbsp;사람들이<span style="x">모두</span> <u>잠자는</u> 밤.\n</div>')).toBe("사람들이모두 잠자는 밤.");
    expect(cleanWikitext("<고것 어떡허나.> 하고 <눈도 먼 체할까…>")).toBe("〈고것 어떡허나.〉 하고 〈눈도 먼 체할까…〉");
    expect(cleanWikitext("&lt;검은돌&gt; 집, 一九四一&bull;三, 공백&#32;하나")).toBe("〈검은돌〉 집, 一九四一•三, 공백 하나");
    expect(cleanWikitext("<noinclude>머리</noinclude>본문<noinclude>꼬리</noinclude>")).toBe("본문");
  });

  it("keeps a single trailing space on wrapped lines for 'repair'", () => {
    expect(cleanWikitext("있는 \n데서   더")).toBe("있는 \n데서 더");
  });
});

describe("splitHeadings", () => {
  it("splits at loose headings and keeps the lead", () => {
    const text = "서문\n==첫째 ==\n가\n==7 ==\n나\n=== 1 ===\n다\n== 셋\n라\n====\n마";
    expect(splitHeadings(text)).toEqual([
      { level: 0, title: "", body: "서문" },
      { level: 2, title: "첫째", body: "가" },
      { level: 2, title: "7", body: "나" },
      { level: 3, title: "1", body: "다" },
      { level: 2, title: "셋", body: "라\n====\n마" },
    ]);
    expect(splitHeadings("== 1 ==\n가")[0].title).toBe("1");
  });
});

describe("paragraphs", () => {
  const body = "첫째 줄이\n이어진다.\n\n둘째\n문단.";
  it("joins wraps by mode", () => {
    expect(paragraphs(body)).toEqual(["첫째 줄이 이어진다.", "둘째 문단."]);
    expect(paragraphs("기인동안잠자고짧은\n동안누웠던것이", { wrap: "none" })).toEqual(["기인동안잠자고짧은동안누웠던것이"]);
    expect(paragraphs(body, { wrap: "lines" })).toEqual(["첫째 줄이", "이어진다.", "둘째", "문단."]);
    expect(paragraphs("죽는 날까지\n하늘을 우러러\n\n둘째 연", { wrap: "keep" })).toEqual(["죽는 날까지\n하늘을 우러러", "둘째 연"]);
    expect(paragraphs("우는 것\n이다. 그러나 \n그는 대답\n이 없었다.", { wrap: "repair" })).toEqual(["우는 것이다. 그러나 그는 대답이 없었다."]);
  });
  it("keeps BREAK inside and between blocks", () => {
    expect(paragraphs(`가\n${BREAK}\n나\n\n${BREAK}\n\n다`)).toEqual(["가", BREAK, "나", BREAK, "다"]);
  });
});

describe("joinPages", () => {
  it("joins scan pages across page breaks", () => {
    const pages = [
      { content: "<noinclude>머리</noinclude>하로의 울분을 씻을바 없어 마음{{upe}}<noinclude>꼬리</noinclude>" },
      { content: "<noinclude>머리</noinclude>속으로 흐르는 소리.\n\n눈이 자꼬 나려<noinclude>{{가운데|— 13 —}}</noinclude>" },
      "덮여 따라 갈수도 없다.<br />",
      "{{오른쪽|날짜}}",
      "다음 시",
    ];
    expect(joinPages(pages)).toBe("하로의 울분을 씻을바 없어 마음속으로 흐르는 소리.\n\n눈이 자꼬 나려 덮여 따라 갈수도 없다.<br />\n{{오른쪽|날짜}}\n다음 시");
  });
});

describe("extractTransclusion", () => {
  it("reads the transcluded pages without page furniture", () => {
    const html = `<div class="mw-parser-output"><div id="headertemplate">머리말 상자</div>
<style>.x{}</style><div class="prp-pages-output">
<div class="mw-heading mw-heading2"><h2 id="a">제1회<span class="mw-editsection">[편집]</span></h2></div>
<p><span class="pagenum ws-pagenum" data-page-number="1">1</span>화셜 경상 젼나 냥도&nbsp;지경의셔<sup class="reference">[1]</sup> 사는<br>둘째 줄&#8203;이라</p>
<p><span class="wst-tooltip" title="풀이">흥부</span>는 <span class="ws-noexport">숨김</span>아이라</p>
<table class="licenseContainer"><tr><td>이 저작물은…</td></tr></table>
</div></div>`;
    expect(extractTransclusion(html)).toEqual({
      headings: [{ level: 2, title: "제1회", index: 0 }],
      paragraphs: ["화셜 경상 젼나 냥도 지경의셔 사는\n둘째 줄이라", "흥부는 아이라"],
    });
  });
});

// ── _wikisource: fetching (fake API) ─────────────────────────────────────────

/** A tiny fake of ko.wikisource's api.php/index.php for the request shapes the helpers send. */
function fakeWiki(pages) {
  const requests = [];
  const byTitle = new Map(pages.map((p) => [p.title, p]));
  const fetchImpl = async (url) => {
    const u = new URL(url);
    const q = Object.fromEntries(u.searchParams);
    requests.push(q);
    if (u.pathname.endsWith("index.php")) {
      const page = q.oldid ? pages.find((p) => p.revid === Number(q.oldid)) : byTitle.get(normalizeTitle(q.title));
      return page ? fakeResponse(200, page.content) : fakeResponse(404);
    }
    if (q.action === "parse") return fakeResponse(200, JSON.stringify({ parse: { text: `<div class="mw-parser-output"><p>${q.oldid ?? q.page}</p></div>` } }));
    if (q.list === "allpages") return fakeResponse(200, JSON.stringify({ query: { allpages: pages.filter((p) => p.title.startsWith(q.apprefix)).map((p) => ({ title: p.title })) } }));
    if (q.generator === "allpages") {
      const all = pages.filter((p) => p.ns === 250 && p.title.startsWith(`Page:${q.gapprefix}`));
      const offset = Number(q.gapcontinue ?? 0);
      const slice = all.slice(offset, offset + 2);
      const body = { query: { pages: slice.map((p) => ({ pageid: p.pageid, title: p.title, proofread: { quality: 3 }, revisions: [{ revid: p.revid, slots: { main: { content: p.content } } }] })) } };
      if (offset + 2 < all.length) body.continue = { gapcontinue: String(offset + 2), continue: "gapcontinue||" };
      return fakeResponse(200, JSON.stringify(body));
    }
    const query = { pages: [], normalized: [], redirects: [] };
    if (q.revids) {
      const bad = {};
      for (const id of q.revids.split("|").map(Number)) {
        const p = pages.find((x) => x.revid === id);
        if (p) query.pages.push({ pageid: p.pageid, ns: 0, title: p.title, revisions: [{ revid: p.revid, timestamp: "t", slots: { main: { content: p.content } } }] });
        else bad[id] = { revid: id, missing: true };
      }
      if (Object.keys(bad).length) query.badrevids = bad;
    } else {
      for (const raw of q.titles.split("|")) {
        let title = raw.replace(/_/g, " ");
        if (title !== raw) query.normalized.push({ fromencoded: false, from: raw, to: title });
        const redirect = pages.find((p) => p.redirectFrom === title);
        if (redirect) {
          query.redirects.push({ from: title, to: redirect.title });
          title = redirect.title;
        }
        const p = byTitle.get(title);
        query.pages.unshift(p ? { pageid: p.pageid, ns: 0, title: p.title, revisions: [{ revid: p.revid, timestamp: "t", slots: { main: { content: p.content } } }] } : { ns: 0, title, missing: true });
      }
    }
    return fakeResponse(200, JSON.stringify({ batchcomplete: true, query }));
  };
  return { requests, helpers: { wsFetch: createPacedFetcher({ cacheDir: join(tmp, `wiki-${Math.random()}`), fetchImpl, sleep: noSleep, interval: 0, stampFile: join(tmp, "stamp") }) } };
}

const PAGES = [
  { title: "상록수/제1장", pageid: 1, revid: 101, content: "제1장 본문" },
  { title: "상록수/제2장", pageid: 2, revid: 102, content: "제2장 본문" },
  { title: "고향 (현진건)", pageid: 3, revid: 103, content: "고향 본문", redirectFrom: "고향 (소설)" },
  ...Array.from({ length: 60 }, (_, i) => ({ title: `칠칠단의 비밀/${i + 1}`, pageid: 100 + i, revid: 1000 + i, content: `${i + 1}. 장` })),
  ...[7, 8, 10, 9].map((n) => ({ title: `Page:Sky.djvu/${n}`, ns: 250, pageid: 500 + n, revid: 5000 + n, content: `p${n}` })),
];

describe("wsBatch", () => {
  it("maps titles through normalisation and redirects, in request order", async () => {
    const { helpers, requests } = fakeWiki(PAGES);
    const batch = await wsBatch(helpers, { titles: ["상록수/제2장", "상록수/제1장", "고향_(소설)"] }, { name: "t" });
    expect([...batch.keys()]).toEqual(["상록수/제2장", "상록수/제1장", "고향_(소설)"]);
    expect(batch.get("고향_(소설)")).toMatchObject({ title: "고향 (현진건)", revid: 103, content: "고향 본문" });
    expect(wsGet(batch, "상록수/제1장").revid).toBe(101);
    expect(wsGet(batch, "고향 (현진건)").revid).toBe(103);
    expect(() => wsGet(batch, "없음")).toThrow(/not in this batch/);
    expect(requests[0]).toMatchObject({ action: "query", prop: "revisions", rvslots: "main", formatversion: "2", redirects: "1" });
  });
  it("chunks at 50 and pins by revid", async () => {
    const { helpers, requests } = fakeWiki(PAGES);
    const titles = Array.from({ length: 55 }, (_, i) => `칠칠단의_비밀/${i + 1}`);
    const batch = await wsBatch(helpers, { titles });
    expect(batch.size).toBe(55);
    expect(requests.length).toBe(2);
    expect(requests[0].titles.split("|").length).toBe(50);
    expect(wsBatchCacheNames({ titles }).length).toBe(2);
    const pinned = await wsBatch(helpers, { revids: [102, 101] });
    expect([...pinned.values()].map((p) => p.title)).toEqual(["상록수/제2장", "상록수/제1장"]);
  });
  it("throws on missing pages and bad revids", async () => {
    const { helpers } = fakeWiki(PAGES);
    await expect(wsBatch(helpers, { titles: ["상록수/제1장", "없는 문서"] })).rejects.toThrow(/missing "없는 문서"/);
    await expect(wsBatch(helpers, { revids: [101, 999] })).rejects.toThrow(/missing revid 999/);
    await expect(wsBatch(helpers, { titles: [] })).rejects.toThrow(/give titles or revids/);
  });
  it("encodes Hangul titles in the URL", async () => {
    let url;
    const helpers = { wsFetch: async (h, u) => ((url = u), JSON.stringify({ query: { pages: [{ pageid: 1, title: "술 권하는 사회", revisions: [{ revid: 1, slots: { main: { content: "x" } } }] }] } })) };
    await wsBatch(helpers, { titles: ["술 권하는 사회"] });
    expect(url).toMatch(/titles=%EC%88%A0\+%EA%B6%8C/);
    expect(url).not.toMatch(/[가-힣]/);
  });
});

describe("wsRaw, wsParse, wsSubpages, wsPages", () => {
  it("fetch raw wikitext by oldid or title, and rendered HTML", async () => {
    const { helpers, requests } = fakeWiki(PAGES);
    expect(await wsRaw(helpers, { oldid: 102 })).toBe("제2장 본문");
    expect(await wsRaw(helpers, { title: "상록수/제1장" })).toBe("제1장 본문");
    expect(requests[0]).toEqual({ action: "raw", oldid: "102" });
    expect(await wsParse(helpers, { oldid: 460084 })).toContain("460084");
    await expect(wsRaw(helpers, {})).rejects.toThrow(/give a title or an oldid/);
  });
  it("list subpages and scan pages with continuation, sorted numerically", async () => {
    const { helpers } = fakeWiki(PAGES);
    expect((await wsSubpages(helpers, "칠칠단의 비밀/")).length).toBe(60);
    const pages = await wsPages(helpers, "Sky.djvu/", 8, 10);
    expect(pages.map((p) => [p.n, p.revid, p.quality, p.content])).toEqual([
      [8, 5008, 3, "p8"],
      [9, 5009, 3, "p9"],
      [10, 5010, 3, "p10"],
    ]);
  });
});

// ── _align ───────────────────────────────────────────────────────────────────

describe("wrap decisions", () => {
  const vocab = buildVocab("죄 많은 사람 죄 많은 사람이다", "돌아보지 않았다", ["대답이 없다"]);
  it.each([
    ["그는 말했다,", "그리고 갔다", " "],
    ["말했다.”", "하고 갔다", " "],
    ["그는", "『가자』", " "],
    ["죄", "많은 사람", " "], // vocabulary: both halves occur, the join does not
    ["돌아", "보지 않았다", ""], // vocabulary: the join occurs
    ["그는 대답", "이 늘 없었다", ""], // particle
    ["우는 것", "이다.", ""],
    ["그것을 하였", "었다.", ""], // 었 never starts a word
    ["있", "는데", ""], // one-syllable fragment
    ["사람을", "보고 웃었다", " "], // ending + a longer word
    ["盡心", "竭力", ""],
    ["1920", "11", ""],
    ["포석정", "(鮑石亭)", ""],
    ["Mr", "Kim", " "],
    ["사람", "들이 왔다", ""],
  ])("%j | %j → %j", (left, right, sep) => expect(wrapDecision(left, right, /^(죄|돌아)$/.test(left) ? vocab : undefined)).toBe(sep));

  it("rejoins a paragraph's lines; a blank at a line end is a space", () => {
    expect(rejoinWraps(["그는 대답", "이 없었다. 그러나 ", "아무도 몰랐다."])).toBe("그는 대답이 없었다. 그러나 아무도 몰랐다.");
  });
  it("counts tokens without punctuation", () => {
    const v = buildVocab("“사람이다.” 사람이다", new Map([["사람이다", 3]]), `x ${BREAK} y`);
    expect(v.get("사람이다")).toBe(5);
    expect(coreToken("『가자!』")).toBe("가자");
    expect([...v.keys()].some((k) => k.includes("BREAK"))).toBe(false);
  });
  it("folds quote styles, dashes and dots for matching", () => {
    expect(["「", "『", "“", '"', "’"].map(foldChar)).toEqual(['"', '"', '"', '"', '"']);
    expect(["―", "—", "-"].map(foldChar)).toEqual(["-", "-", "-"]);
    expect(["ㆍ", "・", "·"].map(foldChar)).toEqual(["·", "·", "·"]);
    expect(foldChar("Ａ")).toBe("A");
    expect(foldChar("×")).toBe("x");
  });
  it("measures the wrap width", () => {
    const wrapped = Array.from({ length: 20 }, (_, i) => (i % 5 === 4 ? " 짧은 줄." : "가".repeat(39)));
    expect(wrapWidth(wrapped)).toBe(39);
    expect(wrapWidth(Array.from({ length: 20 }, () => " 한 문단이 한 줄을 차지하는 원고입니다."))).toBe(Infinity);
  });
});

describe("alignChars", () => {
  const text = "가을 학기가 되자 학생계몽운동에 참가하였던 대원들이 돌아왔다 오늘 저녁은 각처에서 모여든 대원들을 위로하는 다과회가 열린 것이다".replace(/\s/g, "");
  it("matches identical text fully and survives edits", () => {
    expect([...alignChars(text, text)].every((j, i) => j === i)).toBe(true);
    const edited = text.replace("학생계몽", "학생개몽").replace("오늘저녁은", "");
    const ma = alignChars(text, edited);
    const matched = [...ma].filter((j) => j >= 0).length;
    expect(matched).toBeGreaterThan(text.length - 8);
    expect(ma[text.indexOf("계몽") + 1]).toBe(edited.indexOf("개몽") + 1); // 몽 still matches
    for (let i = 1; i < ma.length; i++) if (ma[i] >= 0 && ma[i - 1] >= 0) expect(ma[i]).toBeGreaterThan(ma[i - 1]);
  });
  it("leaves unrelated text unmatched", () => {
    const ma = alignChars("하늘과바람과별과시를노래하는마음으로", "인력거꾼김첨지는오래간만에돈을벌었다");
    expect([...ma].filter((j) => j >= 0).length).toBeLessThan(3);
  });
});

describe("respaceFromTwin", () => {
  const twin = ["새침하게 흐린 품이 눈이 올 듯하더니 눈은 아니 오고 얼다가 만 비가 추적추적 내리는 날이었다.", "이날이야말로 동소문 안에서 인력거꾼 노릇을 하는 김 첨지에게는 오래간만에도 닥친 운수 좋은 날이었다.", BREAK, "안해는 그 말을 듣고 웃었다."];
  // The base: same words, hard-wrapped at 20 with the spaces at the wraps lost, a spurious in-word
  // space ("안 해는"), a paragraph indent and a sentence the twin lacks.
  const base = [
    " 새침하게 흐린 품이 눈이 올 듯하",
    "더니 눈은 아니 오고 얼다가 만 비가",
    "추적추적 내리는 날이었다.",
    " 이날이야말로 동소문 안에서 인력거",
    "꾼 노릇을 하는 김 첨지에게는 오래간",
    "만에도 닥친 운수 좋은 날이었다.",
    " 안 해는 그 말을 듣고 웃었다. 그러",
    "나 김 첨지는 아무 말도 하지 않았다.",
  ].join("\n");

  it("takes spaces, paragraphs and breaks from the twin and words from the base", () => {
    const out = respaceFromTwin(base, twin, { minRatio: 0.7 });
    expect(out.paragraphs).toEqual([twin[0], twin[1], BREAK, "안해는 그 말을 듣고 웃었다. 그러나 김 첨지는 아무 말도 하지 않았다."]);
    expect(nonBlank(out.paragraphs.filter((p) => p !== BREAK).join(""))).toBe(nonBlank(base));
    expect(out.alignedRatio).toBeGreaterThan(0.8);
    expect(out.text).toBe(out.paragraphs.join("\n\n"));
  });

  it("keeps the base's wording where the twin differs", () => {
    const modern = twin.map((p) => p.replace("안해는", "아내는"));
    const out = respaceFromTwin(base, modern, { minRatio: 0.7 });
    expect(out.paragraphs.at(-1)).toMatch(/^안해는 그 말을/);
  });

  it("throws below minRatio (a wrong twin)", () => {
    expect(() => respaceFromTwin(base, ["전혀 다른 이야기가 여기에 길게 적혀 있다. 하늘과 바람과 별과 시."], { label: "운수 좋은 날" })).toThrow(/운수 좋은 날: only .*% of the base aligned/);
  });

  it("uses base line structure where there is no twin", () => {
    const base = "첫 줄은 길게 이어지는 문장의 앞부분이\n고 다음 줄에서 끝난다.\n짧은 줄.\n 들여쓴 새 문단.";
    const out = respaceFromTwin(base, "첫 줄은", { minRatio: 0, shortLine: 15 });
    expect(out.paragraphs).toEqual(["첫 줄은 길게 이어지는 문장의 앞부분이고 다음 줄에서 끝난다.", "짧은 줄.", "들여쓴 새 문단."]);
    expect(out.stats.fromBase).toBeGreaterThan(0);
  });

  it("can keep the base's own paragraph marks", () => {
    const joined = [`${twin[0]} ${twin[1]}`];
    const trusting = respaceFromTwin(base, joined, { minRatio: 0.5 });
    expect(trusting.paragraphs[0]).toBe(joined[0]);
    expect(trusting.stats.paragraphsOnlyInBase).toBe(1);
    expect(respaceFromTwin(base, joined, { minRatio: 0.5, baseParagraphs: true }).paragraphs.slice(0, 2)).toEqual([twin[0], twin[1]]);
  });

  it("keeps line breaks of a twin poem", () => {
    const out = respaceFromTwin("죽는날까지하늘을우러러\n한점부끄럼이없기를", "죽는 날까지 하늘을 우러러\n한점 부끄럼이 없기를", { minRatio: 0.9 });
    expect(out.paragraphs).toEqual(["죽는 날까지 하늘을 우러러\n한점 부끄럼이 없기를"]);
  });
});

// ── Real sources (from .cache/web only) ──────────────────────────────────────

/** Build-like helpers that only read the cache: a cache miss fails the test instead of downloading. */
const offline = {
  refresh: false,
  fetchBytes: async (url, name) => {
    if (!existsSync(cachePath(name))) throw new Error(`offline test: ${name} is not cached`);
    return readFileSync(cachePath(name));
  },
  wsFetch: createPacedFetcher({ fetchImpl: async (url) => Promise.reject(new Error(`offline test: ${url} is not cached`)), retries: 0, sleep: noSleep, stampFile: join(tmp, "offline-stamp") }),
};
const cached = (names) => names.every((name) => existsSync(cachePath(name)));

const SANGNOKSU_REVIDS = [124384, 124385, 124386, 124387, 124388, 124389, 124390, 124391, 124392, 124393, 124394, 124395, 124396, 250710, 250709, 124399, 250708];
// The author's 14 chapters over the editor's 17 subpages (see the plan).
const SANGNOKSU_CHAPTERS = [[1, 2], [3], [4], [5], [6], [7], [8, 9, 10], [11], [12], [13], [14], [15], [16], [17]];

describe.skipIf(!cached(wsBatchCacheNames({ revids: SANGNOKSU_REVIDS }, { name: "test-sangnoksu" })))("real Wikisource: 상록수 (pinned revisions)", () => {
  let chapters;
  beforeAll(async () => {
    const pages = await wsBatch(offline, { revids: SANGNOKSU_REVIDS }, { name: "test-sangnoksu" });
    const bySubpage = SANGNOKSU_REVIDS.map((revid) => pages.get(revid));
    chapters = SANGNOKSU_CHAPTERS.map((subpages) =>
      subpages.flatMap((n) => {
        const page = bySubpage[n - 1];
        expect(page.title).toBe(`상록수/제${n}장`);
        expect(templateParams(page.content, "머리말").부제).toBe(`제${n}장`);
        return splitHeadings(normalizeKo(stripHanjaGlosses(cleanWikitext(page.content)))).flatMap((s) => paragraphs(s.body));
      }),
    );
  });

  it("cleans every subpage to plain paragraphs with scene breaks", () => {
    const all = chapters.flat();
    expect(chapters).toHaveLength(14);
    expect(all.length).toBeGreaterThan(3500);
    expect(all.filter(isBreak)).toHaveLength(14);
    expect(all.filter((p) => !isBreak(p) && /[{}<>\[\]|=]|'''|&[a-z]+;/.test(p))).toEqual([]);
    expect(chapters[0][0]).toMatch(/^가을 학기가 되자, ○○일보사에서/);
    expect(all.some((p) => /雙頭鷲/.test(p))).toBe(false); // glosses stripped
  });

  it("flags exactly the lost syllables the plan lists, and the alphabet lesson", () => {
    const flagged = chapters.flat().filter((p) => !isBreak(p) && unplayable(p) === "lost syllable (?)");
    expect(flagged.length).toBeGreaterThanOrEqual(5);
    for (const p of flagged) expect(p).toMatch(/여\?|\?볕|\?에 들어|\?구석|너 \? 해|[가-힣]\?[가-힣]/);
    expect(unplayable(" '가'자에 ㄱ허면 '각' 허구.", { allowJamo: "ㄱㄴ" })).toBe(false);
  });

  it("groups into passages that never span a scene break", () => {
    const passages = chapters.flatMap((paras) => groupScenes((p, o) => groupProse(p, { lang: "ko", ...o }), paras));
    expect(passages.length).toBeGreaterThan(1200);
    expect(passages.some((p) => p.includes(BREAK))).toBe(false);
    const median = passages.map((p) => p.length).sort((a, b) => a - b)[passages.length >> 1];
    expect(median).toBeGreaterThan(scaled(100, "ko"));
    expect(median).toBeLessThan(scaled(360, "ko"));
  });
});

const HJG = [
  [9002091, "희생화"], [9002092, "빈처"], [9002093, "타락자"], [9002107, "피아노"], [9002112, "우편국에서"],
  [9002097, "할머니의_죽음"], [9002099, "까막잡기"], [9002106, "그립은_흘긴_눈"], [9002113, "발"], [9002094, "운수_좋은_날"],
  [9002095, "불"], [9002100, "B사감과_러브레터"], [9002101, "사립_정신병원장"], [9002117, "고향_(현진건)"], [9002128, "동정_(현진건)"],
  [9002122, "정조와_약가"], [9002120, "신문지와_철장"], [9002124, "서투른_도적"],
];
const hjgCached = cached([...wsBatchCacheNames({ titles: HJG.map(([, t]) => t) }, { name: "test-hjg-twins" }), ...HJG.map(([n]) => okhcSliceName(n))]);

describe.skipIf(!hjgCached)("real OKHC + Wikisource: 현진건 stories re-spaced from their twins", () => {
  let records;
  let twins;
  beforeAll(async () => {
    records = await okhcRecords(offline, HJG.map(([n]) => n));
    twins = await wsBatch(offline, { titles: HJG.map(([, t]) => t) }, { name: "test-hjg-twins" });
  });
  const twinParagraphs = (title) => splitHeadings(cleanWikitext(twins.get(title).content)).flatMap((s) => paragraphs(s.body));
  const baseOf = (n) => normalizeKo(records.get(n).body).split("\n").slice(1).join("\n"); // without the title line

  it("aligns all 18 stories at 90% or more, keeping every base character", () => {
    for (const [n, title] of HJG) {
      const out = respaceFromTwin(baseOf(n), twinParagraphs(title), { label: title });
      expect(out.alignedRatio, title).toBeGreaterThanOrEqual(0.9);
      expect(nonBlank(out.paragraphs.filter((p) => !isBreak(p)).join("")), title).toBe(nonBlank(baseOf(n).normalize("NFC")));
    }
  });

  it("rebuilds 운수 좋은 날's words and paragraphs", () => {
    const out = respaceFromTwin(baseOf(9002094), twinParagraphs("운수_좋은_날"), { label: "운수 좋은 날" });
    expect(out.alignedRatio).toBeGreaterThan(0.97);
    const story = out.paragraphs.slice(1); // the extra '현진건' author line comes first
    expect(out.paragraphs[0]).toBe("현진건");
    expect(story[0]).toBe("새침하게 흐린 품이 눈이 올 듯하더니 눈은 아니 오고 얼다가 만 비가 추적추적 내리는 날이었다.");
    expect(story.length).toBeGreaterThan(60);
    expect(story.every((p) => !p.includes("\n"))).toBe(true);
    // No hard-wrap joins left: no word cut by a space where the twin has it whole.
    expect(story.join(" ")).toContain("이날이야말로 동소문 안에서 인력거꾼 노릇을 하는 김 첨지에게는 오래간만에도 닥친 운수 좋은 날이었다.");
  });

  it("checks every pre-warmed OKHC slice", async () => {
    const ids = Object.keys(OKHC_RANGES).map(Number).filter((n) => existsSync(cachePath(okhcSliceName(n))));
    const all = await okhcRecords(offline, ids);
    for (const [n, record] of all) {
      expect(record.id).toBe(`gongu:${n}`);
      expect(record.body.length).toBeGreaterThan(100);
      expect(record.body).not.toMatch(/\r|﻿/);
    }
    expect(all.get(9002094).title).toBe("운수 좋은 날");
    expect(all.get(9000404)?.title ?? "봄·봄").toBe("봄·봄");
  });
});

describe("constants", () => {
  it("send the build's User-Agent and ASCII cache names", () => {
    expect(USER_AGENT).toBe("chrono-text-build/1.0 (+https://github.com/adofai07/chronotext)");
    expect(shortHash("상록수")).toMatch(/^[0-9a-f]{12}$/);
    expect(wsBatchCacheNames({ titles: ["상록수/제1장"] }, { name: "x" })[0]).toMatch(/^ko\/ws\/x-[0-9a-f]{12}\.json$/);
    expect(GAP.PARA).toBeGreaterThan(GAP.SPACE);
  });
});

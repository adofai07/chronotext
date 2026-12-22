// Tests for the 국가법령정보센터 helper, scripts/works/ko/_lawgo.mjs.
//
// Nothing here touches the network: the fetching suite gives the paced fetcher a fake fetch, a fake clock and
// a cache in a temporary folder, and the parsing suites read a small page written in the site's layout. The
// "cached sources" suite reads only from .cache/web (it never downloads): it is skipped when the cache is
// missing, e.g. on a fresh clone, and runs against the pinned versions of landmark-laws once a build has
// cached them.

import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { splitSentences } from "../../lib/chunker.mjs";
import { endsComplete } from "../../lib/corpus-rules.mjs";
import { WEB_CACHE_DIR } from "./_http.mjs";
import { ITEM, PASSAGE_END, createLawgoFetcher, dateKey, fetchLaw, groupStatute, lawCacheName, lawUrl, parseHeader, parseLaw } from "./_lawgo.mjs";
import { LAWS } from "./landmark-laws.mjs";

const tmp = mkdtempSync(join(tmpdir(), "ko-lawgo-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

function fakeResponse(status, body = "") {
  return { ok: status >= 200 && status < 300, status, headers: { get: () => null }, text: async () => body };
}

/** An article as the site sets it: its label in a <label>, its first line after it, then its other paragraphs. */
const article = (n, label, first, rest = []) => `
     <a name="J${n}:0" id="J${n}:0"></a>
     <div class="pgroup">
      <ul class="lawico01"><li><a title="조문체계도 팝업으로 이동" href="#AJAX"><img alt="조문체계도버튼" src="/btn-pan.svg" /></a></li></ul>
      <div class="lawcon">
       <p class="pty1_p4"> <input name="joNoList" id="Y${n}" type="checkbox" value="${n}" /> <span class="bl"><label for="Y${n}"> ${label} </label> </span> ${first} </p>
       ${rest.join("\n       ")}
      </div>
     </div>`;

/** A 부칙 as the site sets it, its heading in an image's alt text and a <span>, with '<' and '>' left unescaped in the alt. */
const supplement = (id, act, lines) => `
      <div class="pgroup">
       <p class="pty3" style="margin-bottom: -1px;"> <a class="nun" href="#AJAX"> <img id="ar${id}btn" alt="부칙 ${act}조문목록 접기" src="/brn-fold.svg" /> </a> <a class="nun" href="#AJAX"> <label for="chk${id}"> <span class="bl"> 부      칙</span> </label> <span class="sfon">${act.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</span> </a> </p>
       ${lines.join("\n       ")}
      </div>`;

/** A page of one version in the site's layout: 법률 제7호 of 1950. 3. 1., in force 1950. 4. 1. */
const PAGE = `<!DOCTYPE html>
<html lang="ko">
 <body>
  <input type="hidden" id="lsNm" name="lsNm" value="시험법" />
  <input type="hidden" id="lsiSeq" name="lsiSeq" value="1234" />
  <input type="hidden" id="efYd" name="efYd" value="19500401" />
  <div id="contentBody">
    <div id="hisComment" class="pgroup"><p class="gtit"> ※ 본 법령은 공포 후 시행전 개정된 사항을 모두 포함한 법령이며 …</p></div>
    <div id="conTop" class="cont_top conTop">
     <h2> 시험법 </h2>
     <div class="ct_sub">
      <span> [시행 1950. 4. 1.] [법률 제7호, 1950. 3. 1., 제정] </span>
     </div>
    </div>
    <div id="conScroll" class="scr_area conScroll">
     <div class="cont_subtit"><p> <a title="팝업으로 이동" onclick="cptOfiPop('http://www.moj.go.kr'); return false;" href="#AJAX"> <span>법무부</span> </a> </p></div>
     <div class="pgroup"><p class="gtit" data-joidfull="000100">         제1장 총칙 </p></div>
     ${article(1, "제1조 (목적)", "본법은 시험을 목적으로 한다.<br /> 시험은 공정하여야 한다.")}
     ${article(2, "제2조(정의)", "이 법에서 사용하는 용어의 뜻은 다음과 같다.", [
       '<p class="pty1_de2_1"> </p>',
       '<p class="pty1_de2h">1. “시험”이란 <a class="link sfon1" href="javascript:;">「시험법」</a> <a class="link sfon2" href="javascript:;">제2조</a><a class="link sfon4" href="javascript:;">제1호</a>에 따른 것을 말한다. </p>',
       '<p class="pty1_de2h">2. “응시자”란 다음 각 목의 사람을 말한다. </p>',
       '<p class="pty1_de3">가. 시험에 응하는 사람 <span class="sfon"></span></p>',
       '<p class="pty1_de3">나. 그 밖의 사람 <span class="sfon"></span></p>',
     ])}
     <div class="pgroup"><p class="gtit" data-joidfull="000300">         제2장 시험 &lt;개정 1951. 1. 1.&gt; </p></div>
     ${article(3, "제3조의2", "① 시험은 매년 1회 실시한다.<span class=\"sfon\">&lt;개정 1951. 1. 1.&gt;</span>", [
       '<p class="pty1_de2_1">② 시험의 방법은 대통령령으로 정한다. </p>',
       '<p class="pty1_de2">[95헌가1 1996. 1. 1. 시험법 제3조의2는 헌법에 위반된다.]</p>',
     ])}
     ${article(3, "제3조의2", "시험은 매년 2회 실시한다.", ['<p class="pty1_de2_1">[전문개정 1960. 1. 1.] </p>'])}
     <!-- 부칙 영역 끝 -->
     <br />
     <div id="arDivArea">
      ${supplement(1, "<법률 제7호, 1950. 3. 1.>", ['<p class="pty3_dep1"><span class="bl">제4조</span> 본법은 공포한 날로부터 시행한다.</p>', '<div id="ar1">', '<p class="pty3_dep2"> 종전의 시험은 본법에 의한 것으로 본다.</p>', "</div>"])}
      ${supplement(2, "<법률 제9호, 1950. 3. 20.> (다른법)", ['<p class="pty3_dep1">제1조 (시행일) 이 법은 공포한 날부터 시행한다.</p>'])}
     </div>
    </div>
  </div>
 </body>
</html>`;

describe("lawUrl and lawCacheName", () => {
  it("address one version by its lsiSeq and 시행일, in Hangul, as the site's own viewer loads it", () => {
    const url = new URL(lawUrl({ lsiSeq: 5751, efYd: "19480717" }));
    expect(url.origin + url.pathname).toBe("https://www.law.go.kr/LSW/lsInfoR.do");
    expect(Object.fromEntries(url.searchParams)).toEqual({ lsiSeq: "5751", efYd: "19480717", chrClsCd: "010202", urlMode: "lsInfoP", viewCls: "lsInfoP", ancYnChk: "0" });
    expect(lawCacheName({ lsiSeq: 5751, efYd: "19480717" })).toBe("ko/lawgo/5751-19480717.html");
  });
});

describe("dates and headers", () => {
  it("reads a date and the header line", () => {
    expect(dateKey("1948. 7. 17.")).toBe("19480717");
    expect(dateKey("2021. 1. 26")).toBe("20210126");
    expect(parseHeader("[시행 1954. 5. 30.] [법률 제341호, 1954. 9. 23., 제정]")).toEqual({
      text: "[시행 1954. 5. 30.] [법률 제341호, 1954. 9. 23., 제정]",
      effective: "1954. 5. 30.",
      no: 341,
      promulgated: "1954. 9. 23.",
      kind: "제정",
    });
    expect(() => parseHeader("[시행 1954. 5. 30.]")).toThrow(/unexpected header/);
  });
});

describe("createLawgoFetcher and fetchLaw", () => {
  it("waits 1.5 s between uncached requests, sends the build's User-Agent and serves repeats from the cache", async () => {
    let t = 1_000_000;
    const sleeps = [];
    const agents = [];
    const lawgoFetch = createLawgoFetcher({
      cacheDir: join(tmp, "paced"),
      now: () => t,
      sleep: async (ms) => (sleeps.push(ms), (t += ms)),
      fetchImpl: async (url, init) => {
        agents.push(init.headers["User-Agent"]);
        const { lsiSeq, efYd } = Object.fromEntries(new URL(url).searchParams);
        return fakeResponse(200, PAGE.replace('value="1234"', `value="${lsiSeq}"`).replace('value="19500401"', `value="${efYd}"`));
      },
    });
    await fetchLaw({ lawgoFetch }, { lsiSeq: 1, efYd: "19500401" });
    await fetchLaw({ lawgoFetch }, { lsiSeq: 2, efYd: "19500401" });
    await fetchLaw({ lawgoFetch }, { lsiSeq: 1, efYd: "19500401" });
    expect(sleeps).toEqual([1500]);
    expect(agents).toEqual(["chrono-text-build/1.0 (+https://github.com/adofai07/chronotext)", "chrono-text-build/1.0 (+https://github.com/adofai07/chronotext)"]);
    expect(existsSync(join(tmp, "paced", "ko/lawgo/1-19500401.html"))).toBe(true);
  });

  it("does not cache a page that is not the version asked for", async () => {
    const cacheDir = join(tmp, "wrong");
    const lawgoFetch = createLawgoFetcher({ cacheDir, interval: 0, sleep: async () => {}, fetchImpl: async () => fakeResponse(200, PAGE) });
    await expect(fetchLaw({ lawgoFetch }, { lsiSeq: 99, efYd: "19500401" })).rejects.toThrow(/not that version's text/);
    expect(existsSync(join(cacheDir, "ko/lawgo/99-19500401.html"))).toBe(false);
  });
});

describe("parseLaw", () => {
  const law = parseLaw(PAGE);

  it("reads the name and the header", () => {
    expect(law.name).toBe("시험법");
    expect(law.header).toMatchObject({ no: 7, promulgated: "1950. 3. 1.", effective: "1950. 4. 1.", kind: "제정" });
  });

  it("sets the headings and articles in order, each line as printed, without the site's tags and notes", () => {
    expect(law.body).toEqual([
      { heading: "제1장 총칙", level: "장" },
      { article: "제1조", number: 1, label: "제1조 (목적)", title: "목적", lines: ["제1조 (목적) 본법은 시험을 목적으로 한다.", "시험은 공정하여야 한다."] },
      {
        article: "제2조",
        number: 2,
        label: "제2조(정의)",
        title: "정의",
        lines: [
          "제2조(정의) 이 법에서 사용하는 용어의 뜻은 다음과 같다.",
          // Links to other laws join the text around them as printed: '제2조제1호' stays one word.
          "1. “시험”이란 「시험법」 제2조제1호에 따른 것을 말한다.",
          "2. “응시자”란 다음 각 목의 사람을 말한다.",
          "가. 시험에 응하는 사람",
          "나. 그 밖의 사람",
        ],
      },
      { heading: "제2장 시험", level: "장" },
      { article: "제3조의2", number: 3, label: "제3조의2", title: null, lines: ["제3조의2 ① 시험은 매년 1회 실시한다.", "② 시험의 방법은 대통령령으로 정한다."] },
    ]);
    expect(law.notes).toBe(1);
  });

  it("lists what a later act changed: a tagged line, and the later wording set after the enacted article", () => {
    expect(law.later).toEqual([
      { tag: "<개정 1951. 1. 1.>", text: "① 시험은 매년 1회 실시한다.<개정 1951. 1. 1.>" },
      { tag: "repeated article", text: "제3조의2 시험은 매년 2회 실시한다." },
    ]);
  });

  it("reads each 부칙 with its act, the heading's unescaped '<' and '>' notwithstanding", () => {
    expect(law.supplements).toEqual([
      { heading: "부칙 <법률 제7호, 1950. 3. 1.>", no: 7, date: "1950. 3. 1.", act: null, lines: ["제4조 본법은 공포한 날로부터 시행한다.", "종전의 시험은 본법에 의한 것으로 본다."] },
      { heading: "부칙 <법률 제9호, 1950. 3. 20.> (다른법)", no: 9, date: "1950. 3. 20.", act: "다른법", lines: ["제1조 (시행일) 이 법은 공포한 날부터 시행한다."] },
    ]);
  });

  it("throws on a paragraph of a kind it does not know", () => {
    expect(() => parseLaw(PAGE.replace('class="pty1_de3">가.', 'class="pty9">가.'))).toThrow(/unknown paragraph class "pty9"/);
    expect(() => parseLaw(PAGE.replace("제1장 총칙", "총칙"))).toThrow(/unexpected heading/);
  });
});

describe("groupStatute", () => {
  const group = (blocks) => groupStatute(blocks, { splitSentences: (text) => splitSentences(text, { lang: "ko" }) });
  const join = (units) => units.reduce((text, unit, i) => (i === 0 ? unit.text : `${text}${unit.joinBefore}${unit.text}`), "");

  it("keeps every line, in order, each starting a line, and a heading with the article after it", () => {
    const blocks = [
      { headings: ["제1장 총칙"], lines: ["제1조 이 법은 시험을 목적으로 한다."] },
      { headings: [], lines: ["제2조 시험은 공정하여야 한다.", "시험은 공개한다."] },
      { headings: ["제2장 시험"], lines: ["제3조 시험은 매년 실시한다."] },
    ];
    const units = group(blocks);
    expect(join(units)).toBe(blocks.flatMap((block) => [...block.headings, ...block.lines]).join("\n"));
    for (const unit of units) expect(unit.text).not.toMatch(/(?:^|\n)제\d+장[^\n]*$/);
  });

  it("never parts a lead-in from its list, and ends a passage on a sentence or an item", () => {
    const item = (n) => `${n}. 시험에 관한 ${"중요한 ".repeat(6)}사항`;
    const blocks = Array.from({ length: 6 }, (_, k) => ({
      headings: [],
      lines: [`제${k + 1}조 다음 사항은 시험위원회의 심의를 거쳐야 한다.`, ...Array.from({ length: 8 }, (_, n) => item(n + 1))],
    }));
    const units = group(blocks);
    expect(units.length).toBeGreaterThan(3);
    for (const unit of units) {
      expect(unit.text.length).toBeLessThanOrEqual(488);
      expect(unit.text).not.toMatch(/거쳐야 한다\.$/);
      expect(unit.text).not.toMatch(/^1\. /);
      expect(PASSAGE_END.test(unit.text)).toBe(true);
    }
  });

  it("cuts a line longer than a card into its sentences, after a space", () => {
    const sentence = `${"시험은 공정하고 투명하게 실시하여야 하며 ".repeat(4)}그 결과를 공개한다.`;
    const line = `제1조 ${Array.from({ length: 6 }, () => sentence).join(" ")}`;
    const units = group([{ headings: [], lines: [line] }]);
    expect(units.length).toBeGreaterThan(1);
    expect(units.slice(1).every((unit) => unit.joinBefore === " ")).toBe(true);
    expect(join(units)).toBe(line);
    for (const unit of units) expect(endsComplete(unit.text, "ko")).toBe(true);
  });

  it("knows a statute's items", () => {
    expect(ITEM.test("1. 내무부")).toBe(true);
    expect(ITEM.test("1의2. 시험")).toBe(true);
    expect(ITEM.test("가. 시험에 응하는 사람")).toBe(true);
    expect(ITEM.test("제1조 본법은")).toBe(false);
    expect(PASSAGE_END.test("제14조 정부에 좌의 행정각부를 둔다.\n1. 내무부\n2. 외무부")).toBe(true);
    expect(PASSAGE_END.test("대한민국국회의장 이승만")).toBe(false);
  });
});

const cached = LAWS.every((law) => existsSync(join(WEB_CACHE_DIR, lawCacheName(law))));

describe.skipIf(!cached)("cached sources: the versions landmark-laws pins", () => {
  const read = (law) => parseLaw(readFileSync(join(WEB_CACHE_DIR, lawCacheName(law)), "utf8"));

  it("are each the enacted version of its law, as LAWS lists it", () => {
    for (const law of LAWS) {
      const { name, header } = read(law);
      expect(name).toBe(law.name);
      expect(header).toMatchObject({ no: law.no, promulgated: law.promulgated, kind: "제정" });
      expect(dateKey(header.effective)).toBe(law.efYd);
    }
  });

  it("parse in full: 정부조직법's 47 articles under six chapters, 민법's 1,111", () => {
    const government = read(LAWS[0]);
    expect(government.body.filter((item) => item.article)).toHaveLength(47);
    expect(government.body.filter((item) => item.heading).map((item) => item.heading)).toEqual([
      "제1장 총칙",
      "제2장 국무원과 국무총리",
      "제3장 행정각부",
      "제4장 국무총리소속기관",
      "제5장 고시위원회",
      "제6장 감찰위원회",
    ]);
    expect(government.body[1].lines).toEqual(["제1조 본법은 정부의 행정조직의 대강을 정하여 통일적이고 체계있는 국무수행을 기함을 목적으로 한다."]);
    expect(government.supplements[0].lines.at(-1)).toBe("대한민국국회의장은 대한민국국회에서 제정된 대한민국정부조직법을 이에 공포한다.");
    const civil = read(LAWS.find((law) => law.name === "민법"));
    expect(civil.body.filter((item) => item.article)).toHaveLength(1111);
  });

  it("show what was amended before a law took effect: the 상법's 부칙 제7조 and another act's 부칙", () => {
    const commercial = read(LAWS.find((law) => law.name === "상법"));
    expect(commercial.later.map((entry) => entry.tag)).toEqual(["<개정 1962. 12. 12.>"]);
    expect(commercial.later[0].text).toMatch(/^제7조 \(무기명식채권소지인의 공탁의 방법\)/);
    expect(commercial.supplements.map((s) => s.no)).toEqual([1000, 1212]);
    const disability = read(LAWS.find((law) => law.no === 8341));
    expect(disability.supplements.map((s) => [s.no, s.act])).toEqual([
      [8341, null],
      [8974, "건축법"],
    ]);
  });
});

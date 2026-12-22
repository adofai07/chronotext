// Tests for the Japanese Wikisource helper, scripts/works/ja/_wikisource.mjs.
//
// Nothing here touches the network: the fetching suites give the helper a fake Wikimedia API, either
// as helpers.wsFetch directly or behind the shared paced fetcher with a fake fetch and a cache in a
// temporary folder.

import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { createPacedFetcher } from "../ko/_http.mjs";
import { BREAK, JA_TEMPLATES, WS_API, cleanJaWikitext, jaParagraphs, splitHeadings, wsLatest, wsRevision, wsRevisions } from "./_wikisource.mjs";

const tmp = mkdtempSync(join(tmpdir(), "ja-wikisource-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

/** The ideographic (full-width) space, written out so that it cannot be lost to an editor. */
const IDEO = String.fromCharCode(0x3000);

function fakeResponse(status, body = "") {
  return { ok: status >= 200 && status < 300, status, headers: { get: () => null }, text: async () => body };
}

/**
 * A fake API over `pages` ({ title, pageid, revisions: [{ revid, content }] }, plus `redirectFrom`):
 * answers prop=revisions by revids or titles as MediaWiki does with formatversion=2.
 */
function fakeApi(pages) {
  const requests = [];
  const answer = (url) => {
    const q = Object.fromEntries(new URL(url).searchParams);
    requests.push(q);
    const query = {};
    if (q.revids) {
      query.pages = [];
      for (const id of q.revids.split("|").map(Number)) {
        const page = pages.find((p) => p.revisions.some((r) => r.revid === id));
        if (!page) (query.badrevids ??= {})[id] = { revid: id, missing: true };
        else query.pages.push({ pageid: page.pageid, ns: 0, title: page.title, revisions: page.revisions.filter((r) => r.revid === id).map((r) => ({ revid: r.revid, timestamp: "2023-05-16T17:00:00Z", slots: { main: r.hidden ? { texthidden: true } : { content: r.content } } })) });
      }
    } else {
      query.normalized = [];
      query.redirects = [];
      query.pages = [];
      for (const asked of q.titles.split("|")) {
        let title = asked.replace(/_/g, " ");
        if (title !== asked) query.normalized.push({ from: asked, to: title });
        const redirect = pages.find((p) => p.redirectFrom === title);
        if (redirect) {
          query.redirects.push({ from: title, to: redirect.title });
          title = redirect.title;
        }
        const page = pages.find((p) => p.title === title);
        query.pages.push(page ? { pageid: page.pageid, ns: 0, title, revisions: [{ revid: page.revisions.at(-1).revid, timestamp: "2026-11-19T01:46:52Z" }] } : { ns: 0, title, missing: true });
      }
    }
    return JSON.stringify({ batchcomplete: true, query });
  };
  return { requests, answer };
}

const PAGES = [
  { title: "竹取物語 (國民文庫)", pageid: 5251, revisions: [{ revid: 247867, content: "今は昔竹取の翁といふものありけり。" }], redirectFrom: "竹取物語(國民文庫)" },
  { title: "創世記(口語訳)", pageid: 6582, revisions: [{ revid: 173561, content: "はじめに神は天と地とを創造された。" }, { revid: 203836, content: "", hidden: true }] },
  ...Array.from({ length: 55 }, (_, i) => ({ title: `頁${i + 1}`, pageid: 100 + i, revisions: [{ revid: 1000 + i, content: `本文${i + 1}` }] })),
];

/** helpers whose wsFetch answers from the fake API and records each cache name it was given. */
function fakeHelpers(pages = PAGES) {
  const api = fakeApi(pages);
  const names = [];
  const wsFetch = async (helpers, url, name, { validate } = {}) => {
    names.push(name);
    const text = api.answer(url);
    validate?.(text);
    return text;
  };
  return { helpers: { wsFetch }, requests: api.requests, names };
}

describe("wsRevision", () => {
  it("fetches one pinned revision through the API, cached by its revid", async () => {
    const { helpers, requests, names } = fakeHelpers();
    const page = await wsRevision(helpers, 173561, { title: "創世記(口語訳)" });
    expect(page).toEqual({ title: "創世記(口語訳)", pageid: 6582, revid: 173561, timestamp: "2023-05-16T17:00:00Z", content: "はじめに神は天と地とを創造された。" });
    expect(requests[0]).toMatchObject({ action: "query", prop: "revisions", rvprop: "content|ids|timestamp", rvslots: "main", revids: "173561", format: "json", formatversion: "2" });
    expect(names).toEqual(["ja/ws/rev-173561.json"]);
  });

  it("throws on a revid of another page, a missing revid and hidden text", async () => {
    const { helpers } = fakeHelpers();
    await expect(wsRevision(helpers, 173561, { title: "出エジプト記(口語訳)" })).rejects.toThrow(/is "創世記\(口語訳\)", not "出エジプト記\(口語訳\)"/);
    await expect(wsRevision(helpers, 999)).rejects.toThrow(/missing revid 999/);
    await expect(wsRevision(helpers, 203836)).rejects.toThrow(/no text for revid 203836 \(hidden\)/);
    await expect(wsRevision(helpers, "abc")).rejects.toThrow(/bad revid/);
  });

  it("keeps the request ASCII", async () => {
    let url;
    const helpers = { wsFetch: async (h, u) => ((url = u), fakeApi(PAGES).answer(u)) };
    await wsLatest(helpers, ["竹取物語 (國民文庫)"]);
    expect(url.startsWith(`${WS_API}?`)).toBe(true);
    expect(url).not.toMatch(/[^\x20-\x7e]/);
  });

  it("does not cache an API error", async () => {
    const cacheDir = join(tmp, "error");
    const wsFetch = createPacedFetcher({ cacheDir, interval: 0, sleep: async () => {}, stampFile: join(tmp, "stamp"), fetchImpl: async () => fakeResponse(200, JSON.stringify({ error: { code: "badinteger", info: "Invalid value" } })) });
    await expect(wsRevision({ wsFetch }, 5)).rejects.toThrow(/Wikisource API error badinteger: Invalid value/);
    expect(existsSync(join(cacheDir, "ja/ws/rev-5.json"))).toBe(false);
  });

  it("serves a second call from the cache", async () => {
    let calls = 0;
    const api = fakeApi(PAGES);
    const wsFetch = createPacedFetcher({ cacheDir: join(tmp, "cache"), interval: 0, sleep: async () => {}, stampFile: join(tmp, "stamp"), fetchImpl: async (url) => (calls++, fakeResponse(200, api.answer(url))) });
    const first = await wsRevision({ wsFetch }, 247867);
    expect(await wsRevision({ wsFetch }, 247867)).toEqual(first);
    expect(calls).toBe(1);
  });
});

describe("wsRevisions", () => {
  it("returns the revisions in the order asked, checking titles where given", async () => {
    const { helpers } = fakeHelpers();
    const pages = await wsRevisions(helpers, [[173561, "創世記(口語訳)"], 247867]);
    expect(pages.map((p) => p.title)).toEqual(["創世記(口語訳)", "竹取物語 (國民文庫)"]);
  });
});

describe("wsLatest", () => {
  it("maps titles as given through normalisation and redirects to their current revision", async () => {
    const { helpers, requests } = fakeHelpers();
    const latest = await wsLatest(helpers, ["竹取物語(國民文庫)", "創世記(口語訳)"]);
    expect([...latest.keys()]).toEqual(["竹取物語(國民文庫)", "創世記(口語訳)"]);
    expect(latest.get("竹取物語(國民文庫)")).toEqual({ title: "竹取物語 (國民文庫)", pageid: 5251, revid: 247867, timestamp: "2026-11-19T01:46:52Z" });
    expect(latest.get("創世記(口語訳)").revid).toBe(203836);
    expect(requests[0]).toMatchObject({ rvprop: "ids|timestamp", redirects: "1" });
    expect(requests[0].rvslots).toBeUndefined();
  });

  it("asks for at most 50 titles at a time and throws on a missing page", async () => {
    const { helpers, requests } = fakeHelpers();
    const titles = Array.from({ length: 55 }, (_, i) => `頁${i + 1}`);
    expect((await wsLatest(helpers, titles)).size).toBe(55);
    expect(requests.map((q) => q.titles.split("|").length)).toEqual([50, 5]);
    await expect(wsLatest(helpers, ["頁1", "ない頁"])).rejects.toThrow(/missing "ない頁"/);
    await expect(wsLatest(helpers, [])).rejects.toThrow(/give titles/);
  });
});

describe("cleanJaWikitext", () => {
  it("keeps the base of ruby and writes the くの字点 as 〳〵 and 〴〵", () => {
    expect(cleanJaWikitext("髪上せさせ{{r|裳着|もぎ}}す。{{ルビ|帳|ちやう}}の内")).toBe("髪上せさせ裳着す。帳の内");
    expect(cleanJaWikitext("翁やう{{く}}豐に、返す{{ぐ}}本意なく、{{〱}}{{gu}}")).toBe("翁やう〳〵豐に、返す〴〵本意なく、〳〵〴〵");
  });

  it("drops the page furniture, its categories and the tail after a notes heading", () => {
    const page = [
      "{{other versions|竹取物語}}",
      "{{header",
      "| title    = 竹取物語 (國民文庫)",
      "| notes    = {{Textquality|100%}}",
      "}}",
      "{{テンプレート:Sakujo/本体|(*)口語旧約聖書}}{{Copyrights}}",
      "{{Pathnav|聖書|口語旧約聖書}}",
      "今は昔竹取の翁といふものありけり。",
      "== 脚注 ==",
      "<references/>",
      "{{DEFAULTSORT:たけとりものかたり}}",
      "[[カテゴリ:竹取物語]][[Category:国民文庫]]",
      "{{PD-Japan-auto-expired}}",
    ].join("\n");
    expect(cleanJaWikitext(page)).toBe("今は昔竹取の翁といふものありけり。");
    expect(cleanJaWikitext("本文[[カテゴリ:竹取物語]][[画像:x.png|thumb]]。")).toBe("本文。");
  });

  it("keeps a full-width space inside a line and drops indentation and line-end blanks", () => {
    expect(cleanJaWikitext(`${IDEO}${IDEO}竹取物語${IDEO}了`)).toBe(`竹取物語${IDEO}了`);
    expect(cleanJaWikitext(`何事ぞ！${IDEO}と言ふ。 `)).toBe(`何事ぞ！${IDEO}と言ふ。`);
  });

  it("still makes a line of scene-break marks spaced with full-width spaces a BREAK", () => {
    expect(jaParagraphs(cleanJaWikitext(`一\n\n${IDEO}${IDEO}${IDEO}＊${IDEO}${IDEO}＊${IDEO}${IDEO}＊\n\n二`))).toEqual(["一", BREAK, "二"]);
    expect(jaParagraphs(cleanJaWikitext(`一\n<center>＊${IDEO}＊${IDEO}＊</center>\n二`))).toEqual(["一", BREAK, "二"]);
  });

  it("still ends a link's address at a full-width space", () => {
    expect(cleanJaWikitext(`（[http://www.aozora.gr.jp/soramoyou/soramoyou1997.html${IDEO}そらもよう 1997年10月29日]）`)).toBe("（そらもよう 1997年10月29日）");
  });

  it("leaves full-width marks and ASCII brackets alone and composes to NFC only", () => {
    expect(cleanJaWikitext("（＊ママ）「１」<b>強</b>a<c")).toBe("（＊ママ）「１」強a<c");
    expect(cleanJaWikitext(`か${String.fromCharCode(0x3099)}`)).toBe("が"); // a combining dakuten composes
  });

  it("throws on an unknown template unless the module says what it means", () => {
    expect(() => cleanJaWikitext("{{verse|1|1}}はじめに")).toThrow(/unknown template\(s\) \{\{verse\}\}/);
    const verse = (t) => `\n\n[${t.positional.join(":")}]\n`;
    expect(cleanJaWikitext("{{verse|1|1}}\nはじめに", { templates: { verse } })).toBe("[1:1]\n\nはじめに");
    expect(Object.keys(JA_TEMPLATES)).toEqual(expect.arrayContaining(["r", "く", "ぐ", "header"]));
  });

  it("keeps headings for splitHeadings", () => {
    const sections = splitHeadings(cleanJaWikitext("==第1章==\n\nはじめに\n\n== 第2章 ==\n\nこうして"));
    expect(sections.map((s) => [s.title, s.body])).toEqual([["第1章", "はじめに"], ["第2章", "こうして"]]);
  });
});

describe("jaParagraphs", () => {
  it("joins wrapped lines with nothing and keeps full-width spaces inside a line", () => {
    expect(jaParagraphs(`${IDEO}今は昔\n竹取の翁！${IDEO}と\n\n二つ目`)).toEqual([`今は昔竹取の翁！${IDEO}と`, "二つ目"]);
  });

  it("keeps BREAK on its own and offers the lines and poem layouts", () => {
    expect(jaParagraphs(`一\n${BREAK}\n二`)).toEqual(["一", BREAK, "二"]);
    expect(jaParagraphs("海山の\nみちに\n\n次", { wrap: "lines" })).toEqual(["海山の", "みちに", "次"]);
    expect(jaParagraphs("海山の\nみちに", { wrap: "keep" })).toEqual(["海山の\nみちに"]);
  });
});

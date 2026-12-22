import { describe, expect, it } from "vitest";
import { CATALOG, type WorkMeta } from "../data";
import { LOCALE_LANGUAGES, LOCALES, STRINGS, localeOf, localesWithWorks } from "./strings";

// The catalog's English and Korean works, without a Japanese one and with one, so these hold whatever else it holds.
const BOTCHAN: WorkMeta = { ...CATALOG[0], id: "botchan", title: "坊っちゃん", language: "ja" };
const WITHOUT_JA = CATALOG.filter((work) => work.language === "en" || work.language === "ko");
const WITH_JA = [...WITHOUT_JA, BOTCHAN];

/** Every leaf string of a dictionary, with functions called on sample arguments. */
function leaves(value: unknown, path = ""): Array<[string, string]> {
  if (typeof value === "string") return [[path, value]];
  if (typeof value === "function") return [[path, String((value as (...args: unknown[]) => unknown)("x", "y"))]];
  if (Array.isArray(value)) return value.flatMap((v, i) => leaves(v, `${path}[${i}]`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [];
}

describe("interface strings", () => {
  it("offers English, Korean and Japanese", () => {
    expect(LOCALES.map((l) => l.id)).toEqual(["en", "ko", "ja"]);
  });

  it("shows classical Chinese in the Korean interface, and each language in one interface only", () => {
    expect(LOCALE_LANGUAGES).toEqual({ en: ["en"], ko: ["ko", "lzh"], ja: ["ja"] });
    expect(localeOf("en")).toBe("en");
    expect(localeOf("ko")).toBe("ko");
    expect(localeOf("lzh")).toBe("ko");
    expect(localeOf("ja")).toBe("ja");
    expect(localeOf("fr")).toBeUndefined();
    const all = Object.values(LOCALE_LANGUAGES).flat();
    expect(new Set(all).size).toBe(all.length);
  });

  it("offers an interface only once it has works to show, in menu order", () => {
    const offered = (works: WorkMeta[]) => localesWithWorks(works).map(({ id }) => id);
    expect(offered(WITHOUT_JA)).toEqual(["en", "ko"]);
    expect(offered(WITH_JA)).toEqual(["en", "ko", "ja"]);
    expect(offered([BOTCHAN, ...WITHOUT_JA.filter((work) => work.language === "en")])).toEqual(["en", "ja"]);
    // Classical Chinese alone is enough for the Korean interface.
    expect(offered(CATALOG.filter((work) => work.language === "lzh"))).toEqual(["ko"]);
    expect(offered([])).toEqual([]);
  });

  it("translates every English string into Korean", () => {
    const en = new Map(leaves(STRINGS.en));
    const ko = new Map(leaves(STRINGS.ko));
    expect([...ko.keys()]).toEqual([...en.keys()]);
    for (const [key, text] of ko) {
      expect(text, key).toMatch(/\S/);
      // Korean text, not English left in place (codes, numbers and the logo aside).
      if (/[a-z]{3}/.test(en.get(key)!) && !["numberLocale", "home"].includes(key)) expect(text, key).toMatch(/[가-힣]/);
    }
  });

  it("translates every English string into Japanese", () => {
    const en = new Map(leaves(STRINGS.en));
    const ja = new Map(leaves(STRINGS.ja));
    expect([...ja.keys()]).toEqual([...en.keys()]);
    for (const [key, text] of ja) {
      expect(text, key).toMatch(/\S/);
      // Japanese text, not English or Korean left in place (codes, numbers and the logo aside).
      expect(text, key).not.toMatch(/[가-힣]/);
      if (/[a-z]{3}/.test(en.get(key)!) && !["numberLocale", "home"].includes(key)) {
        expect(text, key).toMatch(/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u);
      }
    }
  });

  it("phrases the empty catalog naturally in every language", () => {
    expect(STRINGS.en.noMatch("dune", "Novels")).toBe("No works match “dune” in Novels");
    expect(STRINGS.ko.noMatch("", null)).toBe("작품이 없습니다");
    expect(STRINGS.ko.noMatch("봄봄", "소설")).toBe("소설 분류에 “봄봄” 검색 결과가 없습니다");
    expect(STRINGS.ja.noMatch("", null)).toBe("作品がありません");
    expect(STRINGS.ja.noMatch("坊っちゃん", "小説")).toBe("小説には「坊っちゃん」に一致する作品がありません");
  });

  it("lists a round's positions as each language does", () => {
    expect(STRINGS.en.roundPositions("12%", "45%", "80%")).toBe("Round passages at 12%, 45%, 80% of the work");
    expect(STRINGS.ko.roundPositions("12%", "45%", "80%")).toBe("이번 구절들은 작품의 12%, 45%, 80% 지점에 있습니다");
    expect(STRINGS.ja.roundPositions("12%", "45%", "80%")).toBe("今回出題した各節は、作品の12%、45%、80%の位置にあります");
    expect(STRINGS.ja.roundPositions("7%", "93%")).toBe("今回出題した各節は、作品の7%、93%の位置にあります");
  });
});

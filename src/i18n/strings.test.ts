import { describe, expect, it } from "vitest";
import { LOCALE_LANGUAGES, LOCALES, STRINGS, localeOf } from "./strings";

/** Every leaf string of a dictionary, with functions called on sample arguments. */
function leaves(value: unknown, path = ""): Array<[string, string]> {
  if (typeof value === "string") return [[path, value]];
  if (typeof value === "function") return [[path, String((value as (...args: unknown[]) => unknown)("x", "y"))]];
  if (Array.isArray(value)) return value.flatMap((v, i) => leaves(v, `${path}[${i}]`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [];
}

describe("interface strings", () => {
  it("offers English and Korean", () => {
    expect(LOCALES.map((l) => l.id)).toEqual(["en", "ko"]);
  });

  it("shows classical Chinese in the Korean interface, and each language in one interface only", () => {
    expect(LOCALE_LANGUAGES).toEqual({ en: ["en"], ko: ["ko", "lzh"] });
    expect(localeOf("en")).toBe("en");
    expect(localeOf("ko")).toBe("ko");
    expect(localeOf("lzh")).toBe("ko");
    expect(localeOf("fr")).toBeUndefined();
    const all = Object.values(LOCALE_LANGUAGES).flat();
    expect(new Set(all).size).toBe(all.length);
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

  it("phrases the empty catalog naturally in both languages", () => {
    expect(STRINGS.en.noMatch("dune", "Novels")).toBe("No works match “dune” in Novels");
    expect(STRINGS.ko.noMatch("", null)).toBe("작품이 없습니다");
    expect(STRINGS.ko.noMatch("봄봄", "소설")).toBe("소설 분류에 “봄봄” 검색 결과가 없습니다");
  });
});

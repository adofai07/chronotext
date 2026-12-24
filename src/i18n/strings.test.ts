import { describe, expect, it } from "vitest";
import { CATALOG, type CautionReason, type WorkMeta } from "../data";
import { LOCALE_LANGUAGES, LOCALES, STRINGS, localeOf, localesWithWorks } from "./strings";

// The catalog's English and Korean works, alone and with a Japanese or a Spanish one, so these hold whatever else it holds.
const BOTCHAN: WorkMeta = { ...CATALOG[0], id: "botchan", title: "坊っちゃん", language: "ja" };
const QUIJOTE: WorkMeta = { ...CATALOG[0], id: "quijote", title: "Don Quijote de la Mancha", language: "es" };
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
  it("offers English, Korean, Japanese and Spanish", () => {
    expect(LOCALES.map((l) => l.id)).toEqual(["en", "ko", "ja", "es"]);
  });

  it("shows classical Chinese in the Korean interface, and each language in one interface only", () => {
    expect(LOCALE_LANGUAGES).toEqual({ en: ["en"], ko: ["ko", "lzh"], ja: ["ja"], es: ["es"] });
    expect(localeOf("en")).toBe("en");
    expect(localeOf("ko")).toBe("ko");
    expect(localeOf("lzh")).toBe("ko");
    expect(localeOf("ja")).toBe("ja");
    expect(localeOf("es")).toBe("es");
    expect(localeOf("fr")).toBeUndefined();
    const all = Object.values(LOCALE_LANGUAGES).flat();
    expect(new Set(all).size).toBe(all.length);
  });

  it("offers an interface only once it has works to show, in menu order", () => {
    const offered = (works: WorkMeta[]) => localesWithWorks(works).map(({ id }) => id);
    expect(offered(WITHOUT_JA)).toEqual(["en", "ko"]);
    expect(offered(WITH_JA)).toEqual(["en", "ko", "ja"]);
    expect(offered([QUIJOTE, ...WITH_JA])).toEqual(["en", "ko", "ja", "es"]);
    expect(offered([BOTCHAN, ...WITHOUT_JA.filter((work) => work.language === "en")])).toEqual(["en", "ja"]);
    expect(offered([QUIJOTE])).toEqual(["es"]);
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

  it("translates every English string into Spanish", () => {
    const en = new Map(leaves(STRINGS.en));
    const es = new Map(leaves(STRINGS.es));
    expect([...es.keys()]).toEqual([...en.keys()]);
    for (const [key, text] of es) {
      expect(text, key).toMatch(/\S/);
      // Spanish text, not Korean or Japanese left in place, nor the English it translates.
      expect(text, key).not.toMatch(/[\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u);
      if (/[a-z]{3}/.test(en.get(key)!)) expect(text, key).not.toBe(en.get(key));
      // Spanish opens every question and exclamation with an inverted mark.
      expect(text.split("¿").length, key).toBe(text.split("?").length);
      expect(text.split("¡").length, key).toBe(text.split("!").length);
    }
    // Spelled with its accents, ñ and inverted marks, not in plain ASCII.
    const all = [...es.values()].join(" ");
    for (const letter of "áéíóúñ¡") expect(all).toContain(letter);
  });

  it("phrases the empty catalog naturally in every language", () => {
    expect(STRINGS.en.noMatch("dune", "Novels")).toBe("No works match “dune” in Novels");
    expect(STRINGS.ko.noMatch("", null)).toBe("작품이 없습니다");
    expect(STRINGS.ko.noMatch("봄봄", "소설")).toBe("소설 분류에 “봄봄” 검색 결과가 없습니다");
    expect(STRINGS.ja.noMatch("", null)).toBe("作品がありません");
    expect(STRINGS.ja.noMatch("坊っちゃん", "小説")).toBe("小説には「坊っちゃん」に一致する作品がありません");
    expect(STRINGS.es.noMatch("", null)).toBe("No hay obras");
    expect(STRINGS.es.noMatch("quijote", "Novela")).toBe("No hay obras que coincidan con «quijote» en Novela");
    expect(STRINGS.es.noMatch("", STRINGS.es.categories["fairy-tales-kids"])).toBe("No hay obras en Cuentos y literatura infantil");
  });

  it("sets the % sign apart from the number in Spanish, with a no-break space", () => {
    expect(STRINGS.es.through("45,3")).toBe("Al 45,3\u00A0%");
    expect(STRINGS.es.throughWork(45)).toBe("Al 45\u00A0% de la obra");
    expect(STRINGS.en.through("45.3")).toBe("45.3% through");
    expect(STRINGS.en.throughWork(45)).toBe("45% of the way through the work");
  });

  it("counts a single work in the singular in Spanish", () => {
    expect(STRINGS.es.workCount(0)).toBe("00 obras");
    expect(STRINGS.es.workCount(1)).toBe("01 obra");
    expect(STRINGS.es.workCount(12)).toBe("12 obras");
  });

  it("explains each caution in one sentence of every interface language", () => {
    const reasons: CautionReason[] = ["ocr", "ocr-part", "machine-read", "unproofread"];
    for (const { id } of LOCALES) {
      const cautions = STRINGS[id].cautions;
      expect(Object.keys(cautions), id).toEqual(reasons);
      // Four reasons, four different things to say.
      expect(new Set(Object.values(cautions)).size, id).toBe(reasons.length);
      for (const reason of reasons) {
        const note = cautions[reason];
        // One sentence: a single full stop, at its end (Japanese's own, 。, in Japanese).
        expect(note.endsWith(id === "ja" ? "。" : "."), `${id} ${reason}`).toBe(true);
        expect(note.split(/[.!?。！？]/).length, `${id} ${reason}`).toBe(2);
        // Text read from scans names the OCR that read it, a word every interface writes the same way.
        if (reason === "ocr" || reason === "ocr-part") expect(note, `${id} ${reason}`).toContain("OCR");
      }
    }
    expect(STRINGS.en.cautions.ocr).toBe("This text was read from scans by OCR and corrected, but not proofread: a few words may be wrong.");
    expect(STRINGS.ko.cautions["ocr-part"]).toBe("본문 일부는 스캔본을 OCR로 읽은 것이라 그 부분의 몇몇 낱말이 틀렸을 수 있습니다.");
    expect(STRINGS.ja.cautions["machine-read"]).toBe("出典の資料自体が紙面の画像を機械で読み取ったもので、誤りを含むことがあります。");
    expect(STRINGS.es.cautions.unproofread).toBe("Esta transcripción no se ha cotejado con la edición impresa y todavía contiene errores.");
  });

  it("lists a round's positions as each language does", () => {
    expect(STRINGS.en.roundPositions("12%", "45%", "80%")).toBe("Round passages at 12%, 45%, 80% of the work");
    expect(STRINGS.ko.roundPositions("12%", "45%", "80%")).toBe("이번 구절들은 작품의 12%, 45%, 80% 지점에 있습니다");
    expect(STRINGS.ja.roundPositions("12%", "45%", "80%")).toBe("今回出題した各節は、作品の12%、45%、80%の位置にあります");
    expect(STRINGS.ja.roundPositions("7%", "93%")).toBe("今回出題した各節は、作品の7%、93%の位置にあります");
    expect(STRINGS.es.roundPositions("12%", "45%", "80%")).toBe("Pasajes de la ronda al 12%, 45% y 80% de la obra");
    expect(STRINGS.es.roundPositions("7%", "93%")).toBe("Pasajes de la ronda al 7% y 93% de la obra");
  });
});

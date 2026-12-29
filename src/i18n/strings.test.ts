import { describe, expect, it } from "vitest";
import { CATALOG, type CautionReason, type WorkMeta } from "../data";
import { LOCALE_LANGUAGES, LOCALES, STRINGS, localeOf, localesWithWorks } from "./strings";

// The catalog's English and Korean works, alone and with a Japanese, Spanish, German or French one, so these hold whatever
// else it holds.
const BOTCHAN: WorkMeta = { ...CATALOG[0], id: "botchan", title: "坊っちゃん", language: "ja" };
const QUIJOTE: WorkMeta = { ...CATALOG[0], id: "quijote", title: "Don Quijote de la Mancha", language: "es" };
const EFFI: WorkMeta = { ...CATALOG[0], id: "effi-briest", title: "Effi Briest", language: "de" };
const GERMINAL: WorkMeta = { ...CATALOG[0], id: "germinal", title: "Germinal", language: "fr" };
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
  it("offers English, Korean, Japanese, Spanish, German and French", () => {
    expect(LOCALES.map((l) => l.id)).toEqual(["en", "ko", "ja", "es", "de", "fr"]);
    // Each named in its own language, as the menu lists it.
    expect(LOCALES.map((l) => l.label)).toEqual(["English", "한국어", "日本語", "Español", "Deutsch", "Français"]);
  });

  it("shows classical Chinese in the Korean interface, and each language in one interface only", () => {
    expect(LOCALE_LANGUAGES).toEqual({ en: ["en"], ko: ["ko", "lzh"], ja: ["ja"], es: ["es"], de: ["de"], fr: ["fr"] });
    expect(localeOf("en")).toBe("en");
    expect(localeOf("ko")).toBe("ko");
    expect(localeOf("lzh")).toBe("ko");
    expect(localeOf("ja")).toBe("ja");
    expect(localeOf("es")).toBe("es");
    expect(localeOf("de")).toBe("de");
    expect(localeOf("fr")).toBe("fr");
    expect(localeOf("it")).toBeUndefined();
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
    // German and French are translated before their first works are built, and offered with them.
    expect(offered([GERMINAL, ...WITH_JA])).toEqual(["en", "ko", "ja", "fr"]);
    expect(offered([GERMINAL, EFFI, QUIJOTE, ...WITH_JA])).toEqual(["en", "ko", "ja", "es", "de", "fr"]);
    expect(offered([EFFI])).toEqual(["de"]);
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

  it("translates every English string into German", () => {
    const en = new Map(leaves(STRINGS.en));
    const de = new Map(leaves(STRINGS.de));
    expect([...de.keys()]).toEqual([...en.keys()]);
    for (const [key, text] of de) {
      expect(text, key).toMatch(/\S/);
      // German text, not Korean or Japanese left in place, nor the English it translates.
      expect(text, key).not.toMatch(/[\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u);
      if (/[a-z]{3}/.test(en.get(key)!)) expect(text, key).not.toBe(en.get(key));
      // German quotes with „…“, and with no straight quotes or the English “ as an opener.
      expect(text, key).not.toMatch(/["'«»]/);
      expect(text.split("„").length, key).toBe(text.split("“").length);
      expect(text, key).not.toMatch(/“[\p{L}\p{N}]/u);
    }
    // Spelled with its umlauts and ß, not in plain ASCII.
    const all = [...de.values()].join(" ");
    for (const letter of "äöüß„“") expect(all).toContain(letter);
  });

  it("translates every English string into French", () => {
    const en = new Map(leaves(STRINGS.en));
    const fr = new Map(leaves(STRINGS.fr));
    expect([...fr.keys()]).toEqual([...en.keys()]);
    // French words that English spells the same way.
    const shared = new Set(["source", "passagesStat", "passages", "exact", "position"]);
    for (const [key, text] of fr) {
      expect(text, key).toMatch(/\S/);
      // French text, not Korean or Japanese left in place, nor the English it translates.
      expect(text, key).not.toMatch(/[\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u);
      if (/[a-z]{3}/.test(en.get(key)!) && !shared.has(key)) expect(text, key).not.toBe(en.get(key));
      // Its apostrophe is the typographic ’, and it quotes with « », never with straight quotes.
      expect(text, key).not.toMatch(/["'“”]/);
    }
    // Spelled with its accents, cedilla and œ, not in plain ASCII.
    const all = [...fr.values()].join(" ");
    for (const letter of "éèàçœ’«»") expect(all).toContain(letter);
  });

  it("sets French punctuation apart with the no-break spaces French typography asks for", () => {
    for (const [key, text] of leaves(STRINGS.fr)) {
      // A narrow no-break space before ; ! ? » and after «, and a no-break space before : and %: never a plain space,
      // nor none, so the mark never starts a line or runs into the word.
      for (const [, before] of text.matchAll(/(.)(?=[;!?»])/gu)) expect(before, key).toBe("\u202F");
      for (const [, after] of text.matchAll(/«(.)/gu)) expect(after, key).toBe("\u202F");
      for (const [, before] of text.matchAll(/(.)(?=[:%])/gu)) expect(before, key).toBe("\u00A0");
    }
    // Every one of them appears, so the checks above check something.
    const all = leaves(STRINGS.fr).map(([, text]) => text).join(" ");
    for (const mark of ["\u202F!", "«\u202F", "\u202F»", "\u00A0:", "\u00A0%"]) expect(all).toContain(mark);
  });

  it("writes the percentages it spells out itself as Intl writes the others, in every language", () => {
    // The bar's scale, the results and the round's positions take their percentages from Intl (TimelineBar's
    // formatPercent), so a position the strings set beside a number must set its % sign as Intl does: "45 %" with a
    // no-break space in Spanish, German and French, "45%" in English, Korean and Japanese.
    for (const { id } of LOCALES) {
      const { numberLocale, through, throughWork } = STRINGS[id];
      const digits = new Intl.NumberFormat(numberLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(45.3);
      const percent = (value: number, decimals: number) =>
        new Intl.NumberFormat(numberLocale, { style: "percent", minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
      expect(through(digits), id).toContain(percent(0.453, 1));
      expect(throughWork(45), id).toContain(percent(0.45, 0));
    }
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
    expect(STRINGS.de.noMatch("", null)).toBe("Keine Werke");
    expect(STRINGS.de.noMatch("faust", null)).toBe("Kein Werk passt zu „faust“");
    expect(STRINGS.de.noMatch("faust", "Romane")).toBe("Kein Werk in der Kategorie Romane passt zu „faust“");
    expect(STRINGS.de.noMatch("", STRINGS.de.categories["fairy-tales-kids"])).toBe("Keine Werke in der Kategorie Märchen & Kinderbücher");
    expect(STRINGS.fr.noMatch("", null)).toBe("Aucune œuvre");
    expect(STRINGS.fr.noMatch("germinal", null)).toBe("Aucune œuvre ne correspond à «\u202Fgerminal\u202F»");
    expect(STRINGS.fr.noMatch("germinal", "Romans")).toBe("Aucune œuvre ne correspond à «\u202Fgerminal\u202F» dans la catégorie Romans");
    expect(STRINGS.fr.noMatch("", STRINGS.fr.categories["fairy-tales-kids"])).toBe("Aucune œuvre dans la catégorie Contes et jeunesse");
  });

  it("sets the % sign apart from the number in Spanish, German and French, with a no-break space", () => {
    expect(STRINGS.es.through("45,3")).toBe("Al 45,3\u00A0%");
    expect(STRINGS.es.throughWork(45)).toBe("Al 45\u00A0% de la obra");
    expect(STRINGS.de.through("45,3")).toBe("Bei 45,3\u00A0%");
    expect(STRINGS.de.throughWork(45)).toBe("Bei 45\u00A0% des Werks");
    expect(STRINGS.fr.through("45,3")).toBe("À 45,3\u00A0%");
    expect(STRINGS.fr.throughWork(45)).toBe("À 45\u00A0% de l’œuvre");
    expect(STRINGS.en.through("45.3")).toBe("45.3% through");
    expect(STRINGS.en.throughWork(45)).toBe("45% of the way through the work");
  });

  it("counts a single work in the singular in Spanish and German, and none or one in French", () => {
    expect(STRINGS.es.workCount(0)).toBe("00 obras");
    expect(STRINGS.es.workCount(1)).toBe("01 obra");
    expect(STRINGS.es.workCount(12)).toBe("12 obras");
    expect(STRINGS.de.workCount(0)).toBe("00 Werke");
    expect(STRINGS.de.workCount(1)).toBe("01 Werk");
    expect(STRINGS.de.workCount(12)).toBe("12 Werke");
    expect(STRINGS.fr.workCount(0)).toBe("00 œuvre");
    expect(STRINGS.fr.workCount(1)).toBe("01 œuvre");
    expect(STRINGS.fr.workCount(2)).toBe("02 œuvres");
    expect(STRINGS.fr.workCount(12)).toBe("12 œuvres");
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
    expect(STRINGS.de.cautions.ocr).toBe(
      "Dieser Text wurde per OCR aus Scans gewonnen und nachbearbeitet, aber nicht Korrektur gelesen: Einzelne Wörter können falsch sein.",
    );
    expect(STRINGS.fr.cautions["ocr-part"]).toBe(
      "Une partie de ce texte a été obtenue par OCR à partir de numérisations\u00A0: quelques mots peuvent y être erronés.",
    );
  });

  it("lists a round's positions as each language does", () => {
    expect(STRINGS.en.roundPositions("12%", "45%", "80%")).toBe("Round passages at 12%, 45%, 80% of the work");
    expect(STRINGS.ko.roundPositions("12%", "45%", "80%")).toBe("이번 구절들은 작품의 12%, 45%, 80% 지점에 있습니다");
    expect(STRINGS.ja.roundPositions("12%", "45%", "80%")).toBe("今回出題した各節は、作品の12%、45%、80%の位置にあります");
    expect(STRINGS.ja.roundPositions("7%", "93%")).toBe("今回出題した各節は、作品の7%、93%の位置にあります");
    expect(STRINGS.es.roundPositions("12%", "45%", "80%")).toBe("Pasajes de la ronda al 12%, 45% y 80% de la obra");
    expect(STRINGS.es.roundPositions("7%", "93%")).toBe("Pasajes de la ronda al 7% y 93% de la obra");
    expect(STRINGS.de.roundPositions("12\u00A0%", "45\u00A0%", "80\u00A0%")).toBe(
      "Passagen der Runde bei 12\u00A0%, 45\u00A0% und 80\u00A0% des Werks",
    );
    expect(STRINGS.de.roundPositions("7\u00A0%", "93\u00A0%")).toBe("Passagen der Runde bei 7\u00A0% und 93\u00A0% des Werks");
    expect(STRINGS.fr.roundPositions("12\u00A0%", "45\u00A0%", "80\u00A0%")).toBe(
      "Passages de la manche à 12\u00A0%, 45\u00A0% et 80\u00A0% de l’œuvre",
    );
    expect(STRINGS.fr.roundPositions("7\u00A0%", "93\u00A0%")).toBe("Passages de la manche à 7\u00A0% et 93\u00A0% de l’œuvre");
  });
});

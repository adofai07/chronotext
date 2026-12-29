import { afterEach, describe, expect, it, vi } from "vitest";
import { CATALOG, type WorkMeta } from "../data";
import { loadLocale } from "./storage";

// The catalog's English and Korean works, alone and with a Japanese, Spanish, German or French one, so these hold
// whatever else it holds.
const BOTCHAN: WorkMeta = { ...CATALOG[0], id: "botchan", title: "坊っちゃん", language: "ja" };
const QUIJOTE: WorkMeta = { ...CATALOG[0], id: "quijote", title: "Don Quijote de la Mancha", language: "es" };
const EFFI: WorkMeta = { ...CATALOG[0], id: "effi-briest", title: "Effi Briest", language: "de" };
const GERMINAL: WorkMeta = { ...CATALOG[0], id: "germinal", title: "Germinal", language: "fr" };
const WITHOUT_JA = CATALOG.filter((work) => work.language === "en" || work.language === "ko");
const WITH_JA = [...WITHOUT_JA, BOTCHAN];
const WITH_ES = [...WITHOUT_JA, QUIJOTE];

/** A visit by a viewer who saved `saved` as their interface language (null on a first visit), in a browser listing `languages`. */
function visit(saved: string | null, languages: string[]) {
  vi.stubGlobal("window", { localStorage: { getItem: () => saved, setItem: () => {} } });
  vi.stubGlobal("navigator", { languages, language: languages[0] });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("loadLocale", () => {
  it("opens in Japanese for a browser that lists it only once there are Japanese works", () => {
    visit(null, ["en-US", "ja"]);
    expect(loadLocale(WITH_JA)).toBe("ja");
    expect(loadLocale(WITHOUT_JA)).toBe("en");
  });

  it("opens in Spanish for a browser that lists any Spanish only once there are Spanish works", () => {
    for (const tag of ["es", "es-ES", "es-MX", "es-419", "ES-ar"]) {
      visit(null, ["en-US", tag]);
      expect(loadLocale(WITH_ES), tag).toBe("es");
      expect(loadLocale(WITH_JA), tag).toBe("en");
    }
    // A saved choice of Spanish falls back to English until then.
    visit("es", ["es-ES"]);
    expect(loadLocale(WITH_ES)).toBe("es");
    expect(loadLocale(WITHOUT_JA)).toBe("en");
  });

  it("opens in German or French for a browser that lists it only once there are works in it", () => {
    for (const [tag, locale] of [["de", "de"], ["de-AT", "de"], ["de-CH", "de"], ["fr", "fr"], ["fr-CA", "fr"], ["FR-be", "fr"]] as const) {
      visit(null, ["en-US", tag]);
      expect(loadLocale([...WITHOUT_JA, EFFI, GERMINAL]), tag).toBe(locale);
      // Translated before its first work is built, it is passed over until then.
      expect(loadLocale(WITH_ES), tag).toBe("en");
    }
    // The language the browser ranks higher wins among those with works.
    visit(null, ["fr-FR", "de-DE"]);
    expect(loadLocale([...WITHOUT_JA, EFFI, GERMINAL])).toBe("fr");
    expect(loadLocale([...WITHOUT_JA, EFFI])).toBe("de");
    // A saved choice of German or French falls back to English while it has no works.
    visit("de", ["de-DE"]);
    expect(loadLocale([...WITHOUT_JA, EFFI])).toBe("de");
    expect(loadLocale(WITH_JA)).toBe("en");
    visit("fr", ["ko-KR"]);
    expect(loadLocale([...WITHOUT_JA, GERMINAL])).toBe("fr");
    expect(loadLocale(WITH_JA)).toBe("en");
  });

  it("passes over a language without works for the next one the browser lists", () => {
    visit(null, ["ja-JP", "ko-KR", "en"]);
    expect(loadLocale(WITH_JA)).toBe("ja");
    expect(loadLocale(WITHOUT_JA)).toBe("ko");
    visit(null, ["es-419", "ja-JP", "ko-KR"]);
    expect(loadLocale([...WITH_JA, QUIJOTE])).toBe("es");
    expect(loadLocale(WITH_JA)).toBe("ja");
  });

  it("keeps the viewer's choice while it has works, and falls back to English when it has none", () => {
    visit("ja", ["ko"]);
    expect(loadLocale(WITH_JA)).toBe("ja");
    expect(loadLocale(WITHOUT_JA)).toBe("en");
    visit("ko", ["ja"]);
    expect(loadLocale(WITH_JA)).toBe("ko");
    visit("en", ["ko-KR"]);
    expect(loadLocale(WITH_JA)).toBe("en");
  });

  it("picks Korean wherever the browser lists it, and English for languages without an interface", () => {
    visit(null, ["en-US", "en", "KO"]);
    expect(loadLocale(WITHOUT_JA)).toBe("ko");
    visit(null, ["it-IT", "pl"]);
    expect(loadLocale(WITH_JA)).toBe("en");
    // A saved value that names no interface is ignored, as on a first visit.
    visit("it", ["ko-KR"]);
    expect(loadLocale(WITH_JA)).toBe("ko");
  });

  it("goes by the site's own catalog by default", () => {
    visit(null, ["ja", "ko"]);
    expect(loadLocale()).toBe(CATALOG.some((work) => work.language === "ja") ? "ja" : "ko");
  });
});

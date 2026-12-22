import { afterEach, describe, expect, it, vi } from "vitest";
import { CATALOG, type WorkMeta } from "../data";
import { loadLocale } from "./storage";

// The catalog's English and Korean works, without a Japanese one and with one, so these hold whatever else it holds.
const BOTCHAN: WorkMeta = { ...CATALOG[0], id: "botchan", title: "坊っちゃん", language: "ja" };
const WITHOUT_JA = CATALOG.filter((work) => work.language === "en" || work.language === "ko");
const WITH_JA = [...WITHOUT_JA, BOTCHAN];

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

  it("passes over a language without works for the next one the browser lists", () => {
    visit(null, ["ja-JP", "ko-KR", "en"]);
    expect(loadLocale(WITH_JA)).toBe("ja");
    expect(loadLocale(WITHOUT_JA)).toBe("ko");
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
    visit(null, ["fr-FR", "de"]);
    expect(loadLocale(WITH_JA)).toBe("en");
    // A saved value that names no interface is ignored, as on a first visit.
    visit("fr", ["ko-KR"]);
    expect(loadLocale(WITH_JA)).toBe("ko");
  });

  it("goes by the site's own catalog by default", () => {
    visit(null, ["ja", "ko"]);
    expect(loadLocale()).toBe(CATALOG.some((work) => work.language === "ja") ? "ja" : "ko");
  });
});

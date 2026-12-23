import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LOCALES, type Locale } from "../i18n/strings";
import { LanguageMenu } from "./LanguageMenu";

// The menu reads the interface language from its context, which only the provider sets; here each test picks it.
const current = vi.hoisted(() => ({ locale: "en" as Locale }));
vi.mock("../i18n/locale", async () => {
  const strings = (await import("../i18n/strings")).STRINGS;
  return { useLocale: () => ({ locale: current.locale, setLocale: () => {}, t: strings[current.locale] }) };
});

/**
 * Each language's label as the menu sets it (14px, semibold), measured in Chrome and rounded up: the Latin ones in
 * Allo, 한국어 in Noto Sans KR and 日本語 in Noto Sans JP. A language added to LOCALES needs its label measured here.
 */
const LABEL_PX: Record<string, number> = { English: 48.6, 한국어: 38.7, 日本語: 42, Español: 52.7 };

/** What the toggle sets beside its label: its borders, px-2 on each side, the flag (1.35em), two gap-2 and the chevron. */
const TOGGLE_PX = 2 + 2 * 8 + 18.9 + 8 + 8 + 16;
/** What the current language's item sets beside its label: the menu's borders, px-2 on each side, the flag, two gap-2 and the check. */
const ITEM_PX = 2 + 2 * 8 + 18.9 + 8 + 8 + 14;
/** Room left past the longest label, for other browsers' text rendering and the fallback font shown until Allo loads. */
const SPARE_PX = 6;

function render(locale: Locale): string {
  current.locale = locale;
  return renderToStaticMarkup(createElement(LanguageMenu));
}

/** The menu's width in px (at a 16px root), from its class. */
const widthOf = (html: string) => Number(/^<div class="relative w-\[([\d.]+)rem\]"/.exec(html)![1]) * 16;

describe("LanguageMenu", () => {
  it("keeps one width in every interface language, so the header stays still when the language changes", () => {
    expect(new Set(LOCALES.map(({ id }) => widthOf(render(id)))).size).toBe(1);
  });

  it("sets the toggle in the sizes the room below is reckoned from", () => {
    const html = render("es");
    const toggle = /<button[^>]* class="([^"]*)"/.exec(html)![1].split(" ");
    expect(toggle).toEqual(expect.arrayContaining(["gap-2", "border", "px-2", "text-sm", "font-semibold"]));
    expect(html).toContain('<span class="flex min-w-0 items-center gap-2"><svg viewBox="0 0 30 20" aria-hidden="true" focusable="false" class="block h-[0.9em] w-[1.35em] shrink-0"');
    expect(html).toMatch(/<svg [^>]*width="16" height="16"[^>]*class="lucide lucide-chevron-down /);
  });

  it("fits every language's label whole in the toggle and in the menu, with room to spare", () => {
    const width = widthOf(render("en"));
    for (const { label } of LOCALES) {
      expect(LABEL_PX, `${label} has no measured width`).toHaveProperty([label]);
      expect(width - TOGGLE_PX - LABEL_PX[label], `${label} in the toggle`).toBeGreaterThanOrEqual(SPARE_PX);
      expect(width - ITEM_PX - LABEL_PX[label], `${label} in the menu`).toBeGreaterThanOrEqual(SPARE_PX);
    }
  });
});

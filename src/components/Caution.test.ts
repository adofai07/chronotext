import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CATALOG, type CautionReason } from "../data";
import { LOCALES, STRINGS, type Locale } from "../i18n/strings";
import { CautionNote, CautionSign } from "./Caution";

// The sign and the note read the interface language from its context, which only the provider sets; here each test picks it.
const current = vi.hoisted(() => ({ locale: "en" as Locale }));
vi.mock("../i18n/locale", async () => {
  const strings = (await import("../i18n/strings")).STRINGS;
  return { useLocale: () => ({ locale: current.locale, setLocale: () => {}, t: strings[current.locale] }) };
});

const REASONS: CautionReason[] = ["ocr", "ocr-part", "machine-read", "unproofread"];

const render = (component: typeof CautionSign | typeof CautionNote, caution: CautionReason | undefined, locale: Locale = "en") => {
  current.locale = locale;
  return renderToStaticMarkup(createElement(component, { caution }));
};

describe("CautionSign", () => {
  it("renders nothing for a work without a caution", () => {
    expect(render(CautionSign, undefined)).toBe("");
  });

  it("is an image named by the explanation, in each interface's language, over a drawing screen readers skip", () => {
    for (const { id } of LOCALES) {
      for (const reason of REASONS) {
        const html = render(CautionSign, reason, id);
        const note = STRINGS[id].cautions[reason];
        expect(html.startsWith(`<span role="img" aria-label="${note}" title="${note}" lang="${id}"`), `${id} ${reason}`).toBe(true);
        expect(html, `${id} ${reason}`).toMatch(/<svg [^>]*class="[^"]*lucide-triangle-alert[^"]*" aria-hidden="true">/);
      }
    }
  });
});

describe("CautionNote", () => {
  it("renders nothing for a work without a caution", () => {
    expect(render(CautionNote, undefined)).toBe("");
  });

  it("explains each caution in the interface's language, behind the same sign", () => {
    for (const { id } of LOCALES) {
      for (const reason of REASONS) {
        const html = render(CautionNote, reason, id);
        expect(html.startsWith(`<p lang="${id}"`), `${id} ${reason}`).toBe(true);
        expect(html, `${id} ${reason}`).toContain(`<span>${STRINGS[id].cautions[reason]}</span>`);
        // The sign only marks the line, whose sentence says it all, so screen readers skip it.
        expect(html, `${id} ${reason}`).toMatch(/<svg [^>]*class="[^"]*lucide-triangle-alert[^"]*" aria-hidden="true">/);
        expect(html, `${id} ${reason}`).not.toContain('role="img"');
      }
    }
  });
});

describe("the catalog's cautions", () => {
  it("are each explained in every interface language", () => {
    for (const work of CATALOG.filter((w) => w.caution !== undefined)) {
      expect(REASONS, work.id).toContain(work.caution);
      for (const { id } of LOCALES) expect(STRINGS[id].cautions[work.caution!], `${work.id} ${id}`).toMatch(/\S/);
    }
  });
});

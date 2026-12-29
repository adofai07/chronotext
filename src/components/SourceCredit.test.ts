import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LOCALES, STRINGS, type Locale } from "../i18n/strings";
import { SourceCredit } from "./SourceCredit";

// The credit reads the interface language from its context, which only the provider sets; here each test picks it.
const current = vi.hoisted(() => ({ locale: "en" as Locale }));
vi.mock("../i18n/locale", async () => {
  const strings = (await import("../i18n/strings")).STRINGS;
  return { useLocale: () => ({ locale: current.locale, setLocale: () => {}, t: strings[current.locale] }) };
});

const render = (credit?: { text: string; url?: string }, locale: Locale = "en") => {
  current.locale = locale;
  return renderToStaticMarkup(createElement(SourceCredit, { credit }));
};
/** The label a credit is shown with, or null for none. */
const label = (html: string) => /<span class="mr-1.5 font-semibold">([^<]*)<\/span>/.exec(html)?.[1] ?? null;

describe("SourceCredit", () => {
  it("renders nothing for a work without a credit", () => {
    expect(render()).toBe("");
  });

  it("labels the source and links it in a new tab without an opener or referrer", () => {
    const html = render({ text: "대통령기록관 · 공공누리 제1유형", url: "https://www.pa.go.kr/" });
    expect(html).toContain(">Source<");
    expect(html).toContain('href="https://www.pa.go.kr/"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("대통령기록관 · 공공누리 제1유형");
  });

  it("shows a credit without a link as plain text", () => {
    const html = render({ text: "국사편찬위원회" });
    expect(html).toContain("국사편찬위원회");
    expect(html).not.toContain("<a");
  });

  it("labels a credit in each interface's word, but not one whose text opens with a label word of its own", () => {
    const boe = { text: "Fuente de los datos: Agencia Estatal Boletín Oficial del Estado (Constitución de 1978)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229" };
    for (const { id } of LOCALES) {
      expect(label(render({ text: "Wikisource" }, id)), id).toBe(STRINGS[id].source);
      // BOE's required wording names itself, so the card does not read "Fuente Fuente de los datos" (nor "Source Fuente …").
      const html = render(boe, id);
      expect(label(html), id).toBeNull();
      expect(html, id).toContain(`>${boe.text}</a>`);
      // Nor does a credit that opens with the interface's own word, or another's.
      for (const other of LOCALES) expect(label(render({ text: `${STRINGS[other.id].source}: Wikisource` }, id)), `${id} ${other.id}`).toBeNull();
      // A word that only begins with a label word is the credit's own text, and is labelled.
      expect(label(render({ text: "Fuenteovejuna (Wikisource)" }, id)), id).toBe(STRINGS[id].source);
    }
  });

  it("keeps the label on a credit that opens with a label word but no colon, which makes it the credit's own text", () => {
    // French labels a credit "Source", as English does: a credit whose name opens with the word is still labelled.
    for (const { id: locale } of LOCALES) {
      for (const text of ["Source vive (revue), 1910", "Fuente Ovejuna (Wikisource)", "Quelle und Meyer, Leipzig"]) {
        const html = render({ text, url: "https://example.org/" }, locale);
        expect(label(html), `${locale} ${text}`).toBe(STRINGS[locale].source);
        expect(html, `${locale} ${text}`).toContain(`>${text}</a>`);
      }
    }
  });

  it("knows a credit's own label with a qualifier, a plural or the space French sets before the colon", () => {
    for (const { id } of LOCALES) {
      for (const text of [
        "Source\u00A0: Conseil constitutionnel",
        "Source\u202F: DILA, LEGI",
        "Source : DILA",
        "Sources\u00A0: DILA, CONSTIT",
        "Source des données\u00A0: DILA",
        "Quelle: Deutsches Textarchiv",
        "Quellen: Deutsches Textarchiv, TextGrid Repository",
        "出典：青空文庫",
      ]) {
        expect(label(render({ text }, id)), `${id} ${text}`).toBeNull();
      }
      // A credit that names its source without a label of its own gets the interface's.
      expect(label(render({ text: "Deutsches Textarchiv" }, id)), id).toBe(STRINGS[id].source);
    }
    expect(label(render({ text: "TextGrid Repository" }, "de"))).toBe("Quelle");
    expect(label(render({ text: "Conseil constitutionnel" }, "fr"))).toBe("Source");
  });
});

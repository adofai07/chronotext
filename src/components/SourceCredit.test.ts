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
});

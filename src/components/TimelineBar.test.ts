import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { STRINGS, type Locale } from "../i18n/strings";
import { TimelineBar, formatPercent, formatPosition } from "./TimelineBar";

// The bar reads the interface language from its context, which only the provider sets; here each test picks it.
const current = vi.hoisted(() => ({ locale: "en" as Locale }));
vi.mock("../i18n/locale", async () => {
  const strings = (await import("../i18n/strings")).STRINGS;
  return { useLocale: () => ({ locale: current.locale, setLocale: () => {}, t: strings[current.locale] }) };
});

/** The bar's scale and position labels, and its accessible name, as one locale renders them. */
function render(locale: Locale, percent: number, options: { showValue?: boolean; showScale?: boolean; decimals?: number } = {}) {
  current.locale = locale;
  const html = renderToStaticMarkup(createElement(TimelineBar, { markers: [{ key: "here", percent }], ...options }));
  const scale = html.match(/<div class="micro tnum mt-1 flex justify-between opacity-80">(.*?)<\/div>/)?.[1] ?? "";
  return { label: html.match(/aria-label="([^"]*)"/)![1], scale: [...scale.matchAll(/<span[^>]*>([^<]*)<\/span>/g)].map((m) => m[1]) };
}

describe("TimelineBar", () => {
  it("writes a percentage and the reader's position in English, Korean and Japanese exactly as before", () => {
    // Every whole percentage, which the bar's scale and accessible name write; then every quarter percent for the position,
    // so the halves come up, and every number halfway between two tenths up to 50 %, which a double holds a hair under or
    // over the half (12.35 under, 0.45 over).
    const wholes = Array.from({ length: 101 }, (_, i) => i);
    const quarters = Array.from({ length: 401 }, (_, i) => i / 4);
    const halfTenths = Array.from({ length: 500 }, (_, i) => (2 * i + 1) / 20);
    for (const locale of ["en", "ko", "ja"] as const) {
      const { numberLocale } = STRINGS[locale];
      // The numbers as they were written before they were written in the interface's locale.
      for (const percent of wholes) expect(formatPercent(percent, numberLocale), `${locale} ${percent}`).toBe(`${percent}%`);
      for (const [decimals, percents] of [[0, quarters], [1, [...quarters, ...halfTenths]]] as const) {
        for (const percent of percents) {
          expect(formatPosition(percent, decimals, numberLocale), `${locale} ${percent} ${decimals}`).toBe(percent.toFixed(decimals));
        }
      }
    }
  });

  it("renders the position, the scale and its accessible name in English, Korean and Japanese exactly as before", () => {
    for (const locale of ["en", "ko", "ja"] as const) {
      const t = STRINGS[locale];
      for (const [percent, decimals] of [[0, 0], [7.5, 0], [12.35, 1], [45.25, 1], [99.96, 1], [100, 0]] as const) {
        // The bar as it was written before it wrote numbers in the interface's locale.
        const before = { label: `${Math.round(percent)}%`, scale: ["0%", t.through(percent.toFixed(decimals)), "100%"] };
        expect(render(locale, percent, { showValue: true, decimals }), `${locale} ${percent} ${decimals}`).toEqual(before);
      }
      expect(render(locale, 30, { showScale: true })).toEqual({ label: "30%", scale: ["0%", "50%", "100%"] });
    }
    expect(render("en", 45.25, { showValue: true, decimals: 1 }).scale[1]).toBe("45.3% through");
    expect(render("en", 12.35, { showValue: true, decimals: 1 }).scale[1]).toBe("12.3% through");
    expect(render("ko", 7.5, { showValue: true }).scale[1]).toBe("8% 지점");
    expect(render("ja", 99.96, { showValue: true, decimals: 1 }).scale[1]).toBe("100.0%の位置");
  });

  it("writes them in Spanish with a decimal comma and the % sign set apart by a no-break space", () => {
    const { numberLocale } = STRINGS.es;
    expect(formatPercent(45, numberLocale)).toBe("45\u00A0%");
    expect(formatPercent(0, numberLocale)).toBe("0\u00A0%");
    expect(formatPercent(100, numberLocale)).toBe("100\u00A0%");
    expect(formatPosition(45.25, 1, numberLocale)).toBe("45,3");
    expect(formatPosition(7.5, 0, numberLocale)).toBe("8");
    expect(render("es", 45.25, { showValue: true, decimals: 1 })).toEqual({ label: "45\u00A0%", scale: ["0\u00A0%", "Al 45,3\u00A0%", "100\u00A0%"] });
    // Rounded as the other languages round it: 12.35 is held as a hair under 12.35.
    expect(render("es", 12.35, { showValue: true, decimals: 1 }).scale[1]).toBe("Al 12,3\u00A0%");
    expect(render("es", 7.5, { showValue: true }).scale[1]).toBe("Al 8\u00A0%");
    expect(render("es", 30, { showScale: true })).toEqual({ label: "30\u00A0%", scale: ["0\u00A0%", "50\u00A0%", "100\u00A0%"] });
  });

  it("writes them in German with a decimal comma and the % sign set apart by a no-break space", () => {
    const { numberLocale } = STRINGS.de;
    expect(formatPercent(45, numberLocale)).toBe("45\u00A0%");
    expect(formatPosition(45.25, 1, numberLocale)).toBe("45,3");
    expect(render("de", 45.25, { showValue: true, decimals: 1 })).toEqual({ label: "45\u00A0%", scale: ["0\u00A0%", "Bei 45,3\u00A0%", "100\u00A0%"] });
    expect(render("de", 12.35, { showValue: true, decimals: 1 }).scale[1]).toBe("Bei 12,3\u00A0%");
    expect(render("de", 7.5, { showValue: true }).scale[1]).toBe("Bei 8\u00A0%");
    expect(render("de", 30, { showScale: true })).toEqual({ label: "30\u00A0%", scale: ["0\u00A0%", "50\u00A0%", "100\u00A0%"] });
  });

  it("writes them in French with a decimal comma and the % sign set apart as fr-FR's Intl sets it", () => {
    // French typography has changed its spaces in Intl's data before (the thousands separator became a narrow no-break
    // space), so the French percentages are Intl's own, and the bar's position, which its strings spell out, must match.
    const { numberLocale } = STRINGS.fr;
    const percent = (value: number, decimals = 0) =>
      new Intl.NumberFormat("fr-FR", { style: "percent", minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value / 100);
    expect(formatPercent(45, numberLocale)).toBe(percent(45));
    expect(formatPosition(45.25, 1, numberLocale)).toBe("45,3");
    expect(render("fr", 45.25, { showValue: true, decimals: 1 })).toEqual({ label: percent(45), scale: [percent(0), `À ${percent(45.3, 1)}`, percent(100)] });
    // Rounded as the other languages round it: 12.35 is held as a hair under 12.35.
    expect(render("fr", 12.35, { showValue: true, decimals: 1 }).scale[1]).toBe(`À ${percent(12.3, 1)}`);
    expect(render("fr", 7.5, { showValue: true }).scale[1]).toBe(`À ${percent(8)}`);
    expect(render("fr", 30, { showScale: true })).toEqual({ label: percent(30), scale: [percent(0), percent(50), percent(100)] });
  });
});

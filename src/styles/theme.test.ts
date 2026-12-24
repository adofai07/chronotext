import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./theme.css", import.meta.url), "utf8");

function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  return css.slice(start, css.indexOf("}", start));
}

function token(scope: string, name: string): string {
  const match = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(scope);
  if (!match) throw new Error(`Missing --${name}`);
  return match[1];
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("Swiss colour tokens", () => {
  const themes = { light: block(":root"), dark: block(':root[data-theme="dark"]') };

  for (const [theme, scope] of Object.entries(themes)) {
    it(`${theme}: every sentence block meets WCAG AA (4.5:1) with its ink`, () => {
      for (let i = 1; i <= 6; i++) {
        const ratio = contrast(token(scope, `block-${i}-bg`), token(scope, `block-${i}-ink`));
        expect(ratio, `${theme} block ${i}`).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`${theme}: ink and muted text meet AA on the canvas`, () => {
      expect(contrast(token(scope, "ink"), token(scope, "canvas"))).toBeGreaterThanOrEqual(7);
      expect(contrast(token(scope, "muted"), token(scope, "canvas"))).toBeGreaterThanOrEqual(4.5);
      expect(contrast(token(scope, "accent"), token(scope, "accent-ink"))).toBeGreaterThanOrEqual(4.5);
    });

    it(`${theme}: the warning sign clears 3:1 on the canvas and the surface, as a graphic must (WCAG 1.4.11)`, () => {
      for (const ground of ["canvas", "surface"]) {
        expect(contrast(token(scope, "caution"), token(scope, ground)), ground).toBeGreaterThanOrEqual(3);
      }
    });
  }
});

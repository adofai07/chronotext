import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LOCALES } from "../i18n/strings";
import { Flag } from "./Flag";

const render = (...locales: (typeof LOCALES)[number]["id"][]) =>
  renderToStaticMarkup(createElement(Fragment, null, ...locales.map((locale, key) => createElement(Flag, { locale, key }))));

describe("Flag", () => {
  it.each(LOCALES.map(({ id }) => id))("draws %s at 3:2, hidden from screen readers", (locale) => {
    const html = render(locale);
    expect(html).toMatch(/^<svg [^>]*aria-hidden="true"/);
    const [, , width, height] = /viewBox="([^"]+)"/.exec(html)![1].split(" ").map(Number);
    expect(width / height).toBeCloseTo(1.5);
  });

  it("draws Germany's stripes black, red and gold from the top, and France's bands blue, white and red from the hoist", () => {
    /** Each stripe or band of a flag drawn as rectangles, in drawing order. */
    const stripes = (locale: "de" | "fr") =>
      [...render(locale).matchAll(/<path d="M([\d.]+),([\d.]+)h([\d.]+)v([\d.]+)h-[\d.]+z" fill="([^"]+)"/g)].map(
        ([, x, y, width, height, fill]) => ({ x: Number(x), y: Number(y), width: Number(width), height: Number(height), fill }),
      );
    const de = stripes("de");
    expect(de.map(({ fill }) => fill)).toEqual(["#000", "#dd0000", "#ffce00"]);
    // Full width, one third of the height each, one under the other.
    expect(de.map(({ x, y, width, height }) => [x, y, width, height])).toEqual([[0, 0, 9, 2], [0, 2, 9, 2], [0, 4, 9, 2]]);
    const fr = stripes("fr");
    expect(fr.map(({ fill }) => fill)).toEqual(["#000091", "#fff", "#e1000f"]);
    // Full height, one third of the width each, side by side.
    expect(fr.map(({ x, y, width, height }) => [x, y, width, height])).toEqual([[0, 0, 1, 2], [1, 0, 1, 2], [2, 0, 1, 2]]);
  });

  it("gives each copy its own ids, and every reference finds its target in the same copy", () => {
    // The menu shows the current language's flag twice: on its button and in the list.
    const html = render(...LOCALES.flatMap(({ id }) => [id, id]));
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const svg of html.split("</svg>").filter(Boolean)) {
      const own = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
      for (const [, ref] of svg.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) expect(own).toContain(ref);
    }
  });
});

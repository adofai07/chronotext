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

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PassageText } from "./SortableCard";

describe("PassageText", () => {
  const render = (oldHangul?: boolean) => renderToStaticMarkup(createElement(PassageText, { text: "ᄒᆞᆫ 나라", format: "prose", lang: "ko", oldHangul, className: "body" }));

  it("sets an Old Hangul work's text in the Old Hangul font, and every other text as before", () => {
    expect(render(true)).toMatch(/^<div lang="ko" class="old-hangul body">/);
    expect(render(false)).toMatch(/^<div lang="ko" class="body">/);
    expect(render()).toMatch(/^<div lang="ko" class="body">/);
  });
});

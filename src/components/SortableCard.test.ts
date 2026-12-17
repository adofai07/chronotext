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

  it("sets every run of Han characters small and raised when the work prints them so (smallHan), line by line", () => {
    // 월인천강지곡's opening (ᅌᅬ巍ᅌᅬ巍셕〮釋가迦), then made-up text: a jamo after a Hanja, an Extension B Hanja, a second line.
    const text = "ᅌᅬ巍ᅌᅬ巍셕〮釋가迦ㅅ 𠕅 말\n둘째 줄";
    const small = renderToStaticMarkup(createElement(PassageText, { text, format: "prose", lang: "ko", oldHangul: true, smallHan: true, className: "body" }));
    expect(small).toBe(
      '<div lang="ko" class="old-hangul body"><span class="block">ᅌᅬ<span class="small-han">巍</span>ᅌᅬ<span class="small-han">巍</span>셕〮' +
        '<span class="small-han">釋</span>가<span class="small-han">迦</span>ㅅ <span class="small-han">𠕅</span> 말</span><span class="block">둘째 줄</span></div>',
    );
    // Without it, and in a play's speech, the text is as before; the passage text itself never carries markup.
    expect(renderToStaticMarkup(createElement(PassageText, { text, format: "prose", lang: "ko", className: "body" }))).not.toContain("small-han");
    const play = renderToStaticMarkup(createElement(PassageText, { text: "KING. 王曰。", format: "play", smallHan: true, className: "body" }));
    expect(play).toContain('<span class="micro mr-1.5 font-extrabold">KING</span><span class="small-han">王曰</span>。');
  });
});

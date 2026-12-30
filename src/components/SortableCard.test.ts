import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PassageText } from "./SortableCard";

describe("PassageText", () => {
  const render = (oldHangul?: boolean) => renderToStaticMarkup(createElement(PassageText, { text: "ᄒᆞᆫ 나라", format: "prose", lang: "ko", oldHangul, className: "body" }));

  it("sets an Old Hangul work's text in the Old Hangul font, and every other text as before", () => {
    expect(render(true)).toMatch(/^<div lang="ko" class="old-hangul body break-words">/);
    expect(render(false)).toMatch(/^<div lang="ko" class="body break-words">/);
    expect(render()).toMatch(/^<div lang="ko" class="body break-words">/);
  });

  it("sets every run of Han characters small and raised when the work prints them so (smallHan), line by line", () => {
    // 월인천강지곡's opening (ᅌᅬ巍ᅌᅬ巍셕〮釋가迦), then made-up text: a jamo after a Hanja, an Extension B Hanja, a second line.
    const text = "ᅌᅬ巍ᅌᅬ巍셕〮釋가迦ㅅ 𠕅 말\n둘째 줄";
    const small = renderToStaticMarkup(createElement(PassageText, { text, format: "prose", lang: "ko", oldHangul: true, smallHan: true, className: "body" }));
    expect(small).toBe(
      '<div lang="ko" class="old-hangul body break-words"><span class="block">ᅌᅬ<span class="small-han">巍</span>ᅌᅬ<span class="small-han">巍</span>셕〮' +
        '<span class="small-han">釋</span>가<span class="small-han">迦</span>ㅅ <span class="small-han">𠕅</span> 말</span><span class="block">둘째 줄</span></div>',
    );
    // Without it, and in a play's speech, the text is as before; the passage text itself never carries markup.
    expect(renderToStaticMarkup(createElement(PassageText, { text, format: "prose", lang: "ko", className: "body" }))).not.toContain("small-han");
    const play = renderToStaticMarkup(createElement(PassageText, { text: "KING. 王曰。", format: "play", smallHan: true, className: "body" }));
    expect(play).toContain('<span class="micro mr-1.5 font-extrabold">KING</span><span class="small-han">王曰</span>。');
  });

  it("sets a play's speaker names apart, in any capitals, and nothing else", () => {
    /** The names a play passage's lines are set apart with. */
    const speakers = (text: string) =>
      [...renderToStaticMarkup(createElement(PassageText, { text, format: "play", lang: "es", className: "body" })).matchAll(/font-extrabold">([^<]*)</g)].map(([, name]) => name);
    const lines = [
      "HAMLET. To be, or not to be, that is the question:",
      "FIRST WITCH. When shall we three meet again",
      "MACBETH, LENNOX. What’s the matter?",
      "PÁRMENO. ¿Qué dizes, señor?",
      "DOÑA FRANCISCA. ¿No han venido todavía?",
      "ORTUÑO. Está, con la edad, más grave.",
      "REGIDOR 1.º. Católico rey Fernando,",
      "SOLDADO 1º. Aquí está.",
      "LUCRECIA, MELIBEA. ¡Ay, señora!",
    ];
    expect(speakers(lines.join("\n"))).toEqual(["HAMLET", "FIRST WITCH", "MACBETH, LENNOX", "PÁRMENO", "DOÑA FRANCISCA", "ORTUÑO", "REGIDOR 1.º", "SOLDADO 1º", "LUCRECIA, MELIBEA"]);
    // A line that only opens in capitals, a single letter, a name with no full stop and space after it, and any
    // speaker in a work that is not a play keep their text as it is.
    expect(speakers("A. Bien.\nEl Rey. Ya.\nREY: Ya.\nVIVA ESPAÑA.\nde nuevo.")).toEqual([]);
    expect(renderToStaticMarkup(createElement(PassageText, { text: "PÁRMENO. Sí.", format: "prose", className: "body" }))).not.toContain("font-extrabold");
  });

  it("sets German and French speaker names apart: hyphens, ß, an ordinal before, und or et between, a direction after", () => {
    const render = (text: string) => renderToStaticMarkup(createElement(PassageText, { text, format: "play", lang: "de", className: "body" }));
    const speakers = (text: string) => [...render(text).matchAll(/font-extrabold">([^<]*)</g)].map(([, name]) => name);
    // Speeches of Faust I as the DTA gives them (goethe_faust01_1808), in the layout a module renders them in; then
    // made-up lines in the forms other German and French prints set their names in.
    const lines = [
      "MEPHISTOPHELES. Gebraucht der Zeit, sie geht so schnell von hinnen,",
      "DRITTER BÜRGER. Herr Nachbar, ja! so laß ich’s auch geschehn,",
      "CHOR DER ENGEL. Christ ist erstanden!",
      "1. BÜRGER. Ein guter Tag.",
      "GROßMUTTER. Komm herein.",
      "FAUST und MEPHISTOPHELES. Fort!",
      "JEAN-JACQUES. Bonjour.",
      "2e GARDE. Halte-là\u202F!",
      "MONSIEUR JOURDAIN et NICOLE. Ah\u202F!",
      "MÉPHISTOPHÉLÈS. Voilà.",
    ];
    expect(speakers(lines.join("\n"))).toEqual(["MEPHISTOPHELES", "DRITTER BÜRGER", "CHOR DER ENGEL", "1. BÜRGER", "GROßMUTTER", "FAUST und MEPHISTOPHELES", "JEAN-JACQUES", "2e GARDE", "MONSIEUR JOURDAIN et NICOLE", "MÉPHISTOPHÉLÈS"]);
    // A direction in parentheses after the name stays in the text, after the name set apart.
    expect(render("ALTE (zu den Bürgermädchen). Ey! wie geputzt! das schöne junge Blut!")).toContain('<span class="micro mr-1.5 font-extrabold">ALTE</span>(zu den Bürgermädchen). Ey! wie geputzt!');
    expect(speakers("ZWEYTER SCHÜLER (zum ersten.) Nicht so geschwind! dort hinten kommen zwey,")).toEqual(["ZWEYTER SCHÜLER"]);
    // A direction followed by a colon, and a speech that is only a direction.
    expect(speakers("ROSALIE (singt): Ach, wie ist es möglich dann.\nJÄGER (spuckt aus).")).toEqual(["ROSALIE", "JÄGER"]);
    // Not a name in mixed case before its direction, a direction with no text after it, a lone letter, or und between words in lower case.
    expect(speakers("Mephistopheles (allein). Habe nun.\nFAUST (allein)\nA (leise). Ja.\nDas und jenes. Ja.")).toEqual([]);
  });
});

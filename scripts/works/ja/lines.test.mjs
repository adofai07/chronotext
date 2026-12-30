// Tests for the Japanese line helper, scripts/works/ja/_lines.mjs, and for groupProse's `fragments`
// (scripts/lib/chunker.mjs), which the Japanese works use with it.
//
// Every suite builds its texts here: nothing is read from the cache or the network.

import { describe, expect, it } from "vitest";
import { detectQuoteStyle, groupProse, renderUnits, splitSentences } from "../../lib/chunker.mjs";
import { BREAK, INDENTED, SET_OFF, parseAozora } from "./_aozora.mjs";
import {
  HIDDEN,
  LINE,
  NL,
  addedMarks,
  closeAsides,
  cut,
  cutBefore,
  cutLong,
  cutSentence,
  groupSection,
  hide,
  itemParagraphs,
  joinRunOns,
  keepAsides,
  layoutItems,
  markLayout,
  markLines,
  markRanges,
  renderLayout,
  renderLines,
  restoreLines,
  setLines,
  showAsides,
  unindent,
} from "./_lines.mjs";

const RULE = "-------------------------------------------------------";
/** A 青空文庫 text around `body` (its lines): title, author, the marks block, and a footer. */
const aozora = (...body) => ["題名", "著者", "", RULE, "【テキスト中に現れる記号について】", "", "《》：ルビ", RULE, "", ...body, "", "底本：「題名」出版社"].join("\n");
/** The ideographic (full-width) space, written out so that it cannot be lost to an editor. */
const IDEO = String.fromCharCode(0x3000);
/** A sentence of `length` characters. */
const sentence = (length) => `${"あ".repeat(length - 1)}。`;

describe("cut", () => {
  it("takes out the one match of a pattern, and throws unless there is exactly one", () => {
    expect(cut("本文。\n（明治三十三年）\n", /^（明治三十三年）\n/m, "test: the date")).toBe("本文。\n");
    expect(() => cut("本文。", /^（明治）$/m, "test: the date")).toThrow(/test: the date found 0 time\(s\), expected 1/);
    expect(() => cut("×\n×\n", /^×$/m, "test: the rule")).toThrow(/found 2 time\(s\)/);
  });
});

describe("markLines, unindent and restoreLines", () => {
  /** The paragraphs of `body` marked by markLines, as parsed. */
  const marked = (body, options) => parseAozora(markLines(aozora(...body), options), { raisedApart: IDEO }).sections.flatMap((s) => s.paragraphs.map(unindent));

  it("joins the lines of a block into one paragraph, and starts the text after it on a line of its own", () => {
    const body = ["一首を詠んだ。", "［＃ここから２字下げ］", "限りとて別るる道の悲しきに", "いかまほしきは命なりけり", "［＃ここで字下げ終わり］", "と書いてあった。"];
    expect(marked(body)).toEqual(["一首を詠んだ。", `${LINE}限りとて別るる道の悲しきに${LINE}いかまほしきは命なりけり`, `${LINE}と書いてあった。`]);
  });
  it("runs a quotative on after a block that closes a quotation, as after any line of speech", () => {
    const body = ["［＃ここから２字下げ］", "「もえ出るもかるるも同じ野辺の草」", "［＃ここで字下げ終わり］", "と書きつけた。"];
    expect(marked(body)).toEqual([`${LINE}「もえ出るもかるるも同じ野辺の草」`, "と書きつけた。"]);
    expect(marked(body, { quotatives: false })).toEqual([`${LINE}「もえ出るもかるるも同じ野辺の草」`, `${LINE}と書きつけた。`]);
  });
  it("keeps a sender raised to the foot of its date's line apart by a full-width space", () => {
    expect(marked(["書状を読む。", "［＃２字下げ］治承四年五月十八日［＃地から１字上げ］大衆一同」"])).toEqual(["書状を読む。", `${LINE}治承四年五月十八日${IDEO}大衆一同」`]);
  });
  it("starts a block's paragraph with the work's own mark when it gives one", () => {
    expect(marked(["［＃２字下げ］草の戸も住替る代ぞひなの家", "面八句を庵の柱に懸置。"], { opens: "\u001D" })).toEqual(["\u001D草の戸も住替る代ぞひなの家", `${LINE}面八句を庵の柱に懸置。`]);
  });
  it("drops the indentation after a mark, and turns the marks into line breaks once the passages are cut", () => {
    expect(unindent(`${LINE}${IDEO}${IDEO}歌${LINE}${IDEO}二行`)).toBe(`${LINE}歌${LINE}二行`);
    // A quotation reopened before a marked line goes after the line break, which a passage's start drops.
    expect(restoreLines(`「${LINE}歌${LINE}二行${LINE}`)).toBe("「歌\n二行");
  });
});

describe("markRanges, setLines and renderLines", () => {
  it("sets each line of an indented range, and the paragraph after it, on a line of its own", () => {
    const { sections } = parseAozora(aozora(...markRanges(["掲示があった。", "［＃ここから２字下げ］", "一、酒を飲むべからず。", "", "二、喧嘩をすべからず。", "［＃ここで字下げ終わり］", "それきりだった。"].join("\n")).split("\n")));
    const passage = setLines(sections[0].paragraphs).join("");
    expect(renderLines(passage)).toBe("掲示があった。\n一、酒を飲むべからず。\n\n二、喧嘩をすべからず。\nそれきりだった。");
  });
  it("joins a speech to the paragraph whose quotative says it, as groupProse reads one", () => {
    expect(joinRunOns(["（ご馳走は人参ばかりじゃ。）", "などと笑った。", "「待て」", "ところが誰も来ない。"])).toEqual(["（ご馳走は人参ばかりじゃ。）などと笑った。", "「待て」", "ところが誰も来ない。"]);
  });
});

describe("groupSection", () => {
  /** The helpers a Japanese work's `units` gets. */
  const helpers = {
    groupProse: (paragraphs, options) => groupProse(paragraphs, { lang: "ja", ...options }),
    renderUnits: (passages, render) => renderUnits(passages, render, ""),
    splitSentences: (text, options) => splitSentences(text, { lang: "ja", ...options }),
    detectQuoteStyle,
  };
  it("groups scene by scene, the first passage of each scene after the first opening after a hard break", () => {
    const [a, b, c, d] = [sentence(30), sentence(30), sentence(30), sentence(30)];
    const units = groupSection([a, b, BREAK, c, d, BREAK, BREAK], helpers);
    expect(units.map((unit) => [unit.text, Boolean(unit.breakBefore)])).toEqual([
      [`${a}${b}`, false],
      [`${c}${d}`, true],
    ]);
  });
});

describe("cutSentence and cutLong", () => {
  /** A clause of `length` characters, ending on a comma. */
  const clause = (length, kana = "あ") => `${kana.repeat(length - 1)}、`;
  /** The Japanese splitter, as a work's helpers give it. */
  const split = (text, options) => splitSentences(text, { lang: "ja", ...options });

  it("cuts a sentence longer than a card at a comma outside its 『』 and （）, where one lets the pieces fit", () => {
    // 402 characters, two pieces: the comma nearest the middle (211) is inside the quotation, the one at 110 is not.
    const quoted = `${clause(110)}『${clause(100, "い")}${"う".repeat(100)}』${"え".repeat(89)}。`;
    expect(cutSentence(quoted)).toEqual([clause(110), quoted.slice(110)]);
    const aside = quoted.replace("『", "（").replace("』", "）");
    expect(cutSentence(aside)).toEqual([clause(110), aside.slice(110)]);
    // A sentence the splitter took out of a longer quotation, which closes a 『 opened before it: the comma before
    // the 』 is inside it.
    const closing = `${clause(150)}${"う".repeat(50)}』${clause(110, "い")}${"え".repeat(89)}。`;
    expect(cutSentence(closing)).toEqual([closing.slice(0, 311), closing.slice(311)]);
  });
  it("cuts inside the marks only where no comma outside them lets the pieces fit", () => {
    const inside = `『${clause(200)}${clause(150, "い")}${"う".repeat(50)}』。`;
    expect(cutSentence(inside)).toEqual([`『${clause(200)}`, inside.slice(201)]);
    expect(() => cutSentence(`${"あ".repeat(400)}。`)).toThrow(/no clause end to cut at/);
  });
  it("cuts a sentence the splitter would cut inside an aside, where a title set in it closes, outside the aside", () => {
    // 403 characters: the splitter cuts it after 』, inside the （…）, into two pieces that each fit on a card.
    const paragraph = `${clause(61)}（${"い".repeat(90)}――拙著『題名』参照）${clause(100, "う")}${clause(100, "え")}${"お".repeat(39)}。`;
    expect(split(paragraph, { wholeQuoteMax: 323 })[0].endsWith("『題名』")).toBe(true);
    const report = {};
    expect(cutLong([paragraph], split, report)).toEqual([paragraph.slice(0, 263), paragraph.slice(263)]);
    expect(report).toEqual({ sentences: 1, cuts: 1 });
    // A cut at a sentence mark inside an aside stays, for keepAsides and closeAsides to deal with.
    const marked = `${clause(61)}（${"い".repeat(200)}。${"う".repeat(150)}）${"え".repeat(10)}。`;
    expect(cutLong([marked], split)).toEqual([marked]);
  });
});

describe("keepAsides, showAsides and closeAsides", () => {
  /** The stand-in keepAsides puts for a 。 inside an aside it keeps whole, written out so that no editor drops it. */
  const STOP = String.fromCharCode(0xe020);

  it("keeps an aside whole, across the paragraphs it runs over and with the quotative that says it", () => {
    expect(keepAsides(["彼は（行こう。早く。）と思った。"])).toEqual([`彼は（行こう${STOP}早く。）と思った。`]);
    expect(keepAsides(["（行こう。", "早く。）", "と思った。", "次の文。"])).toEqual([`（行こう${STOP}早く。）と思った。`, "次の文。"]);
    expect(showAsides(`（行こう${STOP}早く。）`)).toBe("（行こう。早く。）");
    // Never across a scene break.
    expect(keepAsides(["（行こう。", BREAK, "早く。）"])).toEqual(["（行こう。", BREAK, "早く。）"]);
  });
  it("closes an aside a passage cuts and reopens it in the next, nested with the quotation groupProse closed there", () => {
    expect(closeAsides([{ text: "（長い。" }, { text: "続き。）と言った。" }], ["（長い。続き。）と言った。"], "test")).toEqual([
      { text: "（長い。）", closes: "）" },
      { text: "（続き。）と言った。", opens: "（" },
    ]);
    expect(closeAsides([{ text: "「彼は（長い。」" }, { text: "「続き。）と言った。」" }], ["「彼は（長い。続き。）と言った。」"], "test")).toEqual([
      { text: "「彼は（長い。）」", closes: "）」" },
      { text: "「（続き。）と言った。」", opens: "「（" },
    ]);
    // A work's own nested quotation marks (源氏物語's 『』, inside a speech in 「」).
    const units = [{ text: "「彼は『長い。」" }, { text: "「続き』と言った。」" }];
    expect(closeAsides(units, ["「彼は『長い。続き』と言った。」"], "test", { pairs: { "『": "』" }, render: (text) => text })).toEqual([
      { text: "「彼は『長い。』」", closes: "』」" },
      { text: "「『続き』と言った。」", opens: "「『" },
    ]);
  });
  it("throws where an aside never closes or a passage does not follow the text", () => {
    expect(() => closeAsides([{ text: "（長い。" }], ["（長い。"], "test")).toThrow(/test: an aside never closes/);
    expect(() => closeAsides([{ text: "別の話。" }], ["（長い。）"], "test")).toThrow(/test: a passage does not follow the text/);
  });
});

describe("markLayout", () => {
  /** The paragraphs of `body` as parseAozora keeps its layout and markLayout marks them, with the counts. */
  const layout = (body, options) => {
    const { sections, blocks, setOff } = markLayout(parseAozora(aozora(...body), { layout: true, blankLines: "keep" }).sections, options);
    return { paragraphs: sections.flatMap((s) => s.paragraphs), blocks, setOff };
  };

  it("marks blocks, set-off lines and the prose after them, and makes a scene break of the blank lines between prose", () => {
    const body = ["［＃地から１字上げ］十月二十日", "朝の文。", "", "次の文。", "", "［＃ここから２字下げ］", "一の歌、", "", "二の歌。", "［＃ここで字下げ終わり］", "", "歌の後。", "", "", "場面の後。"];
    expect(layout(body)).toEqual({
      paragraphs: [`${SET_OFF}十月二十日`, `${NL}朝の文。`, BREAK, "次の文。", `${INDENTED}一の歌、`, `${INDENTED}${NL}二の歌。`, `${NL}歌の後。`, BREAK, "場面の後。"],
      blocks: 1,
      setOff: 1,
    });
  });
  it("sets apart the lines a work names, and parts the lines after those a work says part them", () => {
    const body = ["夜", "日記の文。", "", "題。", "", "一行。", "", "二行。"];
    expect(layout(body, { setOff: (p) => p === "夜", parted: (last) => last === "題。" }).paragraphs).toEqual([`${SET_OFF}夜`, `${NL}日記の文。`, BREAK, "題。", `${NL}${NL}一行。`, BREAK, "二行。"]);
  });
});

describe("layoutItems, itemParagraphs, hide, renderLayout, cutBefore and addedMarks", () => {
  it("makes items of the marked paragraphs, a short block whole, and joins them back as paragraphs, never across a break", () => {
    const items = layoutItems([`${SET_OFF}十月二十日。`, `${INDENTED}一の歌。`, `${INDENTED}${NL}二の歌。`, BREAK, "後。"]);
    expect(items).toEqual([
      { kind: "setOff", text: `${NL}十月二十日${HIDDEN["。"]}` },
      { kind: "block", text: `${NL}一の歌${HIDDEN["。"]}${NL}${NL}二の歌。` },
      { kind: "gap" },
      { kind: "prose", text: "後。" },
    ]);
    expect(itemParagraphs(items, [false, true, false, true])).toEqual([`${NL}十月二十日${HIDDEN["。"]}${NL}一の歌${HIDDEN["。"]}${NL}${NL}二の歌。`, BREAK, "後。"]);
  });
  it("hides sentence marks from the splitter until the passage is rendered", () => {
    expect(hide("一。二。", "inside")).toBe(`一${HIDDEN["。"]}二。`);
    expect(hide("「行こう！」", "last")).toBe(`「行こう${HIDDEN["！"]}」`);
    expect(renderLayout(`${NL}${hide("春が来た。夏も。")}${NL}秋。${NL}`)).toBe("春が来た。夏も。\n秋。");
  });
  it("cuts paragraphs before the words a later piece opens with, counting each", () => {
    const seen = new Map();
    expect(cutBefore(["甲は、乙は。", "丙。"], ["乙は"], seen)).toEqual(["甲は、", "乙は。", "丙。"]);
    expect(seen.get("乙は")).toBe(1);
  });
  it("finds the quotation marks groupProse added where it cut a speech", () => {
    expect(addedMarks(["「長い話。」", "「続き。」"], ["「長い話。続き。」"], "test")).toEqual([{ closes: "」" }, { opens: "「" }]);
    expect(() => addedMarks(["別の話。"], ["「長い話。」"], "test")).toThrow(/test: a passage does not follow the text/);
  });
});

describe("groupProse's fragments", () => {
  // Japanese budgets are half the English ones: a fragment under 20 characters joins the passage before only within
  // 200, and a passage may hold 325.
  const group = (paragraphs, fragments) => {
    const dropped = [];
    const passages = groupProse(paragraphs, { lang: "ja", quoteStyle: "corner", fragments, onDrop: (text) => dropped.push(text) });
    return { passages, dropped };
  };

  it("leaves out a fragment with no room in the passage before it, unless told where to keep it", () => {
    const [long, next] = [sentence(198), sentence(160)];
    expect(group([long, "「誰が」", next])).toEqual({ passages: [long, next], dropped: ["「誰が」"] });
    expect(group([long, "「誰が」", next], "before").passages).toEqual([`${long}「誰が」`, next]);
    expect(group([long, "「誰が」", next], "next").passages).toEqual([long, `「誰が」${next}`]);
  });
  it("opens a scene's first passage with a fragment that has no passage before it", () => {
    const long = sentence(160);
    expect(group(["森を出た。", long]).passages).toEqual([long]);
    expect(group(["森を出た。", long], "before").passages).toEqual([`森を出た。${long}`]);
  });
  it("joins a fragment the run ends on to the passage before it when no passage follows", () => {
    const long = sentence(199);
    expect(group([long, "黙った。"]).dropped).toEqual(["黙った。"]);
    expect(group([long, "黙った。"], "next").passages).toEqual([`${long}黙った。`]);
  });
  it("leaves out a fragment that no neighbour has room for on a card", () => {
    const [long, next] = [sentence(322), sentence(322)];
    expect(group([long, "「誰が」", next], "next")).toEqual({ passages: [long, next], dropped: ["「誰が」"] });
    expect(group([long, "「誰が」", next], "before")).toEqual({ passages: [long, next], dropped: ["「誰が」"] });
  });
});

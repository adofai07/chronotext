import { describe, expect, it } from "vitest";
import { balanceQuotes, continuesQuotation, detectQuoteStyle, endsSentence, groupPlayLines, groupProse, groupVerses, joinMarked, joinerBetween, keepMarks, markVerseQuotes, quoteDepthAfter, quoteVersePassage, renderUnits, seamBetween, splitSentences } from "./chunker.mjs";
import { endsComplete, markupFor, quotesUnpaired, taleStagesFor } from "./corpus-rules.mjs";
import { joinerFor, readerLength, scaled, withLanguage } from "./languages.mjs";
import { cleanInline, containsBoilerplate, extractSubStory, stripBracketBlocks, stripGutenbergBoilerplate, toParagraphs } from "./gutenberg.mjs";
import { isJunkParagraph, parseBible, parseBibleJson, parsePlay, parseProse, romanToInt, titleCase } from "./parsers.mjs";
import { BIBLE_CANON } from "./canon.mjs";
import { joinSuffix, joinUnits, mergeRepeats } from "./repeats.mjs";
import { applyReviews, mergedMax, reviewKey, reviewable } from "./review.mjs";
import { PLACEMENT_ROUNDS, applyPlacements, placementContexts, placementKey } from "./placement.mjs";
import { joinLineQuotes, parsePep, parseSpacelog, pepHeader } from "./sources.mjs";

const wrap = (body, title = "A TEST BOOK") =>
  [
    "The Project Gutenberg eBook of A Test Book",
    "This ebook is for the use of anyone anywhere in the United States.",
    "",
    `*** START OF THE PROJECT GUTENBERG EBOOK ${title} ***`,
    "",
    body,
    "",
    `*** END OF THE PROJECT GUTENBERG EBOOK ${title} ***`,
    "",
    "Section 1. General Terms of Use and Redistributing Project Gutenberg™ electronic works",
  ].join("\r\n");

describe("stripGutenbergBoilerplate", () => {
  it("keeps only the text between the START and END markers", () => {
    const text = stripGutenbergBoilerplate(wrap("Chapter 1\n\nIt was a dark night."));
    expect(text).toBe("Chapter 1\n\nIt was a dark night.");
    expect(containsBoilerplate(text)).toBe(false);
  });

  it("handles BOMs, CRLF and 'THIS' marker variants", () => {
    const raw = "﻿header\r\n*** START OF THIS PROJECT GUTENBERG EBOOK X ***\r\nBody.\r\n*** END OF THIS PROJECT GUTENBERG EBOOK X ***\r\nlicense";
    expect(stripGutenbergBoilerplate(raw)).toBe("Body.");
  });

  it("drops producer credits", () => {
    expect(stripGutenbergBoilerplate(wrap("Produced by Some Volunteers\n\nCHAPTER I.\n\nText."))).toBe("CHAPTER I.\n\nText.");
  });

  it("keeps the story's lines that only start like a credit", () => {
    // Only the credit Gutenberg sets first after the START marker, in its own capitals.
    const story = "CHAPTER I.\n\nThe music swelled, a sort of liquid warble,\nproduced by the trumpets, cymbals and bells.\nIt was loud.\n\nProduced by the house, said the bill.";
    expect(stripGutenbergBoilerplate(wrap(story))).toBe(story);
    expect(stripGutenbergBoilerplate(wrap(`Produced by Some Volunteers\nand a Team\n\n${story}`))).toBe(story);
  });

  it("detects licence text in passages", () => {
    expect(containsBoilerplate("This eBook is for the use of anyone")).toBe(true);
    expect(containsBoilerplate("Visit www.gutenberg.org")).toBe(true);
    expect(containsBoilerplate("I looked at the catalogue of my sins.")).toBe(false);
  });
});

describe("inline cleanup", () => {
  it("removes nested illustration blocks and keeps surrounding text", () => {
    const text = "Before.\n[Illustration: A caption\n[_Copyright 1894._]]\nAfter.";
    expect(stripBracketBlocks(text).replace(/\s+/g, " ").trim()).toBe("Before. After.");
  });

  it("strips italics markers, stage directions, footnote anchors and typewriter dashes", () => {
    expect(cleanInline("_Very_ well[12]--said he. [_Exit._]")).toBe("Very well—said he.");
  });

  it("removes glued footnote numbers only when asked", () => {
    expect(cleanInline("he hied to the tower13 that looked on", { footnoteNumbers: true })).toBe("he hied to the tower that looked on");
    expect(cleanInline("At 9:03, United 175 struck; Section 13.5 covers 1,200 men.", { footnoteNumbers: true })).toBe("At 9:03, United 175 struck; Section 13.5 covers 1,200 men.");
    expect(cleanInline("lost 13,000 people in 1854")).toBe("lost 13,000 people in 1854");
  });

  it("joins hard-wrapped lines into paragraphs", () => {
    expect(toParagraphs("one\ntwo\n\n  three  ")).toEqual(["one two", "three"]);
  });
});

describe("splitSentences", () => {
  it("splits on terminal punctuation followed by a capital", () => {
    expect(splitSentences("It rained. Then it stopped! Did it? Yes.")).toEqual(["It rained.", "Then it stopped!", "Did it?", "Yes."]);
  });

  it("does not split after titles, initials or i.e.", () => {
    expect(splitSentences("Mr. Holmes and Dr. Watson met Mrs. Hudson. J. H. Watson wrote it, i.e. Holmes did not.")).toEqual([
      "Mr. Holmes and Dr. Watson met Mrs. Hudson.",
      "J. H. Watson wrote it, i.e. Holmes did not.",
    ]);
  });

  it("keeps dialogue tags with their quotation", () => {
    expect(splitSentences("“Hush!” said he. “They come.” She ran.")).toEqual(["“Hush!” said he.", "“They come.”", "She ran."]);
  });

  it("handles ellipses", () => {
    expect(splitSentences("Well… perhaps. And then... Nothing.")).toEqual(["Well… perhaps.", "And then...", "Nothing."]);
  });

  it("splits Korean on terminal punctuation and a space, without capital letters", () => {
    const ko = (text) => splitSentences(text, { lang: "ko" });
    expect(ko("비가 왔다. 그리고 그쳤다! 정말이냐? 그렇다.")).toEqual(["비가 왔다.", "그리고 그쳤다!", "정말이냐?", "그렇다."]);
    // A quotation is its own sentence, unless a quotative verb carries the sentence on.
    expect(ko("“가자.” 김첨지는 일어섰다.")).toEqual(["“가자.”", "김첨지는 일어섰다."]);
    expect(ko("“가자.” 하고 김첨지는 일어섰다. 비가 왔다.")).toEqual(["“가자.” 하고 김첨지는 일어섰다.", "비가 왔다."]);
    expect(ko("「왜 그래?」 라고 물었다.")).toEqual(["「왜 그래?」 라고 물었다."]);
    // An ellipsis is a pause, unless a quotation closes after it.
    expect(ko("그런데… 이상하다. “글쎄…” 그는 웃었다.")).toEqual(["그런데… 이상하다.", "“글쎄…”", "그는 웃었다."]);
    // Numbers and English words keep their full stops.
    expect(ko("3.5원을 받았다. Mr. 김이 왔다.")).toEqual(["3.5원을 받았다.", "Mr. 김이 왔다."]);
  });
});

describe("languages", () => {
  it("scales Korean passages to 0.75 of the English character budgets", () => {
    const sentences = Array.from({ length: 40 }, (_, i) => `${i}번째 문장은 이렇게 조금 길게 이어지면서 여러 가지 이야기를 한꺼번에 담아 두려고 애를 쓰다가 끝내 한 줄을 더 보탠다.`);
    const english = groupProse([sentences.join(" ")]);
    const korean = groupProse([sentences.join(" ")], { lang: "ko" });
    expect(korean.length).toBeGreaterThan(english.length);
    for (const passage of korean) expect(passage.length).toBeLessThanOrEqual(Math.round(320 * 0.75));
  });

  it("tracks 「corner」 quotations like curly ones", () => {
    expect(detectQuoteStyle("「가자」 하고 「어디로?」")).toBe("corner");
    expect(quoteDepthAfter("「가자, 어서", "corner")).toBe(1);
    expect(quoteDepthAfter("「가자」", "corner")).toBe(0);
    expect(detectQuoteStyle("『가자』 하고 『어디로?』 「책」")).toBe("whiteCorner");
    expect(quoteDepthAfter("『가자, 어서", "whiteCorner")).toBe(1);
  });

  it("reports passages left out for length", () => {
    const dropped = [];
    groupProse([`${"아".repeat(500)}.`], { lang: "ko", onDrop: (text) => dropped.push(text) });
    expect(dropped).toHaveLength(1);
  });

  it("splits classical Chinese after 。！？ and their closing quotation marks, with no space between sentences", () => {
    const lzh = (text) => splitSentences(text, { lang: "lzh" });
    expect(lzh("始祖姓朴氏，諱赫居世。前漢孝宣帝五鳳元年甲子，即位。號居西干！時年十三？")).toEqual([
      "始祖姓朴氏，諱赫居世。", "前漢孝宣帝五鳳元年甲子，即位。", "號居西干！", "時年十三？",
    ]);
    expect(lzh("王曰：「善。」遂行。曰『可乎？』")).toEqual(["王曰：「善。」", "遂行。", "曰『可乎？』"]);
    // A stray space is not kept, and ， ； ： never end a sentence.
    expect(lzh("國號徐那伐。 先是，朝鮮遺民；分居山谷之間")).toEqual(["國號徐那伐。", "先是，朝鮮遺民；分居山谷之間"]);
    // Editions punctuated with Latin marks split the same way.
    expect(lzh("始祖姓朴氏,諱赫居世.前漢孝宣帝五鳳元年甲子,即位.號居西干!")).toEqual(["始祖姓朴氏,諱赫居世.", "前漢孝宣帝五鳳元年甲子,即位.", "號居西干!"]);
    expect(endsSentence("分居山谷之間。」", "lzh")).toBe(true);
    expect(endsSentence("分居山谷之間。」")).toBe(false); // other languages keep the Latin rule
    expect(endsSentence("先是，朝鮮遺民；", "lzh")).toBe(false);
  });

  it("scales classical Chinese to 0.25 of the English budgets and joins its sentences without spaces", () => {
    expect(scaled(320, "lzh")).toBe(80);
    expect(joinerFor("lzh")).toBe("");
    expect(joinerFor("ko")).toBe(" ");
    const sentences = Array.from({ length: 30 }, (_, i) => `${"王".repeat(10 + (i % 7))}${i}年。`);
    const passages = groupProse([sentences.join("")], { lang: "lzh" });
    expect(passages.length).toBeGreaterThan(1);
    expect(passages.join("")).toBe(sentences.join("")); // nothing lost, no space added
    for (const passage of passages) {
      expect(passage).not.toMatch(/\s/);
      expect(passage.length).toBeLessThanOrEqual(Math.round(320 * 0.25));
      expect(passage.endsWith("。")).toBe(true);
    }
    // Paragraphs and verses join the same way.
    expect(groupProse(["王曰善。", "遂行。"], { lang: "lzh", minKeep: 0 })).toEqual(["王曰善。遂行。"]);
    expect(groupVerses([{ verse: 1, text: "王曰善。" }, { verse: 2, text: "遂行。" }], { lang: "lzh" })[0].text).toBe("王曰善。遂行。");
  });

  it("splits Japanese after 。！？ and any closing marks, each sentence keeping the full-width space Aozora sets after ！？", () => {
    const ja = (text) => splitSentences(text, { lang: "ja" });
    expect(ja("吾輩は猫である。名前はまだ無い。どこで生れたかとんと見当がつかぬ。")).toEqual(["吾輩は猫である。", "名前はまだ無い。", "どこで生れたかとんと見当がつかぬ。"]);
    expect(ja("なんだ！？　そうか。おれは驚いた！　それきりだ‼")).toEqual(["なんだ！？　", "そうか。", "おれは驚いた！　", "それきりだ‼"]);
    // ！ or ？ carries on into a quotative, with or without the space; an ellipsis is a pause unless a space follows.
    expect(ja("ドン！と音がした。えっ？どうして？")).toEqual(["ドン！と音がした。", "えっ？", "どうして？"]);
    expect(ja("それから？　と芸者に聞いている。髪の毛？　とおたずねすると、母は笑った。")).toEqual(["それから？　と芸者に聞いている。", "髪の毛？　とおたずねすると、母は笑った。"]);
    expect(ja("それは……私は知らない。そうか……　では行こう。")).toEqual(["それは……私は知らない。", "そうか……　", "では行こう。"]);
    // After 。 a sentence may open with と, and after a quotation or ！ with a word that opens one (ところが, とうとう).
    expect(ja("とにかく行こう。ところが彼は来なかった。")).toEqual(["とにかく行こう。", "ところが彼は来なかった。"]);
    expect(ja("「行こう。」ところが彼は来なかった。「何を考えているの？」とうとう彼女が口を切った。おい！　とんだ空豆だ。")).toEqual([
      "「行こう。」", "ところが彼は来なかった。", "「何を考えているの？」", "とうとう彼女が口を切った。", "おい！　", "とんだ空豆だ。",
    ]);
    // とある after a quotation is the quotative "it says".
    expect(ja("「記憶せよ。」とある。")).toEqual(["「記憶せよ。」とある。"]);
    expect(endsSentence("それきりだ‼", "ja")).toBe(true);
    expect(endsSentence("吾輩は猫である。」", "ja")).toBe(true);
    expect(endsSentence("名前はまだ無いが、", "ja")).toBe(false);
  });

  it("ends a Japanese sentence at a closing 」 or 』, but not before a quotative or a particle", () => {
    const ja = (text) => splitSentences(text, { lang: "ja" });
    expect(ja("「そうか」彼は頷いた。")).toEqual(["「そうか」", "彼は頷いた。"]);
    expect(ja("「行こう。」と彼は言った。「うん。」って答えた。「まあ」という顔をした。『はい』とか『ええ』とか。")).toEqual([
      "「行こう。」と彼は言った。", "「うん。」って答えた。", "「まあ」という顔をした。", "『はい』とか『ええ』とか。",
    ]);
    // A quotation with no mark before its close may be a name, which a particle or a mark carries on.
    expect(ja("『吾輩は猫である』は名作だ。「そうか」、と彼は言った。")).toEqual(["『吾輩は猫である』は名作だ。", "「そうか」、と彼は言った。"]);
    // Back-to-back utterances are sentences of their own.
    expect(ja("「行こう」「うん」「行こう。」「うん。」")).toEqual(["「行こう」", "「うん」", "「行こう。」", "「うん。」"]);
    // A quotation set inside a sentence does not end it, but one that opened before the sentence does.
    expect(ja("救いを求める声を「ハッキリ」聞いた。")).toEqual(["救いを求める声を「ハッキリ」聞いた。"]);
    expect(ja("「堪えないのは、現代の所謂『物を考える脳髄』諸君が、その脳髄を考えないことだ。」と言った。")).toHaveLength(1);
    expect(ja("早く行こう」彼は言った。")).toEqual(["早く行こう」", "彼は言った。"]);
    // A sentence too long for a card is cut there all the same, rather than left out.
    const long = `${"猫".repeat(200)}「ハッキリ」${"犬".repeat(200)}。`;
    expect(ja(long)).toEqual([long]);
    expect(splitSentences(long, { lang: "ja", wholeQuoteMax: scaled(650, "ja") - 2 })).toEqual([`${"猫".repeat(200)}「ハッキリ」`, `${"犬".repeat(200)}。`]);
    expect(endsSentence("「そうか」", "ja")).toBe(true);
    expect(endsSentence("「そうか」")).toBe(false); // other languages keep their rules
    expect(endsSentence("「そうか」", "lzh")).toBe(false);
    // So a paragraph of dialogue closes its passage rather than running on into the next.
    expect(groupProse([`${"猫".repeat(70)}。「そうか」`, `${"犬".repeat(70)}。`], { lang: "ja" })).toHaveLength(2);
  });

  it("never ends a Japanese sentence before a comma, after a quotation or a cry", () => {
    const ja = (text, options = {}) => splitSentences(text, { lang: "ja", ...options });
    // The Diet record quotes a question and goes on with the answer in the same sentence.
    expect(ja("あなたは、「金門、馬祖はどうですか。」、総理大臣は答えた。その点は。")).toEqual(["あなたは、「金門、馬祖はどうですか。」、総理大臣は答えた。", "その点は。"]);
    expect(ja("「行け！」、と彼は言った。ああ！，そうか。")).toEqual(["「行け！」、と彼は言った。", "ああ！，そうか。"]);
    // Nor where a sentence too long for a card is cut inside its quotations.
    expect(ja("「金門。」、総理は「入る。」と言った。", { wholeQuoteMax: 0 })).toEqual(["「金門。」、総理は「入る。」と言った。"]);
  });

  it("carries a line of Japanese dialogue on into a paragraph that opens with its quotative", () => {
    const cat = `${"猫".repeat(70)}。`;
    const dog = `${"犬".repeat(70)}。`;
    // Aozora sets the quotation on a line of its own and what says it on the next.
    expect(groupProse([`${cat}「お休みなさい」`, "とおっしゃった。", dog], { lang: "ja" })).toEqual([`${cat}「お休みなさい」とおっしゃった。`, dog]);
    expect(groupProse([`${cat}「お休みなさい」`, `ところが${dog}`], { lang: "ja" })).toEqual([`${cat}「お休みなさい」`, `ところが${dog}`]);
    // When the two do not fit on the passage, the line of dialogue opens the next one with them.
    const said = `とおっしゃって${"犬".repeat(230)}。`;
    expect(groupProse([`${"猫".repeat(50)}。${"猫".repeat(40)}。「お休みなさい」`, said], { lang: "ja" })).toEqual([
      `${"猫".repeat(50)}。${"猫".repeat(40)}。`,
      `「お休みなさい」${said}`,
    ]);
  });

  it("opens a Japanese passage with the end of a speech rather than with the quotative that says it", () => {
    const corner = { lang: "ja", quoteStyle: "corner" };
    const cat = `${"猫".repeat(50)}。`;
    // Too long to go whole with its quotative, the speech is cut where a sentence ends inside it: its last sentence
    // goes on with the quotative, and the quotation is closed and reopened at the cut.
    const said = `と言いながら${"馬".repeat(130)}。`;
    expect(groupProse([cat, `「${"犬".repeat(120)}。${"鳥".repeat(60)}。では行こう」`, said], corner)).toEqual([
      cat,
      `「${"犬".repeat(120)}。${"鳥".repeat(60)}。」`,
      `「では行こう」${said}`,
    ]);
    // So with a lead-in that is the quotative of the speech before it.
    expect(groupProse([`「${"犬".repeat(80)}。${"鳥".repeat(40)}」`, "などと源氏が言うと、", `「${"馬".repeat(200)}」`], corner)).toEqual([
      `「${"犬".repeat(80)}。」`,
      `「${"鳥".repeat(40)}」などと源氏が言うと、「${"馬".repeat(200)}」`,
    ]);
    // A speech with no sentence end inside goes whole with the sentence it ends, when that fits on a card.
    const long = `と言いながら${"馬".repeat(200)}。`;
    expect(groupProse([`${cat}彼は言って、`, `「${"犬".repeat(100)}」`, long], corner)).toEqual([cat, `彼は言って、「${"犬".repeat(100)}」${long}`]);
    // Otherwise it stays whole, as does a speech whose only cut would leave another quotation open.
    const whole = `「${"犬".repeat(190)}では行こう」`;
    expect(groupProse([cat, whole, said], corner)).toEqual([cat, whole, said]);
    const nested = `「${"犬".repeat(100)}『${"鳥".repeat(60)}。では行こう』」`;
    const after = `と言いながら${"馬".repeat(160)}。`;
    expect(groupProse([nested, after], corner)).toEqual([nested, after]);
    // Groupers that leave 「」 to the work (another quotation style) never cut inside them.
    const speech = `「${"犬".repeat(120)}。${"鳥".repeat(60)}。では行こう」`;
    expect(groupProse([cat, speech, said], { lang: "ja", quoteStyle: "curly" })).toEqual([cat, speech, said]);
  });

  it("never ends a Japanese sentence inside a quotation that closes later, unless it is too long for a card", () => {
    const ja = (text, options = {}) => splitSentences(text, { lang: "ja", ...options });
    expect(ja("「彼は『行く。』と言った。早く。」と母は言った。父は黙った。")).toEqual(["「彼は『行く。』と言った。早く。」と母は言った。", "父は黙った。"]);
    // A quotation left open runs on into the next paragraph, so its sentences are cut as usual.
    expect(ja("「行こう。早く。")).toEqual(["「行こう。", "早く。"]);
    // A longer one is cut at its own sentences, and its passages are balanced like any other language's.
    const speech = `「${"これは長い話の一文である。".repeat(30)}」と彼は言った。`;
    expect(ja(speech)).toEqual([speech]);
    expect(ja(speech, { wholeQuoteMax: scaled(650, "ja") })).toHaveLength(30);
    const passages = groupProse([speech], { lang: "ja", quoteStyle: "corner" });
    expect(passages.length).toBeGreaterThan(1);
    for (const passage of passages) {
      expect((passage.match(/「/g) ?? []).length).toBe((passage.match(/」/g) ?? []).length);
      expect(passage.length).toBeLessThanOrEqual(scaled(650, "ja"));
    }
    expect(passages.join("").replaceAll("」「", "")).toBe(speech);
  });

  it("scales Japanese to 0.5 of the English budgets and joins its sentences and paragraphs without spaces", () => {
    expect(scaled(320, "ja")).toBe(160);
    expect(joinerFor("ja")).toBe("");
    const sentences = Array.from({ length: 30 }, (_, i) => `${"猫".repeat(20 + (i % 9))}${i}である。`);
    const passages = groupProse([sentences.join("")], { lang: "ja" });
    expect(passages.length).toBeGreaterThan(1);
    expect(passages.join("")).toBe(sentences.join("")); // nothing lost, no space added
    for (const passage of passages) {
      expect(passage).not.toMatch(/\s/);
      expect(passage.length).toBeLessThanOrEqual(Math.round(320 * 0.5));
      expect(passage.endsWith("。")).toBe(true);
    }
    // Paragraphs run together too, a line of dialogue and all.
    expect(groupProse(["彼はそう言った。", "「行こう」"], { lang: "ja", minKeep: 0 })).toEqual(["彼はそう言った。「行こう」"]);
  });

  it("keeps the space after a Japanese ！ or ？ inside a passage, and a space between two pieces of Latin text", () => {
    expect(groupProse(["おれは驚いた！　それきりだ。「馬鹿野郎！　ここさ」"], { lang: "ja", minKeep: 0 })).toEqual(["おれは驚いた！　それきりだ。「馬鹿野郎！　ここさ」"]);
    // A passage that ends there leaves the space out.
    const [first, second] = groupProse([`${"猫".repeat(150)}！　${"犬".repeat(150)}。`], { lang: "ja" });
    expect([first, second]).toEqual([`${"猫".repeat(150)}！`, `${"犬".repeat(150)}。`]);
    // 風立ちぬ's epigraph; Latin text inside a paragraph keeps its own spaces.
    expect(groupProse(["Le vent se lève, il faut tenter de vivre.", "PAUL VALÉRY"], { lang: "ja", minKeep: 0 })).toEqual(["Le vent se lève, il faut tenter de vivre. PAUL VALÉRY"]);
    expect(groupProse(["Hello! World. 彼はそう言った。", "Ｋは黙った。", "OK"], { lang: "ja", minKeep: 0 })).toEqual(["Hello! World. 彼はそう言った。Ｋは黙った。OK"]);
    expect([joinerBetween("vivre.”", "“PAUL", ""), joinerBetween("1914.", "1915", ""), joinerBetween("こころ。", "PAUL", ""), joinerBetween("Ｋ", "Ｋは", "")]).toEqual([" ", " ", "", ""]);
    // Languages that join with a space keep it, and classical Chinese joins its own text with none.
    expect([joinerBetween("a.", "b"), joinerBetween("王曰。", "善。", "")]).toEqual([" ", ""]);
  });

  it("holds a Japanese passage to its own end and markup rules in the corpus checks", () => {
    // A closing 」 or 』 ends a Japanese passage as it ends a sentence, and only there.
    expect(["「そうか」", "それきりだ‼", "名前はまだ無いが、"].map((text) => endsComplete(text, "ja"))).toEqual([true, true, false]);
    expect(["「そうか」", "He stopped.”", "Yours ever,”", "分居山谷之間。」"].map((text) => endsComplete(text))).toEqual([false, true, true, true]);
    // Aozora Bunko's notation is markup in Japanese only: Korean sets titles in 《》.
    expect(["猫《ねこ》", "［＃改ページ］", "底本：「こころ」", "[Illustration]"].map((text) => markupFor("ja").test(text))).toEqual([true, true, true, true]);
    expect(markupFor("ko").test("《춘향전》을 읽었다.")).toBe(false);
    expect(markupFor().test("[Illustration]")).toBe(true);
  });

  it("splits Spanish after . ! ? … and any closing marks, before a capital, ¿ ¡ « or a dash of dialogue", () => {
    const es = (text) => splitSentences(text, { lang: "es" });
    expect(es("¿Quién es? ¿Dónde está? ¡Qué cosa! Ya lo sé.")).toEqual(["¿Quién es?", "¿Dónde está?", "¡Qué cosa!", "Ya lo sé."]);
    // A question or a cry before a lower-case word is set inside its sentence.
    expect(es("¿Qué quieres?, le preguntó. ¡Ay! ¡qué dolor! Luego calló.")).toEqual(["¿Qué quieres?, le preguntó.", "¡Ay! ¡qué dolor!", "Luego calló."]);
    expect(es("¿Quién era? ¿de dónde venía? Nadie lo supo.")).toEqual(["¿Quién era? ¿de dónde venía?", "Nadie lo supo."]);
    // A sentence may open with an accented capital or Ñ, after ?! or an ellipsis, and with a dash a space follows.
    expect(es("Lo vio. Ángel llegó. Ñandú es un ave. Úrsula no.")).toEqual(["Lo vio.", "Ángel llegó.", "Ñandú es un ave.", "Úrsula no."]);
    expect(es("¿Y qué?! Nada. Esperó… Nadie vino. «¡Vamos!» Él calló.")).toEqual(["¿Y qué?!", "Nada.", "Esperó…", "Nadie vino.", "«¡Vamos!»", "Él calló."]);
    expect(es("— ¿Quién vive? — Yo.")).toEqual(["— ¿Quién vive?", "— Yo."]);
    // English keeps its own rules: no sentence opens with ¿ or Á there.
    expect(splitSentences("Ya. ¿Quién es? Ángel no. Él sí.")).toEqual(["Ya. ¿Quién es? Ángel no. Él sí."]);
  });

  it("keeps Spanish abbreviations and initials, and lets a Spanish sentence end with no", () => {
    const es = (text) => splitSentences(text, { lang: "es" });
    expect(es("El Sr. D. José y la Sra. Dª. Luisa llegaron. Vd. lo sabe. El Excmo. Sr. Presidente habló.")).toEqual([
      "El Sr. D. José y la Sra. Dª. Luisa llegaron.", "Vd. lo sabe.", "El Excmo. Sr. Presidente habló.",
    ]);
    expect(es("Lo dijo S. M. el Rey. Véase la pág. 12, el art. 5 y el núm. 7. Las SS. MM. llegaron. Nació hacia el 44 a. C. Murió joven.")).toEqual([
      "Lo dijo S. M. el Rey.", "Véase la pág. 12, el art. 5 y el núm. 7.", "Las SS. MM. llegaron.", "Nació hacia el 44 a. C. Murió joven.",
    ]);
    expect(es("Lo escribió J. Hernández. Dijo que no. No vino.")).toEqual(["Lo escribió J. Hernández.", "Dijo que no.", "No vino."]);
    // "no" is an English abbreviation (No. 5), so English runs on there.
    expect(splitSentences("Dijo que no. No vino.")).toEqual(["Dijo que no. No vino."]);
    // Spanish sets no second full stop after etc., so one before a capital ends the sentence; English runs on.
    expect(es("Escribió muchas cosas, etc. Después murió.")).toEqual(["Escribió muchas cosas, etc.", "Después murió."]);
    expect(splitSentences("He wrote many things, etc. Then he died.")).toEqual(["He wrote many things, etc. Then he died."]);
  });

  it("never ends a Spanish sentence on the number that opens a paragraph or an item", () => {
    const es = (text) => splitSentences(text, { lang: "es" });
    // A statute's numbered paragraph is one sentence with its number, so that no cut falls between the two.
    expect(es("3. Para el conocimiento y fallo de las causas. Lo demás, no.")).toEqual(["3. Para el conocimiento y fallo de las causas.", "Lo demás, no."]);
    expect(es("Lo dispone así. 1.º. Los jueces. 2º. Las partes. II. De los recursos. 12). Otros.")).toEqual([
      "Lo dispone así.", "1.º. Los jueces.", "2º. Las partes.", "II. De los recursos.", "12). Otros.",
    ]);
    expect(es("a). Envíos postales. Lo demás, no.")).toEqual(["a). Envíos postales.", "Lo demás, no."]);
    // A number at the end of a sentence still ends it, and a word in capitals that is no Roman numeral is a sentence.
    expect(es("Llegó en 1808. Después murió. LID. Ven acá.")).toEqual(["Llegó en 1808.", "Después murió.", "LID.", "Ven acá."]);
    // English keeps its own rules.
    expect(splitSentences("3. To the court. II. Of judges.")).toEqual(["3.", "To the court.", "II.", "Of judges."]);
  });

  it("never ends a Spanish sentence inside a «» or “” quotation that closes later, unless it is too long for a card", () => {
    const es = (text, options = {}) => splitSentences(text, { lang: "es", ...options });
    expect(es("Él se fue. «Ven aquí. Te espero», dijo ella. Nadie respondió.")).toEqual(["Él se fue.", "«Ven aquí. Te espero», dijo ella.", "Nadie respondió."]);
    expect(es("«Ven. Ya.» Él se fue. “Ven. Ya.” Ella no.")).toEqual(["«Ven. Ya.»", "Él se fue.", "“Ven. Ya.”", "Ella no."]);
    // A quotation left open runs on into the next paragraph; one carried on with a comillas de seguir closes in it.
    expect(es("«Ven. Ya.")).toEqual(["«Ven.", "Ya."]);
    expect(es("»Siguió. Y calló.» Todos lo oyeron.")).toEqual(["»Siguió. Y calló.»", "Todos lo oyeron."]);
    // A longer one is cut at its own sentences, and its passages are balanced.
    const speech = `«${"Esta es una frase bastante larga de un discurso. ".repeat(20).trim()}», dijo el diputado.`;
    expect(es(speech)).toEqual([speech]);
    expect(es(speech, { wholeQuoteMax: scaled(650, "es") })).toHaveLength(20);
    const passages = groupProse([speech], { lang: "es", quoteStyle: "angle" });
    expect(passages.length).toBeGreaterThan(1);
    for (const passage of passages) {
      expect(quotesUnpaired(passage, "es"), passage).toBe(false);
      expect(passage.length).toBeLessThanOrEqual(scaled(650, "es"));
    }
    expect(passages.join(" ").replaceAll("» «", " ")).toBe(speech);
  });

  it("keeps a Spanish dialogue incise whole, and opens no incise with the dash of a line of dialogue", () => {
    const es = (text) => splitSentences(text, { lang: "es" });
    expect(es("—¿Quién es? —preguntó el cura—. Pase usted. —Nadie respondió.")).toEqual(["—¿Quién es? —preguntó el cura—.", "Pase usted.", "—Nadie respondió."]);
    // An incise that closes later holds its sentence ends; one that runs to the end of its sentence does not.
    expect(es("—Ya voy —dijo él. Luego, más bajo—: No tengas miedo. Y se fue.")).toEqual(["—Ya voy —dijo él. Luego, más bajo—: No tengas miedo.", "Y se fue."]);
    expect(es("—Ven —dijo él. —Ya voy.")).toEqual(["—Ven —dijo él.", "—Ya voy."]);
    expect(es("—Ven aquí. Te espero —dijo él.")).toEqual(["—Ven aquí.", "Te espero —dijo él."]);
    // So does an aside set into a sentence, and so does an incise set against the words in an older print.
    expect(es("Don Quijote —que así se llamaba. Lo dice el autor— salió. Sancho no.")).toEqual(["Don Quijote —que así se llamaba. Lo dice el autor— salió.", "Sancho no."]);
    expect(es("—¿Quién?—preguntó él. Luego—. Nadie.")).toEqual(["—¿Quién?—preguntó él. Luego—.", "Nadie."]);
  });

  it("tracks «» quotations, a comillas de seguir reopening one over several paragraphs", () => {
    expect(detectQuoteStyle("«Ven» y «Va», “dijo”")).toBe("angle");
    expect(detectQuoteStyle("No quotation marks at all.")).toBe("curly");
    // A » that reopens a quotation is an opening mark too, as in Gutenberg's Quijote, where they outnumber the «.
    expect(detectQuoteStyle(['"Sí", dijo.', '"No", dijo.', "«Uno.", "»Dos.", "»Tres.", "»Cuatro.", "»Cinco.»"].join(" "))).toBe("angle");
    expect([quoteDepthAfter("«Ven. Ya", "angle"), quoteDepthAfter("»Siguió.", "angle"), quoteDepthAfter("»Siguió.»", "angle"), quoteDepthAfter("»siguió.»", "angle", 1)]).toEqual([1, 1, 0, 0]);
    expect([continuesQuotation("Siguió.»", "angle"), continuesQuotation("»Siguió.»", "angle"), continuesQuotation("«Ven» —dijo—.", "angle")]).toEqual([true, false, false]);
    // Each passage cut from a quotation over several paragraphs closes it, and the next reopens it with its ».
    const sentences = (words, n) => Array.from({ length: n }, (_, i) => `${words} ${i + 1} de una historia que se alarga más de lo que convendría.`).join(" ");
    const paragraphs = ["Entonces el cura contó lo que le había pasado, y dijo así:", `«${sentences("Era la frase", 3)}`, `»${sentences("Siguió la frase", 3)}`, "»—¿Quién es? —le pregunté.", `»${sentences("Acabó la frase", 2)}»`, "Todos callaron."];
    const passages = groupProse(paragraphs, { lang: "es", quoteStyle: detectQuoteStyle(paragraphs.join(" ")) });
    expect(passages.length).toBeGreaterThan(2);
    for (const passage of passages) {
      expect(quotesUnpaired(passage, "es"), passage).toBe(false);
      expect(endsComplete(passage, "es"), passage).toBe(true);
    }
    expect(passages.join(" ").replace(/» (?=»)/g, " ")).toBe(paragraphs.join(" "));
  });

  it("reads a » right after the dash that opens a line of dialogue as a comillas de seguir, in the chunker and the corpus checks alike", () => {
    // La Regenta sets it so, and runs such lines on after the sentence before with no space.
    const lines = "—«Todo esto lo ha preparado Mesía. —»¿Pero quién llevará el gato al agua? —»¿Qué gato?—»¿O la gata?—»Pero ayudo a mi señor»—concluyó el coro.";
    expect(quotesUnpaired(lines, "es")).toBe(false);
    expect(quoteDepthAfter(lines, "angle")).toBe(0);
    expect([quoteDepthAfter("—»Aquel cirrus negro parece la moña de un torero.", "angle"), quoteDepthAfter("—»Aquel cirrus negro...».", "angle")]).toEqual([1, 0]);
    expect(["—»Aquel cirrus negro...».", "—»Oiga usted, mi amigo.»"].map((text) => quotesUnpaired(text, "es"))).toEqual([false, false]);
    expect(detectQuoteStyle('"Sí", dijo. —«Uno. —»Dos. —»Tres.')).toBe("angle");
    // A dash that closes an incise before the closing mark, or a » after a word and a dash, still closes the quotation.
    expect(["«Ya voy —dijo él—» y se fue.", "«Ya voy, ya voy—» y se fue."].map((text) => quoteDepthAfter(text, "angle"))).toEqual([0, 0]);
    expect(quotesUnpaired("«La guerra es mi elemento—». Y calló.", "es")).toBe(false);
  });

  it("scales Spanish to 1.1 of the English budgets and joins its sentences with a space", () => {
    expect(scaled(320, "es")).toBe(352);
    expect(joinerFor("es")).toBe(" ");
    // Two sentences of 109 characters make an English passage; a Spanish one takes a third.
    const sentences = Array.from({ length: 12 }, (_, i) => `Frase ${String(i).padStart(2, "0")} ${"x".repeat(99)}.`);
    expect(groupProse([sentences.join(" ")]).map((p) => p.length)).toEqual(Array(6).fill(219));
    const passages = groupProse([sentences.join(" ")], { lang: "es" });
    expect(passages.map((p) => p.length)).toEqual(Array(4).fill(329));
    expect(passages.join(" ")).toBe(sentences.join(" "));
    // A closing » ends a Spanish sentence, so a paragraph that ends with one closes its passage.
    expect(endsSentence("«¡Vamos!»", "es")).toBe(true);
    expect(endsSentence("«¡Vamos!»")).toBe(false);
  });

  it("cuts a Spanish play's prose at Spanish sentences, in Spanish budgets", () => {
    const speech = [{ speaker: "DOÑA IRENE", lines: ["Dijo que no. ¿Quién es? ¡Ay, Dios mío! Pues no, señor."] }];
    const options = { proseWidth: 20, max: 20, min: 10, minKeep: 0 };
    expect(groupPlayLines(speech, { ...options, lang: "es" })).toEqual(["DOÑA IRENE. Dijo que no.", "DOÑA IRENE. ¿Quién es?", "DOÑA IRENE. ¡Ay, Dios mío!", "DOÑA IRENE. Pues no, señor."]);
    // By English rules, "no." is an abbreviation and ¿ opens no sentence, so the first three run together.
    expect(groupPlayLines(speech, options)).toEqual(["DOÑA IRENE. Dijo que no. ¿Quién es? ¡Ay, Dios mío!", "DOÑA IRENE. Pues no, señor."]);
  });

  it("holds a Spanish passage to its own end, markup and quotation rules in the corpus checks", () => {
    // A closing » ends a Spanish passage, and so does the dash that closes an incise after the mark.
    expect(["«¡Vamos!»", "—¿Quién es?—", "Su afectísimo amigo,»", "y entonces dijo"].map((text) => endsComplete(text, "es"))).toEqual([true, true, true, false]);
    expect(["«¡Vamos!»", "Su afectísimo amigo,»"].map((text) => endsComplete(text))).toEqual([false, false]);
    // A comma ends a Spanish passage only on a letter's closing line, a short line of its own that opens with a
    // capital; anywhere else, in verse or after the word "amigo" too, it is a cut inside a sentence (groupCut's,
    // where a sentence is longer than a card). English takes any comma for a sign-off.
    const closings = ["…y la muerte de todos sus partidarios.\nQueda de usted su afectísimo amigo,", "Soy de S. S. muy atento servidor,", "«Tu hermano,»", "Afectísimo,"];
    expect(closings.filter((text) => !endsComplete(text, "es"))).toEqual([]);
    const cuts = [
      "fue llamar a su amigo el barbero maese Nicolás, con el cual se vino a casa de don Quijote,",
      "Por obedecer ha sido\nA la inclemencia del hado,",
      "y se fue con su amigo,",
      "dando el pontífice santo\nPío segundo sus bulas,",
    ];
    expect(cuts.filter((text) => endsComplete(text, "es"))).toEqual([]);
    expect(cuts.filter((text) => !endsComplete(text))).toEqual([]);
    // A Spanish tale's sections are named for its stages in Spanish; a language with no names of its own takes the English ones.
    expect([taleStagesFor("es"), taleStagesFor("ko"), taleStagesFor()]).toEqual([
      ["Comienzo", "Primera parte", "Mitad", "Última parte", "Final"],
      ["Beginning", "Early", "Middle", "Late", "Finale"],
      ["Beginning", "Early", "Middle", "Late", "Finale"],
    ]);
    // What Gutenberg and Wikisource leave in a Spanish text is markup in Spanish passages only.
    const leftovers = ["[Ilustración: Don Quijote]", "[Nota: véase el prólogo]", "una nota [3] aquí", "Nota del transcriptor: se respetó la ortografía", "Proyecto Gutenberg", "[[Autor:Cervantes|Cervantes]]", "{{nop}}", "<ref>Edición de 1605.</ref>"];
    expect(leftovers.filter((text) => !markupFor("es").test(text))).toEqual([]);
    // Nor the '' that Gutenberg's Quijote sets as a quotation mark.
    expect(["«Ven» —dijo el Sr. D. José—. ¿Qué? ¡Ay! Pág. 12.", "con voz humilde: ''Yo, señora, soy el gigante Caraculiambro''."].filter((text) => markupFor("es").test(text))).toEqual([]);
    expect(markupFor().test("[Ilustración: Don Quijote]")).toBe(false);
    // A Spanish passage pairs its «», a comillas de seguir reopening the quotation; other languages count none.
    expect(["«Ven.»", "«Ven.", "»Siguió.»", "«Primero. »Siguió.»", "«Primero.» »Siguió.»", "Fin.»", "»—¿Quién es? —le pregunté.»"].map((text) => quotesUnpaired(text, "es"))).toEqual([false, true, false, false, false, true, false]);
    expect(quotesUnpaired("«Ven.")).toBe(false);
  });

  it("groups a poem's lines in Korean budgets, keeping line breaks", () => {
    const lines = Array.from({ length: 12 }, (_, i) => ({ verse: i + 1, text: `${i + 1}행 별 헤는 밤에 바람이 분다` }));
    const groups = groupVerses(lines, { lang: "ko", joiner: "\n" });
    expect(groups[0].text.split("\n").length).toBeGreaterThan(1);
    for (const g of groups) expect(g.text.length).toBeLessThanOrEqual(Math.round(280 * 0.75));
    expect(groups.map((g) => g.text).join("\n").split("\n")).toHaveLength(12);
  });
});

describe("groupProse", () => {
  const sentence = (n, len = 60) => `Sentence ${n} ${"x".repeat(len - 13)}.`;

  it("groups 1–4 whole sentences into ~120–320 character passages", () => {
    const paragraph = Array.from({ length: 12 }, (_, i) => sentence(i)).join(" ");
    const passages = groupProse([paragraph]);
    for (const p of passages) {
      expect(p.length).toBeGreaterThanOrEqual(120);
      expect(p.length).toBeLessThanOrEqual(320);
      expect(p.endsWith(".")).toBe(true);
      expect(splitSentences(p).length).toBeLessThanOrEqual(4);
    }
    expect(passages.join(" ")).toBe(paragraph); // nothing lost, nothing cut
  });

  it("merges quick dialogue across short paragraphs, but closes at a paragraph once long enough", () => {
    const passages = groupProse(["“Yes.”", "“No, I think not, Watson, not today and not tomorrow.”", "He sighed deeply and went back to his chair by the fire, where he sat for a long time looking at the coals."]);
    expect(passages[0]).toBe(
      "“Yes.” “No, I think not, Watson, not today and not tomorrow.” He sighed deeply and went back to his chair by the fire, where he sat for a long time looking at the coals.",
    );
  });

  it("drops or merges tiny fragments and skips unplayably long sentences", () => {
    const long = `${"word ".repeat(160).trim()}.`; // ~800 chars, over the 650 cap
    expect(groupProse([long])).toEqual([]);
    const passages = groupProse([`${sentence(1, 250)}`, "Ok."]);
    expect(passages).toHaveLength(1);
    expect(passages[0].endsWith("Ok.")).toBe(true);
  });

  it("keeps a one-sentence section rather than losing it", () => {
    expect(groupProse(["—and it really was a kitten, after all."])).toEqual(["—and it really was a kitten, after all."]);
  });
});

describe("groupVerses", () => {
  it("keeps long verses alone and groups 2–3 short verses within ~100–280 chars", () => {
    const verses = [
      { verse: 1, text: `${"x".repeat(149)}.` },
      { verse: 2, text: "Jesus wept." },
      { verse: 3, text: "Then said the Jews, Behold how he loved him!" },
      { verse: 4, text: "And some of them said, Could not this man open the eyes of the blind?" },
      { verse: 5, text: `Y${"y".repeat(118)}.` },
    ];
    const groups = groupVerses(verses);
    expect(groups.map((g) => [g.from, g.to])).toEqual([
      [1, 1],
      [2, 4],
      [5, 5],
    ]);
    expect(groups[1].text.startsWith("Jesus wept. Then said")).toBe(true);
  });

  it("takes a work's own rule for where a verse ends a sentence", () => {
    // 개역한글판 verses rarely end with a full stop; the endings carry the sentence.
    const verses = [
      { verse: 1, text: "태초에 하나님이 천지를 창조하시니라" },
      { verse: 2, text: "땅이 혼돈하고 공허하며 흑암이 깊음 위에 있고 하나님의 신은 수면에 운행하시니라" },
      { verse: 3, text: "하나님이 가라사대 빛이 있으라 하시매 빛이 있었고" },
      { verse: 4, text: "그 빛이 하나님의 보시기에 좋았더라 하나님이 빛과 어두움을 나누사" },
      { verse: 5, text: "빛을 낮이라 칭하시고 어두움을 밤이라 칭하시니라 저녁이 되며 아침이 되니 이는 첫째 날이니라" },
    ];
    const ends = (text) => /(니라|더라|하라|도다|리라|로다|소서|니이다)[.!?]?$/.test(text);
    const groups = groupVerses(verses, { lang: "ko", min: 20, maxVerses: 1, endsSentence: ends });
    // Verses 3–4 run on to the end of their sentence in 5; with punctuation alone, every verse would run on.
    expect(groups.map((g) => [g.from, g.to])).toEqual([[1, 1], [2, 2], [3, 5]]);
    expect(groupVerses(verses, { lang: "ko", min: 20, maxVerses: 1 }).map((g) => [g.from, g.to])).toEqual([[1, 5]]);
  });

  it("keeps a verse that opens in lower case with the sentence it continues", () => {
    const groups = groupVerses([
      { verse: 13, text: `On that same day Noah and his sons entered the ark, ${"along with their wives ".repeat(5).trim()} —` },
      { verse: 14, text: "they and every kind of wild animal entered the ark." },
    ]);
    expect(groups).toHaveLength(1);
  });
});

describe("modern Bible JSON", () => {
  it("restores standard verse numbers around omitted verses and cleans artifacts", () => {
    const chapters = (n) => Array.from({ length: n }, () => ["In the beginning."]);
    const json = BIBLE_CANON.map((b) => ({ name: b.name, chapters: chapters(b.chapters) }));
    json[39].chapters[16] = ["Verse 20 text.", "When they gathered together in Galilee.", "On the third day."];
    json[18].chapters[118] = ["I will keep Your statutes. ב BETH", "Weighing [’’] fifty [shekels]."];
    const bible = parseBibleJson(json, { omitted: { "Matthew 17": [2] } });
    expect(bible[39].chapters[16].map((v) => v.verse)).toEqual([1, 3, 4]);
    expect(bible[18].chapters[118].map((v) => v.text)).toEqual(["I will keep Your statutes.", "Weighing fifty shekels."]);
    expect(bible[18].name).toBe("Psalms");
  });

  it("balances speeches across verses, closing each paragraph a new one reopens", () => {
    const marked = markVerseQuotes([
      { verse: 14, text: 'So the LORD God said: "Because you have done this, cursed are you.' },
      { verse: 15, text: 'And I will put enmity between you and the woman. "' },
      { verse: 16, text: 'To the woman He said: "I will increase your pain.' },
      { verse: 17, text: '"Your desire will be for your husband."' },
    ]);
    expect(marked.map((v) => v.text)).toEqual([
      "So the LORD God said: “Because you have done this, cursed are you.",
      "And I will put enmity between you and the woman.”",
      "To the woman He said: “I will increase your pain.”",
      "“Your desire will be for your husband.”",
    ]);
    expect(quoteVersePassage(marked[1].text, marked[1], marked[1])).toBe("“And I will put enmity between you and the woman.”");
    expect(quoteVersePassage(marked[0].text, marked[0], marked[0]).endsWith("cursed are you.”")).toBe(true);
  });
});

describe("boundary review (applying cached answers)", () => {
  const unit = (text, section = "Chapter 1", suffix) => ({ bookIndex: 0, section, suffix, text });
  const answers = (title, pairs) => new Map(pairs.map(([a, b, decision]) => [reviewKey(title, a, b), { decision, reason: "" }]));

  it("joins only where the review says merge, chaining consecutive merges", () => {
    const units = [unit("“Passepartout?”"), unit("“Present,” responded Passepartout."), unit("“Good,” said the judge."), unit("The court rose.")];
    const reviews = answers("Eighty Days", [
      [units[0].text, units[1].text, "merge"],
      [units[1].text, units[2].text, "merge"],
      [units[2].text, units[3].text, "keep"],
    ]);
    const { units: out, merged, missing } = applyReviews(units, "Eighty Days", reviews);
    expect(out.map((u) => u.text)).toEqual(["“Passepartout?” “Present,” responded Passepartout. “Good,” said the judge.", "The court rose."]);
    expect([merged, missing]).toEqual([2, 0]);
  });

  it("never merges across sections or past the card size, and counts unreviewed boundaries", () => {
    const long = "x".repeat(400);
    const units = [unit(long), unit(long), unit("Short one.", "Chapter 2"), unit("Short two.", "Chapter 2")];
    const reviews = answers("T", [[long, long, "merge"]]);
    const { units: out, merged, missing } = applyReviews(units, "T", reviews);
    expect(out).toHaveLength(4); // 801 characters would not fit on a card, so that pair is not even reviewable
    expect([merged, missing]).toEqual([0, 1]);
  });

  it("combines verse ranges and ignores answers given to a different book", () => {
    const units = [unit("And God said, Let there be light.", "Genesis 1:", "3"), unit("And God saw the light.", "Genesis 1:", "4")];
    const { units: out } = applyReviews(units, "KJV", answers("KJV", [[units[0].text, units[1].text, "merge"]]));
    expect(out).toEqual([{ ...units[0], suffix: "3–4", text: "And God said, Let there be light. And God saw the light." }]);
    expect(applyReviews(units, "BSB", answers("KJV", [[units[0].text, units[1].text, "merge"]])).units).toHaveLength(2);
  });

  it("drops the marks a work added where it cut a quotation or note, and only those", () => {
    const units = [
      { ...unit("王曰。“臣聞‘吾聞之。’”"), closes: "’”" },
      { ...unit("“‘古之道也。’”（一云。）"), opens: "“‘", closes: "）" },
      { ...unit("（又云。）"), opens: "（" },
    ];
    const merge = (list) => answers("史", list.slice(1).map((u, i) => [list[i].text, u.text, "merge"]));
    const { units: out } = applyReviews(units, "史", merge(units), { joiner: "" });
    expect(out).toEqual([{ bookIndex: 0, section: "Chapter 1", suffix: undefined, text: "王曰。“臣聞‘吾聞之。古之道也。’”（一云。又云。）" }]);
    // Marks a cut added that do not mirror each other would stay inside the block, so the units are not joined
    // (joinable in scripts/lib/repeats.mjs); nor is a unit whose added marks the next does not reopen.
    const unpaired = [{ ...unit("曰。“甲。”"), closes: "”" }, { ...unit("（乙。）"), opens: "（" }];
    expect(applyReviews(unpaired, "史", merge(unpaired), { joiner: "" }).units.map((u) => u.text)).toEqual(["曰。“甲。”", "（乙。）"]);
    const unopened = [{ ...unit("曰。“甲。”"), closes: "”" }, unit("乙。")];
    expect(applyReviews(unopened, "史", merge(unopened), { joiner: "" }).units.map((u) => u.text)).toEqual(["曰。“甲。”", "乙。"]);
    expect(joinUnits(units[1], units[2], "")).toMatchObject({ opens: "“‘", text: "“‘古之道也。’”（一云。又云。）" });
  });

  it("drops the «» and straight marks a Spanish work added at a cut, and the () of an aside run over verses", () => {
    // The Diario cut inside the Admiral's words, closed at the cut and reopened after it.
    const words = [
      { ...unit("«y un pedazo de tierra bermeja hecha en polvo y después amasada,»"), closes: "»" },
      { ...unit("«y unas hojas secas que debe ser cosa muy apreciada entre ellos.»"), opens: "«" },
    ];
    expect(joinUnits(words[0], words[1], " ").text).toBe("«y un pedazo de tierra bermeja hecha en polvo y después amasada, y unas hojas secas que debe ser cosa muy apreciada entre ellos.»");
    // A straight quotation inside a «» one, cut inside both: the marks reopen innermost last.
    const nested = [{ ...unit('«Dijo: "No quiero,"»'), closes: '"»' }, { ...unit('«"sino que vengas."»'), opens: '«"' }];
    expect(joinUnits(nested[0], nested[1], " ").text).toBe('«Dijo: "No quiero, sino que vengas."»');
    expect(joinUnits({ ...unit("(Y dijo Dios:)"), closes: ")" }, { ...unit("(Sea la luz.)"), opens: "(" }, " ").text).toBe("(Y dijo Dios: Sea la luz.)");
    // Marks that do not mirror each other are the source's own.
    expect(joinUnits({ ...unit("«Ven,»"), closes: "»" }, { ...unit("“dijo.”"), opens: "“" }, " ").text).toBe("«Ven,» “dijo.”");
  });
});

describe("placement review (applying cached answers)", () => {
  const unit = (text, section = "Chapter 1", extra = {}) => ({ bookIndex: 0, section, text, ...extra });
  const say = (placeable, join = "none") => ({ placeable, join, reason: "" });
  /** Answers keyed as the review gives them: [previous, text, next, answer], for a work's title. */
  const answers = (title, list) => new Map(list.map(([previous, text, next, answer]) => [placementKey(title, previous, text, next), answer]));

  it("joins an unplaceable passage to the neighbour its answer names, and leaves the rest", () => {
    const [a, b, c, d, e] = ["Phileas Fogg left London.", "Nobody said a word.", "“Very well.”", "The train left Bombay at once.", "It rained."].map((text) => unit(text));
    const reviews = answers("Eighty Days", [
      [a.text, b.text, c.text, say(false, "previous")],
      [b.text, c.text, d.text, say(false, "next")],
      [d.text, e.text, "", say(false, "none")],
    ]);
    const { units: out, merged, missing } = applyPlacements([a, b, c, d, e], "Eighty Days", reviews);
    expect(out.map((u) => u.text)).toEqual([`${a.text} ${b.text}`, `${c.text} ${d.text}`, e.text]);
    // The two blocks are new contexts, with no answers yet, and so is the last passage beside the new block.
    expect([merged, missing]).toEqual([2, 3]);
  });

  it("joins with what the cut took out, and drops the marks added at a cut quotation", () => {
    const units = [unit("A stanza ends."), unit("A new stanza", "Chapter 1", { joinBefore: "\n\n" }), unit("曰。“臣聞。”", "卷一", { closes: "”" }), unit("“古之道也。”", "卷一", { opens: "“" })];
    const reviews = answers("T", [
      [units[0].text, units[1].text, "", say(false, "previous")],
      ["", units[2].text, units[3].text, say(false, "next")],
    ]);
    const { units: out } = applyPlacements(units, "T", reviews, { joiner: "" });
    expect(out.map((u) => u.text)).toEqual(["A stanza ends.\n\nA new stanza", "曰。“臣聞。古之道也。”"]);
  });

  it("never joins across a section or a book, and its neighbours there are none", () => {
    const units = [unit("Chapter one ends."), unit("He went on.", "Chapter 2"), unit("A verse of Genesis.", "Chapter 2", { bookIndex: 1 })];
    expect(placementContexts(units).map(({ previous, next }) => [previous, next])).toEqual([["", ""], ["", ""], ["", ""]]);
    const reviews = answers("T", [
      ["", units[1].text, "", say(false, "previous")],
      ["", units[2].text, "", say(false, "previous")],
    ]);
    const { units: out, merged, missing } = applyPlacements(units, "T", reviews);
    expect(out).toEqual(units);
    expect([merged, missing]).toEqual([0, 1]);
  });

  it("keeps to the card: the work's merge cap, or a book's own in another language", () => {
    const long = unit("x".repeat(400));
    const short = unit("y".repeat(300));
    const reviews = answers("T", [[long.text, short.text, "", say(false, "previous")]]);
    expect(applyPlacements([long, short], "T", reviews).units).toHaveLength(2); // 701 characters
    expect(applyPlacements([long, short], "T", reviews, { maxMerged: 800 }).units).toHaveLength(1);
    // 漢文 in a Korean work: its own card (163), not the work's (488).
    const [han1, han2] = withLanguage([unit(`${"甲".repeat(90)}。`), unit(`${"乙".repeat(80)}。`)], "lzh", "ko");
    const hanReviews = answers("훈민정음", [[han1.text, han2.text, "", say(false, "previous")]]);
    expect(applyPlacements([han1, han2], "훈민정음", hanReviews, { joiner: " ", maxMerged: scaled(650, "ko") }).units).toHaveLength(2);
  });

  it("looks the answers up again on the merged blocks, round by round, until none applies", () => {
    const [a, b, c] = [unit("The bell rang."), unit("Again."), unit("And again, louder, from the tower of the old cathedral.")];
    const ab = `${a.text} ${b.text}`;
    const reviews = answers("T", [
      [a.text, b.text, c.text, say(false, "previous")],
      ["", ab, c.text, say(false, "next")],
      ["", `${ab} ${c.text}`, "", say(true)],
    ]);
    expect(applyPlacements([a, b, c], "T", reviews)).toEqual({ units: [unit(`${ab} ${c.text}`)], merged: 2, missing: 0 });
    // At most `rounds` rounds (PLACEMENT_ROUNDS by default); c, beside the new block, has no answer yet.
    expect(applyPlacements([a, b, c], "T", reviews, { rounds: 1 })).toEqual({ units: [unit(ab), c], merged: 1, missing: 1 });
    expect(PLACEMENT_ROUNDS).toBeGreaterThan(1);
  });

  it("joins a passage once a round: one asking to join a block merged this round waits for an answer in its new context", () => {
    const [a, b, c] = [unit("The bell rang."), unit("Again."), unit("And again.")];
    const reviews = answers("T", [
      [a.text, b.text, c.text, say(false, "previous")],
      [b.text, c.text, "", say(false, "previous")],
    ]);
    const { units: out, merged, missing } = applyPlacements([a, b, c], "T", reviews);
    expect(out.map((u) => u.text)).toEqual([`${a.text} ${b.text}`, c.text]);
    // c's answer was given beside b; beside the new block it has none (nor has the block).
    expect([merged, missing]).toEqual([1, 2]);
    // The same answers in any order give the same result.
    const reversed = new Map([...reviews].reverse());
    expect(applyPlacements([a, b, c], "T", reversed).units).toEqual(out);
  });

  it("applies an answer only in the context it was given: the same work and the same neighbours", () => {
    const [a, b, c] = [unit("He came."), unit("He went."), unit("He stayed.")];
    expect(placementKey("T", a.text, b.text, c.text)).not.toBe(placementKey("T", "", b.text, c.text));
    expect(placementKey("T", a.text, b.text, c.text)).not.toBe(placementKey("T", a.text, b.text, ""));
    expect(placementKey("T", a.text, b.text, c.text)).not.toBe(placementKey("U", a.text, b.text, c.text));
    const elsewhere = answers("T", [
      ["Someone else.", b.text, c.text, say(false, "previous")],
      [a.text, b.text, "", say(false, "previous")],
    ]);
    expect(applyPlacements([a, b, c], "T", elsewhere)).toMatchObject({ merged: 0, missing: 3 });
    const otherWork = answers("U", [[a.text, b.text, c.text, say(false, "previous")]]);
    expect(applyPlacements([a, b, c], "T", otherWork)).toMatchObject({ merged: 0, missing: 3 });
  });
});

describe("verbatim repeats", () => {
  const unit = (text, section = "Psalms 107:", suffix) => ({ bookIndex: 0, section, suffix, text });

  it("joins every copy of a repeated passage to a neighbour until each block is unique", () => {
    const refrain = "Oh that men would praise the LORD for his goodness!";
    const { units, merged, unresolved } = mergeRepeats([
      unit("They cried unto the LORD in their trouble.", "Psalms 107:", "6"),
      unit(refrain, "Psalms 107:", "8"),
      unit("For he satisfieth the longing soul.", "Psalms 107:", "9"),
      unit("Such as sit in darkness and in the shadow of death.", "Psalms 107:", "10"),
      unit(refrain.toUpperCase(), "Psalms 107:", "15"),
    ]);
    expect(merged).toBe(2);
    expect(unresolved).toEqual([]);
    expect(units.some((u) => u.text === refrain)).toBe(false);
    expect(units.find((u) => u.text.startsWith("For he"))).toBeUndefined(); // shorter side was chosen
    expect(units.map((u) => u.suffix)).toEqual(["6", "8–9", "10–15"]);
  });

  it("never merges across sections and reports what stays repeated", () => {
    const { units, unresolved } = mergeRepeats([unit("Selah, the same words.", "A"), unit("Selah, the same words.", "B")]);
    expect(units).toHaveLength(2);
    expect(unresolved).toEqual(["Selah, the same words."]);
  });

  it("borrows only the adjacent sentence when a whole neighbour would make the block too long", () => {
    const long = `${"The tribunal heard the evidence at length. ".repeat(12).trim()} The court then adjourned.`;
    const { units } = mergeRepeats([unit(long, "Day 2"), unit("The charter applies to all defendants equally.", "Day 2"), unit("The charter applies to all defendants equally.", "Day 9"), unit("Next witness.", "Day 9")], { maxLength: 300 });
    expect(units[0].text.endsWith("at length.")).toBe(true);
    expect(units[1].text).toBe("The court then adjourned. The charter applies to all defendants equally.");
    // Not where the neighbour ends with a mark a cut added: the sentence would carry it inside the block, and the rest
    // would end inside the quotation with no mark. The whole neighbour joins instead, where the block fits.
    const quoted = `“${"The tribunal heard the evidence at length. ".repeat(12).trim()} The court then adjourned.”`;
    const marked = mergeRepeats([{ ...unit(quoted, "Day 2"), closes: "”" }, unit("“The charter applies.”", "Day 2"), unit("“The charter applies.”", "Day 9")], { maxLength: 300 });
    expect(marked.units[0].text).toBe(`${quoted} “The charter applies.”`);
    expect(marked.units[0].closes).toBeUndefined();
  });

  it("borrows a classical Chinese sentence without a space, and never a line of a poem", () => {
    const long = `${"王幸南郊。".repeat(20)}大赦。`;
    const lzh = { joiner: "", maxLength: 60, sentences: { lang: "lzh" } };
    const { units } = mergeRepeats([unit(long, "卷一"), unit("冬十月，地震。", "卷一"), unit("冬十月，地震。", "卷二"), unit("夏旱。", "卷二")], lzh);
    expect(units[0].text).toBe("王幸南郊。".repeat(20));
    expect(units[1].text).toBe("大赦。冬十月，地震。");
    const poem = mergeRepeats([unit(long, "A"), unit("Same line", "A"), unit("Same line", "B")], { joiner: "\n", maxLength: 60 });
    expect(poem.units[0].text).toBe(`${long}\nSame line`);
  });

  it("joins verse and section-number suffixes into ranges", () => {
    expect(joinSuffix("4", "5–6")).toBe("4–6");
    expect(joinSuffix("§3", "§4")).toBe("§3–4");
    expect(joinSuffix(undefined, undefined)).toBeUndefined();
  });
});

describe("seams: what a cut took out, put back by a merge", () => {
  const unit = (text, joinBefore, section = "Chapter 1") => ({ bookIndex: 0, section, text, ...(joinBefore === undefined ? {} : { joinBefore }) });
  /** One block of a section's units, each joined to the one before with its seam (or the joiner). */
  const mergeAll = (texts, joiner, seams = []) => texts.map((text, i) => unit(text, seams[i])).reduce((block, next) => joinUnits(block, next, joiner));
  /** Unlimited budgets: the grouper's whole input as one passage. */
  const ONE = { min: 1e9, target: 1e9, max: 1e9, maxSentences: 1e9, hardMax: 1e9, quoteMax: 1e9, minKeep: 0 };
  const MARKS = /[“”"「」]/g;
  const paragraphs = [
    "“Where is he?” asked the judge. “He was here a moment ago.”",
    "Nobody answered. The clerk looked up from his papers, and the ushers looked at each other; it was a long, uncomfortable pause.",
    "“Mr. Fogg!” the judge called at last, “this court will not wait for any man, however punctual he may be in his own affairs, and however much he may have wagered on it.”",
    "Passepartout stood. He said nothing for a while.",
    "Then he spoke.",
  ];

  it("lets merging all of groupProse's passages read as one passage of the same paragraphs", () => {
    for (const [lang, paras] of [
      ["en", paragraphs],
      ["ko", ["“어디 있느냐?” 재판장이 물었다. “방금 여기 있었습니다.”", "아무도 대답하지 않았다. 서기는 서류에서 고개를 들었고, 정리들은 서로 쳐다보았다.", "그때 그가 말했다."]],
      ["lzh", ["王曰。“善。”遂行。", "冬十月，地震。夏旱。民飢。", "秋七月，隕霜殺穀。"]],
      ["ja", ["「どこにいる？」と判事は尋ねた。「さっきまでここにいました。」", "誰も答えなかった。書記は書類から顔を上げ、廷吏たちは顔を見合わせた。", "そのとき彼が言った。"]],
      ["es", ["—¿Dónde está? —preguntó el juez—. Hace un momento estaba aquí.", "Nadie respondió. El escribano levantó la vista de sus papeles, y los ujieres se miraron.", "Entonces habló él."]],
    ]) {
      const passages = groupProse(paras, { lang, min: 20, target: 30, max: 60, maxSentences: 2, minKeep: 5 });
      expect(passages.length, lang).toBeGreaterThan(2);
      expect(mergeAll(passages, joinerFor(lang)).text.replace(MARKS, ""), lang).toBe(groupProse(paras, { lang, ...ONE })[0].replace(MARKS, ""));
    }
  });

  it("lets merging all of groupVerses' passages read as one, with the verses' own joiner", () => {
    const verses = ["Line one of the song,", "line two of it.", "Line three.", "Line four;", "and five.", "Six."].map((text, i) => ({ verse: i + 1, text }));
    const groups = groupVerses(verses, { joiner: "\n", min: 10, max: 30, maxVerses: 2 });
    expect(groups.length).toBeGreaterThan(2);
    expect(mergeAll(groups.map((g) => g.text), "\n").text).toBe(groupVerses(verses, { joiner: "\n", min: 1e9, max: 1e9, maxVerses: 1e9 })[0].text);
  });

  it("needs none for plays: every passage opens a line with its speaker's name", () => {
    const speeches = [
      { speaker: "HAMLET", lines: ["To be, or not to be.", "That is the question.", "Whether ’tis nobler in the mind to suffer", "the slings and arrows of outrageous fortune."] },
      { speaker: "OPHELIA", lines: ["Good my lord, how does your honour for this many a day?"] },
    ];
    const passages = groupPlayLines(speeches, { min: 20, max: 50, maxLines: 2, minKeep: 10, sentenceMax: 50, sentenceMaxLines: 2 });
    // Even a prose line that runs on in lower case opens its passage with the name, so a merge puts it on a line of its own.
    expect(passages.slice(1, 3)).toEqual(["HAMLET. Whether ’tis nobler in the mind to suffer", "HAMLET. the slings and arrows of outrageous fortune."]);
    for (const passage of passages) expect(passage).toMatch(/^(?:HAMLET|OPHELIA)\. /);
  });

  it("takes a rendered passage's seam from rendering the two as one (seamBetween, renderUnits)", () => {
    const LINE = "⁣";
    const render = (text) => text.replaceAll(` ${LINE}`, "\n").replaceAll(LINE, "");
    expect(renderUnits(["We will:", `${LINE}Work with Claude.`, `${LINE}Explain our reasoning. And listen.`, "Then decide."], render)).toEqual([
      { text: "We will:" },
      { text: "Work with Claude.", joinBefore: "\n" },
      { text: "Explain our reasoning. And listen.", joinBefore: "\n" },
      { text: "Then decide.", joinBefore: " " },
    ]);
    // An author's missing space stays missing; classical Chinese joins with none.
    expect(seamBetween("하였다.", "⁣K는 갔다.", (text) => text.replace(/ ?⁣/g, ""))).toBe("");
    expect(seamBetween("王曰。", "善。", undefined, "")).toBe("");
    // Where a language joins with nothing, two pieces of Latin text keep a space, which a merge puts back.
    expect(renderUnits(["Le vent se lève, il faut tenter de vivre.", "PAUL VALÉRY", "風立ちぬ。"], undefined, "")).toEqual([
      { text: "Le vent se lève, il faut tenter de vivre." },
      { text: "PAUL VALÉRY", joinBefore: " " },
      { text: "風立ちぬ。", joinBefore: "" },
    ]);
    expect(() => seamBetween("a", "b", (text) => text.toUpperCase().replace("A B", "A-B"))).toThrow(/do not render the same/);
    // Units with the marks grouping added at their edges keep them (keepMarks), and a render that loses one throws.
    expect(renderUnits([{ text: `“${LINE}Come in,” he said. “Sit”`, closes: "”" }, { text: "“down.”", opens: "“" }], render)).toEqual([
      { text: "“Come in,” he said. “Sit”", closes: "”" },
      { text: "“down.”", joinBefore: " ", opens: "“" },
    ]);
    expect(() => renderUnits([{ text: "“Sit", opens: "“" }], (text) => text.slice(1))).toThrow(/keepMarks/);
    expect(keepMarks({ opens: "«\u202F", closes: "\u202F»" }, "«\u202FOui\u202F»")).toEqual({ opens: "«\u202F", closes: "\u202F»" });
    expect(joinMarked({ text: "“Sit”", opens: "“", closes: "”" }, { text: "“down.”", opens: "“", closes: "”" })).toEqual({ text: "“Sit” “down.”", opens: "“", closes: "”" });
  });

  it("joins with the second unit's joinBefore, else the joiner, and keeps the first's", () => {
    expect(joinUnits(unit("Verse one", "\n\n"), unit("Verse two", "\n"), "\n")).toEqual(unit("Verse one\nVerse two", "\n\n"));
    expect(joinUnits(unit("Prose."), unit("More prose."), "\n").text).toBe("Prose.\nMore prose.");
    expect(mergeAll(["A stanza ends.", "A new stanza", "goes on.", "A sentence runs", "on."], "\n", [undefined, "\n\n", undefined, "\n\n", " "]).text).toBe("A stanza ends.\n\nA new stanza\ngoes on.\n\nA sentence runs on.");
  });

  it("applies the review's merges with each seam, which counts toward the card size", () => {
    const units = [unit("“Broadly safe behaviors include:"), unit("Acting within sanctioned limits.”", "\n"), unit("x".repeat(320)), unit("y".repeat(329), "\n\n")];
    const reviews = new Map([[0, 1], [2, 3]].map(([a, b]) => [reviewKey("T", units[a].text, units[b].text), { decision: "merge", reason: "" }]));
    const { units: out, merged, missing } = applyReviews(units, "T", reviews, { joiner: " " });
    expect(out.map((u) => u.text)).toEqual(["“Broadly safe behaviors include:\nActing within sanctioned limits.”", "x".repeat(320), "y".repeat(329)]);
    // 320 + 1 + 329 = 650 would fit with a space, but not with the blank line: that boundary is not even reviewable.
    expect([merged, missing]).toEqual([1, 1]);
  });

  it("puts a repeat merge's seam back, and keeps a borrowing neighbour's line breaks", () => {
    const { units } = mergeRepeats([unit("Song begins."), unit("La la la,\nla la.", "\n"), unit("La la la,\nla la.", "\n", "Chapter 2"), unit("Song ends.", "\n", "Chapter 2")], { maxLength: 300 });
    expect(units.map((u) => u.text)).toEqual(["Song begins.\nLa la la,\nla la.", "La la la,\nla la.\nSong ends."]);
    const rest = `O the long night.\nO the long day. ${"The tribunal heard the evidence. ".repeat(10).trim()}`;
    const { units: borrowed } = mergeRepeats([unit(`${rest}\nThe court rose.`, undefined, "Day 2"), unit("The charter applies to all.", "\n", "Day 2"), unit("The charter applies to all.", undefined, "Day 9")], { maxLength: 300 });
    expect(borrowed[0].text).toBe(rest);
    expect(borrowed[1]).toEqual(unit("The court rose.\nThe charter applies to all.", "\n", "Day 2"));
  });
});

describe("a book in another language than its work", () => {
  // The 漢文 해례본 (lzh) in a Korean work: its units carry its language and joiner (withLanguage).
  const han = (text, section = "解例") => ({ bookIndex: 1, section, text });
  const ko = (text, section = "언해") => ({ bookIndex: 0, section, text });
  const work = { joiner: " ", maxMerged: scaled(650, "ko") };

  it("marks a book's units with its language and joiner, and leaves a book in the work's language alone", () => {
    const units = [{ section: "制字解", text: "天地之道。" }, { section: "制字解", text: "訣曰。", joinBefore: "\n" }];
    expect(withLanguage(units, "ko", "ko")).toBe(units);
    expect(withLanguage(units, "lzh", "ko")).toEqual([
      { section: "制字解", text: "天地之道。", lang: "lzh", joinBefore: "" },
      { section: "制字解", text: "訣曰。", lang: "lzh", joinBefore: "\n" },
    ]);
  });

  it("is merged by the boundary review with its own joiner and card size", () => {
    const [a, b, c] = withLanguage([han(`${"甲".repeat(80)}。`), han(`${"乙".repeat(70)}。`), han(`${"丙".repeat(90)}。`)], "lzh", "ko");
    const units = [a, b, c, ko("가".repeat(200)), ko("나".repeat(150))];
    const reviews = new Map(units.slice(1).map((unit, i) => [reviewKey("훈민정음", units[i].text, unit.text), { decision: "merge", reason: "" }]));
    // 漢文 cards hold 163 characters (MERGED_MAX scaled by 0.25), not the Korean 488.
    expect(mergedMax(a, work.maxMerged)).toBe(163);
    expect(mergedMax(units[3], work.maxMerged)).toBe(488);
    expect(reviewable(b, c, work.joiner, work.maxMerged)).toBe(true); // 71 + 91
    expect(reviewable(a, { ...c, text: c.text.repeat(2) }, work.joiner, work.maxMerged)).toBe(false); // 81 + 182 > 163
    const { units: out, merged } = applyReviews(units, "훈민정음", reviews, work);
    // a and b join with no space (152 characters); c would make 243, too long for a 漢文 card though not for a Korean one.
    expect(out.map((unit) => unit.text)).toEqual([a.text + b.text, c.text, `${"가".repeat(200)} ${"나".repeat(150)}`]);
    expect(merged).toBe(2);
  });

  it("borrows a sentence for a verbatim repeat as its language does", () => {
    const long = `${"王幸南郊。".repeat(20)}大赦。`;
    const units = withLanguage([han(long, "卷一"), han("冬十月，地震。", "卷一"), han("冬十月，地震。", "卷二"), han("夏旱。", "卷二")], "lzh", "ko");
    const languages = { lzh: { joiner: "", maxLength: 60, hardMax: 225, sentences: { lang: "lzh" } } };
    const { units: out } = mergeRepeats(units, { joiner: " ", maxLength: 488, sentences: { lang: "ko" }, languages });
    expect(out.map((unit) => unit.text)).toEqual(["王幸南郊。".repeat(20), "大赦。冬十月，地震。", "冬十月，地震。夏旱。"]);
    // By the work's Korean budgets, the whole neighbour would have fitted.
    expect(mergeRepeats(units, { joiner: " ", maxLength: 488, sentences: { lang: "ko" } }).units[0].text).toBe(`${long}冬十月，地震。`);
  });
});

describe("reader length (corpus tests, check-book)", () => {
  it("counts an Old Hangul syllable as one character and its tone mark as none", () => {
    expect(readerLength("ᄒᆞᆫ〮 나라", true)).toBe(4);
    expect(readerLength("이〮 나〯라", true)).toBe(4); // modern syllables with tone marks
    expect(readerLength("가〯 나ᇫ", true)).toBe(3); // and with an old final
    expect(readerLength("ᅟᅵᆫᄃᆞᆯ〮", true)).toBe(2); // the choseong filler opens a syllable
    expect(readerLength("海東 六龍이〮 四祖ㅣ", true)).toBe(10); // Hanja and compatibility jamo are one each
    expect(readerLength("ᄒᆞᆫ〮 나라")).toBe(7); // outside an Old Hangul work, code units
    // As before for Old Hangul with no tone marks on modern syllables (한중록).
    const before = (text) => text.replace(/[ᄀ-ᅟꥠ-ꥼ]+[ᅠ-ᆧힰ-ퟆ]+[ᆨ-ᇿퟋ-ퟻ]*[〮〯]?|[가-힣][ᆨ-ᇿퟋ-ퟻ]+[〮〯]?/g, "가").length;
    for (const text of ["ᄂᆡ 유시의 궐ᄂᆡ의 드러와 셔찰 왕복이", "「션희궁겨오셔 날ᄃᆞ려 ᄒᆞ시ᄃᆡ」", "나ᇫ과 ᄒᆞᆫ〮 나라"]) expect(readerLength(text, true), text).toBe(before(text));
  });
});

describe("letters and short lines", () => {
  it("keeps sign-offs, quoted signatures and comma-ended lines, but not headings", () => {
    for (const text of ["“Yours ever,", "“JOHN SEWARD.”", "“THOU HAST IT!”", "In the meantime it knocked a second time, and cried,", "Your obedient servant,"]) {
      expect(isJunkParagraph(text), text).toBe(false);
    }
    for (const text of ["JONATHAN HARKER’S JOURNAL", "CHAPTER IV", "In Which Alice Meets the Queen", "* * *"]) {
      expect(isJunkParagraph(text), text).toBe(true);
    }
  });

  it("keeps a letter's last line, sign-off and signature together when each paragraph reopens the quote", () => {
    const passages = groupProse([
      `“${"We are hedged in with difficulties, all of us, my poor old fellow. ".repeat(2).trim()} If any need I shall write. In haste`,
      "“Yours ever,",
      "“JOHN SEWARD.”",
      "7 September.—The first thing Van Helsing said to me when we met at Liverpool Street was a question.",
    ]);
    expect(passages[0].endsWith("In haste” “Yours ever,” “JOHN SEWARD.”")).toBe(true);
    expect(passages[1].startsWith("7 September.")).toBe(true);
    for (const p of passages) expect((p.match(/“/g) ?? []).length).toBe((p.match(/”/g) ?? []).length);
  });
});

describe("run-on sentences", () => {
  it("carries a paragraph ending in a colon into the speech that follows", () => {
    const lead = "The wolf came to the house of straw and knocked at the door, and after a long while he said:";
    const passages = groupProse([`${"It was a fine morning in the forest and all the pigs were out. ".repeat(2).trim()} ${lead}`, "“Little pig, little pig, let me come in.”", "But the pig would not open the door."]);
    for (const p of passages) expect(p.trim()).toMatch(/[.!?]['"’”]*$/);
    expect(passages.some((p) => p.includes("he said: “Little pig"))).toBe(true);
  });

  it("joins a paragraph that opens in lower case to the sentence before it", () => {
    const passages = groupProse([`${"A complete opening sentence that sets the scene. ".repeat(3).trim()} And then the actor declaimed the line,—`, "and the whole house fell silent for a moment before the applause began."]);
    expect(passages.some((p) => p.includes("line,— and the whole house"))).toBe(true);
  });

  it("moves a lead-in that cannot reach its continuation to the start of the next passage", () => {
    const filler = "The conspirators met in secret and laid their plans in detail. ".repeat(2).trim();
    const passages = groupProse([`${filler} In the execution of this phase the conspirators did the following acts:`, `(a) ${"They seized the radio stations and the ministries one by one, ".repeat(8).trim()}.`]);
    expect(passages[0].endsWith("in detail.")).toBe(true);
    expect(passages[1].startsWith("In the execution of this phase")).toBe(true);
  });

  it("extends a play passage to the end of the speaker's sentence", () => {
    const lines = ["Now, sir, young Fortinbras,", "Of unimprov’d mettle hot and full,", "Hath in the skirts of Norway, here and there,", "Shark’d up a list of lawless resolutes", "For food and diet, to some enterprise", "That hath a stomach in’t; which is no other,", "As it doth well appear unto our state,", "But to recover of us by strong hand", "And terms compulsatory, those foresaid lands", "So by his father lost."];
    const [first] = groupPlayLines([{ speaker: "HORATIO", lines }]);
    expect(first.endsWith("So by his father lost.")).toBe(true);
  });

  it("breaks an overlong sentence at its last clause instead of mid-phrase", () => {
    const lines = Array.from({ length: 16 }, (_, i) => (i === 6 ? "And all the lords of Denmark stood in silence;" : `The ${i}th long line of an endless royal sentence runs`));
    const [first] = groupPlayLines([{ speaker: "KING", lines }]);
    expect(first.endsWith("stood in silence;")).toBe(true);
  });
});

describe("groupPlayLines", () => {
  it("groups up to 6 lines per passage (more only to finish a sentence) with speaker labels and verse line breaks", () => {
    const passages = groupPlayLines([
      { speaker: "BARNARDO", lines: ["Who’s there?"] },
      { speaker: "FRANCISCO", lines: ["Nay, answer me. Stand and unfold yourself."] },
      { speaker: "HAMLET", lines: ["To be, or not to be, that is the question:", "Whether ’tis nobler in the mind to suffer", "The slings and arrows of outrageous fortune,", "Or to take arms against a sea of troubles,", "And by opposing end them? To die—to sleep,", "No more; and by a sleep to say we end", "The heart-ache and the thousand natural shocks", "That flesh is heir to."] },
      { speaker: "OPHELIA", lines: Array.from({ length: 9 }, (_, i) => `Good my lord, how does your honour for this day ${i}?`) },
    ]);
    expect(passages[0].startsWith("BARNARDO. Who’s there?\nFRANCISCO. Nay, answer me.")).toBe(true);
    for (const p of passages) {
      expect(p.split("\n").length).toBeLessThanOrEqual(12);
      expect(p).toMatch(/[.!?]$/);
    }
    // Complete one-line sentences never stretch a passage past 6 lines.
    for (const p of passages.filter((p) => p.startsWith("OPHELIA"))) expect(p.split("\n").length).toBeLessThanOrEqual(6);
    expect(passages.at(-1)).toMatch(/^OPHELIA\. /); // continuation keeps the speaker
  });

  it("joins wrapped prose lines (lower-case continuation) with a space", () => {
    const [passage] = groupPlayLines([{ speaker: "HAMLET", lines: ["It is not very strange; for my uncle is King of", "Denmark, and those that would make mouths at him", "while my father lived."] }]);
    expect(passage).toBe("HAMLET. It is not very strange; for my uncle is King of\nDenmark, and those that would make mouths at him while my father lived.");
  });

  it("cuts a paragraph of prose longer than proseWidth at its sentences, and runs the pieces on", () => {
    const prose = "It cannot be that Desdemona should long continue her love to the Moor,—put money in thy purse,—nor he his to her. It was a violent commencement in her, and thou shalt see an answerable sequestration. Put but money in thy purse.";
    const passages = groupPlayLines([{ speaker: "IAGO", lines: [prose] }], { proseWidth: 71, max: 120, min: 60 });
    expect(passages.length).toBeGreaterThan(1);
    for (const passage of passages) expect(passage).toMatch(/^IAGO\. [^\n]+[.!?]$/);
    expect(passages.map((p) => p.slice("IAGO. ".length)).join(" ")).toBe(prose);
  });

  it("joins a passage shorter than minKeep to a neighbour instead of leaving it out", () => {
    const speeches = [
      { speaker: "OTHELLO", lines: ["I am bound to thee for ever.", "Not a jot, not a jot, my lord; I see this hath a little dash’d your spirits."] },
      { speaker: "IAGO", lines: ["I am your own for ever."] },
    ];
    const passages = groupPlayLines(speeches, { min: 40, max: 90 });
    expect(passages.at(-1)).toMatch(/\nIAGO\. I am your own for ever\.$/);
    // At a scene's start, the short passage takes the one after it.
    expect(groupPlayLines([{ speaker: "LEAR", lines: ["No."] }, ...speeches], { min: 40, max: 90 })[0]).toMatch(/^LEAR\. No\.\nOTHELLO\. /);
  });

  it("balances a quotation a passage carries on after the speaker's name", () => {
    const lines = ["“They met me in the day of success; and I have learned by the perfectest report,", "they have more in them than mortal knowledge.", "Whiles I stood rapt in the wonder of it, came missives from the King,", "who all-hailed me, ‘Thane of Cawdor’.", "This have I thought good to deliver thee.”"];
    const passages = groupPlayLines([{ speaker: "LADY MACBETH", lines }], { max: 160, min: 100 });
    expect(passages.at(-1)).toMatch(/^LADY MACBETH\. “/);
    for (const passage of passages) expect((passage.match(/“/g) ?? []).length).toBe((passage.match(/”/g) ?? []).length);
  });
});

describe("parsers", () => {
  it("converts roman numerals and title-cases story titles", () => {
    expect([romanToInt("XLVI"), romanToInt("LXI"), romanToInt("IX")]).toEqual([46, 61, 9]);
    expect(titleCase("THE ADVENTURE OF THE COPPER BEECHES")).toBe("The Adventure of the Copper Beeches");
  });

  it("flags titles and dividers as junk but keeps dialogue", () => {
    expect(isJunkParagraph("MR. SHERLOCK HOLMES.")).toBe(true);
    expect(isJunkParagraph("Down the Rabbit-Hole")).toBe(true);
    expect(isJunkParagraph("“Yes.”")).toBe(false);
  });

  it("skips a table of contents and tracks chapters", () => {
    const body = [
      "CONTENTS", "", "CHAPTER I.", "CHAPTER II.", "", "",
      "CHAPTER I.", "", "Down the Rabbit-Hole", "",
      "Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do.", "",
      "CHAPTER II.", "", "“Curiouser and curiouser!” cried Alice, who was so much surprised that she forgot how to speak.",
    ].join("\n");
    const sections = parseProse(wrap(body), { id: "t", headings: [{ re: /^CHAPTER ([IVX]+)\.$/, label: (m) => `Chapter ${romanToInt(m[1])}` }] });
    expect(sections.map((s) => s.label)).toEqual(["Chapter 1", "Chapter 2"]);
    expect(sections[0].paragraphs).toEqual(["Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do."]);
  });

  it("parses KJV verses into 66 canonical books and validates chapter counts", () => {
    const lines = [];
    BIBLE_CANON.forEach((book) => {
      lines.push(`The Book of ${book.name}`, "");
      for (let c = 1; c <= book.chapters; c++) lines.push(`${c}:1 In ${book.name} chapter ${c} verse one.`, "", `${c}:2 And verse two.`, "");
    });
    const books = parseBible(wrap(lines.join("\n"), "THE KING JAMES VERSION OF THE BIBLE"));
    expect(books).toHaveLength(66);
    expect(books[43].name).toBe("Acts");
    expect(books[43].chapters[8][1]).toEqual({ verse: 2, text: "And verse two." });
    expect(() => parseBible(wrap("1:1 Only one book."))).toThrow(/66 books/);
  });

  it("parses play acts, scenes, speakers and drops stage directions", () => {
    const body = [
      "Dramatis Personae", "", "ACT I", "", "SCENE I. Elsinore. A platform before the Castle.", "",
      "Enter Francisco and Barnardo, two sentinels.", "", "BARNARDO.", "Who’s there?", "", "FRANCISCO.",
      "Nay, answer me. Stand and unfold yourself.", "  [_Exit._]", "", "ACT II", "", " SCENE II. A room.", "", "HAMLET.", "Words, words, words.",
    ].join("\n");
    const scenes = parsePlay(wrap(body));
    expect(scenes.map((s) => s.label)).toEqual(["Act I, Scene I", "Act II, Scene II"]);
    expect(scenes[0].speeches).toEqual([
      { speaker: "BARNARDO", lines: ["Who’s there?"] },
      { speaker: "FRANCISCO", lines: ["Nay, answer me. Stand and unfold yourself."] },
    ]);
  });

  it("runs a speech on across stage directions and blank lines, to the next speaker heading", () => {
    const body = [
      "Contents", "", "ACT I", "Scene I. A heath.", "", "Dramatis Personæ", "", "LADY MACBETH.", "FOOL.", "",
      "ACT I", "", "SCENE I. Inverness.", "", " Enter Lady Macbeth, reading a letter.", "",
      "LADY MACBETH.", "“They met me in the day of success.”", "", "Glamis thou art, and Cawdor; and shalt be", "What thou art promis’d.", "",
      " Enter a Messenger.", "", "What is your tidings?", "", "MACBETH, LENNOX.", "What’s the matter?", "",
      "Desdemona in bed asleep.", "", "SIWARD.", "Enter, sir, the castle.", "", "THIRD WATCH. Here is a Friar that trembles,", "And sighs.", "",
      "Both.", "Arm’d, my lord.", "",
      "IAGO.", "It cannot be that Desdemona should long continue her love to the Moor,—put", "money in thy purse,—nor he his to her.",
      "[_Exit._]",
    ].join("\n");
    const [scene] = parsePlay(wrap(body), { directions: /^Desdemona in bed asleep\.$/, speakers: /^Both\.$/ });
    expect(scene.label).toBe("Act I, Scene I");
    expect(scene.speeches).toEqual([
      { speaker: "LADY MACBETH", lines: ["“They met me in the day of success.”", "Glamis thou art, and Cawdor; and shalt be", "What thou art promis’d.", "What is your tidings?"] },
      { speaker: "MACBETH, LENNOX", lines: ["What’s the matter?"] },
      { speaker: "SIWARD", lines: ["Enter, sir, the castle."] },
      { speaker: "THIRD WATCH", lines: ["Here is a Friar that trembles,", "And sighs."] },
      { speaker: "BOTH", lines: ["Arm’d, my lord."] },
      // Prose wrapped at the source's measure is one line again.
      { speaker: "IAGO", lines: ["It cannot be that Desdemona should long continue her love to the Moor,—put money in thy purse,—nor he his to her."] },
    ]);
    expect(() => parsePlay(wrap("SCENE I. A room.\n\nA lady sits alone.\n\nOLIVIA.\nWho’s there?"), { id: "t" })).toThrow(/text before its first speaker/);
  });
});

describe("anthologies and edge cases", () => {
  it("extractSubStory cuts one tale between whole-line headings, ignoring indented contents entries", () => {
    const raw = wrap(["CONTENTS", "     HANSEL AND GRETEL", "     THE PINK", "", "HANSEL AND GRETEL", "", "Hard by a great forest dwelt a poor wood-cutter.", "", "THE PINK", "", "Another tale."].join("\n"));
    const story = extractSubStory(raw, /^HANSEL AND GRETEL$/, /^THE PINK$/);
    expect(stripGutenbergBoilerplate(story)).toBe("HANSEL AND GRETEL\n\nHard by a great forest dwelt a poor wood-cutter.");
    expect(() => extractSubStory(raw, /^SNOWDROP$/, /^THE PINK$/)).toThrow(/not found/);
  });

  it("drops editorial chapter summaries and footnote paragraphs before cleaning", () => {
    const body = [
      "CHAPTER 1", "", "How it happened that Mastro Cherry found a piece of wood that wept and laughed.", "",
      "Centuries ago there lived a piece of wood, and it was not an expensive piece of wood at all.", "",
      "[2] See the interview of the special correspondent of the MATIN, which is a footnote.",
    ].join("\n");
    const [section] = parseProse(wrap(body), {
      id: "t",
      headings: [{ re: /^CHAPTER (\d+)$/, label: (m) => `Chapter ${m[1]}` }],
      subtitles: "always",
      dropParagraph: /^\[\d+\]/,
    });
    expect(section.paragraphs).toEqual(["Centuries ago there lived a piece of wood, and it was not an expensive piece of wood at all."]);
  });

  it("removes asterisk footnote markers but keeps the sentence", () => {
    expect(cleanInline("as bad to bear.” * The mutineers were soon eight.")).toBe("as bad to bear.” The mutineers were soon eight.");
    expect(cleanInline("À demain, mon cher.”* Next day")).toBe("À demain, mon cher.” Next day");
  });

  it("parses a play prologue and an act-opening chorus as their own sections", () => {
    const body = [
      "Contents", "ACT I", "Scene I. A public place.", "", "THE PROLOGUE", "", "CHORUS.", "Two households, both alike in dignity,", "",
      "ACT I", "", "SCENE I. A public place.", "", "SAMPSON.", "Gregory, on my word, we’ll not carry coals.", "",
      "ACT II", "", "CHORUS.", "Now old desire doth in his deathbed lie,", "", "SCENE I. A lane.", "", "ROMEO.", "Can I go forward when my heart is here?",
    ].join("\n");
    const scenes = parsePlay(wrap(body), { startAt: /^THE PROLOGUE$/ });
    expect(scenes.map((s) => s.label)).toEqual(["Prologue", "Act I, Scene I", "Act II, Prologue", "Act II, Scene I"]);
    expect(scenes[0].speeches[0]).toEqual({ speaker: "CHORUS", lines: ["Two households, both alike in dignity,"] });
  });

  it("short-tale profile yields 1–2 sentence passages", () => {
    const paragraph = Array.from({ length: 20 }, (_, i) => `The wood-cutter walked on to tree number ${i + 1} and rested.`).join(" ");
    const passages = groupProse([paragraph], { min: 65, target: 110, max: 160, maxSentences: 2, minKeep: 25 });
    expect(passages.length).toBeGreaterThanOrEqual(10);
    for (const p of passages) {
      expect(splitSentences(p).length).toBeLessThanOrEqual(2);
      expect(p.length).toBeLessThanOrEqual(160);
    }
  });
});

describe("quotation-aware grouping", () => {
  const balanced = (text) => (text.match(/“/g) ?? []).length === (text.match(/”/g) ?? []).length;

  it("detects each text's quote style", () => {
    expect(detectQuoteStyle("“Yes,” he said. “No.”")).toBe("curly");
    expect(detectQuoteStyle('"Yes," he said. "No."')).toBe("straight");
    expect(detectQuoteStyle("‘Yes,’ said Gretel. ‘No.’")).toBe("single");
  });

  it("tracks depth across sentences, treating apostrophes and broken-off speech correctly", () => {
    expect(quoteDepthAfter("“Oh, single, my dear, to be sure!", "curly")).toBe(1);
    expect(quoteDepthAfter("A single man of large fortune.”", "curly", 1)).toBe(0);
    expect(quoteDepthAfter('"If there is anything I can do—"', "straight")).toBe(0);
    expect(quoteDepthAfter('He said—"Yes', "straight")).toBe(1);
    expect(quoteDepthAfter("‘Hansel’s bread is in the dwarfs’ house,’ said she.", "single")).toBe(0);
    expect(continuesQuotation("Twinkle, twinkle—’” Here the Dormouse shook itself.", "curly")).toBe(true);
  });

  it("prefers to break between quotations, and repairs marks when a speech must be split", () => {
    const speech = `“${Array.from({ length: 12 }, (_, i) => `This is sentence number ${i + 1} of a very long speech indeed.`).join(" ")}” Then he sat down.`;
    const passages = groupProse([speech]);
    expect(passages.length).toBeGreaterThan(1);
    for (const p of passages) expect(balanced(p), p).toBe(true);
    expect(passages[1].startsWith("“")).toBe(true); // reopened
    expect(passages[0].endsWith("”")).toBe(true); // closed
    expect(passages.join(" ").replace(/” “/g, " ")).toContain("speech indeed.”");
    // With `marks`, each passage records the marks it was given where the speech is cut, and only those: a merge drops
    // them again (joinUnits), and the texts are the same.
    const units = groupProse([speech], { marks: true });
    expect(units.map((unit) => unit.text)).toEqual(passages);
    expect(units[0]).toMatchObject({ closes: "”" });
    expect(units[0].opens).toBeUndefined();
    expect(units[1]).toMatchObject({ opens: "“" });
    expect(units.at(-1).closes).toBeUndefined();
    const joined = units.reduce((block, unit) => joinUnits(block, unit, " "));
    expect(joined.text).toBe(speech);
  });

  it("records the marks it adds in French with their no-break spaces, and none a paragraph has of its own", () => {
    const speech = `«\u202F${Array.from({ length: 12 }, (_, i) => `Voici la phrase numéro ${i + 1} d'un très long discours.`).join(" ")}\u202F» Puis il se tut.`;
    const units = groupProse([speech, "«\u202FOui\u202F», dit-elle."], { quoteStyle: "frenchAngle", lang: "fr", marks: true });
    expect(units[0]).toMatchObject({ closes: "\u202F»" });
    expect(units[1]).toMatchObject({ opens: "«\u202F" });
    // The paragraph's own « and », which open and close its quotation, are no marks of grouping's.
    expect(units.filter((unit) => unit.opens)).toHaveLength(1);
    expect(units.filter((unit) => unit.closes)).toHaveLength(1);
  });

  it("keeps a short quoted exchange whole rather than cutting inside it", () => {
    const paragraph = "“What is his name?” “Bingley.” “Is he married or single?” “Oh, single, my dear, to be sure! A single man of large fortune; four or five thousand a year. What a fine thing for our girls!”";
    const passages = groupProse([paragraph]);
    for (const p of passages) expect(balanced(p), p).toBe(true);
    expect(passages.some((p) => p.includes("“Oh, single, my dear, to be sure! A single man of large fortune"))).toBe(true);
  });

  it("closes a passage at a paragraph that ends inside a multi-paragraph speech", () => {
    const passages = groupProse([
      "“I have a long story to tell, and I must tell it all, for you would not believe me if I left any part of it out. It began on a winter night.",
      "“The wind howled about the house and the fire was nearly out when the knock came at the door.”",
    ]);
    for (const p of passages) expect(balanced(p), p).toBe(true);
  });
});

describe("stripBracketBlocks safety", () => {
  it("cuts only the caption when an illustration bracket is never closed", () => {
    const text = "Before.\n\n[Illustration: _Attempted Escalade of ADEN_\n\n    _(Reduced Facsimile)_\n\nChapter text continues here.\n\nMore text.";
    const out = stripBracketBlocks(text);
    expect(out).toContain("Chapter text continues here.");
    expect(out).toContain("More text.");
    expect(out).not.toContain("Escalade");
  });
});

describe("new sources", () => {
  it("splits legal citations only at real sentence ends", () => {
    const text = "See Plessy v. Ferguson, 163 U. S. 537 (1896). The Act of 1789, 1 Stat. 73, is void. So it is.";
    expect(splitSentences(text, { abbreviations: new Set(["v"]), digitStarts: false })).toEqual([
      "See Plessy v. Ferguson, 163 U. S. 537 (1896).",
      "The Act of 1789, 1 Stat. 73, is void.",
      "So it is.",
    ]);
  });

  it("drops the per-line quotation marks of early reports", () => {
    expect(joinLineQuotes("declares, that “ he shall commission “ all the officers of the United States.”")).toBe("declares, that “ he shall commission  all the officers of the United States.”");
    expect(joinLineQuotes("he says, “I \"am next to consider the common law.\" Then")).toBe("he says, “I am next to consider the common law.” Then");
  });

  it("reads Spacelog entries, including call signs on the Moon", () => {
    const raw = "[04:06:45:57]\nCDR (TRANQ): Houston, Tranquility Base here.\n\n[04:06:46:06]\n_page : 1\nCC: Roger, Tranquility. O<sub>2</sub> - - copy.\n\n[04:06:46:10]\nN: (Unidentifiable Noise)\n";
    const sections = parseSpacelog(raw, { phases: [["00:00:00:00", "Earlier"], ["04:06:46:06", "On the Moon"]] });
    expect(sections).toEqual([
      { label: "Day 5 · Earlier", speeches: [{ speaker: "ARMSTRONG", lines: ["Houston, Tranquility Base here."] }] },
      { label: "Day 5 · On the Moon", speeches: [{ speaker: "CAPCOM", lines: ["Roger, Tranquility. O2 — copy."] }] },
    ]);
  });

  it("keeps a PEP's prose and short code, and leaves out tables, directives and references", () => {
    const source = [
      "PEP: 9999", "Title: Test", "Status: Final", "",
      "Abstract", "========", "",
      "This PEP adds ``spam()`` (see :pep:`8` and `the docs <https://x>`_ [1]_).", "",
      "Example::", "", "    spam()", "",
      ".. code-block:: python", "", "    eggs()", "",
      "* first item", "* second item ends here.", "",
      "Details", "-------", "",
      "Before:", "", ".. code-block:: python", "", "    old()", "",
      "=====  =====", "a      b", "=====  =====", "",
      "Copyright", "=========", "", "This document is placed in the public domain.", "",
    ].join("\n");
    expect(parsePep(source)).toEqual([
      {
        label: "Abstract",
        paragraphs: ["This PEP adds `spam()` (see PEP 8 and the docs).", "Example:\n```\nspam()\n```\n```\neggs()\n```", "first item.", "second item ends here."],
      },
      { label: "Abstract · Details", paragraphs: ["Before:\n```\nold()\n```"] },
    ]);
    expect(pepHeader(source)).toMatchObject({ pep: "9999", title: "Test", status: "Final" });
  });

  it("keeps a PEP's short code with its lead-in, and drops a lead-in to code too long for a card", () => {
    const source = [
      "PEP: 9999", "", "Style", "=====", "",
      "Inline comments should be rare. Don't do this::", "", "    if x:", "        x = x + 1  # increment", "",
      "Future imports must appear first in the module:", "", ".. code-block:: python", "   :linenos:", "", "    from __future__ import annotations", "",
      "The proposal makes the following changes to the checker:", "", "* names are checked.", "",
      "Inline comments are fine here. A long example follows::", "", ...Array.from({ length: 20 }, (_, k) => `    line_${k} = ${k}`), "",
      "A doctest shows it:", "", ">>> 1 + 1", "2", "",
    ].join("\n");
    expect(parsePep(source)).toEqual([
      {
        label: "Style",
        paragraphs: [
          "Inline comments should be rare. Don't do this:\n```\nif x:\n    x = x + 1  # increment\n```",
          "Future imports must appear first in the module:\n```\nfrom __future__ import annotations\n```",
          "The proposal makes the following changes to the checker:",
          "names are checked.",
          "Inline comments are fine here.",
          "A doctest shows it:\n```\n>>> 1 + 1\n2\n```",
        ],
      },
    ]);
  });

  it("sets PEP code written without markup, roles and default-role text as code spans", () => {
    const source = [
      "PEP: 9999", "", "Scope", "=====", "",
      "* New __future__ imports", "    These are forbidden, e.g. in os.path or sys_path(), see :func:`len` and `spam`.", "",
      "Read more at www.python.org and in the :ref:`guide <guide>`.", "",
      "Python 3.13 is out, e.g. 3.13.0a3 for alpha 3, where \"a\" == alpha. The == and != operators compare x == y.", "",
      "For ``2**16`` <= i <= TOPCHAR, and when ``u0`` <``u1``; a ``b`` < the rest.", "",
      "* ``isqrt_rem()`` --- a root -- or two--in codes 1--255; see :external+py3.12:mod:`uu`, ``--help`` and https://a.org/x--y.", "",
      ":Clock: An instrument. :Civil Time: Time of day.", "",
      ":Web site: http://a.org/", ":Contact person:", "    Ann Lee", "", "Ann has ceded it.", "",
    ].join("\n");
    expect(parsePep(source)).toEqual([
      {
        label: "Scope",
        paragraphs: [
          "New `__future__` imports. These are forbidden, e.g. in `os.path` or `sys_path()`, see `len` and `spam`.",
          "Read more at www.python.org and in the guide.",
          "Python 3.13 is out, e.g. `3.13.0a3` for alpha 3, where `\"a\"` `==` alpha. The `==` and `!=` operators compare `x == y`.",
          "For `2**16 <= i <= TOPCHAR`, and when `u0 < u1`; a `b` < the rest.",
          "`isqrt_rem()` — a root — or two—in codes 1–255; see `uu`, `--help` and https://a.org/x--y.",
          "Clock: An instrument. Civil Time: Time of day.",
          "Web site: http://a.org/. Contact person: Ann Lee.",
          "Ann has ceded it.",
        ],
      },
    ]);
  });

  it("joins a sentence that carries on after code left out", () => {
    const source = [
      "PEP: 9999", "", "Style", "=====", "",
      "The result is computed exactly as for the binary operator::", "", ...Array.from({ length: 20 }, (_, k) => `    a${k} + b${k}`), "",
      "except that the operands are coerced first.", "",
    ].join("\n");
    expect(parsePep(source)).toEqual([
      { label: "Style", paragraphs: ["The result is computed exactly as for the binary operator: except that the operands are coerced first."] },
    ]);
  });

  it("keeps code blocks whole when sentences are split and grouped", () => {
    const paragraph = "Use it like this. Then call it:\n```\nx = f(1). Y = 2\nprint(\"done)\n```";
    expect(splitSentences(paragraph, { codeSpans: true })).toEqual(["Use it like this.", "Then call it:\n```\nx = f(1). Y = 2\nprint(\"done)\n```"]);
    expect(splitSentences("It returns. `None` is falsy.", { codeSpans: true })).toEqual(["It returns.", "`None` is falsy."]);
    expect(splitSentences("Description: `Election. This is it.` Then vote.", { codeSpans: true })).toEqual(["Description: `Election. This is it.`", "Then vote."]);
    // The unbalanced quotation mark inside the code adds no closing mark to the passage.
    expect(groupProse([paragraph, "And that is all there is to say about it."], { quoteStyle: "straight", code: true })).toEqual([`${paragraph} And that is all there is to say about it.`]);
  });

  it("merges a repeat across sections of the same book when asked", () => {
    const units = [
      { bookIndex: 0, section: "Motivation", text: "We need a faster parser for large files." },
      { bookIndex: 0, section: "Security", text: "None known." },
      { bookIndex: 1, section: "Motivation", text: "Users asked for better error messages." },
      { bookIndex: 1, section: "Security", text: "None known." },
    ];
    expect(mergeRepeats(units).unresolved).toEqual(["None known."]);
    const { units: out, unresolved } = mergeRepeats(units, { scope: "book" });
    expect(unresolved).toEqual([]);
    expect(out.map((u) => u.text)).toEqual(["We need a faster parser for large files. None known.", "Users asked for better error messages. None known."]);
  });
});

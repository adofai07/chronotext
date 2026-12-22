// Tests for the 青空文庫 helper, scripts/works/ja/_aozora.mjs.
//
// The format suites parse small texts built here. The "cached sources" suite reads ZIPs from .cache/web/aozora
// (it never downloads): it is skipped when the cache is missing, e.g. on a fresh clone, and runs against the
// pinned ZIPs once a build has cached them.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT } from "../ko/_http.mjs";
import {
  BLANK,
  BREAK,
  INDENTED,
  SET_OFF,
  aozoraText,
  arabicLabel,
  classifyNote,
  composeAccents,
  gaijiKey,
  gaijiOf,
  kanjiNumber,
  listGaiji,
  loadAozora,
  parseAozora,
  raiseApart,
  splitAozora,
} from "./_aozora.mjs";

const RULE = "-------------------------------------------------------";
/** A 青空文庫 text around `body` (its lines): title, author, the marks block, and a footer. */
const aozora = (...body) =>
  ["題名", "著者", "", RULE, "【テキスト中に現れる記号について】", "", "《》：ルビ", "（例）私《わたくし》", RULE, "", ...body, "", "", "", "底本：「題名」出版社", "入力：誰か", "青空文庫作成ファイル："].join("\n");
/** Every paragraph of `body`, sections run together. */
const paragraphsOf = (body, options) => parseAozora(aozora(...body), options).sections.flatMap((s) => s.paragraphs);
/** The one paragraph of a one-line body. */
const one = (line, options) => {
  const paragraphs = paragraphsOf([line], options);
  expect(paragraphs).toHaveLength(1);
  return paragraphs[0];
};

/** "こころ / 夏目漱石 / (blank) / 私《わたくし》はその人を常に先生と呼んでいた。 / (blank) / 底本：「こころ」" in Shift_JIS, CRLF. */
const KOKORO_SJIS = Buffer.from(
  "82b182b182eb0d0a89c496da9ff990ce0d0a0d0a8e84817382ed82bd82ad82b5817482cd82bb82cc906c82f08fed82c990e690b682c68cc482f182c582a282bd81420d0a0d0a92ea967b8146817582b182b182eb81760d0a",
  "hex",
);
/** A ZIP with the given [name, Buffer] entries, stored (青空文庫's are deflated; readZip has its own tests). */
function storedZip(entries) {
  const parts = [];
  const directory = [];
  let offset = 0;
  for (const [name, data] of entries) {
    const nameBytes = Buffer.from(name, "latin1");
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt32LE(offset, 42);
    parts.push(local, nameBytes, data);
    directory.push(central, nameBytes);
    offset += 30 + nameBytes.length + data.length;
  }
  const dir = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(dir.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, dir, end]);
}
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

describe("aozoraText and loadAozora", () => {
  const zip = storedZip([["kokoro.txt", KOKORO_SJIS], ["fig773_01.png", Buffer.from([0x89, 0x50])]]);
  it("decodes the ZIP's one .txt from Shift_JIS, with LF line ends", () => {
    expect(aozoraText(zip, sha256(zip))).toBe("こころ\n夏目漱石\n\n私《わたくし》はその人を常に先生と呼んでいた。\n\n底本：「こころ」\n");
  });
  it("throws on another SHA-256, a ZIP without one .txt, and bytes that are not Shift_JIS", () => {
    expect(() => aozoraText(zip, "0".repeat(64), "773_ruby_5968.zip")).toThrow(/773_ruby_5968\.zip: SHA-256 [0-9a-f]{64}, expected 0{64}/);
    const two = storedZip([["a.txt", KOKORO_SJIS], ["b.txt", KOKORO_SJIS]]);
    expect(() => aozoraText(two, sha256(two))).toThrow(/expected one \.txt in the ZIP, found 2/);
    const bad = storedZip([["a.txt", Buffer.from([0x82, 0xb1, 0x81, 0x20])]]);
    expect(() => aozoraText(bad, sha256(bad))).toThrow();
  });
  it("fetches through the build's fetchBytes, cached as aozora/<the ZIP's name>", async () => {
    const calls = [];
    const fetchBytes = async (url, name) => {
      calls.push([url, name]);
      return zip;
    };
    const text = await loadAozora({ fetchBytes }, "https://www.aozora.gr.jp/cards/000148/files/773_ruby_5968.zip", sha256(zip));
    expect(text.startsWith("こころ\n")).toBe(true);
    expect(calls).toEqual([["https://www.aozora.gr.jp/cards/000148/files/773_ruby_5968.zip", "aozora/773_ruby_5968.zip"]]);
  });
});

describe("splitAozora", () => {
  it("drops the header with its marks block, and the footer from 底本： on", () => {
    const { header, body, footer } = splitAozora(aozora("本文。", "", "二行目。"));
    expect(header).toEqual(["題名", "著者"]);
    expect(body).toEqual(["", "本文。", "", "二行目。", "", "", ""]);
    expect(footer[0]).toBe("底本：「題名」出版社");
  });
  it("ends the body at ［＃本文終わり］, and the header at the first blank line when there is no marks block", () => {
    const { header, body } = splitAozora("題名\n副題\n著者\n\n本文。\n［＃本文終わり］\n\n底本：x\n");
    expect(header).toEqual(["題名", "副題", "著者"]);
    expect(body).toEqual(["本文。"]);
  });
  it("throws without a footer, since the text may be cut short", () => {
    expect(() => splitAozora("題名\n著者\n\n本文。\n")).toThrow(/no 底本： footer/);
  });
});

describe("外字", () => {
  it("resolves a code point first, then a JIS X 0213 position", () => {
    expect(gaijiOf("「言＋墟のつくり」、U+8B43、123-4")).toEqual({ char: "譃", via: "unicode" });
    expect(gaijiOf("「てへん＋劣」、第3水準1-84-77")).toEqual({ char: "挘", via: "jis" });
    expect(gaijiOf("「にんべん＋就」、第4水準2-12-1")).toEqual({ char: "幮", via: "jis" });
    expect(gaijiOf("二の字点、1-2-22")).toEqual({ char: "〻", via: "jis" });
    expect(gaijiOf("「虫＋邑」、220-10")).toEqual({ key: "「虫＋邑」" });
    expect(() => gaijiOf("「x」、第4水準2-2-15")).toThrow(/2-2-15, which JIS X 0213 does not assign/);
  });
  it("keys a note without a code by its text less the page-line", () => {
    expect(gaijiKey("小書き片仮名ヲ、160-9")).toBe("小書き片仮名ヲ");
    expect(gaijiKey("「言＋墟のつくり」、U+8B43、123-上-4")).toBe("「言＋墟のつくり」、U+8B43");
  });
  it("puts each character in the text, ruby and notes around it still working", () => {
    expect(one("私は※［＃「てへん＋劣」、第3水準1-84-77］《も》ぎ取った。日※［＃二の字点、1-2-22］《ひび》")).toBe("私は挘ぎ取った。日〻");
    expect(one("※［＃「てへん＋劣」、第3水準1-84-77］いだ［＃「※［＃「てへん＋劣」、第3水準1-84-77］いだ」に傍点］")).toBe("挘いだ");
  });
  it("takes a mark the format uses as the character itself when it is written as 外字", () => {
    expect(one("※［＃始め二重山括弧、1-1-52］資本論※［＃終わり二重山括弧、1-1-53］を読む※［＃縦線、1-1-35］※［＃始めきっこう（亀甲）括弧、1-1-44］e'〕")).toBe("《資本論》を読む｜〔e'〕");
  });
  it("uses the work's map for a note without a code, and throws on one it lacks", () => {
    expect(one("ロシフ※［＃小書き片仮名ヲ、170-7］ルト", { gaiji: { 小書き片仮名ヲ: "ヲ" } })).toBe("ロシフヲルト");
    expect(() => paragraphsOf(["ロシフ※［＃小書き片仮名ヲ、170-7］ルト"])).toThrow(/no character for ※［＃小書き片仮名ヲ、170-7］ \(add "小書き片仮名ヲ" to the work's gaiji map\)/);
  });
  it("lists every 外字 of the body and how it resolves", () => {
    expect(listGaiji(aozora("※［＃「てへん＋劣」、第3水準1-84-77］と※［＃「虫＋邑」、220-10］"))).toEqual([
      { note: "「てへん＋劣」、第3水準1-84-77", key: "「てへん＋劣」、第3水準1-84-77", char: "挘", via: "jis" },
      { note: "「虫＋邑」、220-10", key: "「虫＋邑」" },
    ]);
  });
});

describe("ruby", () => {
  it("keeps the base and drops the reading, with or without ｜", () => {
    expect(one("私《わたくし》はその人を先生一人｜麦藁帽《むぎわらぼう》を被《かぶ》って")).toBe("私はその人を先生一人麦藁帽を被って");
    expect(one("烟草《タバコ》とアイスクリーム《ice cream》とabc《エービーシー》とＡ《エー》")).toBe("烟草とアイスクリームとabcとＡ");
    expect(one("一ヶ月《いっかげつ》、人々《ひとびと》、〆切《しめきり》")).toBe("一ヶ月、人々、〆切");
  });
  it("lets a base marked with ｜ hold notes (the 返り点 of 漢文 under its 訓読)", () => {
    expect(one("｜歳在［＃二］甲子［＃一］《としこうしにありて》")).toBe("歳在甲子");
  });
  it("drops readings inside notes, so the quoted text still matches", () => {
    expect(one("卑《いやし》で［＃「卑《いやし》で」はママ］ある")).toBe("卑である");
  });
  it("takes a ｜ that no ruby follows as the character", () => {
    expect(one("\u3000Ａ\u3000｜\u3000Ｂ")).toBe("Ａ\u3000｜\u3000Ｂ");
  });
  it("throws on a 《 with no base before it", () => {
    expect(() => one("「題」《だい》")).toThrow(/stray 《/);
  });
});

describe("くの字点 and accents", () => {
  it("writes くの字点 as 〳〵 and 〴〵", () => {
    expect(one("いよ／＼迫る。思い／″＼に")).toBe("いよ〳〵迫る。思い〴〵に");
  });
  it("composes 青空文庫's decomposed accents inside 〔…〕 and drops the brackets", () => {
    expect(composeAccents("〔Le vent se le`ve, il faut tenter de vivre.〕")).toBe("Le vent se lève, il faut tenter de vivre.");
    expect(composeAccents("〔PAUL VALE'RY〕〔Ske^ne^〕〔nai:ve〕〔c,a〕〔man~ana〕〔AE&on〕〔s&〕〔o/〕〔?@Que?〕")).toBe("PAUL VALÉRYSkênênaïveçamañanaÆonßø¿Que?");
    expect(one("〔ve'rite'《ヴェリテ》 vraie.〕")).toBe("vérité vraie.");
  });
  it("keeps a note inside the brackets for the note pass, and a bracket with no accent as it is", () => {
    expect(one("〔Quid aliud est mulier nisi amicitiae&［＃「〔amicitiae&〕」は底本では「amiticiae」］ inimica〕")).toBe("Quid aliud est mulier nisi amicitiæ inimica");
    expect(one("〔注〕と〔Paris〕")).toBe("〔注〕と〔Paris〕");
  });
});

describe("notes", () => {
  it("classifies every kind the corpus uses", () => {
    const kinds = {
      "「一」は中見出し": "heading",
      "ここから大見出し": "heading",
      "窓中見出し終わり": "heading",
      改ページ: "break",
      改丁: "break",
      改見開き: "break",
      "３字下げ": "layout",
      "ここから１字下げ、折り返して２字下げ": "layout",
      "ここから４字下げ、横書き、中央揃え、罫囲み": "layout",
      ここで字下げおわり: "layout",
      "地から１字上げ": "layout",
      "ここから２８字詰め": "layout",
      ページの左右中央: "layout",
      "「へさき」に傍点": "format",
      "「し」に白丸傍点": "format",
      "「36」は縦中横": "format",
      "「キチガイ地獄外道祭文」は５段階大きな文字": "format",
      "ここから１段階小さな文字": "format",
      ここで小さな文字終わり: "format",
      行右小書き終わり: "format",
      "「１／500」は分数": "format",
      "「措しい」はママ": "correction",
      "「一列に」は底本では「一別に」": "correction",
      "ルビの「たが」は底本では「たがい」": "correction",
      "「え」に「（へ）」の注記": "correction",
      "挿絵（fig1_01.png、横321×縦456）入る": "figure",
      "田尻氏の家のさまの図（fig52504_01.png、横920×縦706）入る": "figure",
      キャプション: "caption",
      割り注: "warichu",
      改行: "warichu",
      レ: "kunten",
      上レ: "kunten",
      "（ニ）": "kunten",
    };
    for (const [note, kind] of Object.entries(kinds)) expect([note, classifyNote(note).kind]).toEqual([note, kind]);
    expect(classifyNote("25－12＝の数式（fig462_01.png、横44×縦43）入る")).toEqual({ kind: "figure", formula: "25－12＝" });
  });
  it("throws on a note it does not know, with its text, unless the work lists it as a remark", () => {
    expect(() => paragraphsOf(["本文［＃ここに何かある］。"])).toThrow(/unknown note ［＃ここに何かある］/);
    expect(() => classifyNote("「雲隠れ」の帖は本文はありません。")).toThrow(/unknown note/);
    expect(classifyNote("「雲隠れ」の帖は本文はありません。", ["「雲隠れ」の帖は本文はありません。"]).kind).toBe("remark");
  });
  it("drops layout, formatting, corrections, 返り点 and figures, keeping the text", () => {
    expect(one("［＃３字下げ］私は［＃「私は」に傍点］ゆく［＃「ゆく」はママ］。")).toBe("私はゆく。");
    expect(one("春風一夜入［＃二］閨闥［＃一］、楊柳斉作［＃レ］花")).toBe("春風一夜入閨闥、楊柳斉作花");
    expect(one("［＃挿絵（fig1_01.png、横321×縦456）入る］見よ。")).toBe("見よ。");
    expect(paragraphsOf(["［＃ここから２字下げ］", "引用。", "［＃ここで字下げ終わり］", "［＃地付き］（明治四十年）"])).toEqual(["引用。", "（明治四十年）"]);
  });
  it("keeps the formula a 数式 figure shows, and drops a figure's caption", () => {
    expect(one("黒板に［＃25－12＝の数式（fig462_01.png、横44×縦43）入る］と書きました。")).toBe("黒板に25－12＝と書きました。");
    expect(paragraphsOf(["［＃「素龍清書本」のキャプション付きの図（fig1.png、横4×縦5）入る］", "［＃キャプション］素龍清書本［＃キャプション終わり］", "本文。"])).toEqual(["本文。"]);
  });
  it("keeps 割り注 inline in （…）, once when the text already brackets it", () => {
    expect(one("竹内下野守［＃割り注］正使［＃割り注終わり］｜松平石見守《まつだいらいわみのかみ》［＃割り注］副使［＃割り注終わり］")).toBe("竹内下野守（正使）松平石見守（副使）");
    expect(one("知りません。（［＃割り注］註に曰く……［＃割り注終わり］）")).toBe("知りません。（註に曰く……）");
    expect(one("室の八嶋［＃割り注］神名帳六二頁［＃改行］備忘録七八頁［＃割り注終わり］")).toBe("室の八嶋（神名帳六二頁\u3000備忘録七八頁）");
    expect(() => one("本文［＃改行］続き")).toThrow(/［＃改行］ out of place/);
    expect(() => one("本文［＃割り注］閉じない")).toThrow(/not closed on its line/);
  });
  it("strips the leading indentation and composes to NFC, never NFKC", () => {
    expect(one("\u3000\u3000「おや！\u3000そうか」\u3000")).toBe("「おや！\u3000そうか」");
    expect(one("朗らが")).toBe("朗らが");
  });
});

describe("sections", () => {
  it("starts a section at each heading, with its path and an Arabic label for a bare number", () => {
    const { title, header, sections } = parseAozora(
      aozora("［＃２字下げ］上\u3000先生と私［＃「上\u3000先生と私」は大見出し］", "", "［＃５字下げ］一［＃「一」は中見出し］", "\u3000私は。", "［＃５字下げ］十二［＃「十二」は中見出し］", "\u3000次。", "［＃２字下げ］下\u3000先生と遺書［＃「下\u3000先生と遺書」は大見出し］", "［＃５字下げ］一［＃「一」は中見出し］", "\u3000遺書。"),
    );
    expect(title).toBe("題名");
    expect(header).toEqual(["題名", "著者"]);
    expect(sections.map(({ level, heading, label, path, paragraphs }) => [level, heading, label, path, paragraphs])).toEqual([
      [2, "一", "1", ["上\u3000先生と私", "1"], ["私は。"]],
      [2, "十二", "12", ["上\u3000先生と私", "12"], ["次。"]],
      [2, "一", "1", ["下\u3000先生と遺書", "1"], ["遺書。"]],
    ]);
  });
  it("keeps the text before the first heading as a section of level 0", () => {
    const { sections } = parseAozora(aozora("序の文。", "一［＃「一」は中見出し］", "本文。"));
    expect(sections.map((s) => [s.level, s.label, s.paragraphs])).toEqual([
      [0, "", ["序の文。"]],
      [2, "1", ["本文。"]],
    ]);
  });
  it("reads heading ranges, block headings, and 同行 and 窓 headings with the text after them", () => {
    const { sections } = parseAozora(
      aozora(
        "［＃大見出し］第一部［＃大見出し終わり］",
        "［＃ここから中見出し］",
        "第一章",
        "春［＃「春」に傍点］",
        "［＃ここで中見出し終わり］",
        "本文。",
        "二［＃「二」は同行大見出し］\u3000遠野の町は。",
        "儒教主義の教育［＃「儒教主義の教育」は窓中見出し］夫れから。",
      ),
    );
    expect(sections.map((s) => [s.heading, s.path, s.paragraphs])).toEqual([
      ["第一章\u3000春", ["第一部", "第一章\u3000春"], ["本文。"]],
      ["二", ["2"], ["遠野の町は。"]],
      ["儒教主義の教育", ["2", "儒教主義の教育"], ["夫れから。"]],
    ]);
  });
  it("throws on a heading note that does not follow its heading", () => {
    expect(() => paragraphsOf(["本文。一［＃「一」は中見出し］"])).toThrow(/does not follow its heading/);
    expect(() => paragraphsOf(["二［＃「一」は中見出し］"])).toThrow(/does not follow its heading/);
    expect(() => paragraphsOf(["［＃中見出し］一"])).toThrow(/not closed on its line/);
  });
  it("makes a page break a scene break inside a section, never at either end or twice", () => {
    const { sections } = parseAozora(aozora("［＃改ページ］", "前。", "［＃改ページ］", "［＃改丁］", "後。", "［＃改ページ］", "一［＃「一」は中見出し］", "本文。"));
    expect(sections.map((s) => s.paragraphs)).toEqual([["前。", BREAK, "後。"], ["本文。"]]);
    expect(() => paragraphsOf(["前。［＃改ページ］"])).toThrow(/inside a paragraph/);
  });
});

describe("options that keep the print's layout", () => {
  it("drops blank lines by default, and with blankLines \"break\" makes each run of them a scene break", () => {
    const body = ["前。", "", "", "後。", "", "一［＃「一」は中見出し］", "", "本文。", "", "続き。"];
    expect(paragraphsOf(body)).toEqual(["前。", "後。", "本文。", "続き。"]);
    let runs = 0;
    const onNote = (kind) => {
      if (kind === "blank") runs++;
    };
    const { sections } = parseAozora(aozora(...body), { blankLines: "break", onNote });
    // The runs beside the heading end up at an end of a section, where they break nothing.
    expect(sections.map((s) => s.paragraphs)).toEqual([
      ["前。", BREAK, "後。"],
      ["本文。", BREAK, "続き。"],
    ]);
    expect(runs).toBe(4);
  });
  it("with blankLines \"keep\" gives each blank line as BLANK, and leaves out a section with nothing else", () => {
    const { sections } = parseAozora(aozora("前。", "", "［＃改ページ］", "", "一［＃「一」は中見出し］", "", "", "二［＃「二」は中見出し］", "本文。"), { blankLines: "keep" });
    // The page break before the heading still goes, the blank lines around it seen through.
    expect(sections.map((s) => [s.label, s.paragraphs])).toEqual([
      ["", [BLANK, "前。", BLANK, BLANK]],
      ["2", ["本文。", BLANK, BLANK, BLANK]],
    ]);
    expect(() => paragraphsOf(["本文。"], { blankLines: "drop" })).toThrow(/blankLines must be "break" or "keep"/);
  });
  it("with layout marks the lines of an indented range, and the lines their own note sets apart", () => {
    const body = ["前。", "［＃ここから２字下げ、折り返して３字下げ］", "歌の一行、", "［＃２字下げ］二行目", "［＃ここで字下げ終わり］", "［＃地から１字上げ］十月二十日", "［＃地付き］［＃改ページ］", "［＃２字下げ］\u3000後。"];
    expect(paragraphsOf(body)).toEqual(["前。", "歌の一行、", "二行目", "十月二十日", BREAK, "後。"]);
    // A line with nothing after its note, or a space, is not set apart by it.
    expect(paragraphsOf(body, { layout: true })).toEqual(["前。", `${INDENTED}歌の一行、`, `${INDENTED}二行目`, `${SET_OFF}十月二十日`, BREAK, "後。"]);
  });
  it("with raisedApart keeps the text raised to the foot apart from the text before it on its line", () => {
    const line = "治承四年五月十八日［＃地から１字上げ］大衆一同」";
    expect(one(line)).toBe("治承四年五月十八日大衆一同」");
    expect(one(line, { raisedApart: "\u3000" })).toBe("治承四年五月十八日\u3000大衆一同」");
    expect(one("［＃地から１字上げ］大衆一同", { raisedApart: "\u3000" })).toBe("大衆一同");
    // A mark a work module puts at the start of a line is not text.
    expect(raiseApart("前［＃地から１字上げ］名\n\u001F［＃地から１字上げ］名", "\u3000")).toBe("前\u3000名\n\u001F［＃地から１字上げ］名");
  });
});

describe("kanjiNumber and arabicLabel", () => {
  it.each([
    ["一", 1],
    ["十", 10],
    ["十二", 12],
    ["二十", 20],
    ["二十三", 23],
    ["百五", 105],
    ["千九百二十", 1920],
    ["一〇五", 105],
    ["二三", 23],
  ])("%s is %i", (text, value) => {
    expect(kanjiNumber(text)).toBe(value);
  });
  it("is undefined for anything else", () => {
    for (const text of ["第一", "一、午后の授業", "十十", "二二十", "", "上"]) expect(kanjiNumber(text)).toBeUndefined();
  });
  it("labels a bare number in Arabic digits and any other heading by itself", () => {
    expect(arabicLabel("十二")).toBe("12");
    expect(arabicLabel("１２")).toBe("12");
    expect(arabicLabel("第一の手記")).toBe("第一の手記");
    expect(arabicLabel("上\u3000先生と私")).toBe("上\u3000先生と私");
  });
});

// ── The ZIPs as 青空文庫 serves them (read from the build's cache) ─────────────

const CACHE = resolve(ROOT, ".cache/web/aozora");
/** The ZIPs used here, with the SHA-256s they were checked against. */
const ZIPS = {
  kokoro: ["773_ruby_5968.zip", "c55d7bf6c7cc5bd960ce291949f38cae9ba6a672a6142c3b9e1a9f5a159fa4c4"],
  sanshiro: ["794_ruby_4237.zip", "0720d24fed2aa7a5e4a8c54344262f63f0a7770ad2729546d2c155eea4cbd7ba"],
  matasaburo: ["462_ruby_716.zip", "c7564ce0a0358483b8d5bef89b82aff9e9455d98eb1c48915b5bdf2496130712"],
  fukuo: ["1864_ruby_61551.zip", "95e83c5327f1d964ea181a0584e2829fc3662a52ddf4ec7691e81abf56f04dd7"],
  kumogakure: ["5058_txt_14557.zip", "18117bd6db9db09565aab9a3015fc8d41c9863ce9d99aeb796ef228712034aef"],
};
const cached = Object.values(ZIPS).every(([file]) => existsSync(resolve(CACHE, file)));
const textOf = ([file, hash]) => aozoraText(readFileSync(resolve(CACHE, file)), hash, file);
const allParagraphs = (parsed) => parsed.sections.flatMap((s) => s.paragraphs);

describe.skipIf(!cached)("cached sources", () => {
  it("こころ: 110 numbered parts under 上, 中 and 下, with no markup left", () => {
    const { header, sections } = parseAozora(textOf(ZIPS.kokoro));
    expect(header).toEqual(["こころ", "夏目漱石"]);
    expect(sections).toHaveLength(110);
    expect(sections[0].path).toEqual(["上\u3000先生と私", "1"]);
    expect(sections[0].paragraphs[0]).toMatch(/^私はその人を常に先生と呼んでいた。/);
    expect(sections.at(-1).path).toEqual(["下\u3000先生と遺書", "56"]);
    for (const p of allParagraphs({ sections })) expect(p).not.toMatch(/[《》｜［］]|^\u3000/);
  });
  it("三四郎 and 風の又三郎: accents composed, a 数式 figure kept", () => {
    const sanshiro = allParagraphs(parseAozora(textOf(ZIPS.sanshiro))).join("\n");
    expect(sanshiro).toContain("vérité vraie.");
    expect(sanshiro).toContain("Theatron, Orchêstra, Skênê, Proskênion");
    expect(allParagraphs(parseAozora(textOf(ZIPS.matasaburo))).join("\n")).toContain("先生は黒板に25－12＝と書きました。");
  });
  it("福翁自伝: 窓見出し under their chapters, 割り注 inline, uncoded 外字 from the work's map", () => {
    const text = textOf(ZIPS.fukuo);
    const uncoded = listGaiji(text).filter((g) => !g.char).map((g) => g.key);
    expect(new Set(uncoded)).toEqual(new Set(["「弋＋頁」", "小書き片仮名ヲ", "小書き片仮名ヰ"]));
    expect(() => parseAozora(text)).toThrow(/add "(「弋＋頁」|小書き片仮名ヲ|小書き片仮名ヰ)" to the work's gaiji map/);
    const parsed = parseAozora(text, { gaiji: Object.fromEntries(uncoded.map((key) => [key, "〓"])) });
    const window = parsed.sections.find((s) => s.heading === "兄弟五人中津の風に合わず");
    expect(window.path).toEqual(["幼少の時", "兄弟五人中津の風に合わず"]);
    expect(window.paragraphs[0]).toMatch(/^扨中津に帰てから私の覚えて居ることを申せば/);
    expect(allParagraphs(parsed).join("\n")).toContain("竹内下野守（正使）松平石見守（副使）");
  });
  it("雲隠れ: the volunteers' remark is left out only when the work lists it", () => {
    const text = textOf(ZIPS.kumogakure);
    expect(() => parseAozora(text)).toThrow(/unknown note ［＃「雲隠れ」の帖は冒頭の晶子詞のみで本文はありません。］/);
    const { sections } = parseAozora(text, { remarks: ["「雲隠れ」の帖は冒頭の晶子詞のみで本文はありません。"] });
    expect(allParagraphs({ sections })).toHaveLength(2);
  });
});

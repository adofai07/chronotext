// Tests for the 한국사데이터베이스 XML helper, scripts/works/lzh/_hdb-xml.mjs.
//
// The ZIP and XML suites use small inputs built here; "vendored sources" reads the ZIPs committed in
// scripts/sources/ (samguk-sagi, samguk-yusa), which never need the network.

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";
import { groupProse, splitSentences } from "../../lib/chunker.mjs";
import {
  childLevels,
  clausePieces,
  groupWithNotes,
  hasLongNote,
  hideIntroductions,
  hideNotes,
  hideSpans,
  isClassicalChinese,
  levelParagraphs,
  loadVolumes,
  mainTitle,
  nestQuotes,
  paragraphText,
  parseXml,
  readZip,
  regularVerseSpans,
  showNotes,
  textParagraphs,
} from "./_hdb-xml.mjs";

// scripts/build-books.mjs loads every scripts/works/<language>/*.mjs whose name does not start with
// "_" as a work module, and vitest cannot be imported outside its runner. So this file exports no
// works, and outside vitest its test functions do nothing.
export default [];
const inert = {
  describe: Object.assign(() => {}, { skipIf: () => () => {} }),
  expect: () => {},
  it: Object.assign(() => {}, { each: () => () => {} }),
};
const { describe, expect, it } = process.env.VITEST ? await import("vitest") : inert;

const lzh = { lang: "lzh" };
const group = (paragraphs, options = {}) => groupProse(paragraphs, { ...lzh, ...options });
const split = (text) => splitSentences(text, lzh);
/** The text of the first <paragraph> in an XML snippet. */
const textOf = (xml, options) => paragraphText(parseXml(`<p>${xml}</p>`), options);

/** A ZIP of the given { name: string } entries, deflated, as data.go.kr's archives are. */
function zipOf(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const data = Buffer.from(text, "utf8");
    const packed = deflateRawSync(data);
    const nameBytes = Buffer.from(name, "latin1");
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(8, 10);
    central.writeUInt32LE(packed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, nameBytes, packed);
    centrals.push(central, nameBytes);
    offset += local.length + nameBytes.length + packed.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Object.keys(files).length, 8);
  end.writeUInt16LE(Object.keys(files).length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

describe("readZip", () => {
  it("inflates each entry by its base name", () => {
    const entries = readZip(zipOf({ "폴더/sg_001.xml": "<level1/>", "history.dtd": "<!ELEMENT item ANY>" }));
    expect([...entries.keys()]).toEqual(["sg_001.xml", "history.dtd"]);
    expect(entries.get("sg_001.xml").toString("utf8")).toBe("<level1/>");
  });
  it("rejects a file that is not a ZIP", () => {
    expect(() => readZip(Buffer.from("not a zip at all, but long enough to search"))).toThrow(/not a ZIP/);
  });
});

describe("parseXml", () => {
  it("builds elements, attributes and text, skipping the prolog and comments", () => {
    const root = parseXml('<?xml version="1.0"?>\n<!DOCTYPE level1 SYSTEM "history.dtd">\n<level1 id="sg_001"><!-- x --><a k=\'v\'>甲&amp;乙</a><br/>丙</level1>');
    expect(root.name).toBe("level1");
    expect(root.attrs).toEqual({ id: "sg_001" });
    expect(root.children).toEqual([{ name: "a", attrs: { k: "v" }, children: ["甲&乙"] }, { name: "br", attrs: {}, children: [] }, "丙"]);
  });
  it("throws on a mismatched or unclosed tag and an unknown entity", () => {
    expect(() => parseXml("<a><b></a></b>")).toThrow(/<\/a> closes <b>/);
    expect(() => parseXml("<a><b></b>")).toThrow(/<a> is never closed/);
    expect(() => parseXml("<a>&nbsp;</a>")).toThrow(/unknown entity/);
  });
  it("walks levels, titles and a level's own paragraphs", () => {
    const root = parseXml(
      "<level1><front><biblioData><title><mainTitle>新羅本紀 第一</mainTitle></title></biblioData></front>" +
        "<level2 id='a'><front><biblioData><title><mainTitle>赫居世\n\t居西干</mainTitle></title></biblioData></front>" +
        "<text><content><paragraph>甲.</paragraph></content></text><level3 id='b'><text><content><paragraph>乙.</paragraph></content></text></level3></level2></level1>",
    );
    expect(mainTitle(root)).toBe("新羅本紀 第一");
    const [level2] = childLevels(root);
    expect(mainTitle(level2)).toBe("赫居世 居西干");
    expect(textParagraphs(level2)).toHaveLength(1);
    expect(levelParagraphs(level2)).toEqual([
      { id: "a", text: "甲。" },
      { id: "b", text: "乙。" },
    ]);
  });
});

describe("paragraphText", () => {
  it("keeps the 원주 in （…） and drops NIKH's notes, links and images", () => {
    const xml =
      '始祖姓朴氏, 諱<index type="이름">赫居世</index>. 四月丙辰<annotation type="원주">\n\t\t<noteContent>一曰正月十五日.</noteContent></annotation>即位' +
      '<annotation id="r1" type="교감주"><noteContent>을해목활자본에는 …<illustration><image src="x"/></illustration></noteContent></annotation>' +
      '<annotation type="DB주석"><noteContent>여기서 새서는 …</noteContent></annotation>, 號居西干.<br/>\n<br/><reference><link uri="coi">사료로 보는 한국사</link></reference>';
    expect(textOf(xml)).toBe("始祖姓朴氏，諱赫居世。四月丙辰（一曰正月十五日。）即位，號居西干。");
  });
  it("sets NIKH's ASCII marks full-width and removes the pretty-printer's whitespace", () => {
    expect(textOf('<index>前漢</index>\n\t\t<index>孝宣帝</index>五鳳元年: 甲; 乙? 丙! 曰, “丁.”')).toBe("前漢孝宣帝五鳳元年：甲；乙？丙！曰，“丁。”");
  });
  it("maps <newChar> glyphs and refuses an unknown one or unknown markup", () => {
    expect(textOf('莫<newChar href="KC04373"/>支', { newChars: { KC04373: "離" } })).toBe("莫離支");
    expect(() => textOf('莫<newChar href="KC1"/>支')).toThrow(/KC1/);
    expect(() => textOf("<table><tr><td>甲</td></tr></table>")).toThrow(/unexpected <table>/);
    expect(() => textOf('<annotation type="두주"><noteContent>甲</noteContent></annotation>')).toThrow(/unknown annotation type "두주"/);
  });
  it("leaves an empty note out", () => {
    expect(textOf('甲<annotation type="원주"><noteContent><annotation type="교감주"><noteContent>x</noteContent></annotation></noteContent></annotation>乙.')).toBe("甲乙。");
  });
});

describe("levelParagraphs", () => {
  const level = parseXml("<level3 id='x'><text><content><paragraph>甲. 乙</paragraph><paragraph><reference/></paragraph><paragraph>丙.</paragraph></content></text></level3>");
  it("applies an article's errata across its paragraphs and drops empty ones", () => {
    const used = new Set();
    expect(levelParagraphs(level, { errata: { x: [["甲。乙", "甲。乙。"]] }, used })).toEqual([
      { id: "x", text: "甲。乙。" },
      { id: "x", text: "丙。" },
    ]);
    expect([...used]).toEqual(["x"]);
    expect(() => levelParagraphs(level, { errata: { x: [["丁", "戊"]] } })).toThrow(/"丁" found 0 time/);
  });
});

describe("nestQuotes", () => {
  it("turns a “…” inside another into ‘…’ when the paragraph's marks pair up", () => {
    expect(nestQuotes("曰，“甲。“乙。”丙。”丁")).toBe("曰，“甲。‘乙。’丙。”丁");
    expect(nestQuotes("“甲“乙“丙”丁”戊”")).toBe("“甲‘乙‘丙’丁’戊”");
  });
  it("leaves flat, unbalanced or misordered quotations alone", () => {
    for (const text of ["曰，“甲。”乙“丙”", "曰，“甲。“乙。”", "”甲“"]) expect(nestQuotes(text)).toBe(text);
  });
});

describe("notes while grouping", () => {
  it("hides a short note's sentence ends and restores the text exactly", () => {
    for (const text of ["四月丙辰（一曰正月十五日。）即位。", "是爲辰韓六部。（或云干珍村。）次。", "王曰，“甲也。”（一云乙。）（又云丙。）丁。", "甲（乙）丙。"]) {
      const hidden = hideNotes(text);
      expect(showNotes(hidden)).toBe(text);
      expect(split(hidden).map(showNotes).join("")).toBe(text);
    }
  });
  it("keeps a note after a sentence's end with that sentence", () => {
    expect(split(hideNotes("是爲辰韓六部。（或云干珍村。）次文。")).map(showNotes)).toEqual(["是爲辰韓六部。（或云干珍村。）", "次文。"]);
    expect(split(hideNotes("王曰，“甲也。”（一云乙。）丁。")).map(showNotes)).toEqual(["王曰，“甲也。”（一云乙。）", "丁。"]);
  });
  it("lets a long note keep its sentence ends but not its last short one", () => {
    const note = `（${"甲".repeat(40)}。${"乙".repeat(30)}。誤也。）`;
    expect(split(hideNotes(`王立。${note}。元年。`)).map(showNotes)).toEqual(["王立。", `（${"甲".repeat(40)}。`, `${"乙".repeat(30)}。誤也。）。`, "元年。"]);
  });
  it("cuts a long sentence only at clause marks outside short notes", () => {
    expect(clausePieces("甲，乙（丙，丁）·戊；己")).toEqual(["甲，", "乙（丙，丁）·", "戊；", "己"]);
  });
  it("keeps an introduction with what it introduces", () => {
    expect(split(hideIntroductions("論曰。新羅數窮。讃曰。甲。王曰。")).map(showNotes)).toEqual(["論曰。新羅數窮。", "讃曰。甲。", "王曰。"]);
    expect(split(hideIntroductions("明奏云。“臣僧。”乃云。故名。")).map(showNotes)).toEqual(["明奏云。“臣僧。”", "乃云。", "故名。"]);
  });
  it("hides sentence ends inside given spans", () => {
    expect(split(hideSpans("甲。乙。丙。", [[0, 3]])).map(showNotes)).toEqual(["甲。乙。", "丙。"]);
  });
});

describe("groupWithNotes", () => {
  const options = { quoteStyle: "curly", longest: 161, glueBelow: 10 };
  const passagesOf = (paragraphs, extra = {}) => groupWithNotes(group, split, paragraphs, { ...options, ...extra });
  const run = (paragraphs, extra = {}) => passagesOf(paragraphs, extra).map((p) => p.text);
  /** A passage without the marks added where it was cut. */
  const strip = (p) => p.text.slice((p.opens ?? "").length, p.text.length - (p.closes ?? "").length);
  /** A long note or quotation: eight sentences of 25 characters. */
  const long = Array.from({ length: 8 }, (_, i) => `${"甲乙丙丁戊己庚辛".repeat(3)}${"一二三四五六七八"[i]}。`).join("");

  it("never cuts inside a short note and loses no text", () => {
    const paragraph = Array.from({ length: 12 }, (_, i) => `${"甲乙丙丁".repeat(3)}${i}年（一云${"戊".repeat(8)}。又云己。）。`).join("");
    const passages = run([paragraph]);
    expect(passages.length).toBeGreaterThan(1);
    expect(passages.join("")).toBe(paragraph);
    for (const passage of passages) expect(passage).toMatch(/^[^（）]*(（[^（）]*）[^（）]*)*$/);
  });
  it("breaks a sentence longer than a passage at its clauses", () => {
    const list = `進奉${Array.from({ length: 30 }, (_, i) => `馬${"一二三四五六七八九"[i % 9]}匹`).join("·")}。`;
    const passages = run([`九年，秋七月，遣王子。${list}`]);
    expect(passages.join("")).toBe(`九年，秋七月，遣王子。${list}`);
    expect(Math.max(...passages.map((p) => p.length))).toBeLessThanOrEqual(163);
  });
  it("closes a long note at a passage's end and reopens it in the next", () => {
    const text = `故以扶餘爲氏。（一云，${long}未知孰是。）元年，立廟。`;
    const passages = passagesOf([text]);
    expect(passages.length).toBeGreaterThan(2);
    expect(passages.filter((p) => p.closes === "）").length).toBeGreaterThan(0);
    for (const [i, passage] of passages.entries()) {
      expect(passage.text.split("（").length, passage.text).toBe(passage.text.split("）").length);
      expect(passage.opens, passage.text).toBe(passages[i - 1]?.closes ? "（" : undefined);
    }
    expect(passages.map(strip).join("")).toBe(text);
  });
  it("nests the marks it adds: a note inside a quotation, a quotation inside a note", () => {
    const [first, second] = passagesOf([`王曰，“臣聞（一云，${long}未詳。）其言如此。”`]);
    expect([first.closes, second.opens]).toEqual(["）”", "“（"]);
    const [outer, inner] = passagesOf([`故以爲氏。（一云，“${long}”未詳。）元年。`]);
    expect([outer.closes, inner.opens]).toEqual(["”）", "（“"]);
  });
  it("closes and reopens an inner quotation cut with the outer one", () => {
    const speech = Array.from({ length: 9 }, (_, i) => `${"甲乙丙丁戊己".repeat(2)}${i}。`).join("");
    const text = `王曰，“臣聞，‘${speech}’其言如此。”`;
    const passages = passagesOf([text]);
    expect(passages.length).toBeGreaterThan(1);
    for (const { text: passage } of passages) {
      expect(passage.split("‘").length, passage).toBe(passage.split("’").length);
      expect(passage.split("“").length, passage).toBe(passage.split("”").length);
    }
    expect([passages[0].closes, passages[1].opens]).toEqual(["’”", "“‘"]);
    expect(passages.map(strip).join("")).toBe(text);
  });
  it("joins a short fragment that a cut inside a note leaves to the passage before", () => {
    const text = `${"天地玄黄宇宙洪荒".repeat(2)}。（一云${"甲乙丙丁戊己庚辛".repeat(6)}。${"子丑寅卯".repeat(2)}也云）。`;
    const [first, second] = passagesOf([text]);
    expect([first.closes, second]).toEqual(["）", { text: "（子丑寅卯子丑寅卯也云）。", opens: "（" }]);
    expect(passagesOf([text], { shortBelow: 20 })).toEqual([{ text }]);
  });
  it("keeps a short opening sentence with the next one", () => {
    const sentence = `${"甲乙丙丁戊".repeat(17)}。`;
    expect(run([`眞聖王立。${sentence}`])).toEqual([`眞聖王立。${sentence}`]);
  });
  it("keeps a paragraph that ends on 曰 with the one it introduces", () => {
    const verse = `“${"大唐開洪業，巍巍皇猷昌。".repeat(8)}”`;
    const passages = run([`${"甲乙丙丁戊".repeat(8)}。其辭曰。`, verse], { keep: (text) => regularVerseSpans(text) });
    expect(passages).toEqual([`${"甲乙丙丁戊".repeat(8)}。`, `其辭曰。${verse}`]);
  });
  it("keeps given spans whole", () => {
    const verse = "讃曰。法海波瀾法界寬。四海盈縮未爲難。莫言百億湏彌大。都在吾師一指端。";
    const text = `${"甲乙丙丁戊己庚".repeat(6)}。${verse}`;
    const passages = run([text], { keep: (t) => [[t.indexOf("讃"), t.indexOf("端") + 1]] });
    expect(passages.some((p) => p.includes(verse))).toBe(true);
  });
});

describe("regularVerseSpans", () => {
  const verses = (text, options) => regularVerseSpans(text, options).map(([start, end]) => text.slice(start, end));

  it("finds lines of five or seven characters after what introduces them, up to the last line's mark", () => {
    expect(verses("時人作詞曰，“聖帝魂生子，鼻荊郎室亭。飛馳諸鬼衆，此䖏莫留停。”郷俗帖此詞以辟鬼。")).toEqual(["曰，“聖帝魂生子，鼻荊郎室亭。飛馳諸鬼衆，此䖏莫留停"]);
    expect(verses("因投詞曰。行逢日落千山暮，路隔城遥絶四隣。今日欲投庵下宿，慈悲和尚莫生嗔。朴朴曰，“蘭若護淨爲務。”")).toEqual([
      "曰。行逢日落千山暮，路隔城遥絶四隣。今日欲投庵下宿，慈悲和尚莫生嗔",
    ]);
    expect(verses("名義，賜詩一首。‘四維分景緯，萬象含中樞。玉帛遍天下，梯航歸上都。’")).toEqual(["詩一首。‘四維分景緯，萬象含中樞。玉帛遍天下，梯航歸上都"]);
  });
  it("takes four-character lines only after a word for a poem", () => {
    expect(verses("乃感而歌曰，“翩翩黄鳥，雌雄相依，念我之獨，誰其與歸。”")).toEqual(["歌曰，“翩翩黄鳥，雌雄相依，念我之獨，誰其與歸"]);
    expect(verses("王曰，“吾知之矣。去夲趣末，捨髙取下，釋近之逺，三者不祥。”")).toEqual([]);
  });
  it("leaves prose in clauses of five alone, but takes six seven-character lines without an introduction", () => {
    expect(verses("只有大卵，剖之，有嬰兒出焉。則收而養之，及年十餘歳，岐嶷然夙成。六部人以其生神異。")).toEqual([]);
    const poem = "紫茅黄精𡎺肚皮，蔽衣木葉非蚕機。寒松颼颼石犖确，日暮林下樵蘇歸。夜深披向月眀㘴，一半䬃䬃随風飛。";
    expect(verses(`有記二師之遺羙今并録之。${poem}`)).toEqual([poem.slice(0, -1)]);
  });
  it("finds a quoted verse that opens its paragraph, and lines NIKH left unpunctuated in pairs at its start", () => {
    expect(verses("“大唐開洪業，巍巍皇猷昌。止戈戎衣定，修文繼百王。”")).toEqual(["“大唐開洪業，巍巍皇猷昌。止戈戎衣定，修文繼百王"]);
    expect(verses("因投一偈曰。日暮千山路行行絶四隣。竹松隂轉邃，溪洞響猶新。師聞之驚駭謂曰，“此地非婦女相汚。”")).toEqual(["曰。日暮千山路行行絶四隣。竹松隂轉邃，溪洞響猶新"]);
    // A clause of two lines after single ones is prose again.
    expect(verses("乃吟曰。琴瑟情雖重，山林志自深。常憂時節變。辜負百年心。遂與訪其家不復有人矣。")).toEqual(["曰。琴瑟情雖重，山林志自深。常憂時節變。辜負百年心"]);
  });
  it("leaves out a verse longer than `longest`", () => {
    expect(verses("詩曰。行逢日落千山暮，路隔城遥絶四隣。今日欲投庵下宿，慈悲和尚莫生嗔。", { longest: 20 })).toEqual([]);
  });
});

describe("hasLongNote", () => {
  it("tells a note too long to stay whole", () => {
    expect(hasLongNote(`甲（${"乙".repeat(61)}）丙`)).toBe(true);
    expect(hasLongNote(`甲（${"乙".repeat(60)}）丙（丁）`)).toBe(false);
  });
});

describe("isClassicalChinese", () => {
  it("accepts Han, full-width punctuation, quotation marks, notes and lacuna marks only", () => {
    expect(isClassicalChinese("始祖姓朴氏，諱赫居世。“甲‘乙’。”（一曰□▣■〓。）𢓛·…")).toBe(true);
    expect(isClassicalChinese("始祖, 姓")).toBe(false);
    expect(isClassicalChinese("시조")).toBe(false);
  });
});

describe("vendored sources", () => {
  const sagi = fileURLToPath(new URL("../../sources/samguk-sagi/sg-wonmun-20261030.zip", import.meta.url));
  const yusa = fileURLToPath(new URL("../../sources/samguk-yusa/sy-wonmun-20260810.zip", import.meta.url));

  it.skipIf(!existsSync(sagi) || !existsSync(yusa))("holds every volume, pinned by hash", () => {
    const sg = loadVolumes(sagi, "fa0b80e7f4f555e000eba584656a7862ee15ca35c977e47ad5bd1a126adefa20");
    expect([...sg.keys()].sort((a, b) => a - b)).toEqual(Array.from({ length: 52 }, (_, i) => i));
    expect(mainTitle(sg.get(1))).toBe("新羅本紀 第一");
    const sy = loadVolumes(yusa, "a68f6c2e7df8da85f1321c71d69a02ced24cb49e1f42b70af4e99db66aa697f6");
    expect([...sy.keys()].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(() => loadVolumes(yusa.replace("sy-wonmun", "missing"), "0")).toThrow();
  });
  it.skipIf(!existsSync(yusa))("refuses a file whose hash moved", () => {
    expect(() => loadVolumes(yusa, "0".repeat(64))).toThrow(/SHA-256/);
  });
});

// Tests for scripts/works/ko/_hwp.mjs: text from HWP 5.0 files (CFB container, raw-deflate sections,
// PARA_TEXT records).
//
// The record parser is tested on records built here; the container and the whole pipeline on the
// HWP files vendored for 제헌국회 헌법 제정 회의록 (scripts/sources/constituent-assembly-1948), which are
// in the repository, so nothing is downloaded.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT } from "./_http.mjs";
import { hwpBodyText, hwpInfo, hwpParagraphs, paraText, readCfb, sectionParagraphs } from "./_hwp.mjs";

const SOURCES = resolve(ROOT, "scripts/sources/constituent-assembly-1948");
const sitting = (file) => readFileSync(resolve(SOURCES, file));

/** UTF-16LE code units, as PARA_TEXT stores them. */
const units = (...parts) =>
  Buffer.from(new Uint16Array(parts.flatMap((p) => (typeof p === "number" ? [p] : Array.from({ length: p.length }, (_, i) => p.charCodeAt(i))))).buffer);
/** An eight-unit control: the code, six units of parameters, the code again. */
const control = (code) => [code, 0x6c74, 0x6274, 0, 0, 0, 0, code];
/** One record: header (tag, level, size; 0xFFF and a 32-bit size when it is that long) and data. */
function record(tag, level, data) {
  const long = data.length >= 0xfff;
  const head = Buffer.alloc(long ? 8 : 4);
  head.writeUInt32LE((tag | (level << 10) | ((long ? 0xfff : data.length) << 20)) >>> 0, 0);
  if (long) head.writeUInt32LE(data.length, 4);
  return Buffer.concat([head, data]);
}
const PARA_HEADER = 66;
const PARA_TEXT = 67;
const CHAR_SHAPE = 68;
const CTRL_HEADER = 71;

describe("paraText", () => {
  it("reads UTF-16 text, surrogate pairs included", () => {
    expect(paraText(units("○서상일 의원  헌법"))).toBe("○서상일 의원  헌법");
    expect(paraText(units("𠀀 漢"))).toBe("𠀀 漢");
  });
  it("skips eight-unit controls (fields, headers, tables) and the paragraph end", () => {
    expect(paraText(units(...control(16), "본문", ...control(3), "칸", ...control(4), 13))).toBe("본문칸");
    expect(paraText(units("가", ...control(11), "나", 13))).toBe("가나");
  });
  it("turns the tab, line break, hyphen and fixed spaces into text", () => {
    expect(paraText(units("단기", ...control(9), "1948", 10, "끝", 24, "말", 30, "묶음", 31, "고정", 0, 13))).toBe("단기\t1948\n끝-말 묶음 고정");
  });
});

describe("sectionParagraphs", () => {
  it("gives each paragraph its depth in controls, keeping empty ones", () => {
    const records = Buffer.concat([
      record(PARA_HEADER, 0, Buffer.alloc(22)),
      record(PARA_TEXT, 1, units("머리", ...control(16), 13)),
      record(CHAR_SHAPE, 1, Buffer.alloc(8)),
      record(CTRL_HEADER, 1, Buffer.from("daeh", "latin1")),
      record(PARA_HEADER, 2, Buffer.alloc(22)),
      record(PARA_TEXT, 3, units("제1회－제17호", 13)),
      record(PARA_HEADER, 0, Buffer.alloc(22)),
      record(PARA_HEADER, 0, Buffer.alloc(22)),
      record(PARA_TEXT, 1, units("(상오 10시 개의)", 13)),
    ]);
    expect(sectionParagraphs(records, 2)).toEqual([
      { section: 2, depth: 0, text: "머리" },
      { section: 2, depth: 1, text: "제1회－제17호" },
      { section: 2, depth: 0, text: "" },
      { section: 2, depth: 0, text: "(상오 10시 개의)" },
    ]);
  });
  it("reads records with a 32-bit size", () => {
    const text = "가".repeat(3000);
    const records = Buffer.concat([record(PARA_HEADER, 0, Buffer.alloc(22)), record(PARA_TEXT, 1, units(text, 13))]);
    expect(sectionParagraphs(records)).toEqual([{ section: 0, depth: 0, text }]);
  });
  it("throws on a record that runs past the end", () => {
    const records = record(PARA_TEXT, 1, units("가나다"));
    expect(() => sectionParagraphs(records.subarray(0, records.length - 2), 0)).toThrow(/past the end/);
  });
});

describe("HWP files (the vendored 제헌국회 minutes)", () => {
  it("reads the container's streams, small (mini stream) and large", () => {
    const streams = readCfb(sitting("17.hwp"));
    expect([...streams.keys()]).toEqual(expect.arrayContaining(["FileHeader", "DocInfo", "BodyText/Section0", "\u0005HwpSummaryInformation", "PrvText"]));
    expect(streams.get("FileHeader")).toHaveLength(256);
    expect(streams.get("BodyText/Section0").length).toBeGreaterThan(4096);
    // The preview text (UTF-16) opens with the cover.
    expect(streams.get("PrvText").toString("utf16le")).toMatch(/^<第1回 ?>/);
  });
  it("reads the file header", () => {
    expect(hwpInfo(sitting("17.hwp"))).toEqual({ version: "5.0.3.4", compressed: true, encrypted: false, distribution: false });
  });
  it("gives the body apart from the cover table and the running heads", () => {
    const paragraphs = hwpParagraphs(sitting("17.hwp"));
    const cover = paragraphs.filter((p) => p.depth > 0).map((p) => p.text.trim());
    expect(cover).toEqual(expect.arrayContaining(["第1回", "國會速記錄", "第 17 號", "제1회－제17호"]));
    const body = hwpBodyText(sitting("17.hwp")).split("\n");
    expect(body.find((line) => line.trim())).toBe("(상오 10시 개의)");
    expect(body).toContain("◯부의장 김동원  제17차 회의 개회하겠읍니다. 의장께서 유고하셔서 제가 오늘 대리 사회하겠읍니다. ");
    expect(body.findLast((line) => line.trim())).toBe("(하오 12시10분 산회)");
    expect(body.some((line) => /제1회－제17호|國會速記錄/.test(line))).toBe(false);
  });
  it("refuses files that are not HWP 5.0, or are encrypted", () => {
    const bytes = sitting("34.hwp");
    expect(() => readCfb(Buffer.from("not a compound file".padEnd(600)))).toThrow(/not a CFB/);
    const at = bytes.indexOf("HWP Document File");
    const renamed = Buffer.from(bytes);
    renamed.write("HWX", at, "latin1");
    expect(() => hwpParagraphs(renamed)).toThrow(/not an HWP 5.0 document/);
    const locked = Buffer.from(bytes);
    locked[at + 36] |= 2;
    expect(hwpInfo(locked).encrypted).toBe(true);
    expect(() => hwpParagraphs(locked)).toThrow(/encrypted/);
  });
  it("reads every vendored sitting from its opening to its closing record", () => {
    for (const file of ["01", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "33", "34"]) {
      const lines = hwpBodyText(sitting(`${file}.hwp`))
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      expect(lines[0], file).toMatch(/^\((?:상오|하오) \d+시(?:\d+분)? 개의\)$/);
      expect(lines.at(-1), file).toMatch(/^\((?:상오|하오) \d+시(?:\d+분)? (?:산회|휴회)\)$/);
      expect(lines.join("\n"), file).not.toMatch(/[\u0000-\u0008\u000B-\u001F�-]/);
    }
  });
});

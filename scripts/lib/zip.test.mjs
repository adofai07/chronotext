// Tests for scripts/lib/zip.mjs, on ZIPs built here: stored and deflated entries, folders, and the
// damaged or unsupported archives readZip refuses.

import { deflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { readZip } from "./zip.mjs";

/**
 * A ZIP of `entries` ([name, Buffer | string, options?]), each deflated (method 8) unless its options say
 * `method: 0` (stored) or another method number; `size` overrides the size the central directory records.
 * A name ending in "/" is a folder entry with no data.
 */
function zipOf(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, content = "", { method = 8, size } = {}] of entries) {
    const data = Buffer.from(content);
    const packed = method === 8 ? deflateRawSync(data) : data;
    const nameBytes = Buffer.from(name, "latin1");
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(method, 10);
    central.writeUInt32LE(packed.length, 20);
    central.writeUInt32LE(size ?? data.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, nameBytes, packed);
    centrals.push(central, nameBytes);
    offset += local.length + nameBytes.length + packed.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

describe("readZip", () => {
  it("reads stored and deflated entries by their base name, skipping folders", () => {
    const text = "吾輩は猫である。".repeat(50);
    const entries = readZip(zipOf([["wagahaiwa_nekodearu/", ""], ["wagahaiwa_nekodearu/neko.txt", text], ["fig01.png", Buffer.from([0x89, 0x50, 0x4e, 0x47]), { method: 0 }]]));
    expect([...entries.keys()]).toEqual(["neko.txt", "fig01.png"]);
    expect(entries.get("neko.txt").toString("utf8")).toBe(text);
    expect([...entries.get("fig01.png")]).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });
  it("takes the last segment of a Windows path", () => {
    expect([...readZip(zipOf([["folder\\sub\\a.txt", "a"]])).keys()]).toEqual(["a.txt"]);
  });
  it("finds the end of the central directory behind an archive comment", () => {
    const zip = zipOf([["a.txt", "a"]]);
    zip.writeUInt16LE(7, zip.length - 2);
    expect(readZip(Buffer.concat([zip, Buffer.from("comment")])).get("a.txt").toString()).toBe("a");
  });
  it("rejects a file that is not a ZIP, an unknown method and a wrong size", () => {
    expect(() => readZip(Buffer.from("not a zip at all, but long enough to search"))).toThrow(/not a ZIP/);
    expect(() => readZip(zipOf([["a.txt", "abc", { method: 12 }]]))).toThrow(/a\.txt uses compression method 12/);
    expect(() => readZip(zipOf([["a.txt", "abc", { size: 4 }]]))).toThrow(/a\.txt inflated to 3 bytes, expected 4/);
  });
});

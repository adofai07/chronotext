// Reading ZIP archives with no dependency, for the sources that ship as ZIPs: the NIKH XML volumes
// (scripts/works/lzh/_hdb-xml.mjs) and the 青空文庫 texts (scripts/works/ja/_aozora.mjs).
//
// - readZip(bytes) → Map(basename → Buffer): the stored and deflated entries of a ZIP

import { inflateRawSync } from "node:zlib";

/**
 * The entries of a ZIP file, by the last segment of their name. Names are read as Latin-1, since
 * archives name their folders in whatever encoding the packer used (data.go.kr's in CP949, which
 * Node cannot decode); the file names the work modules look up are ASCII. Reads the central
 * directory, so data descriptors and odd local headers do not matter. Throws on a method other than
 * stored (0) or deflated (8) and on a size mismatch.
 */
export function readZip(bytes) {
  const buffer = Buffer.from(bytes);
  let end = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 22 - 0xffff); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("readZip: no end of central directory (not a ZIP file)");
  const count = buffer.readUInt16LE(end + 10);
  let at = buffer.readUInt32LE(end + 16);
  const entries = new Map();
  for (let n = 0; n < count; n++) {
    if (buffer.readUInt32LE(at) !== 0x02014b50) throw new Error(`readZip: bad central directory entry ${n}`);
    const method = buffer.readUInt16LE(at + 10);
    const compressed = buffer.readUInt32LE(at + 20);
    const size = buffer.readUInt32LE(at + 24);
    const nameLength = buffer.readUInt16LE(at + 28);
    const extraLength = buffer.readUInt16LE(at + 30);
    const commentLength = buffer.readUInt16LE(at + 32);
    const local = buffer.readUInt32LE(at + 42);
    const name = buffer.subarray(at + 46, at + 46 + nameLength).toString("latin1");
    at += 46 + nameLength + extraLength + commentLength;
    if (name.endsWith("/")) continue;
    if (buffer.readUInt32LE(local) !== 0x04034b50) throw new Error(`readZip: bad local header for ${name}`);
    const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
    const raw = buffer.subarray(start, start + compressed);
    let data;
    if (method === 0) data = Buffer.from(raw);
    else if (method === 8) data = inflateRawSync(raw);
    else throw new Error(`readZip: ${name} uses compression method ${method}`);
    if (data.length !== size) throw new Error(`readZip: ${name} inflated to ${data.length} bytes, expected ${size}`);
    entries.set(name.split(/[\\/]/).at(-1), data);
  }
  return entries;
}

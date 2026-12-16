/**
 * Puzzle codes identify a round exactly, for bug reports and replays, without giving the answer away:
 *
 *   CT2.<workId>.<ABCD-EFGH-…>
 *
 * The work id stays readable. Everything else — the book's passage count (guarding against codes
 * from a different build of the data) and the dealt passages in slot order — is packed into bytes,
 * protected with a checksum, scrambled with a keystream derived from a random salt, and written in
 * Crockford base-32. Nothing in the visible code reveals which passage comes first, and the salt
 * makes every copy of the same deal look different.
 *
 * This is obfuscation, not cryptography: it stops the order being read off (or sorted out of) the
 * code, which is all a puzzle code needs.
 */
export interface PuzzleSpec {
  workId: string;
  passageCount: number;
  /** Passage orderIndexes in the order they were dealt into slots 01, 02, … */
  dealt: number[];
}

/** Why a puzzle code was refused, so the interface can say it in the player's language. */
export type PuzzleCodeProblem = "damaged" | "not-a-code" | "card-count" | "other-work" | "other-data" | "unknown-work";

export class PuzzleCodeError extends Error {
  constructor(
    message: string,
    readonly problem: PuzzleCodeProblem = "damaged",
  ) {
    super(message);
  }
}

const PREFIX = "CT2";
const FORMAT_VERSION = 1;
const SALT_BYTES = 3;
const MIN_CARDS = 2;
const MAX_CARDS = 6;
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // Crockford base-32 (no I, L, O, U)

// ── Bytes ─────────────────────────────────────────────────────────────────────

function writeVarint(out: number[], value: number): void {
  let v = value;
  while (v >= 0x80) {
    out.push((v & 0x7f) | 0x80);
    v = Math.floor(v / 0x80);
  }
  out.push(v);
}

function readVarint(bytes: number[], cursor: { at: number }): number {
  let value = 0;
  let scale = 1;
  for (let i = 0; i < 5; i++) {
    const byte = bytes[cursor.at++];
    if (byte === undefined) throw new PuzzleCodeError("This puzzle code is damaged");
    value += (byte & 0x7f) * scale;
    if (byte < 0x80) return value;
    scale *= 0x80;
  }
  throw new PuzzleCodeError("This puzzle code is damaged");
}

/** 16-bit FNV-1a style checksum over the work id and payload. */
function checksum(workId: string, bytes: number[]): number {
  let hash = 0x811c9dc5;
  for (const byte of [...new TextEncoder().encode(workId), ...bytes]) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return (hash ^ (hash >>> 16)) & 0xffff;
}

/** Keystream bytes from a salt + work id (mulberry32). */
function keystream(salt: number[], workId: string, length: number): number[] {
  let seed = checksum(workId, salt) * 0x10001 + (salt[0] << 16) + (salt[1] << 8) + salt[2];
  const out: number[] = [];
  for (let i = 0; i < length; i++) {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    out.push(((t ^ (t >>> 14)) >>> 0) & 0xff);
  }
  return out;
}

// ── Base-32 ───────────────────────────────────────────────────────────────────

function toBase32(bytes: number[]): string {
  let bits = 0;
  let buffer = 0;
  let out = "";
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(buffer >>> (bits - 5)) & 31];
      bits -= 5;
    }
    buffer &= (1 << bits) - 1;
  }
  if (bits > 0) out += ALPHABET[(buffer << (5 - bits)) & 31];
  return out.match(/.{1,4}/g)!.join("-");
}

function fromBase32(text: string): number[] {
  const clean = text
    .toUpperCase()
    .replace(/-/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
  let bits = 0;
  let buffer = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const value = ALPHABET.indexOf(ch);
    if (value < 0) throw new PuzzleCodeError("This puzzle code is damaged");
    buffer = (buffer << 5) | value;
    bits += 5;
    if (bits >= 8) {
      out.push((buffer >>> (bits - 8)) & 0xff);
      bits -= 8;
      buffer &= (1 << bits) - 1;
    }
  }
  return out;
}

// ── Public API ────────────────────────────────────────────────────────────────

/** Encodes a deal. `random` supplies the salt (injectable for deterministic tests). */
export function encodePuzzle({ workId, passageCount, dealt }: PuzzleSpec, random: () => number = Math.random): string {
  const payload: number[] = [FORMAT_VERSION];
  writeVarint(payload, passageCount);
  payload.push(dealt.length);
  for (const index of dealt) writeVarint(payload, index);
  const sum = checksum(workId, payload);
  payload.push(sum >> 8, sum & 0xff);

  const salt = Array.from({ length: SALT_BYTES }, () => Math.floor(random() * 256) & 0xff);
  const key = keystream(salt, workId, payload.length);
  const scrambled = payload.map((byte, i) => byte ^ key[i]);
  return [PREFIX, workId, toBase32([...salt, ...scrambled])].join(".");
}

export function decodePuzzle(code: string): PuzzleSpec {
  const parts = code.trim().split(".");
  if (parts.length !== 3 || parts[0].toUpperCase() !== PREFIX) {
    throw new PuzzleCodeError(`Not a CHRONO // TEXT puzzle code (expected ${PREFIX}.…)`, "not-a-code");
  }
  const [, workId, body] = parts;
  if (!/^[a-z0-9-]+$/.test(workId)) throw new PuzzleCodeError("This puzzle code is damaged");

  const bytes = fromBase32(body);
  if (bytes.length < SALT_BYTES + 6) throw new PuzzleCodeError("This puzzle code is damaged");
  const salt = bytes.slice(0, SALT_BYTES);
  const scrambled = bytes.slice(SALT_BYTES);
  const key = keystream(salt, workId, scrambled.length);
  const payload = scrambled.map((byte, i) => byte ^ key[i]);

  const sum = (payload[payload.length - 2] << 8) | payload[payload.length - 1];
  const data = payload.slice(0, -2);
  if (checksum(workId, data) !== sum || data[0] !== FORMAT_VERSION) {
    throw new PuzzleCodeError("This puzzle code is damaged or mistyped");
  }

  const cursor = { at: 1 };
  const passageCount = readVarint(data, cursor);
  const cards = data[cursor.at++];
  if (cards === undefined || cards < MIN_CARDS || cards > MAX_CARDS) {
    throw new PuzzleCodeError(`A puzzle needs ${MIN_CARDS}–${MAX_CARDS} passages`, "card-count");
  }
  const dealt = Array.from({ length: cards }, () => readVarint(data, cursor));
  if (cursor.at !== data.length || new Set(dealt).size !== dealt.length || dealt.some((i) => i >= passageCount)) {
    throw new PuzzleCodeError("This puzzle code is damaged");
  }
  return { workId, passageCount, dealt };
}

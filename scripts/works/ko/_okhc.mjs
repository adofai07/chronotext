// OKHC (Open Korean Historical Corpus) mirror of the Korea Copyright Commission's 공유마당 texts, for
// the Korean work modules (a helper, not a work: the name starts with "_").
//
// The pinned gongu.jsonl is 255 MB, one JSON record per line. Builds never download it: each record a
// work needs has its exact byte range below, fetched with a Range request and cached on its own under
// .cache/web/ko/okhc/. If the full file is in the cache (.cache/web/ko/okhc-gongu-2d16d39c.jsonl), the
// ranges are read from it directly. gongu.copyright.or.kr itself is never fetched (it answers 403).
// The dataset is a CC BY-NC compilation of public-domain (만료) texts; works take only the texts.

import { createHash } from "node:crypto";
import { closeSync, existsSync, openSync, readFileSync, readSync, statSync } from "node:fs";
import { cachePath, fetchRange, isCached } from "./_http.mjs";

export const OKHC_REVISION = "2d16d39c774ef788069d63223d07e31e038c05df";
export const OKHC_URL = `https://huggingface.co/datasets/seyoungsong/Open-Korean-Historical-Corpus/resolve/${OKHC_REVISION}/gongu.jsonl`;
export const OKHC_SIZE = 254_638_515;
export const OKHC_SHA256 = "b689360119c1fc68c2dbcfdabc27589997e2a54a988051739c1644634db1785c";
/** Cache name of the full file, if someone has put it there (optional; builds never download it). */
export const OKHC_FULL_NAME = "ko/okhc-gongu-2d16d39c.jsonl";

/**
 * gongu id → [start, end]: the inclusive byte range of the record's JSONL line, trailing "\n"
 * included, in the pinned file. Measured from the sha256-verified file.
 */
export const OKHC_RANGES = {
  // 현진건 단편선 (hyeon-jin-geon-stories): text base, aligned to the Wikisource twins
  9002091: [112903195, 112998420], // 희생화 · 현진건 · 1920
  9002092: [112998421, 113068179], // 빈처(貧妻) · 현진건 · 1921
  9002093: [113068180, 113308142], // 타락자(墮落者) · 현진건 · 1922
  9002094: [113308143, 113360075], // 운수 좋은 날 · 현진건 · 1924
  9002095: [113360076, 113394197], // 불 · 현진건 · 1925
  9002097: [113394198, 113444147], // 할머니의 죽음 · 현진건 · 1923
  9002099: [113869761, 113927533], // 까막잡기 · 현진건 · 1924
  9002100: [113927534, 113955633], // B사감과 러브레터 · 현진건 · 1925
  9002101: [113955634, 113995619], // 사립 정신병원장 · 현진건 · 1926
  9002106: [117198270, 117243529], // 그리운 흘긴 눈 · 현진건 · 1924
  9002107: [117243530, 117257548], // 피아노 · 현진건 · 1922
  9002112: [117539276, 117552133], // 우편국에서 · 현진건 · 1923
  9002113: [117552134, 117594599], // 발[염] · 현진건 · 1924
  9002117: [117630656, 117658648], // 고향 · 현진건 · 1926
  9002120: [117775366, 117828250], // 신문지와 철창 · 현진건 · 1929
  9002122: [118033578, 118096497], // 정조와 약가 · 현진건 · 1929
  9002124: [118096498, 118120041], // 서투른 도적 · 현진건 · 1931
  9002128: [118160924, 118172676], // 동정 · 현진건 · 1926
  // 김유정 단편선 (kim-yu-jeong-stories): text base, aligned to the Wikisource twins
  9000404: [73582981, 73639848], // 봄·봄 · 김유정 · 1935
  9000408: [73738957, 73878467], // 생의 반려 (生의 伴侶 ) · 김유정 · 1936
  9000409: [73878468, 73936768], // 소낙비 · 김유정 · 1935
  9000410: [73936769, 74013516], // 솟 · 김유정
  9000412: [74013517, 74030837], // 심청 · 김유정 · 1936
  9000413: [74030838, 74082997], // 아내 · 김유정 · 1935
  9000415: [74082998, 74144088], // 야앵(夜櫻) · 김유정 · 1936
  9000416: [74144089, 74160823], // 연기 · 김유정 · 1937
  9000418: [74160824, 74179219], // 이런음악회(音樂會) · 김유정 · 1936
  9000420: [74221208, 74264631], // 정조(貞操) · 김유정 · 1936
  // 이효석 단편선 (yi-hyo-seok-stories): 수난
  9001199: [88776304, 88834902], // 수난 · 이효석 · 1934
  // 이상 소설선 (yi-sang-fiction): optional patches
  9000976: [84212748, 84273404], // 휴업과 사정 · 이상 · 1931
  9000978: [84330649, 84370580], // 지팽이 역사(轢死) · 이상 · 1934
  // 강경애 소설선 (kang-kyeong-ae-fiction): errata lookups (어둠, 인간문제, …); 그 여자, 축구전 and
  // 지하촌 have no independent record
  9000002: [61022108, 61058715], // 동정 · 강경애 · 1934
  9000003: [61058716, 61099774], // 마약 · 강경애 · 1937
  9000004: [61099775, 61143283], // 모자 · 강경애 · 1935
  9000005: [61143284, 61212522], // 번뇌 · 강경애 · 1935
  9000006: [61212523, 61276313], // 부자 · 강경애 · 1932
  9000007: [61276314, 61335203], // 산남 · 강경애 · 1936
  9000008: [61335204, 61541978], // 소금 · 강경애 · 1934
  9000009: [61541979, 61618404], // 어둠 · 강경애 · 1937
  9000010: [61618405, 62032612], // 어머니와딸 · 강경애 · 1931
  9000011: [62032613, 62073209], // 원고료 이백원 · 강경애 · 1935
  9000012: [62073210, 62082398], // 월사금 · 강경애 · 1933
  9000013: [62082399, 62120527], // 유무 · 강경애 · 1934
  9000014: [62120528, 63267299], // 인간문제 · 강경애 · 1934
  9000016: [63267300, 63297845], // 채전 · 강경애 · 1933
  9000017: [63297846, 63353648], // 파금 · 강경애 · 1931
  9000018: [63353649, 63388370], // 해고 · 강경애 · 1935
  // Offline errata lookups: 상록수 (sangnoksu), 마의태자 (maui-taeja)
  9000609: [79200577, 80423494], // 상록수 · 심훈 · 1935
  9031992: [195118491, 197002906], // 마의 태자 · 이광수 · 1926
};

/** 9002094, "9002094" or "gongu:9002094" → 9002094. */
export function okhcNumber(id) {
  const n = Number(String(id).replace(/^gongu:/, ""));
  if (!Number.isInteger(n) || n <= 0) throw new Error(`OKHC: bad id ${JSON.stringify(id)}`);
  return n;
}

/** Cache name of one record's range. The range is in the name, so a corrected table refetches. */
export const okhcSliceName = (id) => {
  const n = okhcNumber(id);
  const range = OKHC_RANGES[n];
  if (!range) throw new Error(`OKHC: gongu:${n} is not in OKHC_RANGES`);
  return `ko/okhc/${n}-${range[0]}-${range[1]}.jsonl`;
};

/** content.body with CRLF and stray CR normalised and the BOM stripped. */
export const normalizeBody = (body) => String(body ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "").replace(/﻿/g, "");

/** One parsed JSONL line → the record shape okhcRecords returns. */
export function parseRecord(line) {
  const o = JSON.parse(typeof line === "string" ? line : line.toString("utf8"));
  return {
    id: o.id,
    n: okhcNumber(o.id),
    title: o.content?.title ?? null,
    author: o.metadata?.author ?? null,
    year: o.year ?? null,
    text: String(o.text ?? "").replace(/﻿/g, ""),
    body: normalizeBody(o.content?.body ?? o.text),
    metadata: o.metadata ?? {},
    url: o.url ?? null,
  };
}

function readBytes(file, start, end) {
  const fd = openSync(file, "r");
  try {
    const buffer = Buffer.alloc(end - start + 1);
    const read = readSync(fd, buffer, 0, buffer.length, start);
    return buffer.subarray(0, read);
  } finally {
    closeSync(fd);
  }
}

/** The full file's path when it is in the cache with the pinned size, else null. */
export function okhcFullFile(cacheDir) {
  const file = cachePath(OKHC_FULL_NAME, cacheDir);
  return existsSync(file) && statSync(file).size === OKHC_SIZE ? file : null;
}

function checkSlice(bytes, n, [start, end]) {
  if (bytes.length !== end - start + 1 || bytes[bytes.length - 1] !== 0x0a) {
    throw new Error(`OKHC gongu:${n}: bytes ${start}-${end} are not one whole line (${bytes.length} bytes)`);
  }
  let record;
  try {
    record = parseRecord(bytes.subarray(0, bytes.length - 1));
  } catch (error) {
    throw new Error(`OKHC gongu:${n}: bytes ${start}-${end} do not parse (${error.message})`);
  }
  if (record.n !== n) throw new Error(`OKHC gongu:${n}: bytes ${start}-${end} hold ${record.id}`);
  return record;
}

/**
 * Records by id: okhcRecords(helpers, [9002094, "gongu:9000404", …]) → Map(id as given →
 * { id: "gongu:n", n, title, author, year, text, body, metadata, url }), in the order given.
 * `body` (content.body, CRLF → LF, BOM stripped) keeps the paragraph-leading spaces that `text`
 * drops: use it when paragraphs matter. Each id must be in OKHC_RANGES; every requested id is
 * verified to have parsed (whole line, its own id), or this throws. Reads the full file when it is
 * cached, else each record's cached slice, else fetches the slice with helpers.fetchBytes (Range).
 */
export async function okhcRecords(helpers, ids, { cacheDir } = {}) {
  const full = okhcFullFile(cacheDir);
  const records = new Map();
  for (const id of ids) {
    const n = okhcNumber(id);
    const range = OKHC_RANGES[n];
    if (!range) {
      throw new Error(`OKHC: gongu:${n} has no byte range in scripts/works/ko/_okhc.mjs OKHC_RANGES (find it with okhcLocate on the full file)`);
    }
    const slice = okhcSliceName(n);
    const bytes = full
      ? readBytes(full, range[0], range[1])
      : isCached(slice, helpers, cacheDir)
        ? readFileSync(cachePath(slice, cacheDir))
        : await fetchRange(helpers, OKHC_URL, slice, range[0], range[1], { cacheDir });
    records.set(id, checkSlice(bytes, n, range));
  }
  for (const id of ids) if (!records.get(id)?.body) throw new Error(`OKHC: gongu:${okhcNumber(id)} has no text`);
  return records;
}

/** One record: okhcRecord(helpers, 9002094) → the same shape as okhcRecords' values. */
export const okhcRecord = async (helpers, id) => (await okhcRecords(helpers, [id])).get(id);

/**
 * Development tool (not for builds): walks a full gongu.jsonl and returns
 * [{ n, id, start, end, record }] for each record `match(record)` accepts, with the byte range to add
 * to OKHC_RANGES. `match` gets the parsed record (see parseRecord).
 */
export function okhcScan(file, match) {
  const found = [];
  const fd = openSync(file, "r");
  try {
    const CHUNK = 1 << 24;
    let position = 0;
    let carry = Buffer.alloc(0);
    for (;;) {
      const chunk = Buffer.alloc(CHUNK);
      const read = readSync(fd, chunk, 0, CHUNK, position);
      if (read === 0) break;
      const data = Buffer.concat([carry, chunk.subarray(0, read)]);
      const base = position - carry.length;
      let from = 0;
      for (let nl = data.indexOf(10, from); nl >= 0; nl = data.indexOf(10, from)) {
        const record = parseRecord(data.subarray(from, nl));
        if (match(record)) found.push({ n: record.n, id: record.id, start: base + from, end: base + nl, record });
        from = nl + 1;
      }
      carry = Buffer.from(data.subarray(from));
      position += read;
    }
  } finally {
    closeSync(fd);
  }
  return found;
}

/** Development tool: byte ranges of the given ids in a full gongu.jsonl → { n: [start, end] }. */
export function okhcLocate(file, ids) {
  const wanted = new Set(ids.map(okhcNumber));
  return Object.fromEntries(okhcScan(file, (r) => wanted.has(r.n)).map((hit) => [hit.n, [hit.start, hit.end]]));
}

/** Development tool: size and sha256 of a full gongu.jsonl, checked against the pinned values. */
export function okhcVerifyFile(file) {
  const hash = createHash("sha256");
  const fd = openSync(file, "r");
  let size = 0;
  try {
    const chunk = Buffer.alloc(1 << 24);
    for (let read; (read = readSync(fd, chunk, 0, chunk.length, size)) > 0; size += read) hash.update(chunk.subarray(0, read));
  } finally {
    closeSync(fd);
  }
  const sha256 = hash.digest("hex");
  return { size, sha256, ok: size === OKHC_SIZE && sha256 === OKHC_SHA256 };
}

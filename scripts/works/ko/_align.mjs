// Alignment and wrap repair for the Korean work modules (a helper, not a work: the name starts with "_").
//
// respaceFromTwin(base, twin): the wording comes from `base` (an OKHC record body, hard-wrapped, with
// word spaces lost at the wraps), the spaces and paragraph breaks from `twin` (the same story on
// Wikisource). rejoinWraps(lines, vocab) decides hard wraps where no twin covers the text.

import { BREAK, isHangul, isHanja } from "./_ko-text.mjs";

/** Gap kinds between two non-blank characters. */
export const GAP = { NONE: 0, SPACE: 1, LINE: 2, PARA: 3, BREAK: 4, WRAP: 5 };
const { NONE, SPACE, LINE, PARA, WRAP } = GAP;
const BREAK_GAP = GAP.BREAK;

// ── Wrap decisions ───────────────────────────────────────────────────────────

/** A token without the punctuation around it (for vocabulary lookups). */
export const coreToken = (token) => String(token).replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

/**
 * Token counts for rejoinWraps: buildVocab(textOrParagraphs, …) → Map(token → count). Tokens are
 * whitespace-separated words without surrounding punctuation; BREAK markers are skipped.
 */
export function buildVocab(...sources) {
  const vocab = new Map();
  for (const source of sources.flat(Infinity)) {
    if (source instanceof Map) {
      for (const [token, count] of source) vocab.set(token, (vocab.get(token) ?? 0) + count);
      continue;
    }
    for (const token of String(source ?? "").split(/\s+/)) {
      if (!token || token.includes("\u001E")) continue;
      const core = coreToken(token);
      if (core) vocab.set(core, (vocab.get(core) ?? 0) + 1);
    }
  }
  return vocab;
}

// Particles and endings that make up a whole wrapped-over fragment ('대답\n이 늘', '우는 것\n이다').
const PARTICLES = new Set(
  "은 는 이 가 을 를 의 에 에서 으로 로 와 과 도 만 까지 부터 처럼 보다 께 께서 에게 한테 다 요 며 고 니 서 지 게 기 음 이다 이요 이고 이며 이니 이나 이라 이란 나 랑 이랑 에도 에는 에서는 으로는 로는 조차 마저 밖에 뿐 대로 들 들이 들은 들을 들의 들도 데 지만 면서".split(" "),
);
const PARTICLE_START = /^[은는이가을를의에와과도만께다요며고니서지게기음로]/;
// Syllables that only continue a word: past/future infixes and formal endings.
const NEVER_INITIAL = /^[었았였겠습읍]/;
// Syllables that usually end a word (endings and particles).
const WORD_FINAL = /[다고며서니면지게는은을를의에가도와과로요나라자듯이써히리]$/;

/**
 * Whether a hard wrap between two lines was a word space: returns " " or "". In order: punctuation
 * that ends a phrase on the left (, . ! ? … 』 」 ” ) and the like) or an opening quote on the right
 * means a space; then the vocabulary (when given) decides: join when the joined word occurs and a
 * half does not, space when both halves occur and the joined word does not; then a right fragment
 * that is a particle or ending, or starts with 었/았/였/겠/습/읍, joins; a one-syllable left fragment
 * joins; a left word ending in a typical ending followed by a word of two or more syllables gets a
 * space; anything else joins (most wraps in these texts fall inside words).
 */
export function wrapDecision(left, right, vocab) {
  const l = String(left).trimEnd();
  const r = String(right).trimStart();
  if (!l || !r) return " ";
  const lc = l.at(-1);
  const rc = r[0];
  if (/[,.!?…』」”’"')\]〉》:;~]/.test(lc)) return " ";
  if (/[『「“‘〈《]/.test(rc)) return " ";
  if (/\d/.test(lc) && /\d/.test(rc)) return "";
  if (isHanja(lc) && isHanja(rc)) return "";
  if (isHangul(lc) && rc === "(") return "";
  if (!isHangul(lc) || !isHangul(rc)) return " ";
  const L = coreToken(l.split(/\s+/).at(-1));
  const R = coreToken(r.split(/\s+/)[0]);
  if (vocab && L && R) {
    const joined = vocab.get(L + R) ?? 0;
    const lCount = vocab.get(L) ?? 0;
    const rCount = vocab.get(R) ?? 0;
    if (joined > 0 && (lCount === 0 || rCount === 0)) return "";
    if (joined === 0 && lCount > 0 && rCount > 0) return " ";
    if (joined > 0) return joined >= Math.min(lCount, rCount) ? "" : " ";
  }
  if (PARTICLES.has(R) || (R.length <= 2 && PARTICLE_START.test(R)) || NEVER_INITIAL.test(R)) return "";
  if (L.length === 1) return "";
  if (WORD_FINAL.test(L) && R.length >= 2) return " ";
  return "";
}

/**
 * Joins the hard-wrapped lines of one paragraph, deciding each wrap with wrapDecision. A line that
 * ends (or the next that starts) with a blank in the source was wrapped at a space. → string.
 */
export function rejoinWraps(lines, vocab) {
  let out = "";
  lines.forEach((line, i) => {
    const text = String(line).trim();
    if (!text) return;
    if (!out) {
      out = text;
      return;
    }
    const previous = String(lines[i - 1]);
    const sep = /\s$/.test(previous) || /^\s/.test(String(line)) ? " " : wrapDecision(out, text, vocab);
    out += sep + text;
  });
  return out;
}

// ── Character streams ────────────────────────────────────────────────────────

const FOLD = new Map();
for (const c of "“”\"「」『』‘’'＂") FOLD.set(c, '"');
for (const c of "〈《<‹«") FOLD.set(c, "<");
for (const c of "〉》>›»") FOLD.set(c, ">");
for (const c of "―—–-─‐") FOLD.set(c, "-");
for (const c of "·ㆍ・•") FOLD.set(c, "·");
for (const c of "×✕") FOLD.set(c, "x");
/** One code unit → its form for matching (quote styles, dashes, middle dots and full-width ASCII fold together). */
export function foldChar(c) {
  const f = FOLD.get(c);
  if (f) return f;
  const code = c.charCodeAt(0);
  return code >= 0xff01 && code <= 0xff5e ? String.fromCharCode(code - 0xfee0) : c;
}

const BLANK = /[ \t 　]/;

/** Twin text (string with blank-line paragraphs, or paragraph array with BREAK) → chars and gaps. */
function twinStream(twin) {
  const paras = Array.isArray(twin) ? twin : String(twin).replace(/\r\n?/g, "\n").split(/\n[ \t]*\n/);
  const chars = [];
  const gaps = [];
  let pending = NONE;
  for (const para of paras) {
    if (String(para).trim() === BREAK) {
      pending = BREAK_GAP;
      continue;
    }
    const text = String(para).normalize("NFC").trim();
    if (!text) continue;
    if (chars.length) pending = Math.max(pending, PARA);
    // Code units, not code points: the streams are compared as strings, index for index.
    for (let p = 0; p < text.length; p++) {
      const c = text[p];
      if (c === "\n") pending = Math.max(pending, LINE);
      else if (BLANK.test(c)) pending = Math.max(pending, SPACE);
      else {
        if (chars.length) gaps[chars.length - 1] = Math.max(gaps[chars.length - 1], pending);
        chars.push(c);
        gaps.push(NONE);
        pending = NONE;
      }
    }
  }
  return { chars, gaps };
}

/**
 * The wrap width of a hard-wrapped text: the most common length (±1) of the lines that are followed
 * by a continuation line (non-blank, not indented). Infinity when fewer than 5 lines are wrapped
 * (one paragraph per line).
 */
export function wrapWidth(lines) {
  const counts = new Map();
  let wrapped = 0;
  lines.forEach((line, i) => {
    const next = lines[i + 1];
    const n = line.trim().length;
    if (n < 10 || next === undefined || !next.trim() || BLANK.test(next[0])) return;
    counts.set(n, (counts.get(n) ?? 0) + 1);
    wrapped++;
  });
  if (wrapped < 5) return Infinity;
  let best = 0;
  let width = 40;
  for (const n of counts.keys()) {
    const score = (counts.get(n - 1) ?? 0) + counts.get(n) + (counts.get(n + 1) ?? 0);
    if (score > best || (score === best && n > width)) {
      best = score;
      width = n;
    }
  }
  return width;
}

/**
 * Base text (an OKHC body: hard-wrapped lines, paragraph lines starting with a blank) → chars,
 * gaps (NONE/SPACE/WRAP/PARA), whether each PARA is "strong" (blank line or indented next line),
 * and for each line-end gap the line it closes.
 */
function baseStream(base, shortLine) {
  const lines = String(base).normalize("NFC").replace(/\r\n?/g, "\n").split("\n");
  const width = wrapWidth(lines);
  const short = shortLine ?? Math.round(width * 0.87);
  const chars = [];
  const gaps = [];
  const strong = [];
  const lineOf = [];
  let pending = NONE;
  let pendingStrong = false;
  let pendingLine = -1;
  lines.forEach((line, index) => {
    const text = line.trim();
    // A blank line or an indented line marks a paragraph (PARA outranks a WRAP here).
    if (!text || (chars.length && BLANK.test(line[0]))) {
      pending = PARA;
      pendingStrong = true;
      if (!text) return;
    }
    for (let p = 0; p < text.length; p++) {
      const c = text[p];
      if (BLANK.test(c)) {
        pending = Math.max(pending, SPACE);
        continue;
      }
      if (chars.length) {
        const last = chars.length - 1;
        gaps[last] = pending;
        strong[last] = pendingStrong;
        lineOf[last] = pendingLine;
      }
      chars.push(c);
      gaps.push(NONE);
      strong.push(false);
      lineOf.push(-1);
      pending = NONE;
      pendingStrong = false;
      pendingLine = -1;
    }
    // A short line, or one far longer than the wrap width (an unwrapped paragraph), ends a paragraph.
    pending = text.length < short || text.length > width + 6 ? PARA : WRAP;
    pendingLine = index;
  });
  return { chars, gaps, strong, lineOf, lines, width, short };
}

// ── Alignment ────────────────────────────────────────────────────────────────

/** Anchors: k-character shingles occurring exactly once in a[a0,a1) and once in b[b0,b1). */
function uniqueAnchors(a, a0, a1, b, b0, b1, k) {
  const index = (s, from, to) => {
    const map = new Map();
    for (let i = from; i + k <= to; i++) {
      const key = s.slice(i, i + k);
      map.set(key, map.has(key) ? -1 : i);
    }
    return map;
  };
  const inA = index(a, a0, a1);
  const inB = index(b, b0, b1);
  const anchors = [];
  for (const [key, pa] of inA) {
    const pb = inB.get(key);
    if (pa >= 0 && pb !== undefined && pb >= 0) anchors.push([pa, pb]);
  }
  return anchors.sort((x, y) => x[0] - y[0]);
}

/** Longest chain of anchors increasing in both coordinates (patience LIS on b). */
function longestChain(anchors) {
  const tails = [];
  const prev = new Int32Array(anchors.length).fill(-1);
  for (let i = 0; i < anchors.length; i++) {
    const pb = anchors[i][1];
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (anchors[tails[mid]][1] < pb) lo = mid + 1;
      else hi = mid;
    }
    if (lo > 0) prev[i] = tails[lo - 1];
    tails[lo] = i;
  }
  const chain = [];
  for (let i = tails.at(-1) ?? -1; i >= 0; i = prev[i]) chain.push(anchors[i]);
  return chain.reverse();
}

const MAX_DP = 4_000_000;

/** LCS of a[a0,a1) and b[b0,b1) by dynamic programming, written into ma. */
function lcs(a, a0, a1, b, b0, b1, ma) {
  const n = a1 - a0;
  const m = b1 - b0;
  const w = m + 1;
  const table = new Uint32Array((n + 1) * w);
  for (let i = 1; i <= n; i++) {
    const ai = a[a0 + i - 1];
    for (let j = 1; j <= m; j++) {
      table[i * w + j] = ai === b[b0 + j - 1] ? table[(i - 1) * w + j - 1] + 1 : Math.max(table[(i - 1) * w + j], table[i * w + j - 1]);
    }
  }
  for (let i = n, j = m; i > 0 && j > 0; ) {
    if (a[a0 + i - 1] === b[b0 + j - 1] && table[i * w + j] === table[(i - 1) * w + j - 1] + 1) {
      ma[a0 + i - 1] = b0 + j - 1;
      i--;
      j--;
    } else if (table[(i - 1) * w + j] >= table[i * w + j - 1]) i--;
    else j--;
  }
}

/** Aligns the box a[a0,a1) × b[b0,b1) (no matches inside yet). */
function solveBox(a, a0, a1, b, b0, b1, ma, k, depth) {
  while (a0 < a1 && b0 < b1 && a[a0] === b[b0]) ma[a0++] = b0++;
  while (a0 < a1 && b0 < b1 && a[a1 - 1] === b[b1 - 1]) ma[--a1] = --b1;
  if (a0 >= a1 || b0 >= b1) return;
  if ((a1 - a0) * (b1 - b0) <= MAX_DP) return lcs(a, a0, a1, b, b0, b1, ma);
  if (depth >= 3) return;
  const k2 = Math.max(4, k >> 1);
  const chain = longestChain(uniqueAnchors(a, a0, a1, b, b0, b1, k2));
  applyChain(chain, k2, ma, a0, b0, a1, b1);
  fillGaps(a, a0, a1, b, b0, b1, ma, k2, depth + 1);
}

function applyChain(chain, k, ma, a0, b0, a1, b1) {
  let lastA = a0 - 1;
  let lastB = b0 - 1;
  for (const [pa, pb] of chain) {
    for (let t = 0; t < k; t++) {
      const i = pa + t;
      const j = pb + t;
      if (i > lastA && j > lastB && i < a1 && j < b1) {
        ma[i] = j;
        lastA = i;
        lastB = j;
      }
    }
  }
}

/** Solves every unmatched box between the matches inside a[a0,a1) × b[b0,b1). */
function fillGaps(a, a0, a1, b, b0, b1, ma, k, depth) {
  const boxes = [];
  let pa = a0 - 1;
  let pb = b0 - 1;
  for (let i = a0; i < a1; i++) {
    if (ma[i] < 0) continue;
    if (i - pa > 1 && ma[i] - pb > 1) boxes.push([pa + 1, i, pb + 1, ma[i]]);
    pa = i;
    pb = ma[i];
  }
  if (a1 - pa > 1 && b1 - pb > 1) boxes.push([pa + 1, a1, pb + 1, b1]);
  for (const [x0, x1, y0, y1] of boxes) solveBox(a, x0, x1, b, y0, y1, ma, k, depth);
}

/** Drops matched runs shorter than `minRun` that are not hemmed in by matches (chance matches). */
function dropStrayRuns(ma, minRun = 3, slack = 3) {
  const runs = [];
  for (let i = 0; i < ma.length; i++) {
    if (ma[i] < 0) continue;
    const start = i;
    while (i + 1 < ma.length && ma[i + 1] === ma[i] + 1) i++;
    runs.push([start, i]);
  }
  runs.forEach(([s, e], r) => {
    if (e - s + 1 >= minRun) return;
    const before = runs[r - 1];
    const after = runs[r + 1];
    const tight =
      before && after && s - before[1] - 1 <= slack && ma[s] - ma[before[1]] - 1 <= slack && after[0] - e - 1 <= slack && ma[after[0]] - ma[e] - 1 <= slack;
    if (!tight) for (let i = s; i <= e; i++) ma[i] = -1;
  });
}

/**
 * Aligns two character arrays (already folded): unique k-shingle anchors, their longest consistent
 * chain, then LCS between anchors (recursing with shorter shingles in large gaps). Returns
 * Int32Array ma: for each a index, the matched b index or -1.
 */
export function alignChars(a, b, { k = 12 } = {}) {
  const A = Array.isArray(a) ? a.join("") : a;
  const B = Array.isArray(b) ? b.join("") : b;
  const ma = new Int32Array(A.length).fill(-1);
  applyChain(longestChain(uniqueAnchors(A, 0, A.length, B, 0, B.length, k)), k, ma, 0, 0, A.length, B.length);
  fillGaps(A, 0, A.length, B, 0, B.length, ma, k, 0);
  dropStrayRuns(ma);
  return ma;
}

// ── respaceFromTwin ──────────────────────────────────────────────────────────

/**
 * Re-spaces `base` (an OKHC body) from `twin` (the same text on Wikisource: a string with blank-line
 * paragraphs, or a paragraph array, BREAK allowed). Both are mapped to streams of non-blank
 * characters and aligned. For each gap between two base characters inside an aligned region the
 * twin's whitespace there wins: none, a space, a paragraph break, or a scene BREAK — which also
 * removes the base's spurious in-word spaces ('안 해는'). Where the twin lacks the text (or the
 * characters differ for more than a few), the base decides: its own spaces stay, a short line (under
 * the wrap width − 4, or `shortLine`), a blank line or an indented next line ends a paragraph, and
 * the other line ends are wraps resolved by wrapDecision with a vocabulary built from the twin (plus
 * `vocab`). Every non-blank character of the base is kept, in order.
 *
 * Returns { paragraphs, text (paragraphs joined by blank lines), alignedRatio, stats }. Throws when
 * alignedRatio (matched base characters / all base characters) is under `minRatio` (0.9), which
 * catches a wrong twin. Options: minRatio, shortLine, vocab, k (shingle length, 12), label (for
 * errors), baseParagraphs (also break where the base marks a paragraph by a blank line or an
 * indented line though the twin does not; default false).
 */
export function respaceFromTwin(base, twin, { minRatio = 0.9, shortLine, vocab, k = 12, label = "respaceFromTwin", baseParagraphs = false } = {}) {
  const B = baseStream(base, shortLine);
  const T = twinStream(twin);
  const n = B.chars.length;
  if (n === 0) throw new Error(`${label}: empty base`);
  const ma = alignChars(B.chars.map(foldChar).join(""), T.chars.map(foldChar).join(""), { k });
  const mb = new Int32Array(T.chars.length).fill(-1);
  let matched = 0;
  for (let i = 0; i < n; i++) {
    if (ma[i] >= 0) {
      mb[ma[i]] = i;
      matched++;
    }
  }
  const alignedRatio = matched / n;
  if (alignedRatio < minRatio) {
    throw new Error(`${label}: only ${(alignedRatio * 100).toFixed(1)}% of the base aligned with the twin (minimum ${(minRatio * 100).toFixed(0)}%): wrong twin?`);
  }
  // Length of the unmatched run each unmatched character belongs to.
  const runLengths = (m) => {
    const out = new Int32Array(m.length);
    for (let i = 0; i < m.length; ) {
      if (m[i] >= 0) {
        i++;
        continue;
      }
      let j = i;
      while (j < m.length && m[j] < 0) j++;
      out.fill(j - i, i, j);
      i = j;
    }
    return out;
  };
  const runA = runLengths(ma);
  const runB = runLengths(mb);
  const SUB = 8;
  // A changed word of the same length in both (안해/아내, 뒷덜미/뒷멀미) pairs up character by
  // character, so the twin's spacing applies inside it too.
  const pair = Int32Array.from(ma);
  for (let i = 0; i < n; ) {
    if (ma[i] >= 0) {
      i++;
      continue;
    }
    let e = i;
    while (e < n && ma[e] < 0) e++;
    const from = i > 0 ? ma[i - 1] + 1 : 0;
    const to = e < n ? ma[e] : T.chars.length;
    if (e - i <= SUB && to - from === e - i) for (let k = 0; k < e - i; k++) pair[i + k] = from + k;
    i = e;
  }
  const wordVocab = buildVocab(Array.isArray(twin) ? twin : [twin], vocab ? [vocab] : []);
  const stats = { baseChars: n, matched, twinChars: T.chars.length, fromTwin: 0, fromBase: 0, paragraphsOnlyInBase: 0, paragraphsOnlyInTwin: 0, width: B.width };

  const local = (i) => {
    const g = B.gaps[i];
    if (g !== WRAP) return g;
    const line = B.lineOf[i];
    return wrapDecision(B.lines[line], B.lines[line + 1] ?? "", wordVocab) === " " ? SPACE : NONE;
  };
  const twinGap = (from, to) => {
    let g = NONE;
    for (let j = from; j < to; j++) g = Math.max(g, T.gaps[j]);
    return g;
  };

  const paragraphs = [];
  let current = "";
  const close = () => {
    if (current.trim()) paragraphs.push(current.trim());
    current = "";
  };
  for (let i = 0; i < n; i++) {
    current += B.chars[i];
    if (i === n - 1) break;
    const x = pair[i];
    const y = pair[i + 1];
    let g;
    if (x >= 0 && y >= 0 && y > x) g = twinGap(x, y);
    else if (x >= 0 && y < 0 && x + 1 < mb.length && mb[x + 1] < 0 && runA[i + 1] <= SUB && runB[x + 1] <= SUB) g = T.gaps[x];
    else if (x < 0 && y > 0 && mb[y - 1] < 0 && runA[i] <= SUB && runB[y - 1] <= SUB) g = T.gaps[y - 1];
    if (g === undefined) {
      g = local(i);
      stats.fromBase++;
    } else {
      stats.fromTwin++;
      const strongBase = B.gaps[i] === PARA && B.strong[i];
      if (strongBase && g < PARA) {
        stats.paragraphsOnlyInBase++;
        if (baseParagraphs) g = PARA;
      }
      if (g >= PARA && B.gaps[i] !== PARA) stats.paragraphsOnlyInTwin++;
    }
    if (g === SPACE) current += " ";
    else if (g === LINE) current += "\n";
    else if (g === PARA) close();
    else if (g === BREAK_GAP) {
      close();
      if (paragraphs.length && paragraphs.at(-1) !== BREAK) paragraphs.push(BREAK);
    }
  }
  close();
  return { paragraphs, text: paragraphs.join("\n\n"), alignedRatio, stats };
}

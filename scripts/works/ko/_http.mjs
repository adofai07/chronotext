// Fetching for the Korean work modules (a helper, not a work: the name starts with "_").
//
// - wsFetch(helpers, url, name, opts): Wikimedia requests, cached under .cache/web/<name> exactly like
//   the build's fetchWeb, but paced (≥ 1.5 s between uncached requests, across processes) and retried
//   on HTTP 429/503 honouring Retry-After, which fetchWeb cannot see.
// - fetchRange(helpers, url, name, start, end): one byte range of a large file through the build's
//   fetchBytes (Range header), checked for its exact length.
//
// Always build URLs with URLSearchParams / encodeURIComponent; never pass Hangul through a shell.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
export const WEB_CACHE_DIR = resolve(ROOT, ".cache/web");
/** The build's User-Agent (scripts/build-books.mjs); Wikimedia asks for a way to reach the operator. */
export const USER_AGENT = "chrono-text-build/1.0 (+https://github.com/adofai07/chronotext)";

/** Absolute path of a cache entry, as the build's fetchWeb/fetchBytes store it. */
export const cachePath = (name, cacheDir = WEB_CACHE_DIR) => resolve(cacheDir, name);
/** True when `name` is in the cache and the build is not refreshing downloads. */
export const isCached = (name, helpers, cacheDir = WEB_CACHE_DIR) => !helpers?.refresh && existsSync(cachePath(name, cacheDir));

/** A short ASCII hash, for cache names derived from Hangul titles or long queries. */
export const shortHash = (text, length = 12) => createHash("sha1").update(String(text)).digest("hex").slice(0, length);

export const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** Milliseconds a Retry-After header asks for (delta-seconds or an HTTP date), or null. */
export function retryAfterMs(value, now = Date.now()) {
  if (value == null || value === "") return null;
  if (/^\d+(\.\d+)?$/.test(value.trim())) return Math.round(Number(value) * 1000);
  const at = Date.parse(value);
  return Number.isFinite(at) ? Math.max(0, at - now) : null;
}

/**
 * Makes a paced, retrying, caching fetcher. Options (tests override them): `interval` between
 * uncached requests (1500 ms), `retries` after a 429/503 or network error (3), `maxWait` for one
 * Retry-After (600 s; longer throws), `cacheDir`, `fetchImpl`, `sleep`, `now`, and `stampFile`, where
 * the time of the last request is shared with other build processes.
 */
export function createPacedFetcher({
  interval = 1500,
  retries = 3,
  maxWait = 600_000,
  cacheDir = WEB_CACHE_DIR,
  fetchImpl = (...args) => fetch(...args),
  sleep: wait = sleep,
  now = Date.now,
  stampFile = resolve(cacheDir, "ko/.wikimedia-last-request"),
} = {}) {
  let last = 0;
  async function pace() {
    let previous = last;
    try {
      previous = Math.max(previous, Number(readFileSync(stampFile, "utf8")) || 0);
    } catch {
      // no other process has written a stamp yet
    }
    const delay = previous + interval - now();
    if (delay > 0) await wait(delay);
    last = now();
    try {
      mkdirSync(dirname(stampFile), { recursive: true });
      writeFileSync(stampFile, String(last));
    } catch {
      // pacing across processes is best effort
    }
  }

  /**
   * Returns the text at `url`, cached under .cache/web/<name>. `validate(text)` may throw to reject
   * a response (e.g. a JSON API error), which is then not cached. `headers` are sent as well.
   */
  return async function pacedFetch(helpers, url, name, { headers = {}, validate } = {}) {
    const file = cachePath(name, cacheDir);
    if (!helpers?.refresh && existsSync(file)) return readFileSync(file, "utf8");
    for (let attempt = 0; ; attempt++) {
      await pace();
      let response;
      try {
        response = await fetchImpl(url, { headers: { "User-Agent": USER_AGENT, ...headers } });
      } catch (error) {
        if (attempt < retries) {
          await wait(2000 * 2 ** attempt);
          continue;
        }
        throw new Error(`Could not download ${url}: ${error.message}`);
      }
      if (response.ok) {
        const text = await response.text();
        validate?.(text);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, text);
        return text;
      }
      if ((response.status === 429 || response.status === 503) && attempt < retries) {
        const asked = retryAfterMs(response.headers?.get?.("retry-after") ?? null, now());
        if (asked !== null && asked > maxWait) throw new Error(`Could not download ${url}: HTTP ${response.status}, Retry-After ${Math.round(asked / 1000)} s`);
        await wait(asked ?? 2000 * 2 ** attempt);
        continue;
      }
      throw new Error(`Could not download ${url}: HTTP ${response.status}`);
    }
  };
}

/** The shared Wikimedia fetcher: wsFetch(helpers, url, name, { headers, validate }) → string. */
export const wsFetch = createPacedFetcher();

/**
 * Bytes start…end (inclusive) of a large file, through the build's fetchBytes with a Range header,
 * cached under `name` (give each range its own name). Throws, and drops the cache entry, unless
 * exactly end − start + 1 bytes came back (a server that ignores Range sends the whole file).
 */
export async function fetchRange(helpers, url, name, start, end, { cacheDir = WEB_CACHE_DIR } = {}) {
  const bytes = await helpers.fetchBytes(url, name, { headers: { Range: `bytes=${start}-${end}` } });
  const expected = end - start + 1;
  if (bytes.length !== expected) {
    try {
      unlinkSync(cachePath(name, cacheDir));
    } catch {
      // nothing cached
    }
    throw new Error(`${url} bytes=${start}-${end}: got ${bytes.length} bytes, expected ${expected}`);
  }
  return bytes;
}

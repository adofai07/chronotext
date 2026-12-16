#!/usr/bin/env node
// Checks one built book file against the corpus rules in src/data/books.test.ts, before the work is
// in the catalog (e.g. while a work module is being written):
//
//   node scripts/check-book.mjs <id> [--lang=ko] [--poems]   (--poems: lines may end unpunctuated)
//
// Prints each rule with its measured value and exits with 1 if any fails.

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { scaled } from "./lib/languages.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const id = process.argv[2];
const lang = process.argv.find((a) => a.startsWith("--lang="))?.slice(7) ?? "en";
const poems = process.argv.includes("--poems");
if (!id) throw new Error("usage: node scripts/check-book.mjs <id> [--lang=ko]");
const work = JSON.parse(readFileSync(resolve(ROOT, `public/books/${id}.json`), "utf8"));
const texts = work.passages.map(([, , text]) => text);
const chars = (n) => scaled(n, lang);

const BOILERPLATE = /project gutenberg|gutenberg\.org|\bebook\b|start of (the|this) project|end of (the|this) project|\*\*\*/i;
const MARKUP = /\[Illustration|\[Footnote|_\w|\{|\}|<\/?[a-z][^>]*>|&(nbsp|amp|quot|lt|gt|#\d+);|\bNOTE \d+\.|\bNOTES?\.—/;
const COMPLETE = /(?:[.!?…—―;:]|\])[\s'"’”」』〉》)\]*_]*$/;
const SIGN_OFF = /,[’”"]?$/;
const count = (text, re) => (text.match(re) ?? []).length;
const fraction = (list) => list.length / texts.length;
const lengths = texts.map((t) => t.length).sort((a, b) => a - b);
const median = lengths[Math.floor(lengths.length / 2)];
const unbalanced = texts.filter(
  (t) => count(t, /“/g) !== count(t, /”/g) || count(t, /"/g) % 2 === 1 || count(t, /「/g) !== count(t, /」/g) || count(t, /『/g) !== count(t, /』/g),
);
const cut = texts.filter((t) => !COMPLETE.test(t.trim()) && !SIGN_OFF.test(t.trim()));
const percents = work.passages.map(([, percent]) => percent);

const rules = [
  ["more than 250 passages", texts.length, texts.length > 250],
  ["at least 3 sections", work.sections.length, work.sections.length >= 3],
  ["shortest passage ≥ " + chars(10), lengths[0], lengths[0] >= chars(10)],
  ["longest passage ≤ " + chars(900), lengths.at(-1), lengths.at(-1) <= chars(900)],
  [`≤ 0.2% over ${chars(650)} characters`, fraction(lengths.filter((n) => n > chars(650))), fraction(lengths.filter((n) => n > chars(650))) <= 0.002],
  [`median between ${chars(100)} and ${chars(360)}`, median, median >= chars(100) && median <= chars(360)],
  ["≤ 0.5% unbalanced quotation marks", fraction(unbalanced), fraction(unbalanced) <= 0.005, unbalanced],
  ["≤ 0.5% ending mid-sentence", fraction(cut), poems || fraction(cut) <= 0.005, cut.map((t) => `…${t.slice(-50)}`)],
  ["no boilerplate", texts.filter((t) => BOILERPLATE.test(t)).length, !texts.some((t) => BOILERPLATE.test(t)), texts.filter((t) => BOILERPLATE.test(t))],
  ["no markup", texts.filter((t) => MARKUP.test(t)).length, !texts.some((t) => MARKUP.test(t)), texts.filter((t) => MARKUP.test(t))],
  ["spans 0–0.5% to 99.5–100%", `${percents[0]}–${percents.at(-1)}`, percents[0] <= 0.5 && percents.at(-1) >= 99.5 && percents.every((p, i) => i === 0 || p >= percents[i - 1])],
  ["no verbatim repeats", texts.length - new Set(texts).size, new Set(texts).size === texts.length],
];

let failed = 0;
for (const [rule, value, ok, examples] of rules) {
  console.log(`${ok ? "ok  " : "FAIL"} ${rule}: ${typeof value === "number" && value < 1 && value > 0 ? `${(value * 100).toFixed(2)}%` : value}`);
  if (!ok) {
    failed++;
    for (const example of (examples ?? []).slice(0, 5)) console.log(`       ${example.slice(0, 160)}`);
  }
}
process.exit(failed ? 1 : 0);

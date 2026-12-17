#!/usr/bin/env node
// Checks one built book file against the corpus rules in src/data/books.test.ts, before the work is
// in the catalog (e.g. while a work module is being written):
//
//   node scripts/check-book.mjs <id> [--lang=ko|lzh] [--poems] [--tale] [--format=code] [--ends=<regex>] [--cut-limit=<fraction>] [--old-hangul]
//
//   --lang    the work's language, which scales the character budgets (default en)
//   --poems   lines may end unpunctuated
//   --tale    a short tale, as the corpus tests' SHORT_TALES: at least 18 passages as cut, the five stage
//             sections (Beginning, Early, Middle, Late, Finale), its first and last passages within 4% of the
//             ends, and a median of at least 60 characters
//   --format  the work's format, when public/books/manifest.json does not list the work yet: "code"
//             checks the prose outside code blocks and spans, as the corpus tests do
//   --ends    where a passage may end, as a regex tested against its trimmed text, replacing the
//             sentence-ending rule for a text that rarely punctuates (--ends="(니라|하라|도다)$");
//             the corpus tests take the same rule from OWN_ENDINGS
//   --cut-limit  the share of passages that may end mid-sentence (default 0.005), for a work the corpus
//             tests give its own limit (krv-bible: 0.015)
//   --old-hangul  count an Old Hangul syllable (conjoining jamo) as one character, as the corpus tests do
//             for `oldHangul` works; implied once the manifest lists the work as one
//
// Prints each rule with its measured value and exits with 1 if any fails.

import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { scaled } from "./lib/languages.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const id = process.argv[2];
const flag = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const lang = flag("lang") ?? "en";
const poems = process.argv.includes("--poems");
const tale = process.argv.includes("--tale");
/** The sections of a short tale, named by the stage of the story. */
const STAGES = ["Beginning", "Early", "Middle", "Late", "Finale"];
const ends = flag("ends") && new RegExp(flag("ends"), "u");
const cutLimit = Number(flag("cut-limit") ?? 0.005);
if (!id || id.startsWith("--")) {
  throw new Error("usage: node scripts/check-book.mjs <id> [--lang=ko|lzh] [--poems] [--tale] [--format=code] [--ends=<regex>] [--cut-limit=<fraction>] [--old-hangul]");
}
const manifest = resolve(ROOT, "public/books/manifest.json");
const listed = existsSync(manifest) ? JSON.parse(readFileSync(manifest, "utf8")).find((w) => w.id === id) : undefined;
const format = flag("format") ?? listed?.format ?? "prose";
const oldHangul = process.argv.includes("--old-hangul") || listed?.oldHangul === true;
const work = JSON.parse(readFileSync(resolve(ROOT, `public/books/${id}.json`), "utf8"));
const texts = work.passages.map(([, , text]) => text);
const chars = (n) => scaled(n, lang);

const BOILERPLATE = /project gutenberg|gutenberg\.org|\bebook\b|start of (the|this) project|end of (the|this) project|\*\*\*/i;
const MARKUP = /\[Illustration|\[Footnote|_\w|\{|\}|<\/?[a-z][^>]*>|&(nbsp|amp|quot|lt|gt|#\d+);|\bNOTE \d+\.|\bNOTES?\.—/;
const COMPLETE = /(?:[.!?…—―;:。！？；：]|\])[\s'"’”」』〉》)）\]*_]*$/;
const SIGN_OFF = /,[’”"]?$/;
// Code works are checked outside their code, as in the corpus tests.
const CODE_BLOCKS = /\n```\n[\s\S]*?\n```/g;
const withoutCode = (text) => text.replace(CODE_BLOCKS, " [code]").replace(/`[^`\n]*`/g, "code");
const prose = (text) => (format === "code" ? withoutCode(text) : text);
const count = (text, re) => (text.match(re) ?? []).length;
// As in the corpus tests, the size and shares are of the passages the build cut the work into before any
// were merged (the manifest's unitCount); for a work the manifest does not list yet, of its passages.
const units = listed?.unitCount ?? texts.length;
const fraction = (list) => list.length / units;
// An Old Hangul syllable is several code points (L V T jamo, a tone mark) but one character to a reader.
const OLD_SYLLABLE = /[ᄀ-ᅟꥠ-ꥼ]+[ᅠ-ᆧힰ-ퟆ]+[ᆨ-ᇿퟋ-ퟻ]*[〮〯]?|[가-힣][ᆨ-ᇿퟋ-ퟻ]+[〮〯]?/g;
const length = (t) => (oldHangul ? t.replace(OLD_SYLLABLE, "가").length : t.length);
const lengths = texts.map(length).sort((a, b) => a - b);
const median = lengths[Math.floor(lengths.length / 2)];
const unbalanced = texts
  .map(prose)
  .filter((t) => count(t, /“/g) !== count(t, /”/g) || count(t, /"/g) % 2 === 1 || count(t, /「/g) !== count(t, /」/g) || count(t, /『/g) !== count(t, /』/g));
const complete = ends ? (t) => ends.test(t) : (t) => COMPLETE.test(t) || SIGN_OFF.test(t);
const cut = texts.map((t) => withoutCode(t).trim()).filter((t) => !complete(t));
const percents = work.passages.map(([, percent]) => percent);
// A passage sits at its midpoint, so a short tale starts and ends a little further from 0 and 100.
const edge = tale ? 4 : 0.5;
const labels = work.sections.map(([, label]) => label);

console.log(`${id}: ${texts.length} passages (${units} as cut) · lang ${lang} · format ${format}${tale ? " · short tale" : ""}${ends ? ` · ends ${ends}` : ""}${oldHangul ? " · Old Hangul syllables count as one" : ""}`);
const rules = [
  tale ? ["at least 18 passages as cut", units, units >= 18] : ["more than 250 passages as cut", units, units > 250],
  tale
    ? ["sections Beginning, Early, Middle, Late, Finale", labels.join(", "), labels.join() === STAGES.join()]
    : ["at least 3 sections", work.sections.length, work.sections.length >= 3],
  ["shortest passage ≥ " + chars(10), lengths[0], lengths[0] >= chars(10)],
  ["longest passage ≤ " + chars(900), lengths.at(-1), lengths.at(-1) <= chars(900)],
  [`≤ 0.2% over ${chars(650)} characters`, fraction(lengths.filter((n) => n > chars(650))), fraction(lengths.filter((n) => n > chars(650))) <= 0.002],
  [`median between ${chars(tale ? 60 : 100)} and ${chars(360)}`, median, median >= chars(tale ? 60 : 100) && median <= chars(360)],
  ["≤ 0.5% unbalanced quotation marks", fraction(unbalanced), fraction(unbalanced) <= 0.005, unbalanced],
  [`≤ ${+(cutLimit * 100).toFixed(2)}% ending mid-sentence`, fraction(cut), poems || fraction(cut) <= cutLimit, cut.map((t) => `…${t.slice(-50)}`)],
  ["no boilerplate", texts.filter((t) => BOILERPLATE.test(t)).length, !texts.some((t) => BOILERPLATE.test(t)), texts.filter((t) => BOILERPLATE.test(t))],
  ["no markup", texts.filter((t) => MARKUP.test(prose(t))).length, !texts.some((t) => MARKUP.test(prose(t))), texts.filter((t) => MARKUP.test(prose(t)))],
  [`spans 0–${edge}% to ${100 - edge}–100%`, `${percents[0]}–${percents.at(-1)}`, percents[0] <= edge && percents.at(-1) >= 100 - edge && percents.every((p, i) => i === 0 || p >= percents[i - 1])],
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

// 한중록 (The Memoirs of Lady Hyegyeong), 혜경궁 홍씨 (1735–1815), written 1795–1805.
//
// Source: Korean Wikisource's Old Hangul transcription 「한듕만록」, the six subpages 한중록/1권 …
// 6권, pinned by revid and fetched in one api.php batch. It follows the six-권 composite of the
// manuscripts (about twenty copies; none was printed before the 20th century): 권일 is the first half
// of the memoir of 1795 and 권사 its second half, 권이 and 권삼 the second part (the death of 사도세자),
// 권오 and 권륙 the third, its halves in reverse order; the appendix of 1806 is not in it. The text is
// pure Hangul in the spelling of the copies (ᆞ, ᄭ, ᄯ, ᄲ, ᄡ written as conjoining jamo), with no
// punctuation, paragraphs at blank lines and no headings. The 공유마당 copy that OKHC mirrors
// (gongu:13313638–13313643) is the same text, character for character; it is the fallback when
// Wikisource cannot be reached (okhcVolumes).
//
// Cleaning: the wiki header and the {{옛한글}} wrappers go (cleanWikitext); the copyists' colophons
// that close 권이, 권사 and 권륙 ('셰 신튝 원일 초오일 호동 ᄃᆡ방 셔' …) are left out (COLOPHONS), but not
// the author's own date under the preface of 권이 ('을튝 ᄉᆞ월일'); and two typing slips are put right
// (ERRATA). Nothing else is changed: the transcription's one 「…」 quotation (권삼) and its two periods
// (권삼, 권사) stay, and so does the stretch at the start of 권오 (about its first 3,500 characters)
// that is typed in a modernised, mixed spelling ('하고', '민망하야', '매양', '대됴' beside 'ᄒᆞ고').
// That stretch is already so in the 2017 upload; the opening of 권오 is damaged in the manuscripts and
// differs between them.
//
// Passages: with no punctuation, sentences end where a final ending closes one ('…ᄒᆞ더니라',
// '…이로다', '…ᄒᆞ리오') and no quotative verb follows (see scripts/works/ko/_endings.mjs). They are
// grouped like groupProse groups punctuated prose; a sentence longer than a card (hardMax, 488
// characters) is cut at its connectives ('…ᄒᆞ시니', '…ᄒᆞ고'). Lengths are counted in UTF-16 code
// units, as the corpus tests count them, so a passage holds a little less text than in a modern work.
//
// Labels: one section per 권, named as the source's header names it ('권일' … '권륙').

import { fetchRange } from "./_http.mjs";
import { OKHC_URL, parseRecord } from "./_okhc.mjs";
import { cleanWikitext, paragraphs, templateParams, wsBatch } from "./_wikisource.mjs";
import { applyErrata, dropLines, keepPlayable, normalizeKo } from "./_ko-text.mjs";
import { PASSAGE_END, groupSentences } from "./_endings.mjs";
import { scaled } from "../../lib/languages.mjs";

/**
 * The six 권: the pinned revision of 한중록/N권 and the label its {{머리말}} gives (부제), with the
 * 공유마당 record of the same 권 in OKHC (헌경왕후_N권) and the inclusive byte range of its JSONL line in
 * the pinned gongu.jsonl (OKHC_URL in scripts/works/ko/_okhc.mjs, whose OKHC_RANGES does not list them).
 */
export const VOLUMES = [
  [430996, "권일", 13313638, [26691367, 26842180]],
  [430997, "권이", 13313639, [26842181, 27019346]],
  [430998, "권삼", 13313640, [27019347, 27214014]],
  [430999, "권사", 13313641, [27214015, 27349158]],
  [431000, "권오", 13313642, [27349159, 27568436]],
  [431001, "권륙", 13313643, [27568437, 27722778]],
].map(([revid, label, gongu, range], i) => ({ n: i + 1, revid, label, gongu, range }));

/** The copyists' colophons, each the last line of its 권: the date and the place of copying. */
export const COLOPHONS = {
  2: "셰 신튝 원일 초오일 호동 ᄃᆡ방 셔",
  4: "셰 신튝 신츈 십삼일 호동ᄃᆡ방 필셔",
  6: "신츅 이월 이십삼일 미시의 필셔 호동ᄃᆡ방",
};

/** Typing slips, by 권; each must match exactly once. */
export const ERRATA = {
  // A stray compatibility ㅏ: 좌로 ('to the left'), against 우로 ('to the right') just after it.
  4: [["죠ㅏ로 ᄭᅬ오며 우로", "좌로 ᄭᅬ오며 우로"]],
  // Typed with the keyboard in Latin mode: c-u-r-s-l is ㅊㅕㄱㄴㅣ, 쳑니 (戚里, the king's in-laws).
  5: [["무식ᄒᆞᆫ cursl의 ᄆᆞ음의", "무식ᄒᆞᆫ 쳑니의 ᄆᆞ음의"]],
};

/** What the text may hold once cleaned: Hangul syllables and conjoining jamo, spaces, line breaks, 「」 and '.'. */
const TEXT = /^[ᄀ-ᇿ가-힣 \n「」.]+$/;

/** The six 권 from Wikisource: [{ ...volume, body }], the body being the text with blank lines between paragraphs. */
export async function wikisourceVolumes(helpers) {
  const batch = await wsBatch(helpers, { revids: VOLUMES.map((v) => v.revid) }, { name: "hanjungnok" });
  return VOLUMES.map((volume) => {
    const page = batch.get(volume.revid);
    if (page.title !== `한중록/${volume.n}권`) throw new Error(`hanjungnok: revid ${volume.revid} is "${page.title}", expected 한중록/${volume.n}권`);
    if (templateParams(page.content, "머리말")?.부제 !== volume.label) throw new Error(`hanjungnok: ${page.title} is not headed ${volume.label}`);
    return { ...volume, body: cleanWikitext(page.content) };
  });
}

/** The same from the OKHC mirror of 공유마당 (헌경왕후_1권 …), checked like okhcRecords checks a record. */
export async function okhcVolumes(helpers) {
  const volumes = [];
  for (const volume of VOLUMES) {
    const [start, end] = volume.range;
    const bytes = await fetchRange(helpers, OKHC_URL, `ko/okhc/${volume.gongu}-${start}-${end}.jsonl`, start, end);
    if (bytes[bytes.length - 1] !== 0x0a) throw new Error(`OKHC gongu:${volume.gongu}: bytes ${start}-${end} are not one whole line`);
    const record = parseRecord(bytes.subarray(0, bytes.length - 1));
    if (record.n !== volume.gongu || record.title !== `헌경왕후_${volume.n}권`) throw new Error(`OKHC gongu:${volume.gongu}: bytes ${start}-${end} hold ${record.id} "${record.title}"`);
    volumes.push({ ...volume, body: record.body });
  }
  return volumes;
}

/** Wikisource, or the OKHC copy when Wikisource cannot be reached. */
export async function loadVolumes(helpers) {
  try {
    return await wikisourceVolumes(helpers);
  } catch (error) {
    console.warn(`hanjungnok: Wikisource failed (${error.message}); reading the OKHC copy`);
    return okhcVolumes(helpers);
  }
}

/** One 권's paragraphs: normalised (ㆍ kept, to be caught), its colophon left out, errata applied. */
export function volumeParagraphs(volume) {
  let text = normalizeKo(volume.body, { middleDot: false });
  if (COLOPHONS[volume.n]) text = dropLines(text, [COLOPHONS[volume.n]], { label: `hanjungnok ${volume.label} colophon` });
  text = applyErrata(text, ERRATA[volume.n] ?? [], `hanjungnok ${volume.label} errata`);
  const paras = paragraphs(text);
  const odd = paras.find((p) => !TEXT.test(p));
  if (odd) throw new Error(`hanjungnok: ${volume.label} has unexpected characters in "${odd.match(/[^ᄀ-ᇿ가-힣 \n「」.]/)?.[0]}" ("${odd.slice(0, 60)}")`);
  return paras;
}

/**
 * All passages, in reading order: [{ section, text }]. `onDrop(unit, reason)` hears about any left
 * out; `report.cut` counts the passages that end inside a sentence longer than a card.
 */
export function buildUnits(volumes, { onDrop, report = {} } = {}) {
  if (volumes.length !== VOLUMES.length) throw new Error(`hanjungnok: ${volumes.length} volumes`);
  const units = volumes.flatMap((volume) => groupSentences(volumeParagraphs(volume), { lang: "ko" }).map((passage) => ({ section: volume.label, ...passage })));
  for (const unit of units) {
    if (!PASSAGE_END.test(unit.text)) throw new Error(`hanjungnok: a passage ends on no sentence ending or connective: "…${unit.text.slice(-40)}"`);
  }
  report.cut = units.filter((unit) => unit.cut).length;
  return keepPlayable(units, { oldHangul: true, onDrop }).map(({ section, text }) => ({ section, text }));
}

export default {
  id: "hanjungnok",
  title: "한중록",
  englishTitle: "The Memoirs of Lady Hyegyeong",
  language: "ko",
  author: "혜경궁 홍씨",
  category: "memoirs-letters",
  yearLabel: "1795–1805",
  description: "사도세자의 비 혜경궁 홍씨가 임오화변과 친정의 몰락을 증언하며 궁중에서 보낸 육십 년을 돌아본 회고록.",
  oldHangul: true,
  books: [
    {
      title: "한중록",
      load: loadVolumes,
      units: (volumes) => {
        const dropped = {};
        const report = {};
        const units = buildUnits(volumes, { onDrop: (_, reason) => (dropped[reason] = (dropped[reason] ?? 0) + 1), report });
        const summary = Object.entries(dropped).map(([reason, n]) => `${n} ${reason}`);
        console.log(`hanjungnok: ${units.length} passages (${report.cut} cut inside a sentence over ${scaled(650, "ko")} characters); left out ${summary.join(", ") || "nothing"}`);
        return units;
      },
    },
  ],
};

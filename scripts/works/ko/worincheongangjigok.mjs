// 월인천강지곡 (Songs of the Moon's Reflection on a Thousand Rivers), 세종 (1397–1450), 1447–1449: the 상권, 其1–其194.
//
// Source: Korean Wikisource's page-by-page transcription of the 상권 (月印千江之曲上, the 1447 초주갑인자 print), the
// Page-namespace pages 페이지:월인천강지곡 상권.pdf/2 … /141 and, for two leaves the scan lacks (14b and 15a: 其38 to
// the opening of 其41), the text the main page 월인천강지곡 carries between its two <pages> transclusions ('영인본에 두
// 쪽이 누락되어 국가유산청 영인본을 참고하여 채움'). Everything is pinned by revid and fetched in one api.php batch. The
// scan is File:월인천강지곡 상권.pdf on Commons, from the 국가유산청 facsimile (PD-old-100-expired); PDF page 2 is
// leaf 1a. The transcription (2025) keeps the print's own layout, which this work keeps too: Old Hangul in conjoining
// jamo with its 방점 (U+302E 〮, U+302F 〯 after the syllable), each Hanja written right after the Hangul syllable that
// reads it (주음: '셕〮釋가迦뿌ᇙ〮佛', where the print sets the Hanja small beside the large Hangul, so the work sets
// them small: `smallHan`), the 동국정운 readings (ᅙ, ᅌ, ᇰ, ᇢ, ᇙ), the particles ㅅ ㅣ ㄹ written as jamo after a
// Hanja ('셰〮世존尊ㅅ'), and the transcriber's word spacing. There is no punctuation and no note. Licence: the page is
// tagged PD-old-100, and a faithful transcription of a 1447 print adds nothing protectable, the reasoning the project
// used for 한중록; the transcription builds on the Hanja-first text Wikisource has carried since 2008.
//
// Cleaning: the print's title line (月印千江之曲上, before 其1 and after 其194), the 其 headings (their number is the
// section), the transcriber's one <ref> and the {{nop}} and {{옛한글…}} markers go; {{sic|printed|corrected}} keeps
// the print (其23 '종宗', 其180 the swapped '잔歎탄讚'); a page break inside a line becomes a space (every one falls
// between two words). Every page is at '교정 안 됨' (not proofread), so the text was proofread here against the scan,
// line by line, and then once more for the tone marks alone: the print is a grid (8 columns a page, 15 cells a
// column, a syllable or Hanja a cell, the dots in the gutter beside the cell), so every dot on the 140 scan pages was
// located and compared with the text cell by cell, and each disagreement read at full resolution. ERRATA (below)
// puts right what the scan shows otherwise, each fix with its PDF page, and LINE_FIXES rejoins and splits the lines
// that the page breaks and blank lines put in the wrong place.
//
// Passages: one per 其, its two lines (其1 has one) kept apart by "\n". Each 其 is its own section, labelled with its
// number ('1' … '194'), so the reader shows them as a grid. 194 passages is fewer than a full work's 250: this is a
// short work (SHORT_WORKS in src/data/books.test.ts).

import { applyErrata, afterHanja, keepPlayable, normalizeKo } from "./_ko-text.mjs";
import { cleanWikitext, wsBatch } from "./_wikisource.mjs";

/** The Page-namespace pages of 월인천강지곡 상권.pdf, 2 … 141 in order, by their pinned revid. */
export const PAGES = [
  448887, 448898, 448909, 448919, 448930, 448941, 448952, 448963, 448835, 448846,
  448857, 448868, 448879, 448882, 448883, 448884, 448885, 448886, 448888, 448889,
  448890, 448891, 448892, 448893, 448894, 448895, 448896, 448897, 448899, 448900,
  448901, 448902, 448903, 448904, 448905, 448906, 448907, 448908, 448910, 448911,
  448912, 453922, 448913, 448914, 448915, 448916, 448917, 448918, 448920, 448921,
  448922, 448923, 448924, 448925, 448926, 448927, 448928, 448929, 448931, 448932,
  448933, 448934, 448935, 448936, 448937, 448938, 448939, 448940, 448942, 448943,
  448944, 448945, 448946, 448947, 448948, 448949, 448950, 448951, 448953, 448954,
  448955, 448956, 448957, 448958, 448959, 448960, 448961, 448962, 448964, 448965,
  448966, 448967, 448968, 448969, 448970, 448971, 448972, 448973, 448836, 448837,
  448838, 448839, 448840, 448841, 448842, 448843, 448844, 448845, 448847, 448848,
  448849, 448850, 448851, 448852, 448853, 448854, 448855, 448856, 448858, 448859,
  448860, 448861, 448862, 448863, 448864, 448865, 448866, 448867, 448869, 448870,
  448871, 448872, 448873, 448874, 448875, 448876, 448877, 448878, 448880, 448881,
].map((revid, i) => ({ page: i + 2, revid }));

/** The main page 월인천강지곡: it transcludes pages 2–28 and 29–141 and carries leaves 14b and 15a between them. */
export const MAIN = { title: "월인천강지곡", revid: 430593 };
/** The two leaves the scan lacks, in the order the main page carries them, each between {{옛한글쪽 시작}} and {{옛한글쪽 끝}}. */
export const MISSING_LEAVES = ["14b", "15a"];

/** The print's title line, which opens and closes the 상권 (spaced at the start, not at the end). */
export const TITLE_LINE = "ᅌᅯᇙ〮月ᅌᅵᆫ〮印쳔千가ᇰ江지之콕〮曲쌰ᇰ〮上";
const isTitle = (line) => line.replace(/ /g, "") === TITLE_LINE;

/** A PDF page's leaf and side: page 2 is leaf 1a; from page 29 on, two leaves (14b, 15a) are missing from the scan. */
export const leafOf = (page) => (page <= 28 ? `${Math.floor(page / 2)}${page % 2 ? "b" : "a"}` : `${Math.floor((page + 2) / 2)}${page % 2 ? "b" : "a"}`);

/** The pinned pages: { pages: [{ page, revid, content }], main } (main being the main page's wikitext). */
export async function loadPages(helpers) {
  const batch = await wsBatch(helpers, { revids: [...PAGES.map((p) => p.revid), MAIN.revid] }, { name: "worincheongangjigok" });
  const pages = PAGES.map(({ page, revid }) => {
    const got = batch.get(revid);
    if (got.title !== `페이지:월인천강지곡 상권.pdf/${page}`) throw new Error(`worincheongangjigok: revid ${revid} is "${got.title}", expected page ${page}`);
    return { page, revid, content: got.content };
  });
  const main = batch.get(MAIN.revid);
  if (main.title !== MAIN.title) throw new Error(`worincheongangjigok: revid ${MAIN.revid} is "${main.title}"`);
  return { pages, main: main.content };
}

/** {{*|漢}}: the Hanja after its Hangul syllable, written as itself. The rest goes as cleanWikitext treats it. */
const TEMPLATES = { "*": (t) => t.positional[0] ?? "", "옛한글쪽 시작": () => "", "옛한글쪽 끝": () => "" };

/**
 * One page's wikitext → { lines, runsOn }: its lines in order (a 其 heading kept with its ':' indent), and whether its
 * last line runs on to the next page, which is so unless the page ends with {{nop}}.
 */
export function pageLines(wikitext) {
  const body = wikitext
    .replace(/<noinclude>[\s\S]*?(<\/noinclude>|$)/gi, "")
    .replace(/\{\{옛한글쪽 (?:시작|끝)\}\}/g, "")
    .trim();
  const runsOn = !/\{\{nop\}\}$/.test(body);
  const text = normalizeKo(cleanWikitext(body, { indent: "keep", templates: TEMPLATES }), { middleDot: false });
  return { lines: text.split("\n").map((line) => line.trim()).filter(Boolean), runsOn };
}

/** The pages in reading order: [{ page, leaf, wikitext }], the main page's two leaves between PDF pages 28 and 29. */
export function readingOrder({ pages, main }) {
  const transclusions = [...main.matchAll(/<pages index="월인천강지곡 상권\.pdf" from=(\d+) to=(\d+) \/>/g)];
  if (transclusions.map((m) => `${m[1]}-${m[2]}`).join(",") !== "2-28,29-141") throw new Error("worincheongangjigok: the main page no longer transcludes pages 2–28 and 29–141");
  const between = main.slice(transclusions[0].index + transclusions[0][0].length, transclusions[1].index);
  const leaves = between.split("{{옛한글쪽 시작}}").slice(1);
  if (leaves.length !== MISSING_LEAVES.length || leaves.some((leaf) => !leaf.includes("{{옛한글쪽 끝}}"))) throw new Error("worincheongangjigok: the main page does not carry two leaves between its transclusions");
  const scan = (page) => ({ page, leaf: leafOf(page), wikitext: pages.find((p) => p.page === page).content });
  return [
    ...pages.filter((p) => p.page <= 28).map((p) => scan(p.page)),
    ...leaves.map((wikitext, i) => ({ page: null, leaf: MISSING_LEAVES[i], wikitext: wikitext.split("{{옛한글쪽 끝}}")[0] })),
    ...pages.filter((p) => p.page >= 29).map((p) => scan(p.page)),
  ];
}

/** The source's lines across the pages: [{ text, pages: [{ page, leaf }] }], a line broken by a page joined with a space. */
export function sourceLines(source) {
  const lines = [];
  let open = false;
  for (const { page, leaf, wikitext } of readingOrder(source)) {
    const { lines: own, runsOn } = pageLines(wikitext);
    own.forEach((text, i) => {
      if (i === 0 && open) {
        if (text.startsWith(":") || lines.at(-1).text.startsWith(":")) throw new Error(`worincheongangjigok: a 其 heading runs across leaf ${leaf}`);
        lines.at(-1).text += ` ${text}`;
        lines.at(-1).pages.push({ page, leaf });
      } else lines.push({ text, pages: [{ page, leaf }] });
    });
    open = runsOn && own.length > 0;
  }
  return lines;
}

const NUMERALS = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };

/** A 其 heading's number from its Hanja ('끠其ᄇᆡᆨ〮百씹〮十ᅀᅵ〮二' → 112), or null for a line that is not one. */
export function headingNumber(line) {
  const m = /^:\s*끠其(\S+)$/.exec(line);
  if (!m) return null;
  let total = 0;
  let digit = 0;
  for (const ch of m[1].match(/[一二三四五六七八九十百]/g) ?? []) {
    if (ch === "百") (total += (digit || 1) * 100), (digit = 0);
    else if (ch === "十") (total += (digit || 1) * 10), (digit = 0);
    else digit = NUMERALS[ch];
  }
  return total + digit;
}

/** The songs as the source has them: [{ n, lines: [{ text, pages }] }], 其1 … 其194, the title lines left out. */
export function sourceSongs(source) {
  const lines = sourceLines(source);
  if (!isTitle(lines[0].text) || !isTitle(lines.at(-1).text)) throw new Error("worincheongangjigok: the 상권 no longer opens and closes on its title line");
  const songs = [];
  for (const line of lines.slice(1, -1)) {
    const n = headingNumber(line.text);
    if (n !== null) {
      if (n !== songs.length + 1) throw new Error(`worincheongangjigok: 其${n} follows 其${songs.length}`);
      songs.push({ n, lines: [] });
    } else if (line.text.startsWith(":") || isTitle(line.text) || !songs.length) throw new Error(`worincheongangjigok: unexpected line "${line.text.slice(0, 40)}"`);
    else songs.at(-1).lines.push(line);
  }
  if (songs.length !== 194) throw new Error(`worincheongangjigok: ${songs.length} songs, expected 194`);
  return songs;
}

/**
 * Lines the page breaks and blank lines put in the wrong place, by 其: [from, to], exact and counted like ERRATA, on the
 * song's lines joined with "\n". The print sets each line of a song in its own run of columns, so a line that starts a
 * column is a line of the song (checked on the scan).
 */
export const LINE_FIXES = {
  // p11–12 (5b–6a): line 1 runs on across the page break, which the page ends with a blank line.
  14: [["ᄐᆞ〮시니〮\nᄒᆡᆺ〮", "ᄐᆞ〮시니〮 ᄒᆡᆺ〮"]],
  // p36 (19a): '寶甁' opens line 2 in a column of its own.
  51: [["들이〮ᅀᆞᆸ〮더니〮 보ᇢ〯寶", "들이〮ᅀᆞᆸ〮더니〮\n보ᇢ〯寶"]],
  // p39 (20b): '寶冠' opens line 2.
  55: [["ᄇᆞ료〮려 ᄒᆞ〮시니〮 보ᇢ〯寶", "ᄇᆞ료〮려 ᄒᆞ〮시니〮\n보ᇢ〯寶"]],
  // p60 (31a): '方便' opens line 2.
  84: [["쳐ᇰ〯請ᄒᆞ〮ᅀᆞ〮ᄫᆞ니〮 바ᇰ方", "쳐ᇰ〯請ᄒᆞ〮ᅀᆞ〮ᄫᆞ니〮\n바ᇰ方"]],
  // p75 (38b): '혀는 블' opens line 2.
  106: [["아〯ᅀᆞ〮ᄫᆞ니〮 혀〮는", "아〯ᅀᆞ〮ᄫᆞ니〮\n혀〮는"]],
};

/**
 * What the scan shows otherwise, by 其: [from, to] or [from, to, count], each matching exactly `count` times (default 1)
 * in the song's lines joined with "\n", after LINE_FIXES. The comment gives the PDF page of File:월인천강지곡 상권.pdf
 * and its leaf. Every line was read against the scan (1920 px page images, the doubtful marks zoomed in), and every
 * tone mark checked a second time cell by cell; the two leaves the scan lacks (其38–其41's opening) agree in wording
 * with the 국립국어원 text, but their marks are unchecked. Most slips are a 방점 left out or added, or one dot for two; the rest
 * are wrong letters, most of them already in the Hanja-first text of 2008. A Hanja's reading takes the mark of its
 * tone, so a character with two tones shows both (勞 in 慰勞 has a dot, in the name 勞度差 none). The Hanja follow
 * the print where it cuts a form with a code point of its own (雔 in 其3, 毘 in 其17 and 其163, 毗 in 其88). Kept as
 * the print has them: 其4 남男녀〯女, 其16 오〮시며〮, 其112 스스ᇱ긔〮, 其136 line 2's 가迦, 其163 차差ᄋᆡ〮, the {{sic}} 其23
 * 종宗 and 其180 잔〮歎탄〮讚. Specks read as no mark: the faint flecks beside 其69's 딘 and 其121's ᄆᆞ.
 */
export const ERRATA = {
  // p3 (1b): 듣논가 (ㅗ, as in line 1's 보〮논가〮), not 듣는가.
  2: [["듣는〮가〮", "듣논〮가〮"]],
  // p4 (2a): the print glosses 쓔ᇢ with 雔 (two 隹, no 言), its own code point.
  3: [["쓔ᇢ讐", "쓔ᇢ雔"]],
  // p6 (3a): 고지〮, with the dot (and so 고지〮 everywhere else).
  7: [["두〯 고지 코ᇰ", "두〯 고지〮 코ᇰ"]],
  // p14 (7a): the print has 毘 here (and in 其163); 其88 has 毗, as the text does.
  17: [["삐毗람藍", "삐毘람藍"]],
  // p19 (9b): the 동국정운 reading of 羊 ends in ㆁ.
  24: [["양羊", "야ᇰ羊"]],
  // p28 (14a): 밍ᄀᆞᆯ- is spelt with ㆁ (and so in 其65, 其76, 其177).
  37: [["ᄆᆡᆼᄀᆞ〮ᄅᆞ샤〮", "ᄆᆡᇰᄀᆞ〮ᄅᆞ샤〮"]],
  // p29 (15b): ᄢᅦ〯여늘〮, with the dot of -늘.
  41: [["ᄢᅦ〯여늘 례〯醴", "ᄢᅦ〯여늘〮 례〯醴"]],
  // p33 (17b): 각시〮 in line 2 as in line 1.
  47: [["각시ᄃᆞᆯ〮콰〮", "각시〮ᄃᆞᆯ〮콰〮"]],
  // p34 (18a): ᄂᆞᆾ (ㅊ), not ᄂᆞᆽ, and with no dot.
  49: [["ᄂᆞᆽ〮", "ᄂᆞᆾ"]],
  // p35 (18b): 하ᄂᆞᆯ〮해〮, and 안〮ᄒᆞᆯ〮.
  50: [["하ᄂᆞᆯ〮해 바ᇰ〮放", "하ᄂᆞᆯ〮해〮 바ᇰ〮放"], ["쎠ᇰ城 안ᄒᆞᆯ 재〯요〮리라〮", "쎠ᇰ城 안〮ᄒᆞᆯ〮 재〯요〮리라〮"]],
  // p36 (19a): 죠ᇰ (ㆁ), not 죵.
  52: [["죵〯과〮", "죠ᇰ〯과〮"]],
  // p39 (20b): 울〯어신〮.
  56: [["울어신〮", "울〯어신〮"]],
  // p44 (23a): 샤ᇙ (ㄹㆆ), not 샳.
  63: [["좌〯샳〮", "좌〯샤ᇙ〮"]],
  // p46 (24a): ᄆᆡᇰ盲; 荼 (艹), not 筡.
  65: [["ᄆᆡᆼ盲", "ᄆᆡᇰ盲"], ["또筡", "또荼"]],
  // p47 (24b): line 1 has no ᄯᅩ; only line 2 does.
  66: [["ᄯᅡ〮히〮 ᄯᅩ〮 드러〮치〮니〮\n", "ᄯᅡ〮히〮 드러〮치〮니〮\n"]],
  // p48 (25a): 세〯 ('three').
  68: [["세〮 ᄯᆞᆯ〮ᄋᆞᆯ〮", "세〯 ᄯᆞᆯ〮ᄋᆞᆯ〮"]],
  // p53–54 (27b–28a): 毱 (毛), not 鞠; 업〯ᄉᆞᆸ던〮 (ㅅ), not 업〯ᅀᆞᆸ던〮.
  75: [["꾹〮鞠", "꾹〮毱"], ["업〯ᅀᆞᆸ던〮", "업〯ᄉᆞᆸ던〮"]],
  // p54 (28a): ᄆᆡᇰᄀᆞ〮라〮; 머리〮예〮, with the dot of 리 (as 其135's 머리〮).
  76: [["ᄆᆡᆼᄀᆞ〮라〮", "ᄆᆡᇰᄀᆞ〮라〮"], ["머리예〮", "머리〮예〮"]],
  // p55 (28b): 모ᄅᆞ〮샤도〮.
  78: [["모ᄅᆞ〮샤도 셰〮世", "모ᄅᆞ〮샤도〮 셰〮世"]],
  // p58 (30a): 본즈ᇰ (ㅡ and ㆁ), not 본중.
  82: [["본중을〮", "본즈ᇰ을〮"]],
  // p63 (32b): 기드〮리ᅀᆞᆸ〯더니〮, two dots.
  88: [["기드〮리ᅀᆞᆸ〮더니〮", "기드〮리ᅀᆞᆸ〯더니〮"]],
  // p69 (35b): 뉘〮, one dot.
  97: [["뉘〯 아라〮", "뉘〮 아라〮"]],
  // p72 (37a): 내〯니〮, with the dot of 니.
  102: [["내〯니 고지〮", "내〯니〮 고지〮"]],
  // p73 (37b): 몰〯라〮 in both lines, 아니〮 in line 1, 긔〯 in line 2 as in line 1.
  103: [["몰〯라 ", "몰〯라〮 ", 2], ["긔〯 아니 어리〮니〮", "긔〯 아니〮 어리〮니〮"], ["ᄒᆞ니〮 긔〮 아니〮", "ᄒᆞ니〮 긔〯 아니〮"]],
  // p74 (38a): ᄀᆡᇰ粳 with no dot (粳 is level tone).
  104: [["ᄀᆡᇰ〮粳", "ᄀᆡᇰ粳"]],
  // p75 (38b): 돌〯ᄒᆞᆯ〮, with the dot of ᄒᆞᆯ.
  105: [["돌〯ᄒᆞᆯ 뎨〮", "돌〯ᄒᆞᆯ〮 뎨〮"]],
  // p80 (41a): 제 ('his'), with no mark.
  112: [["들여〮 제〮 스스ᇰ을〮", "들여〮 제 스스ᇰ을〮"]],
  // p83 (42b): 아ᄃᆞᆯ〮님〯이〮 in line 1 as in line 2.
  116: [["아ᄃᆞᆯ〮님이〮 ᄯᅩ〮 듣", "아ᄃᆞᆯ〮님〯이〮 ᄯᅩ〮 듣"]],
  // p85 (43b): 길〮, with the dot.
  119: [["ᄀᆞᆫ〮 길 업〯스니〮", "ᄀᆞᆫ〮 길〮 업〯스니〮"]],
  // p91 (46b): 반〮가ᄫᅵ〮, a light dot on 반.
  128: [["아ᄃᆞᆯ〮님〯 반가ᄫᅵ〮", "아ᄃᆞᆯ〮님〯 반〮가ᄫᅵ〮"]],
  // p96 (49a): 두〯 ('two'), two dots.
  135: [["두〮 머리〮", "두〯 머리〮"]],
  // p97 (49b): 로ᇢ〯 is the reading of 嘍, which the transcription left out in both lines (line 2 keeps 迦).
  136: [["로ᇢ〯로ᇢ따茶", "로ᇢ〯嘍따茶", 2]],
  // p102 (52a): 쥬ᇰᄉᆡᇰ (ㆁ).
  143: [["쥬ᇰᄉᆡᆼ만〮", "쥬ᇰᄉᆡᇰ만〮"]],
  // p106 (54a): one 라, the reading of 羅.
  147: [["보〮시니〮라 라羅", "보〮시니〮 라羅"]],
  // p108 (55a): ᄠᅳ〮들〮, with the dot of 들 (as 其88's); 제 ('his') with no mark.
  150: [["ᄠᅳ〮들 무러〮늘〮", "ᄠᅳ〮들〮 무러〮늘〮"], ["제〮 눈〮이〮", "제 눈〮이〮"]],
  // p108 (55a): 도라〮ᄂᆞᆯ〮 in line 1 as in line 2; ᄀᆞᄅᆞ쵸〮려〮, with no dot on ᄀᆞ.
  151: [["아니〮 도라ᄂᆞᆯ〮", "아니〮 도라〮ᄂᆞᆯ〮"], ["ᄀᆞ〮ᄅᆞ쵸〮려〮", "ᄀᆞᄅᆞ쵸〮려〮"]],
  // p109 (55b): 일우〮ᅀᆞᄫᆞ〮니〮, with no dot on ᅀᆞ.
  152: [["일우〮ᅀᆞ〮ᄫᆞ〮니〮", "일우〮ᅀᆞᄫᆞ〮니〮"]],
  // p110 (56a): 세〯콤〮 ('three each').
  153: [["세〮콤〮", "세〯콤〮"]],
  // p111 (56b): 이〮러니〮; ᄠᅳ〮들〮, with the dot of 들.
  154: [["쑈ᇰ〮訟이러니 ", "쑈ᇰ〮訟이〮러니〮 "], ["ᄠᅳ〮들 알〯오〮", "ᄠᅳ〮들〮 알〯오〮"]],
  // p114 (58a): 로ᇢ勞 with no dot (勞 of the name 勞度差 is level tone, as in 其163 and 其167; 其131's 慰勞 has one).
  158: [["로ᇢ〮勞", "로ᇢ勞"]],
  // p117 (59b): 내〯니〮, not 냬.
  162: [["냬〯니〮", "내〯니〮"]],
  // p117 (59b): 로ᇢ勞 with no dot; p118 (60a): 毘, as in 其17.
  163: [["로ᇢ〮勞", "로ᇢ勞"], ["삐毗사沙", "삐毘사沙"]],
  // p118 (60a): 가ᇙ (ㄹㆆ), not 갏; 블〮이〮, with the dot of 블.
  164: [["갏〯", "가ᇙ〯"], ["블이〮 니러〮", "블〮이〮 니러〮"]],
  // p120 (61a): 위爲 ('become') with no dot.
  166: [["ᅌᅯᆫ〮願위〮爲", "ᅌᅯᆫ〮願위爲"]],
  // p121 (61b): 로ᇢ勞 with no dot.
  167: [["로ᇢ〮勞", "로ᇢ勞"]],
  // p123 (62b): 모ᄅᆞ〮ᄂᆞᆫ ᄃᆞᆯ〮, with no dot on ᄂᆞᆫ (as 其167's 거스〮ᄂᆞᆫ ᄃᆞᆯ〮).
  170: [["모ᄅᆞ〮ᄂᆞᆫ〮 ᄃᆞᆯ〮", "모ᄅᆞ〮ᄂᆞᆫ ᄃᆞᆯ〮"]],
  // p128 (65a): 져 with no mark in line 2 as in line 1.
  176: [["믈리〮져〮 ᄒᆞ〮야〮", "믈리〮져 ᄒᆞ〮야〮"]],
  // p128 (65a): ᄆᆡᇰᄀᆞ〮ᄅᆞ〮시고〮.
  177: [["ᄆᆡᆼᄀᆞ〮ᄅᆞ〮시고〮", "ᄆᆡᇰᄀᆞ〮ᄅᆞ〮시고〮"]],
  // p134 (68a): ᄄᆡ臺오〮, with the dot of 오.
  185: [["ᄄᆡ臺오 우희〮", "ᄄᆡ臺오〮 우희〮"]],
  // p137 (69b): 번〮게, with no mark on 게.
  188: [["번〮게〮 ᄀᆞᆮ〮", "번〮게 ᄀᆞᆮ〮"]],
};

/** What a passage may hold: Hangul (precomposed and conjoining jamo), the tone marks, Hanja, the jamo ㄹ ㅅ ㅣ, spaces and line breaks. */
const TEXT = /^[가-힣ᄀ-ᇿ〮〯ㄹㅅㅣ\u4E00-\u9FFF \n]+$/u;

/** 其n's lines, put right: LINE_FIXES, then ERRATA. 其1 has one line and every other song two. */
export function songLines(song) {
  const label = `worincheongangjigok 其${song.n}`;
  for (const entry of [...(LINE_FIXES[song.n] ?? []), ...(ERRATA[song.n] ?? [])]) {
    for (const s of entry.slice(0, 2)) if (s.normalize("NFC") !== s) throw new Error(`${label}: errata entry ${JSON.stringify(s)} is not NFC`);
  }
  let text = song.lines.map((line) => line.text).join("\n");
  text = applyErrata(text, LINE_FIXES[song.n] ?? [], `${label} line fixes`);
  text = applyErrata(text, ERRATA[song.n] ?? [], `${label} errata`);
  const lines = text.split("\n");
  if (lines.length !== (song.n === 1 ? 1 : 2)) throw new Error(`${label}: ${lines.length} lines`);
  const odd = lines.find((line) => !TEXT.test(line));
  if (odd) throw new Error(`${label}: unexpected character "${odd.match(/[^가-힣ᄀ-ᇿ〮〯ㄹㅅㅣ\u4E00-\u9FFF \n]/u)?.[0]}" in "${odd}"`);
  return lines;
}

/** The particles and 사잇소리 written as jamo after a Hanja ('존尊ㅅ', '쓔ᇢ讐ㅣ', '위〮位ㄹ'). */
export const PARTICLES = "ㄹㅅㅣ";

/** All passages, in order: one per 其, [{ section, text }]. `onDrop(unit, reason)` hears about any left out. */
export function buildUnits(source, { onDrop } = {}) {
  const units = sourceSongs(source).map((song) => ({ section: String(song.n), text: songLines(song).join("\n") }));
  return keepPlayable(units, { oldHangul: true, allowJamo: afterHanja(PARTICLES), onDrop });
}

export default {
  id: "worincheongangjigok",
  title: "월인천강지곡",
  englishTitle: "Songs of the Moon's Reflection on a Thousand Rivers",
  language: "ko",
  author: "세종",
  category: "plays-epics",
  yearLabel: "1447–1449",
  description: "세종이 석가모니의 일생과 공덕을 기려 지은 찬불가, 한글을 크게 쓰고 한자를 작게 곁들인 상권의 194곡.",
  oldHangul: true,
  smallHan: true,
  joiner: "\n",
  books: [
    {
      title: "월인천강지곡 상권",
      load: loadPages,
      units: (source) => {
        const dropped = [];
        const units = buildUnits(source, { onDrop: (unit, reason) => dropped.push(`其${unit.section} (${reason})`) });
        console.log(`worincheongangjigok: ${units.length} passages; left out ${dropped.join(", ") || "nothing"}`);
        return units;
      },
    },
  ],
};

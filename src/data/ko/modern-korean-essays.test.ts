import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** The built book file (scripts/works/ko/modern-korean-essays.mjs), read directly. */
type Book = { v: number; id: string; books: string[]; sections: [number, string][]; passages: [number, number, string, string?][] };
const book = JSON.parse(readFileSync(new URL("../../../public/books/modern-korean-essays.json", import.meta.url), "utf8")) as Book;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/ko/modern-korean-essays.mjs", import.meta.url), "utf8");
const meta = (key: string) => source.match(new RegExp(`^  ${key}: "([^"]*)",$`, "m"))?.[1];
const texts = book.passages.map(([, , text]) => text);
const labels = book.sections.map(([, label]) => label);
const sectionOf = (i: number) => book.sections[book.passages[i][0]];
/**
 * A passage opens (closes) with `piece`. The boundary review may join neighbouring passages of an essay up to
 * 488 characters, with a space in prose, so the piece may also follow (precede) that space; quoted verse is set
 * off from what the review joins to it by a line break, or a blank line around verse in stanzas (opensLine,
 * closesLine, holdsLines for a passage that holds the verse whole). The checks hold before and after the review
 * (checked against simulated merges from none to all).
 */
const opensWith = (text: string, piece: string) => ` ${text}`.includes(` ${piece}`);
const closesWith = (text: string, piece: string) => `${text} `.includes(`${piece} `);
const opensLine = (text: string, piece: string) => `\n${text}`.includes(`\n${piece}`);
const closesLine = (text: string, piece: string) => `${text}\n`.includes(`${piece}\n`);
const holdsLines = (text: string, piece: string) => `\n${text}\n`.includes(`\n${piece}\n`);

const HANJA = "\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF";

/** Each book's essays in order, by their own titles; an essay in parts as [title, its parts]. */
const ESSAYS: Record<string, (string | [string, string[]])[]> = {
  "현진건 수필": ["6호 잡기", "이러쿵저러쿵", "설 때의 유쾌와 낳을 때의 고통", "고도 순례 ― 경주"],
  "나도향 수필": [
    "지난 일년의 알쏭달쏭 수놓은 돗자리", "그믐달", "단상 두 개", "별호", "문단으로 본 경성", "하고 싶은 말 두엇",
    "환희 ― 처녀작 발표 당시의 감상", "쓴다는 것이 죄악 같다", "벽파상의 일엽주", "내가 믿는 문구 몇 개",
    ["유행", ["1", "2", "3"]],
    ["병상예어", ["자동차 도락", "달과 별", "천하제일 엄복동"]],
  ],
  "이효석 수필": [
    "여인(旅人)", "나는 말 못했다", "달의 파란 웃음", "노인의 죽음", "「깨트려지는 홍등」의 평을 읽고", "이등변삼각형의 경우",
    "내가 꾸미는 여인", "동해의 여인", "마음에 남는 풍경", "스크린의 여왕에게 보내는 편지", "낙엽을 태우면서", "강의 유혹", "이성 간의 우정",
  ],
  "이상 수필": [
    ["혈서삼태", ["오스카 와일드", "관능 위조", "하이드 씨", "악령의 감상", "혈서기삼"]],
    "산책의 가을",
    ["산촌여정", ["1", "2", "3", "4", "5", "6"]],
    "서망율도",
    ["조춘점묘", ["보험 없는 화재", "단지한 처녀", "차생윤회", "공지에서", "도회의 인심", "골동벽", "동심행렬"]],
    "『시와 소설』 편집후기", "여상 사제", "약수", "에피그램", "아름다운 조선말", "행복", "가을의 탐승처",
    ["추등잡필", ["추석삽화", "구경", "예의", "기여", "실수"]],
    ["19세기식", ["정조", "비밀", "이유", "악덕"]],
    ["권태", ["1", "2", "3", "4", "5", "6", "7"]],
    "슬픈 이야기", "문학과 정치",
    ["실낙원", ["소녀", "육친의 장", "실낙원", "면경", "자화상(습작)", "월상"]],
    "병상 이후", "동경(東京)",
    ["최저낙원", ["1", "2", "3", "4"]],
  ],
  "김유정 수필": [
    "잎이 푸르러 가시던 님이", "조선의 집시 ― 들병이 철학", "나와 귀뚜라미", "오월의 산골짜기", "어떠한 부인을 맞이할까", "전차가 희극을 낳아",
    "길 ― 아무도 모를 내 비밀", "행복을 등진 정열", "밤이 조금만 짧았다면", "강원도 여성", "병상영춘기", "네가 봄이런가",
  ],
};

describe("modern-korean-essays", () => {
  it("has the five authors' books, ordered by each author's earliest essay", () => {
    expect(book.id).toBe("modern-korean-essays");
    // 현진건 1922.5, 나도향 end of 1922, 이효석 1925.1, 이상 1934.6, 김유정 1935.
    expect(book.books).toEqual(["현진건 수필", "나도향 수필", "이효석 수필", "이상 수필", "김유정 수필"]);
    // 1,447 before the review; merging every boundary it may merge would leave 528.
    expect(texts.length).toBeGreaterThan(510);
    expect(texts.length).toBeLessThan(1550);
  });

  it("has Korean metadata, with the English title kept only for search", () => {
    expect(meta("title")).toBe("근대 수필선");
    expect(meta("englishTitle")).toBe("Modern Korean Essays");
    expect(meta("author")).toBe("현진건, 나도향, 이효석, 이상, 김유정");
    expect(meta("yearLabel")).toBe("1922–1940");
    expect(meta("description")).toBe(
      "현진건의 「고도 순례 ― 경주」와 나도향의 「그믐달」에서 이효석의 「낙엽을 태우면서」와 이상의 「권태」까지, 일제강점기 작가 다섯 사람의 수필 예순두 편.",
    );
    // No Latin letters, in the metadata or any label (이상's EPIGRAM is 에피그램, as the OKHC copy titles it).
    for (const text of [meta("title"), meta("author"), meta("yearLabel"), meta("description"), ...book.books, ...labels]) {
      expect(text, text).not.toMatch(/[A-Za-z]/);
    }
    // Titles as the page's header and the OKHC copy give them, in the text's modern spelling.
    for (const label of ["달의 파란 웃음", "노인의 죽음", "벽파상의 일엽주", "「깨트려지는 홍등」의 평을 읽고", "실낙원 · 자화상(습작)"]) {
      expect(labels).toContain(label);
    }
  });

  it("labels each essay by its own title, and each part by its title or number", () => {
    const expected = Object.entries(ESSAYS).flatMap(([title, essays]) =>
      essays.flatMap((essay) => (typeof essay === "string" ? [[title, essay]] : essay[1].map((part) => [title, `${essay[0]} · ${part}`]))),
    );
    expect(book.sections.map(([b, label]) => [book.books[b], label])).toEqual(expected);
    expect(Object.values(ESSAYS).flat()).toHaveLength(62);
    // Every passage of an essay sits in its author's book, and each section is one run of passages.
    const bookOf = (label: string) => book.books[book.sections.find(([, l]) => l === label)![0]];
    expect(bookOf("그믐달")).toBe("나도향 수필");
    expect(bookOf("고도 순례 ― 경주")).toBe("현진건 수필");
    expect(bookOf("낙엽을 태우면서")).toBe("이효석 수필");
    expect(bookOf("나와 귀뚜라미")).toBe("김유정 수필");
    expect(bookOf("권태 · 1")).toBe("이상 수필");
    expect(new Set(labels).size).toBe(labels.length);
    expect(book.passages.every(([s], i) => i === 0 || s >= book.passages[i - 1][0])).toBe(true);
  });

  it("opens with 현진건's 6호 잡기 and closes on 김유정's 네가 봄이런가", () => {
    expect(sectionOf(0)).toEqual([0, "6호 잡기"]);
    expect(`${texts[0]} `.startsWith("여러 가지 사정으로 말미암아 저번 호의 발행과 이번 호 발행의 거리는 매우 멀게 되었다. ")).toBe(true);
    expect(sectionOf(texts.length - 1)).toEqual([4, "네가 봄이런가"]);
    expect(` ${texts.at(-1)}`.endsWith(' 쓴 입맛만 다시고 우두커니 앉었다 겨우 입을 연 것이 "나는 나갈려는대 내보내줘야지요-" 하고, 불현듯 내솟느니 눈물이다.')).toBe(true);
    // 그믐달 keeps its famous first line, and 나도향's book opens with his year-end essay.
    expect(texts.find((t) => t.startsWith("나는 그믐달을 몹시 사랑한다."))).toBeDefined();
    const ndh = book.passages.findIndex(([s]) => book.sections[s][0] === 1);
    expect(texts[ndh].startsWith("세월이 덧없다고 또 한 번 써나 볼까.")).toBe(true);
  });

  it("never opens a passage on a quotative verb or a clause that completes the sentence before it", () => {
    const runsOn = /^(?:하고|하고는|하구|하며|하면서|하는|하던|하더니|하면|하니|하자|하여|고|라고|이라고|라는|란)(?=[\s,.!?…]|$)/;
    const offenders = texts.filter((t) => runsOn.test(t) && !/^하는 ?수/.test(t));
    expect(offenders).toEqual([]);
    // Nor on a dash clause (이등변삼각형의 경우: "…발전할 수 없었다. ─ 사람이 셋인 것이다.").
    expect(texts.filter((t) => /^[─―—]/.test(t))).toEqual([]);
    expect(texts.join("\n")).toContain("더 발전할 수 없었다. ─ 사람이 셋인 것이다.");
    // After a closing quotation mark, any form of 하다 or the quotative 라 (the chunker's KO_RUNS_ON), even unspaced.
    const afterQuote = /^(?:하|허|해|했|한|할|함|합|하였|하셨|하시|라|이라|란)[가-힣]{0,6}(?=[\s,.!?…'"”’」』〉》)]|$)|^하고/;
    book.passages.forEach(([s, , text], i) => {
      if (i > 0 && book.passages[i - 1][0] === s && /[”’」』〉》'"]$/.test(texts[i - 1])) expect(text).not.toMatch(afterQuote);
    });
    const joined = texts.join("\n");
    for (const pair of ["“그럼이요!” 하고 나는", "업서요?” 하고물어본다", "법석이다. 하더니,", "더 슬프다. 고 매운", "않을걸요.' 하고 간곡히", "노릇 아니냐―” 하신다."]) {
      expect(joined).toContain(pair);
    }
    // 병상 이후: a sentence that goes on after the speech it embeds stays in one passage.
    expect(texts.some((t) => opensWith(t, '그러는 동안에도 "아 - 고만하세요, 전작이 있어서 이렇게 많이는 못 합니다." 의사가 권하는 술잔을'))).toBe(true);
  });

  it("closes and reopens a ‘’ or '' quotation that runs across passages", () => {
    const count = (text: string, mark: string) => text.split(mark).length - 1;
    for (const text of texts) {
      expect(count(text, "'") % 2).toBe(0);
      expect(count(text, "‘")).toBe(count(text, "’"));
    }
    // 병상 이후: the hero's written confession runs over three source paragraphs, opened and closed once.
    // (Closed at the end of a passage and reopened at the start of the next, which the review may join.)
    const i = texts.findIndex((t) => t.includes("3030 용지를 꺼내어"));
    expect(closesWith(texts[i], "그때에 나는 과연 한때의 참혹한 걸인이었다.'")).toBe(true);
    expect(texts.join(" ")).toContain("그때에 나는 과연 한때의 참혹한 걸인이었다.' '그러나 오늘까지의 거짓을 버리고");
    expect(texts.join(" ")).toContain("이상의 거짓에서 살지 아니하면 안 되었다.........., 운운.'");
  });

  it("leaves no markup, templates, notes or control characters", () => {
    for (const text of texts) {
      expect(text).not.toMatch(/[{}]|\[\[|\]\]|''|<\/?[a-z][^>]*>|&[a-z#0-9]+;|==|머리말|PD-old|라이선스|분류:/i);
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F\u007F]/); // a leaked BREAK token, tabs
      expect(text).not.toMatch(/[-�□]/); // private-use lost syllables, U+FFFD, □ placeholders
      expect(text).not.toMatch(/[ᄀ-ᇿꥠ-꥿ힰ-퟿]/); // conjoining (Old Hangul) jamo
      expect(text).not.toMatch(/[｢｣Ａ-Ｚａ-ｚ]/); // half-width corners and full-width Latin, normalised
      expect(text).not.toMatch(/－|--/); // dashes typed as a full-width hyphen-minus or as hyphens
    }
  });

  it("sets dashes typed as other marks as the book's dashes", () => {
    const joined = texts.join("\n");
    // 산촌여정's full-width hyphen-minus, spaced on both sides.
    for (const dash of ["자리물 ― 심해처럼", "소리 ― 그러나", "같은 ― 혹은", "편전지 ― 스크린이", "여인들 ― ‘넥타이’와", "잠 ― 성경을"]) expect(joined).toContain(dash);
    // 여인's --/--- as the ―― of the other 1925–26 이효석 pages.
    for (const dash of ["무서운――사람의 그림자도 구할 수 없는――산중이다.", "오――춥고 어둡고 어렵다!", "계속하였다. ――무거운 보조로."]) expect(joined).toContain(dash);
    // 낙엽을 태우면서 (OKHC: 물과 불과 ―) and 실낙원 · 월상 (the essay's own ——).
    expect(joined).toContain("낙엽의 재를 ― 죽어버린 꿈의 시체를 ― 땅 속");
    expect(joined).toContain("물과 불과 ― 이 두 가지");
    expect(joined).toContain("만신창이—— 아마 혈우병인가도");
    // ASCII hyphens stand as dashes only in 병상 이후 (its own convention: 아 - 아 -) and as 김유정's drawn-out sounds.
    book.passages.forEach(([s, , text]) => {
      if (/ - /.test(text)) expect(book.sections[s][1]).toBe("병상 이후");
    });
  });

  it("drops the editors' all-Hanja glosses, bracketed or not, but keeps the few the Hangul would misread", () => {
    const gloss = new RegExp(`[가-힣]\\s?[(（〔\\[［][${HANJA}·、, ]+[)）〕\\]］]`, "u");
    // Kept: the Hanja is the author's word and the bare Hangul reads as another (동해 'the East Sea').
    const kept = [
      "동해(童孩)", "적(寂)", "좌(左)", "우(右)", "연이(然而)", "Y자(子)", "답(沓)", "연(聯)", "역(亦)", "조(嘲)", "여(勵)", "이(利)",
      "권(權)", "피(皮)", "인(人)", "도(道)", "도(度)",
    ];
    for (const text of texts) expect(kept.reduce((t, k) => t.split(k).join(""), text)).not.toMatch(gloss);
    for (const k of kept) expect(texts.some((t) => t.includes(k))).toBe(true);
    expect(texts.join("\n")).toContain("향국의 동해(童孩)는 거진 삐라같이");
    // 1925–26 이효석 pages set them without brackets (훤조喧噪, 월륜月輪); 김유정's 漢字[한글] pairs keep the reading.
    const joined = texts.join("\n");
    for (const hanja of ["喧噪", "月輪", "奮勵", "感受", "肺結核", "電車", "壓縮"]) expect(joined).not.toContain(hanja);
    expect(joined).toContain("훤조에 끓어 오른다");
    expect(joined).toContain("폐결핵에는 삼복더위가");
  });

  it("allows stray jamo only in 이상's 1936 spelling (사이시옷 ㅅ)", () => {
    book.passages.forEach(([s, , text]) => {
      if (/[ㄱ-ㅣ]/.test(text)) expect(book.sections[s][1]).toBe("여상 사제");
    });
  });

  it("keeps quoted verse on its own lines, with a blank line where the page sets poems apart", () => {
    // 벽파상의 일엽주 opens with three sijo, a blank line apart: one passage.
    const sijo = [
      "청산도 절로절로 녹수라도 절로절로\n산절로 수절로한데 산수간에 나도절로\n그 중에 절로 자란 몸이니 늙기도 절로 하리",
      "짚방석 내지 마라. 낙엽엔들 못 앉으랴.\n솔불 켜지 마라 어제 진달 돋아온다.\n아이야 박주산채일 망정 없다 말고 내어라.",
      "샛별 지자 종다리 떴다 호미 메고 사립 나니\n긴 수풀 찬이슬에 베잠방이 다 젖겠다.\n아이야 시절 좋을세면 옷이 젖다 관계하랴.",
    ].join("\n\n");
    expect(`${texts.find((t) => t.startsWith("청산도 절로절로"))}\n`.startsWith(`${sijo}\n`)).toBe(true);
    // 고도 순례 runs its sijo together: the one on the bell follows its lead-in on a line of its own (in its
    // passage, or the next), the two on 안압지 stay with their lead-in, the four on 박제상 two to a passage.
    expect(texts.join("\n")).toContain("이런 시조 한 마디를 읊었다.\n끼치신 좋은 보배 볼수록에 고개숙다\n");
    expect(texts.some((t) => closesLine(t, "시조 2수를 읊었다.\n청학백학 나래 속에 춤소매가 어지럽고\n옥수에 금잔 날아 달그림자 깨쳤나니\n어찌타 파립어옹만 긴 낚시를 드리웠노\n어여쁜 궁녀들은 연꽃 위에 피어나고\n청풍에 노래 뜨니 풍류성사 어제런 듯\n수면도 옛일을 그려 수멸수멸 울더라"))).toBe(true);
    for (const pair of [
      "끓는 물도 차다시고 모진 매도 달다시네\n살을 씹는 쇠사슬도 헌 새끼만 여기시네\n비수가 살을 오려도 태연자약하시다\n왼 몸에 불이 붙어 지글지글 타오르되\n웃음 띤 화한 얼굴 봄바람이 넘노는 듯\n이 몸이 연기 되거든 고국으로 날려라",
      "동해에 배 떠나니 가신 님을 어이하리\n속절없는 피눈물에 잦아지니 목숨이라\n사후에 넋이 곧 있으면 님의 뒤를 따르리라\n치술령 빼난 봉을 묻어 넘은 이 빗발아\n열녀의 남은 한을 이제도 실었느냐\n나그네 소매 젖으니 눈물인가 하노라",
    ]) {
      expect(texts.some((t) => holdsLines(t, pair))).toBe(true);
    }
    // 서망율도: two short poems with a line of prose between, each set apart, and from the prose after them.
    expect(texts.some((t) => opensLine(t, "향방의 풍토는\n모발 같아\n건드리면\n새빨개진다\n\n그러고 나서는,\n\n혈족이 저물도록\n"))).toBe(true);
    expect(texts.join("\n")).toContain("일마다 아리다\n\n밤섬이 싹을 틔우려나 보다.");
    expect(texts.some((t) => opensLine(t, "아리랑 아리랑 아라리요\n아리랑 띠어라 노다가게\n"))).toBe(true);
    // The friend's letter keeps its salutation and first line.
    expect(texts.some((t) => opensLine(t, "김형께\n심히 놀랍습니다.\n이처럼 사람의 일이"))).toBe(true);
    // 추등잡필's epitaph, without the editors' readings (as 고도 순례's Hanja quotations).
    expect(texts.some((t) => t.includes("하였으되,\n公廉正直 信義友篤\n金蘭結契 矢同憂樂\n中世摧折 士友咸慟\n寒山片石 以表哀情\n삼촌 구우"))).toBe(true);
    // No passage is cut taller than ten lines, and blank lines come singly, inside a passage. A review merge keeps
    // the lines of what it joins, so a merged card is taller: 13 lines at most, a passage of prose with 고도 순례's
    // two six-line pairs of sijo a line apart, or 서망율도's two poems with the prose around them.
    expect(texts.filter((text) => text.includes("고국으로 날려라 동해에 배 떠나니"))).toEqual([]);
    for (const text of texts) {
      const lines = text.split("\n").filter(Boolean).length;
      expect(lines).toBeLessThanOrEqual(text.includes("고국으로 날려라\n동해에 배 떠나니") || text.includes("일마다 아리다\n\n밤섬이") ? 13 : 10);
      expect(text).not.toMatch(/\n{3}|^\n|\n$/);
    }
  });

  it("cuts only the sentence with a lost syllable, keeping the rest of its paragraph", () => {
    const joined = texts.join("\n");
    expect(texts.find((t) => t.startsWith("햇비츨 보는것은 실로 두려운 일이었다."))).toBeDefined(); // 병상영춘기's opening
    expect(joined).toContain("왕파리를 잠간 생각하십시요."); // 강원도 여성, next to '밥 ㅈ고 … 물 ㄱ고'
    expect(joined).toContain("어제는 나제 네번, 밤에 세번");
    expect(joined).not.toMatch(/ㅈ고|ㄱ고|ㅊ욕|ㅆ는|ㄷ서요|업새ㄷ/);
  });

  it("keeps the author's wording where the transcription had drifted", () => {
    const joined = texts.join("\n");
    // 슬픈 이야기: the words a modernising transcriber replaced, restored from the 공유마당 copy.
    expect(joined).toContain("걸상처럼 생긴 어느 나무 토막에 가 앉아서");
    expect(joined).toContain("귀도 먼지가 잔뜩 앉아서 주접이 들었습니다.");
    expect(joined).not.toContain("너절한 행색");
    // 밤이 조금만 짧았다면: the tail the page took from a modernised edition is back in the 1936 wording.
    expect(joined).toContain("우정을 저리고 넘는 그 무엇을 느끼고는 감격끝에 눈물이 먹으머진다.");
    expect(joined).toContain("시계는 석점이 될랴면 아즉도 오분이 남았고");
    expect(joined).not.toContain("시간은 석 점이 되려면");
    // 병상 이후: closing marks and spaces where the transcription misplaced them.
    expect(joined).toContain("참에서 살아갈 수 있는 '인간' 이 되었다.");
    expect(joined).toContain("결코 죽거나 할 것이 아닌 것으로만 자신되었다.");
    expect(joined).not.toMatch(/'(?:인간|동지|죽어 왔다) '/);
    // Misread words, each confirmed by the OKHC copy (and, for 극악/인가/낙역부절, by the page's own Hanja).
    for (const fixed of [
      "로-드안약을 또한번", "그대로 들어누운채", "턱없는 빈정거림과", "어느결엔지 헌책전의", "이름이라도 전하는 이는", "천추만세를",
      "순결하고 청백하다.", "어떤 극악의 범죄", "골목 한편 인가 담벼락", "그러나 두 다리를 뻗고", "같은 유의, 그야말로", "자동차가 낙역부절",
      "급기야 체하여 배탈이", "건물 구조를 어떻게", "본연의 발로와 다름없는", "망쇄할 때보다도", "목은 그대로 타 들어온다.", "왕래하고, 바른편",
      "화단의 뒷자리를 깊게", "커피의 낟을 찧어", "앙불괴어천 부불작어인",
    ]) {
      expect(joined).toContain(fixed);
    }
    expect(joined).not.toMatch(/로-드안락|그댈 들어|빈저어림|어느결에니|저하는 이는|천수만세|국악의 범죄|안가 담벼락|구 다리를|같은 유희|낙택부절|급기해|건물 제조|망상할 때보다도|묵은 그대로|왕래하고,바른편|뒷바라지를 깊게|부천쾌어인/);
    // Spaces the transcription put inside words or before a mark (OKHC: 남 들을, 불건강한, 오래인, 한층).
    for (const fixed of ["남 들을 상에도 창피한", "몸이 불건강한 것이", "오래인 양미간은 더 한층이나", "『무엇이라고 욕을 해?』"]) expect(joined).toContain(fixed);
    expect(joined).not.toMatch(/남들을 상에도|불 건강한|오래 인 양미간|한 층이나 깊디깊은| [?!]/);
    // Editors' readings of Hanja quotations are gone (고도 순례, 추등잡필).
    expect(joined).toContain("『여지승람』에 長尺有九寸其聲淸亮俗云東海龍所獻歷代傳寶之라 하였으니");
    expect(joined).toContain("『삼국사기』에 智證王六年冬十二月 始命有司藏氷이라 하였으니");
    expect(joined).not.toMatch(/장척유구촌|지증왕육년|공렴정직|금란결계|중세최절|한산편석/);
    // 혈서삼태's second part is not repeated.
    expect(texts.filter((t) => t.includes("생활에 면허가 없는 욱의 눈에"))).toHaveLength(1);
    // 고도 순례's wraps inside words are joined, and its word wraps are spaces.
    expect(joined).toContain("학문적으로 캐어내고");
    expect(joined).toContain("어여쁜 산들(나종에 알고 보니 고총)");
    expect(joined).toContain("그 복판 여기저기 하얀선이");
    // No translations of 이상's Japanese pieces, no duplicates of other essays.
    for (const label of ["권태 · 1", "슬픈 이야기", "동경(東京)"]) expect(labels).toContain(label);
    expect(joined).not.toContain("객혈의 아침");
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["아는 일이 많다.", "세상에는 극단과"], // 단상 두 개
      ["느끼고 족히 베길까.", "누구나 현실에 있고"], // 문학과 정치
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

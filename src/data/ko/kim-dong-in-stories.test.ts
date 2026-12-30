// 김동인 단편선 (scripts/works/ko/kim-dong-in-stories.mjs): the built book file, read directly, and the module's metadata.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const work = JSON.parse(readFileSync(new URL("../../../public/books/kim-dong-in-stories.json", import.meta.url), "utf8")) as CompactWork;
const texts = work.passages.map(([, , text]) => text);
const all = texts.join("\n");
const bookOf = (passage: CompactWork["passages"][number]) => work.books[work.sections[passage[0]][0]];
const passagesOf = (book: string) => work.passages.filter((p) => bookOf(p) === book).map(([, , text]) => text);
const labelsOf = (book: string) => work.sections.filter(([b]) => work.books[b] === book).map(([, label]) => label);
const range = (n: number, label: (i: number) => string) => Array.from({ length: n }, (_, i) => label(i + 1));
/**
 * A passage opens (closes) with `piece`, or holds it whole. The boundary review may join neighbouring passages
 * of a section up to 488 characters, with a space in prose, so the piece may also follow (precede) that space.
 * The checks hold before and after the review (checked against simulated merges from none to all).
 */
const opensWith = (text: string, piece: string) => ` ${text}`.includes(` ${piece}`);
const closesWith = (text: string, piece: string) => `${text} `.includes(`${piece} `);
const holds = (text: string, piece: string) => ` ${text} `.includes(` ${piece} `);
/** A passage holds a song whole; where the review joined a neighbour to it, a line break sets the song off. */
const holdsLines = (text: string, song: string) => `\n${text}\n`.includes(`\n${song}\n`);

/** Each story (book) in order of first publication, 1919–1930. */
const STORIES = [
  "약한 자의 슬픔",
  "마음이 옅은 자여",
  "유성기",
  "목숨",
  "전제자",
  "배따라기",
  "태형",
  "이 잔을",
  "어즈러움",
  "눈을 겨우 뜰 때",
  "거칠은 터",
  "유서",
  "X씨",
  "감자",
  "명문",
  "정희",
  "시골 황서방",
  "딸의 업을 이으려",
  "명화 리듸아",
  "눈보라",
  "K박사의 연구",
  "송동이",
  "광염 소나타",
  "구두",
  "아라사 버들",
  "순정",
  "배회",
  "벗기운 대금업자",
  "화환",
  "무능자의 안해",
  "증거",
  "죄와 벌",
  "신앙으로",
];

/** The stories divided by the source's own headings; every other story is one section under its own title. */
const DIVIDED: Record<string, string[]> = {
  "약한 자의 슬픔": range(12, String),
  // K's letter, diary entries and last letter by their dates, then the numbered parts.
  "마음이 옅은 자여": [
    ...["9월 21일", "4월 6일", "5월 24일", "6월 7일", "6월 13일", "6월 14일", "6월 23일", "6월 24일", "6월 29일", "6월 30일", "7월 4일", "7월 7일", "7월 8일"],
    ...["7월 9일", "7월 15일", "7월 16일", "7월 17일", "7월 19일", "7월 20일", "7월 31일", "8월 1일", "8월 20일", "8월 21일", "8월 22일", "9월 19일", "9월 20일"],
    ...range(13, String),
  ],
  // The narrator, M's diary "나와 목숨" in its seven 조각글, and the narrator again.
  목숨: ["목숨", ...range(7, (i) => `조각글 ${i}`), "목숨 (계속)"],
  전제자: range(4, String),
  // The text before the first numbered part (a one-line prologue, an epigraph) is cited by the story's title.
  "눈을 겨우 뜰 때": ["눈을 겨우 뜰 때", ...range(15, String)],
  유서: ["유서", ...range(31, String)],
  순정: ["연애 편", "부부애 편", "우애 편"],
  "무능자의 안해": range(10, String),
  신앙으로: range(14, String),
};

/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/ko/kim-dong-in-stories.mjs", import.meta.url), "utf8");
const meta = source.slice(source.lastIndexOf("export default {"));
const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];

describe("김동인 단편선", () => {
  it("has the thirty-three stories in order of first publication", () => {
    expect(work.books).toEqual(STORIES);
  });

  it("has Korean metadata, with only the search title in English", () => {
    expect(field("title")).toBe("김동인 단편선");
    expect(field("author")).toBe("김동인");
    expect(field("yearLabel")).toBe("1919–1930");
    expect(field("description")).toBe("『창조』의 「약한 자의 슬픔」부터 「신앙으로」까지, 「배따라기」·「감자」·「광염 소나타」를 비롯한 김동인의 단편 서른세 편.");
    for (const name of ["title", "author", "yearLabel", "description"]) expect(field(name), name).not.toMatch(/[A-Za-z]/);
    expect(field("englishTitle")).toBe("Potatoes and Other Stories");
  });

  it("cites the source's numbered parts, dates and fragments, and the other stories by their own titles", () => {
    for (const title of STORIES) {
      expect(labelsOf(title), title).toEqual(DIVIDED[title] ?? [title]);
      // More than 1,500 characters (X씨 has 1,728): 14 passages or more before the review, and at least 4 after it.
      expect(passagesOf(title).join(" ").length, title).toBeGreaterThan(1500);
    }
    // No English is left in a label, except in the two titles that have a Latin letter (X씨, K박사의 연구).
    expect(work.sections.map(([, label]) => label).filter((label) => /[A-Za-z]/.test(label) && !STORIES.includes(label))).toEqual([]);
    const order = work.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section >= order[i - 1])).toBe(true);
  });

  it("starts each relabelled section on its own first lines", () => {
    const sectionTexts = (book: string, label: string) =>
      work.passages.filter(([s]) => work.books[work.sections[s][0]] === book && work.sections[s][1] === label).map(([, , text]) => text);
    expect(sectionTexts("유서", "유서")).toEqual(["‘있는 자에게는 더 주고 없는 자에게는 그 있다고 믿는 것까지 빼앗느니라’ ─ 누가복음 8:18 ─"]);
    expect(sectionTexts("눈을 겨우 뜰 때", "눈을 겨우 뜰 때")).toEqual(["이것은 1918년에 평양에서 생긴 조그만 비극의 하나이다."]);
    const starts: Array<[string, string, string]> = [
      ["목숨", "목숨", "나는 그가 죽은 줄로만 알았다."],
      // M's diary opens with its title, on a line of its own.
      ["목숨", "조각글 1", "나와 목숨 ─ M의 감상 일기\n생각다 못하여, 친척들의 친고를 들어서,"],
      ["목숨", "조각글 7", "입원한 지 두 달, 수술한 지 한 달에 겨우 퇴원하게 되었다."],
      ["목숨", "목숨 (계속)", "나는 보기를 끝내고 M을 보았다. M은 내 책상 위에서 어떤 잡지를 보고 있었다."],
      ["마음이 옅은 자여", "9월 21일", "형님. 마침내 고백할 날이 왔읍니다."],
      // K's diary and his will open with their titles (the wikitext sets them before the date headings).
      ["마음이 옅은 자여", "4월 6일", "‘K의 일기의 여기저기’\n봄날두고도 별로 갑갑한 날이다."],
      ["마음이 옅은 자여", "8월 20일", "서울 있는 C에게서 이런 편지가 왔다."],
      ["마음이 옅은 자여", "9월 20일", "‘K의 유서’\n죽기 몇 시간 앞하여 어머님 전"],
      ["마음이 옅은 자여", "1", "10월 아흐렛날은 이르렀다."],
      ["순정", "부부애 편", "“당신 그 지아버니가 금년 봄에 병들어 죽었소.”"],
      ["순정", "우애 편", "“자네 이즘 뭘로 소일하나?” “그저 그렇지”"],
      ["유서", "1", "○는 이번 전람회에 출품하려고 그림을 그리고 있었다."],
    ];
    for (const [book, label, first] of starts) expect(sectionTexts(book, label)[0]?.startsWith(first), `${book} · ${label}`).toBe(true);
    // The sections before those titles end on their own last lines.
    const ends: Array<[string, string, string]> = [
      ["목숨", "목숨", "원고를 빼앗는 듯이 하여 읽기 시작하였다."],
      ["마음이 옅은 자여", "9월 21일", "보아주소서. K C형에게."],
      ["마음이 옅은 자여", "9월 19일", "나는 죽지 않을 수 없다. 살 수 없다."],
      ["마음이 옅은 자여", "9월 20일", "불효자 K 상서 어머님 전 ‘이상 C에게 보낸 K의 자백’"],
    ];
    for (const [book, label, last] of ends) expect(sectionTexts(book, label).at(-1)?.endsWith(last), `${book} · ${label}`).toBe(true);
    for (const title of ["나와 목숨 ─ M의 감상 일기", "‘K의 일기의 여기저기’", "‘K의 유서’"]) expect(all.split(title).length - 1, title).toBe(1);
  });

  it("opens with 약한 자의 슬픔's first lines and closes with 신앙으로's last", () => {
    expect(
      texts[0].startsWith(
        "가정교사 강 엘리자베트는 가르침을 끝낸 다음에 자기 방으로 돌아왔다. 돌아오기는 하였지만 이제껏 쾌활한 아이들과 마주 유쾌히 지낸 그는 찜찜하고 갑갑한 자기 방에 돌아와서는 무한한 적막을 깨달았다.",
      ),
    ).toBe(true);
    expect(
      texts.at(-1)!.endsWith(
        "자식에게 대한 부모의 사랑은 가장 크다. 세상의 무엇보다도 큰 이 애정에서 생겨난 신앙에 잠긴 은희의 얼굴은 자식을 잃은 비통 가운데서도 장래에 대한 희망으로 적이 빛났다. 밤은 고요히 깊어 갔다.",
      ),
    ).toBe(true);
  });

  it("starts and ends each story on its own first and last lines", () => {
    const edges: Record<string, [string, string]> = {
      "마음이 옅은 자여": ["형님. 마침내 고백할 날이 왔읍니다.", "그 실로는 이 나-K이다. (하략)……"],
      배따라기: ["좋은 일기이다.", "모든 잎잎이 속삭이고 있을 따름이다."],
      "눈을 겨우 뜰 때": ["이것은 1918년에 평양에서 생긴 조그만 비극의 하나이다.", "이뿐으로도 한 독립한 작품이 되겠음에 ……"],
      유서: ["‘있는 자에게는 더 주고 없는 자에게는", "○를 만나러 식도원으로 향하였다."],
      감자: ["싸움, 간통, 살인, 도둑, 구걸, 징역,", "한방의의 진단으로 공동묘지로 가져갔다."],
      "광염 소나타": ["독자는 이제 내가 쓰려는 이야기를,", "그의 늙은 눈에는 눈물이 반득였다."],
      순정: ["북경으로 동지사가 들어갈 때였다.", "얼마나 귀엽고 또한 기쁜 것인가를……."],
    };
    for (const [title, [first, last]] of Object.entries(edges)) {
      const story = passagesOf(title);
      expect(story[0].startsWith(first), title).toBe(true);
      expect(story.at(-1)!.endsWith(last), title).toBe(true);
    }
  });

  it("keeps every sentence, including a chapter's short opening line", () => {
    expect(passagesOf("눈을 겨우 뜰 때").some((t) => t.startsWith("위아래, 동서남북, 모두 불이다. 강좌우편 언덕에"))).toBe(true);
    expect(all).toContain("사랑? 즐거움? 정신적? 육적? 욕정의 만족? 환락? Y? 맹목적?");
    expect(
      texts.some((t) =>
        holds(
          t,
          "이튿날 그는 모교를 찾아가 보려 하였다. 자기보다 삼 년 아래급이던 자기를 극진히도 따르던 S며 K의 앞에 한 개 레이디인 자기를 발표하여 보겠다는 것도 정희의 조그만 자과심의 하나이지만, 그보다도 그는 자기가 사오 년 동안을 고생하던 기숙사며 교사며도 볼 겸 자기를 사랑 혹은 미워하던 선생들에게 한번 가서 머리를 숙이고 인사를 드려보겠다는 이상한 충동 때문이었다.",
        ),
      ),
    ).toBe(true);
    // A recovered fragment keeps its own quotation marks, and the next passage's are not doubled.
    expect(texts.some((t) => opensWith(t, '"어떻습니까?" "……" "네?" "……" "언어도단이에요? 선생의 눈으로는'))).toBe(true);
    expect(all.split('" "언어도단').length - 1).toBe(1);
    // The newspaper article in 벗기운 대금업자 is a single long sentence.
    expect(all).toContain("마침내 유랑의 길을 떠났다는데, 일부 사회에서는 그것을 몹시 통쾌히 여긴다더라.");
  });

  it("keeps a quotative word with the speech it completes", () => {
    // A particle can never open a sentence; a form of 하다 (or 한/할 뿐, 한 뒤, 할 때, 소리…, 고함) after
    // a closing mark finishes the speech before it. Sentence openers such as 하늘, 하나님, 하하, 하지만,
    // 한참, '하는 수 없이' and '한 토막' are not quotatives.
    const particle = /^(?:고|는|의|으로|로|을|를|에|에서|에게|와|과|도|만|은|라|라고|라며|라면|라는|란|이라고|이라는|이란)(?=[\s,.!?…]|$)/;
    const quotative =
      /^(?:(?!하하|하늘|하나|하루|하인|하지만|하물며|하여간|하여튼|하긴|하기야|하마터면|하필|하도|하숙|하품|하녀|하류|하얀|하얗|하는 수)하[가-힣]*|했[가-힣]*|한다|한 (?:뿐|뒤|마디)|할 (?:뿐|때)|한마디[가-힣]*|소리[가-힣]*|고함)(?=[\s,.!?…-]|$)/;
    const closes = /[”」』"'’)]$/;
    expect(texts.filter((t) => particle.test(t))).toEqual([]);
    expect(texts.filter((t, i) => i > 0 && closes.test(texts[i - 1]) && quotative.test(t))).toEqual([]);
    for (const joined of [
      "그러면서도 그는 좀더 똑똑히 알려고, 『거짓말!』 하고 혜숙이를 쳐다보았다.",
      "어제는 『오늘이나 올까?』 하고 의관을 한 채로",
      "받으시옵소서.” 하는 말에는 은희는 기도고무에고 내어던지고",
      "『강 엘리자베트 씨요.』 할 때에 엘리자베트는 우덕덕 일어섰다.",
      "그것을…….' 할 때에 엘리자베트의 원망은",
      "『왼편으로 가십시다.』 한다.",
      "「소자도 음악을 배우겠읍니다.」 는 뜻으로 끝내었다.",
      "「너희?」 한 뿐, 예수는",
      "『글쎄요.』 할 뿐 나는 내 방으로 돌아왔다.",
      "“우리 예수꾼.” 한 뒤에, 성가신 듯이",
      "“서울…….” 으로 끝을 낼까",
      "“또 보자.” 의 한마디를 최후로",
      "‘어째서 너의 장래에는 광휘가 있겠느냐?’ 고 묻는 이가",
      "“자네, 똥 좀 퍼 오게.” 하데그려.",
      "“뉘 변을 말씀이외까?” 했더니 벌컥",
      "“오누, 오누.” 하여서, “양……” 소리가 나야만",
      "백○○의 아들이외다.\" 고 소개를 하여 주신",
      "“흠.” 할 뿐 그다지 기이히",
      "“버드나무 새끼가 한 자나 됐지요.” 하여도 보았다.",
      "「또 가 볼까?」 하였지만 A는",
      "더럽다.」 소리까지 내면서 중얼거리고 하였다.",
      "“어떤 놈은 돈이 저리도 많은가.” 고 탄식하였다는",
      "‘찬도야, 너도……’ 하기를 기다렸으나",
    ]) {
      expect(all, joined).toContain(joined);
    }
    // A lead-in that ends in a dash stays with the speech it introduces in the next paragraph.
    for (const joined of [
      "그는 웃으면서 이렇게 말하였다― 「이 사람(공장주라 자칭하는 사람)은",
      "유서는 아주 간단한 것이었습니다― “나는 어떤 자에게 욕을 보고",
      "감독이 그를 찾았다 - “복네! 얘 복네!”",
      "복녀는 다시 한번 왕 서방을 흔들었다 - “자, 어서.”",
      "그리고 또 왜 이렇게 말하지 않았는지─ 『당신이 설혹 안 가르쳐 주신다 해도",
    ]) {
      expect(all, joined).toContain(joined);
    }
    expect(texts.filter((t, i) => /[가-힣] ?[─―—-]$/.test(t) && /^[“「『"]/.test(texts[i + 1] ?? ""))).toEqual([]);
    // A list number stays with its item.
    expect(texts.filter((t) => /(^|\s)\d{1,2}\.$/.test(t))).toEqual([]);
    expect(all).toContain("뽑을 것. 2. 공장측에서 직공의 요구를");
  });

  it("marks every passage of a speech that runs over several paragraphs", () => {
    // 유서 ch. 30 and 죄와 벌: one opening and one closing mark in the source, several passages here. A passage's
    // part of the speech (one paragraph or more) opens with a mark, the paragraph's or one reopened where the
    // speech was cut, and closes before anything else opens (the review may join the narration after it).
    for (const start of ["사고무친이란 말이 말로는", "A씨가 세상을 떠난 것이 사실이며", "그 대신 ─ 봉선 씨가", "그리고 다만 내가 재직 때에", "그래서 공소는 그만 취하해버렸는데"]) {
      const passage = texts.find((t) => t.includes(start));
      expect(passage, start).toBeDefined();
      const from = passage!.lastIndexOf("“", passage!.indexOf(start));
      expect(from, start).toBeGreaterThanOrEqual(0);
      expect(passage!.slice(from), start).toMatch(/^“[^“”]*”(?: |$)/);
    }
    expect(all).toContain("그러나 지금 생각과 현실과는 온전히 달라요.”");
    expect(all).not.toContain("그 대신 ─ 봉선 씨가 머리를 가로 저을 것 같으면, 나는 곧 ○ 군에게 온갖 증거를 다 제공해서 봉선 씨를 검사국에 고소하게 하겠습니다. “자, 두");
    // A speech continued in the next paragraph is not closed and reopened between them.
    expect(all).toContain("도회보다야 낫겠지. 가 보게.」");
    expect(all).not.toMatch(/낫겠지\.」 「가 보게/);
  });

  it("adds no quotation marks to the narration", () => {
    const count = (t: string, mark: string) => t.split(mark).length - 1;
    // Within each story every opening mark has its closing mark (groupProse adds marks only in pairs).
    for (const title of STORIES) {
      const story = passagesOf(title).join("\n");
      for (const [open, close] of [["“", "”"], ["‘", "’"], ["「", "」"], ["『", "』"]]) {
        expect(count(story, close), `${title} ${open}${close}`).toBe(count(story, open));
      }
      expect(count(story, '"') % 2, `${title} "`).toBe(0);
    }
    // In 어즈러움 ‘…’ marks thoughts and phrases, not speech: no passage gains a ‘ or ’.
    for (const t of passagesOf("어즈러움")) expect(count(t, "’"), t).toBe(count(t, "‘"));
    expect(all).toContain("‘우리는 어찌하면(혹은 ‘언제면’이라도 좋지) 불망이 없는 삶을 살 수가 있을까!’");
    // Closing marks of the wrong kind in the source, matched to their opening marks.
    for (const fixed of [
      "‘벙글벙글 대회?’ 정희는 한번 그 말을 번역하여",
      "나와 함께 없어져버려라!’",
      "남편의 태도는 어떠하였나?’",
      "“글, 쎄, 그, 런, 건, 왜, 사, 준, 담,” 느릿한 아씨의 목소리였다.",
      "“사람은 떡으로만 살지 않는다.”",
    ]) {
      expect(all, fixed).toContain(fixed);
    }
  });

  it("keeps a short inner monologue in one passage", () => {
    // The book's second passage (or part of its first, where the review joined them).
    expect(
      texts.slice(0, 2).some((t) =>
        holds(
          t,
          "'오늘은 왜 이리 갑갑한고? 마음이 왜 이리 두근거리는고? 마치 이 세상에 나 혼자 남아 있는 것 같군. 어찌할꼬. 어디 갈까. 말까, 아. 혜숙이한테나 가보자. 이즈음 며칠 가보지도 못하였는데.'",
        ),
      ),
    ).toBe(true);
    expect(texts.some((t) => opensWith(t, "'S의 웃음. 의미 있는 듯한 웃음.") && t.includes("결혼! 행복!'"))).toBe(true);
    // A short thought or aside that the source breaks across two paragraphs.
    expect(
      texts.some((t) =>
        holds(
          t,
          "나는 생각하였다. ‘죽음을 향하고 맹렬히 달아난다. 힘껏 뛰어라. 그러다가 악마를 만나거든? 때려라. 악마는 푸른빛이다, 네 붉은빛으로 그 푸른빛을 지워내려라. 그러면 자줏빛 된다. 자줏빛 불꽃이 된다.’",
        ),
      ),
    ).toBe(true);
    expect(texts.some((t) => closesWith(t, "(이 날은 서남풍이 사람의 젊은 마음을 충동하듯 솔솔 불었다. 하늘에서 구름이 분홍빛으로 엉기면서 날아다녔다. 나비가 뜰에 떠다녔다.)"))).toBe(
      true,
    );
    // A doubled cry stays together, even inside a monologue too long to keep whole.
    for (const cry of ["어둠 속에 들어가지 않을 수 없게 되었는가? 아. 아.", "왜 그 책임을 남에게 밀려 했는가? 위로! 위로!", "술! 술! 무서운 술이었습니다."]) {
      expect(texts.some((t) => t.includes(cry)), cry).toBe(true);
    }
    // A monologue longer than about 200 characters is kept in even pieces, not cut every four of its
    // very short sentences.
    expect(
      texts.some((t) =>
        holds(
          t,
          "S가 이환 씨의 누이이고. S가 혜숙의 동무이고. 또 내 동무이고. 이환 씨는 동무의 오빠이고. 사람이 다니고. 전차. 아이고 무엇이 무엇인지 모르게 되었다. 왜 웃는단 말인가? 왜? 우스우니깐 웃지. 무엇이 우스워. 참 무엇이 우스울까?'",
        ),
      ),
    ).toBe(true);
    const pieceOf = (sentence: string) => texts.find((t) => t.includes(sentence));
    for (const [first, last] of [
      ["'아! 잘못하였군.", "사탄아 물러가거라."],
      ["'내가 다른 길로 다니는 것을", "이렇게밖에는 해석할 수가 없다."],
      ["무론 그렇지!", "남작은…… 남작의…… 이환 씨."],
      ["전에 본 S의 웃음.", "모두 어찌 되나?'"],
    ]) {
      expect(pieceOf(first), first).toBe(pieceOf(last));
    }
    // A monologue that runs over several paragraphs, or a letter, can still be split; those passages
    // are few.
    const count = (t: string, re: RegExp) => (t.match(re) ?? []).length;
    const split = texts.filter((t) => count(t, /‘/g) !== count(t, /’/g) || count(t, /\(/g) !== count(t, /\)/g) || count(t, /'/g) % 2 === 1);
    expect(split.length).toBeLessThan(16);
  });

  it("keeps the songs' and verses' lines", () => {
    expect(all).toContain("비나이다, 비나이다.\n산천후토 일월성신 하나님전 비나이다.\n실낱같은 우리목숨 살려달라 비나이다.\n에에야, 어그여지야.");
    expect(all).toContain("노세 젊어서 노세\n늙어지면은 못 노느니.");
    // Set one line to a paragraph in the source: Elisabeth's song, whole in one passage, and K's verse.
    expect(
      texts.some((t) =>
        holdsLines(
          t,
          "'아― 내 서울아, 내 사랑아\n나는 너를 바라본다\n붉은 눈으로 더운 사랑으로……\n아침 해와 저녁 놀, 잿빛 안개\n흩어진 더움 아래서, 나는 너를\n아― 나는 너를 바라본다.\n천 년을 살겠냐 만 년을 살겠냐.\n내 목숨 다하기까지, 내 삶 끝나기까지,\n나는 너를 그리리라.'",
        ),
      ),
    ).toBe(true);
    expect(all).toContain("반짝이고 있다.\n아! 하늘에 열린 일만의 별,\n바다에 반짝이는 일만의 물결\n바닷가에 속삭이는 일만의 모래\nK는 객주집으로 돌아섰다.");
  });

  it("leaves out headers, licences, end markers and the diary's fragment headings", () => {
    for (const leftover of ["출전", "PD-old", "라이선스", "저작권", "1934년 작품", "미완(未完)", "조각글", "信仰"]) {
      expect(all, leftover).not.toContain(leftover);
    }
    expect(texts.filter((t) => /미완$/.test(t))).toEqual([]);
  });

  it("puts the transcription's displaced punctuation and split words back", () => {
    for (const fixed of [
      "이렇게 말하였다. 그의 이쁜 얼굴에는",
      "생각하였다. ○의 아내의 늘 타는 정류장",
      "그것보다도 A씨에게 그런 일을 묻는 것은",
      "혹은 70년 남은 여명이라고 죽여버려도",
      "새벽 2시쯤이었다. 그가 잠에 취한",
      "“이봐요, 아직 여섯 살 난 어린애가",
      "사내종 녀석이 하나 지나가다가",
      "엘리자베트는, 갑자기 용기가",
      "‘인생 도처에 유청산’을 ‘인생 도처에 유방해’라도",
    ]) {
      expect(all, fixed).toContain(fixed);
    }
    // Spaces lost between words, displaced, or left inside a word (most confirmed by the KCC text).
    for (const fixed of [
      "경찰서에서 연구하다 못하여 그 의생을 불러서",
      "즉 그 의생의 대답이",
      "아무 관련이 없는 한 국외의 물건에",
      "한낱 비웃음으로 도수가 낮아는 졌지만",
      "잠만 쿨쿨 에이 귀찮어.",
      "화타나 편작의 재래로서 홍 선생의 이름은",
      "환자에게서 홍 선생을 좀 와달라는",
      "무론 성구보다는 영식이가 네 서방 재료로는 낫다.",
      "슬퍼하는 자 백만과 기뻐하는 자 백만, 춤추는 자 백만과 통곡하는 자 백만을",
      "그러나 이제 다시 산술이며",
      "만한 편지이었었다.",
      "눈치 없는 일에 대하여서까지 후회하였다.",
      "괴로운 생각은 또다시 금패를 눌렀다.",
      "그는 자기 스스로를 속여서 도순에게",
      "두 시간쯤 뒤에 도순의 집에 이르렀다.",
      "은실이의 남편은 또한 영숙 자기의 남편과",
      "혹은 50년이 지나서 영숙이 같은 선구자들이",
      "입으로 성에를 토하면서 까맹이와 함께",
      "구태여 그다지 구차스럽게 굴 것도 없다.",
      "바리새나 사두개 교인들의",
      "도순의 집 앞에 가서 귀를 기울였다.",
      "호떡의 집을 찾아가서",
      "그는 약을 병째로 씹어 먹고",
      "지나간 어린 해의 흐릿한 기억을",
      "아! C가 있다. 나의 형 C가 있다!",
      "설흔네 사람이 되었을 때에 우리는 한숨을 쉬었다.",
      "칠십 줄에 들어서 태 맞으면",
      "웅크러뜨리고 있었다. 잎 위에는",
      "몸소 송 서방의 방에",
      "그 옛 주인 황 진사는",
      "새벽 2시쯤이었다. 그가 잠에 취한",
      // The stories without a KCC text (배회 and 거칠은 터 read end to end).
      "자네 같은 결벽의 사람에게 만족이 될지",
      "제출할 때에 반대가 있으리라고는",
      "한꺼번에 써 보려는 그 자랑을 보았다.",
      "지금껏 아내 이외의 딴 계집을",
      "그리고 정 이해가 어려운 곳은",
      "한산기인 여름이 되어서",
      "그 삼백 명이 한 달에",
      "매달 일백 팔십 원이라는 돈이",
      "〈악의〉는 용서할 수 없지만",
      "웃지 못할 엄숙함이 있었다.",
      "보고 B가 재미있는 듯이",
      "그것까지야 왜 참견하자나?",
      "모르겠읍니다만 유화에는",
      "순진함과 향상욕을 멸망케",
      "사람이란 당연히 제가 져야 할 책임까지도",
      "당신의 옷이나 끊어오지요 할 뿐",
      "또 한 번 뇌면서 A는",
      "그르다 할진대 너무 도학적이다.",
      "네 브러시를 쓰지 않으면 그뿐이 아니냐. 예따, 받아라! 네 브러시로다.",
      "서너 모금 뻐금뻐금 빤 뒤에",
      "「A, 정 우나? 울지 말게.」",
      "제각기 들고 일어섰다.",
      "저지르는 제 약함을 스스로 꾸짖어",
      "또 한잔 들게—도라지, 도라지, 도라지—짜.",
      "꼭 저울로 달아서 이전과 같이 하는 배합에",
      "의사 H씨가 가까이 나아오며,",
      "마침내 그것은 담벽에 걸린 그의 초상인 것을 알았다.",
      "약제사게 전화하구 오리다.",
      "그럼 채 지지 않았단 말인가?",
      "갈길을 잃어버리고 부르짖는",
      "제 죽음이 저 불쌍한 무리를",
      "그로서 만약 물에 자기 얼굴을",
      "마주선 것 이상 마음의 변화가",
      // Words split on a line wrap of the KCC text (or, 헤적였다, printed so next to 헤적이며).
      "자네의 회답을 기다리네.",
      "술값은 자네가 내야네.",
      "천천히 성냥을 그어서 붙여 가지고",
      "단나사마를 왜 따라가시지 않았어요?",
      "원금 20여 원어치 유질품을",
      "어머니를 찾는 듯이 헤적였다.",
      "사랑하는 사람을 위로코자 황망히",
      "노여움으로 불겋게 되었다.",
      // Character slips (횐 for 흰, 밀 for 일) and stray spaces inside brackets.
      "검은 것과 흰 것이 범벅된",
      "높고 흰 하늘",
      "눈같이 흰 아우의 가슴에",
      "얼마 뒤에 나도 평양 좀 가 볼 일이 있소.",
      "유도무랑의 《선언》을 보았다.",
      "좀 글이 길게 되겠지만 보아주소서.)",
      "(그렇다! 사랑!)",
      "Y가 무엇을 잘못하였느냐?)",
      "새빨간 빛을 그들에게 보낸다.",
      "가정이라는 안경으로 본 S는",
      "한 초 한 초 죽음에 가까이",
      "꼭 다니겠노라고 맹세를",
      "멀리 서천축까지라도",
      "나는 종내 거절하란 말을 못 했다.",
      "참 성날 때는 잠 안 올 뿐 아니라",
      "즉 여학생들에게 대한 더할 나위 없는 적개심이",
      "가는 광선――이러한 미래를",
      "도리나 레바를 부르는 사람이 있었다.",
      "또 모욕당했다.",
      // Periods lost or glued (마음이 옅은 자여 and 전제자 have no KCC text).
      "마음이 옅은 계집이여……(아래는 지움). 쓰기도 싫다.",
      "(아 남녀란 왜 그렇단 말이냐.) 그는 생각하였다. 가뜩이나 몸이 약하던 S는",
      "부모께 효도하라신 말씀을 지킨 뿐이외다……. 그는 이렇게 대답하였습니다.",
      // 시작한 for 사직한 in both copies: the judge's answer ('그래서 사직했지요') settles the word.
      "“내가 판사를 사직한 이유 말씀이야요? 나이도 늙고 인젠 좀 편안히 쉬고 싶기도 하고, 그래서 사직했지요, 네?",
    ]) {
      expect(all, fixed).toContain(fixed);
    }
    for (const wrong of [
      "그의 생을", "한국외의", "재래로서홍", "영식이가네", "자백만", "이 제 다시", "대하 여서", "또다시금패", "속여서도순", "뒤에도순", "또한영숙", "송서방", "황진사",
      "들어서태", "만 족이", "반대 가", "그 자 랑을", "아 내 이외의", "정 이 해가", "여름 이", "명 이 한", "원 이라는", "〈악 의〉", "엄숙함 이", "B 가", "참견하 자나",
      "읍니다 만", "향상 욕", "제가져야", "끊어오지요할", "번뇌면서", "너무도학적", "네브러시", "모금뻐금", "정우나", "올지 말게", "들고 있어섰다", "제약함", "잃어버 리고",
      "죽음 이 저", "그로서만 약물에", "것 이 상", "보 낸다", "가정 이라는", "초죽음에", "다니겠노라 고", "멀리서천축", "뭇 했다", "잠 안 을", "들메게", "나dk오며", "며침내",
      "흑은", "(細한)", "(노래가사)", "．", "X氏", "侮辱",
      "기다리 네", "내야 네", "그 어서", "따라가 시지", "원 어치", "헤 적", "위로 코자", "불 겋게", "횐", "볼 밀이",
      "판사를 시작한", "…….그는",
    ]) {
      expect(all, wrong).not.toContain(wrong);
    }
    // No space just inside a closing bracket ('『턱 』', '《선언 》', '보아주소서. )'); 〉 alone is also a
    // shape in 딸의 업을 이으려 ('〉모양으로 산이 둘러막힌').
    expect(texts.filter((t) => / [)》」』\]]| 〉(?!모양)/.test(t))).toEqual([]);
    // Lone punctuation marks between spaces, or opening a word, are gone, except the author's '─ .'
    // after 유서's letter cues.
    expect(texts.filter((t) => /(^|[^─]) [.,?!](?= |$)/.test(t))).toEqual([]);
    expect(texts.filter((t) => /(^| )[.,?!][^\s.…]/.test(t.replace(/─ \.(?=”)/g, "")))).toEqual([]);
    expect(texts.filter((t) => / [었았였겠][가-힣]/.test(t) && !/─ 였었다/.test(t))).toEqual([]);
    expect(texts.filter((t) => / {2}/.test(t))).toEqual([]);
    expect(texts.filter((t) => /^[.,?!]/.test(t))).toEqual([]);
  });

  it("leaves out the edition's kana spellings and translations of Japanese phrases", () => {
    expect(all).toContain("술 없이는 난노 오노레가 사쿠라가나다. 형님, 술, 조금만 더, 조금만.");
    expect(all).toContain("정신없이 서 있던 나는 문득, “데까시다!” 고함 치고");
    expect(all).toContain("소위 ‘데부군’이며 이런 광대들의 희극을");
    expect(all).toContain("‘아라’ ‘이야’ ‘아레에’ ‘하하하하’");
    expect(all).not.toMatch(/라는 뜻\)|= 뚱뚱보|でかした|ァヤシイ|やくわり|ニコニコ|テブ|アラ|イヤ\)/);
    // Japanese written in kana, and Korean meanings after Japanese speech, are the text.
    expect(all).toContain("イヤシクモ(적어도)");
    expect(all).toContain('"히도오쓰(하나), 후다아쓰(둘)."');
  });

  it("reads the transcriber's Hanja readings in Hangul and strips all-Hanja glosses", () => {
    expect(all).not.toMatch(/氏\[씨\]|漢江|遺書|鐵橋/);
    expect(all).toContain("그날 저녁 때에 한강 하류에서 송장이 하나 떠올랐습니다.");
    expect(all).toContain("봉투의 ‘씨’ 자가 끝이 나자마자");
    // A gloss of Hanja with its ending, '가는 (細한) 광선'.
    expect(texts.filter((t) => /[가-힣]\s?\(\p{Script=Han}+[가-힣]?\)/u.test(t))).toEqual([]);
    // X씨: 氏 and 侮辱 in the transcriber's readings, as the page title and the first 侮辱(모욕) give them.
    expect(passagesOf("X씨").join("\n")).not.toMatch(/\p{Script=Han}/u);
    expect(all).toContain("▲▲은행 사무원 X씨는");
    expect(texts.filter((t) => /[가-힣]\s?[(（[［〔][㐀-鿿豈-﫿·,、 ]+[)）\]］〕]/u.test(t))).toEqual([]);
    expect(texts.filter((t) => /[㐀-鿿豈-﫿]\[[가-힣]+\]/u.test(t))).toEqual([]);
  });

  it("has no leftover markup, private-use characters, placeholders or Old Hangul", () => {
    const bad = (re: RegExp) => texts.filter((t) => re.test(t));
    expect(bad(/[{}<>[\]]|''|&[a-z]+;|&#\d+;|\|/)).toEqual([]);
    expect(bad(/[-�]/u)).toEqual([]);
    expect(bad(/[□〇]/)).toEqual([]);
    expect(bad(/[\u0000-\u0009\u000B-\u001F\u007F]/)).toEqual([]);
    expect(bad(/[ᄀ-ᇿꥠ-꥿ힰ-퟿]/u)).toEqual([]);
  });

  it("balances every quotation", () => {
    const count = (t: string, re: RegExp) => (t.match(re) ?? []).length;
    const unbalanced = texts.filter(
      (t) => count(t, /“/g) !== count(t, /”/g) || count(t, /"/g) % 2 === 1 || count(t, /「/g) !== count(t, /」/g) || count(t, /『/g) !== count(t, /』/g),
    );
    expect(unbalanced).toEqual([]);
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["감방으로 돌아오게 되었다.", "저녁을 먹은 뒤에 더위에"], // 태형
      ["젖은 그는 몸을 사시나무와 같이 떨었다.", "그는 몸을 일으켜"], // 이 잔을
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

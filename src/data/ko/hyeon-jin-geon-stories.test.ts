// 현진건 단편선 (scripts/works/ko/hyeon-jin-geon-stories.mjs): the built book file, read directly.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const work = JSON.parse(readFileSync(new URL("../../../public/books/hyeon-jin-geon-stories.json", import.meta.url), "utf8")) as CompactWork;
const texts = work.passages.map(([, , text]) => text);
const bookOf = (passage: CompactWork["passages"][number]) => work.books[work.sections[passage[0]][0]];
const passagesOf = (book: string) => work.passages.filter((p) => bookOf(p) === book).map(([, , text]) => text);
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;

/** The work's metadata, from the module itself (the built file holds only books, sections and passages). */
type Meta = { title: string; englishTitle: string; author: string; yearLabel: string; description: string; books: Array<{ title: string }> };
const loadMeta = async () =>
  ((await import(/* @vite-ignore */ new URL("../../../scripts/works/ko/hyeon-jin-geon-stories.mjs", import.meta.url).href)) as { default: Meta }).default;

/** Each story (book) in order of first publication, and its numbered parts (0: none). */
const STORIES: Array<[string, number]> = [
  ["희생화", 10],
  ["빈처", 4],
  ["술 권하는 사회", 0],
  ["타락자", 13],
  ["피아노", 0],
  ["우편국에서", 0],
  ["할머니의 죽음", 0],
  ["까막잡기", 0],
  ["그리운 흘긴 눈", 0],
  ["발", 0],
  ["운수 좋은 날", 0],
  ["불", 0],
  ["B사감과 러브레터", 0],
  ["사립정신병원장", 0],
  ["고향", 0],
  ["동정", 0],
  ["신문지와 철창", 0],
  // 『신소설』, December 1929 (gongu's credit says 1926).
  ["정조와 약가", 0],
  ["서투른 도적", 0],
];

describe("현진건 단편선", () => {
  it("has the nineteen stories in order of first publication", () => {
    expect(work.books).toEqual(STORIES.map(([title]) => title));
  });

  it("has Korean metadata, with only the search title in English", async () => {
    const meta = await loadMeta();
    expect(meta.title).toBe("현진건 단편선");
    expect(meta.author).toBe("현진건");
    expect(meta.yearLabel).toBe("1920–1931");
    expect(meta.description).toBe(
      "「희생화」와 「빈처」에서 「운수 좋은 날」·「B사감과 러브레터」·「고향」을 거쳐 「서투른 도적」까지, 식민지 조선의 가난과 지식인의 번민을 그린 현진건의 단편 열아홉 편.",
    );
    // The one Latin letter is in a story's own title (B사감과 러브레터).
    for (const field of [meta.title, meta.author, meta.yearLabel, meta.description.replace("B사감", "")]) expect(field).not.toMatch(/[A-Za-z]/);
    expect(meta.books.map((book) => book.title)).toEqual(work.books);
    expect(meta.englishTitle).toBe("A Lucky Day and Other Stories");
  });

  it("cites a numbered part by its bare number and every other story by its own title, in reading order", () => {
    const expected = STORIES.flatMap(([title, parts], book) =>
      parts ? Array.from({ length: parts }, (_, i) => [book, String(i + 1)]) : [[book, title]],
    );
    expect(work.sections).toEqual(expected);
    for (const [book, label] of work.sections) expect(/^\d{1,2}$/.test(label) || label === work.books[book], label).toBe(true);
    const order = work.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section >= order[i - 1])).toBe(true);
    // More than 2,000 characters each (동정 has 2,124): 15 passages or more before the boundary review,
    // which may join neighbours of a section with a space up to 488 characters, and 5 or more after it.
    for (const [title] of STORIES) expect(passagesOf(title).join(" ").length, title).toBeGreaterThan(2000);
  });

  it("opens with 희생화's first lines and closes with 서투른 도적's last", () => {
    // The first and last passages, or the first and last of a run the review joined with a space.
    expect(`${texts[0]} `.startsWith("어머님은 우리 남매를 다리고 사직골 막바지에서 쓸쓸한 가정을 이루어 있었다. 우리 아버지는 내가 세 살 먹던 가을에 돌아가셨다 한다. ")).toBe(true);
    // The old woman's unspoken words stay with '맘속으로 외치며', which finishes their sentence.
    expect(texts.slice(-2).join(" ")).toContain("이 동전 서 푼이나마 마저 받아라! 그리고 잘 살아라!” 맘속으로 외치며 이 동전을 던진 것이다. 우리의 얼굴을 향해서,");
    expect(texts.some((text) => text.includes("마저 받아라! 그리고 잘 살아라!” 맘속으로 외치며"))).toBe(true);
    expect(` ${texts.at(-1)}`.endsWith(" 우리의 얼굴을 향해서, 심장을 향해 이 동전 서 푼을 후려갈긴 것이다!…….")).toBe(true);
  });

  it("starts and ends each story on its own first and last lines", () => {
    const edges: Record<string, [string, string]> = {
      빈처: ["“그것이 어째 없을까?” 아내가 장문을 열고 무엇을 찾더니", "그의 눈에도 나의 눈에도 그렁그렁한 눈물이 물끓듯 넘쳐흐른다."],
      // The opening cry lost its second half on Wikisource in 2019; the 2008–2014 text has it.
      "술 권하는 사회": ["“아이그, 아야” 홀로 바느질을 하고 있던 아내는", "“그 몹쓸 사회가, 왜 술을 권하는고!”"],
      타락자: ["우리 둘이 ― C와 나 ― 명월관 지점에 왔을 때는", "어린 생명의 악착한 비명을 분명히 들은 듯싶었다……."],
      피아노: ["궐은 가정의 단란에 흠씬 심신을 잠그게 되었다.", "“참, 잘 치십니다그려.”"],
      "할머니의 죽음": ["‘조모주 병환 위독.’ 삼월 그믐날, 나는 이런 전보를 받았다.", "‘오전 삼시 조모주 별세.’"],
      "운수 좋은 날": ["새침하게 흐린 품이 눈이 올 듯하더니 눈은 아니 오고", "괴상하게도 오늘은! 운수가, 좋더니만…….”"],
      "B사감과 러브레터": ["C여학교에서 교원 겸 기숙사 사감 노릇을 하는 B여사라면", "셋째 처녀는 손으로 고인 때 모르는 눈물을 씻었다……."],
      // 고향 closes on the song, which keeps its lines.
      고향: ["대구에서 서울로 올라오는 차중에서 생긴 일이다.", "인물이나 좋은 계집은\n유곽으로 가고요―"],
      동정: ["함박눈이 쏟아진 데다가 비가 나리고,", "이런 생각을 하매 나의 가슴은 더욱더욱 읍울에 잠기었다."],
      "신문지와 철창": ["나는 어쭙잖은 일로 삼남 지방 T경찰서 유치장에서", "그는 유치장에서까지 쫓겨 나고 만 것이다!"],
      // The last line stays with the words it reports.
      "정조와 약가": ["최주부는 조그마한 D촌이 모시고 있기에도", "“저런 것들은 정조도 모르고 질투도 모르는 모양이지!” 최주부는 눈이 부신 듯이 얼른 고개를 돌리며 혼자 중얼거렸다."],
    };
    for (const [title, [first, last]] of Object.entries(edges)) {
      const story = passagesOf(title);
      expect(story[0].startsWith(first), title).toBe(true);
      expect(story.at(-1)!.endsWith(last), title).toBe(true);
    }
    // The song's eight lines are its last passage, or follow the line break where the review joined the passage before.
    expect(passagesOf("고향").at(-1)!).toMatch(/(?:^|\n)볏섬이나 나는 전토는(?:\n[^\n]+){7}$/);
  });

  it("leaves out titles, source credits, date stamps, editors' notes and wiki markup", () => {
    const all = texts.join("\n");
    for (const leftover of ["『개벽』", "『조선의 얼골』", "(완결", "(10월 작)", "(1919년 9월)", "(6월 24일)", "（12월 3일 밤）", "편집자 주", "라이선스", "PD-old", "현진건", "일 비곡", "〈1922년〉"]) {
      expect(all, leftover).not.toContain(leftover);
    }
    for (const text of texts) {
      expect(text, text).not.toMatch(/[{}<>|=]|\[\[|\]\]|''|&[a-z]+;|&#\d+;/);
      expect(text, text).not.toMatch(/\u001E|BREAK/);
    }
  });

  it("strips the all-Hanja glosses and keeps no placeholder or private-use character", () => {
    const gloss = /[\uAC00-\uD7A3][ \t]*[(\uFF08\u3014[\uFF3B][\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\u00B7\u30FB,\u3001 ]+[)\uFF09\u3015\]\uFF3D]/u; // a Hangul word, then a bracket of Hanja only
    for (const text of texts) {
      expect(text, text).not.toMatch(gloss);
      expect(text, text).not.toMatch(/[\uE000-\uF8FF\uFFFD\u25A1]/u); // no private-use, replacement or placeholder character
      expect(text, text).not.toMatch(/[\u1100-\u11FF]/); // no Old Hangul
      // No '?' standing for a lost syllable (a quotative may follow one: '앉아요?란 말을').
      expect(text, text).not.toMatch(/[가-힣]\?(?!(?:고|하고|하는|하며|하면서|하니|하자|하던|란|라고|라는|며)(?:[\s,.!?…”’]|$))[가-힣]/);
    }
    expect(texts.join("")).not.toMatch(/\(\(|\(\)/); // emptied glosses
  });

  it("applies its fixes: transcription slips, broken word spaces, the sentences gongu lost", () => {
    const all = texts.join(" "); // a fix may straddle two passages
    for (const fixed of [
      "그의 입후가 아니될 수 없었다", // 타락자: gongu '그 의입후( 入後) 가'
      "그의 보얀 손이 재불동하며",
      "신문 박을 종이도",
      "갈 거 자 설워 마라, 보낼 송 자 나도 있다",
      "봄바람 모양으로 나의 마음을",
      "옳을지 정신을 모으고",
      "연분홍 고사저구리",
      "거짓이면서도 거짓이 아닌 듯싶었다. 희롱이면서도 희롱이 아닌 듯싶었다.", // from the twin
      "나를 덥혀 주셔요! 북돋워 주셔요!”",
      "가슴이 메어지는 듯하여요",
      "야단을 만났습니다……. 내 한 몸만",
      "그렇게 아니 오실 줄을 몰랐어요……. 그 이튿날",
      "생각하던 대로 된 것 같아요.…… 그런데",
      "찾던 집을 찾기는 찾았다. C는",
      "아내가 하도 머뭇머뭇하기로 보다못하여 내가 재촉을 하였다.", // 빈처, from the twin
      "후 ― 한숨을 내쉬었다", // 빈처: gongu types the dash as '-'
      "“아이그, 아야”", // 술 권하는 사회
      "“아아 답답해!” ―문득",
      "일본 ×××대학을", // 피아노
      "깽깽이 시루는 이의 손을", // 까막잡기
      "처음엔 실없는 거짓말로 알았고", // 그리운 흘긴 눈
      "나무아미타불, 나무아미타불.",
      "둘째 번에 오십 전 ― 아침 댓바람에", // 운수 좋은 날
      "꺾어들어 평탄한 길을", // 동정
      "밟지 않은 풀밭은 아름다웠다", // 정조와 약가
      "이 한숨이야말로 그의 슬픔과", // 서투른 도적
      "그리 쉽사리 내어 놓았을까?",
      "안해는 일부러 저녁을", // 타락자: gongu '안 해는', which reads as 'not doing'
      "안해는 없었다",
      "바루 여자석 옆", // 까막잡기, the twin: 바로 여자석 옆
      "곤봉을 휘두르고", // 신문지와 철창, editorial conjectures
      "고분고분히 거행을 않는다고",
      "무서운 장면―제 명령대로", // gongu
      "아니야요? ― 그 때는", // 그리운 흘긴 눈: gongu wraps after the dash
      "그이는 ― 죽어가면서도",
    ]) {
      expect(all, fixed).toContain(fixed);
    }
    for (const broken of [
      "그 의입후", "손 이재 불", "신 문 박을", "갈거자", "물끄더미", "말아다.", "모양으로나의", "정신을 모르고", "국사저구리", "편집자 주",
      "가슴 이 메어", "다.…….", "…….그", "찾았다.C", "xxx", "깽깽이시루는", "거것말로", "평탄한길을", "풀팥은", "이 한 숨이야말로", "놓았을까 그는",
      "안 해는", "바루 자석", "곤붕", "겨행", "앓는다고", "제명령대로", "”연해연방",
    ]) {
      expect(all, broken).not.toContain(broken);
    }
    expect(all).not.toContain("-"); // dashes are ―, as in the twins
    expect(all).not.toContain("─"); // not gongu's box-drawing ─
  });

  it("keeps a quotation and the clause that finishes its sentence in one passage", () => {
    const quotative = /^(?:하고|하고는|하구|하며|하면서|하는|하니|하니까|하자|하여|하였다|했다|하더니|하던|하다가|하매|하면|하곤|하신다|한다|할 것이다|한 (?:뒤|것|마디)|라고|라며|라는|란|고)(?=[\s,.!?…]|$)/;
    // ('고 원수의 방!' in 불 opens on the demonstrative 고, 'that', not on a quotative.)
    expect(texts.filter((text) => quotative.test(text) && !text.startsWith("고 원수의 방!"))).toEqual([]);
    // Clauses with no subject of their own that finish a quotation's sentence ('…보라니?” 간신히 귀에
    // 들리리만큼 말하였다.'), and an aside in brackets.
    for (const tail of [
      "” 간신히 귀에 들리리만큼 말하였다.",
      "” 묻는다.",
      "” 고함을 지르고 뛰어가려다가",
      "” 사나운 어조로 몰풍스럽게 소리를 꽥 질렀다.",
      "” 길이 탄식을 하고 그만 쓰러졌다.",
      "” 울음 소리를 떨면서 무너지는 듯이",
      "” 혼자 주고받고 한다.",
      "” 스스로 탄식한다.",
      "” 대수롭지 않게 말을 던졌다.",
      "” 넋두리를 끈치지 않는다.",
      "” 배앝는 듯이 한마디 던졌다.",
      "” 소리를 내자 대번에",
      "(이러다간 내가 죽겠구먼! 죽겠구먼! 어서 잠을 깨야지, 깨야지) 하면서도",
      "“해동관에서 나를 부르지 않았어요?” 한 것은",
      "“S씨! S씨! 주무셔요?” 한다.",
      // A speech with an aside that ends in a full stop (신문지와 철창), and a sentence a dash carries on (까막잡기).
      "“나아래(그는 나으리란 말이 서툴던지 이렇게 발음하였다.) 이래 있는 사람은 밥도 안 주는기오?”라고 애원하기도 하였다.",
      "사지 않았던들 ― 그들은 일등표를 산 덕택에 바루 여자석 옆 악단 멀지 않게 자리를 잡을 수 있었다. ― 구경도 못 하고 돌아설 뻔하였다.",
    ]) {
      expect(texts.filter((text) => text.includes(tail)), tail).toHaveLength(1);
    }
    expect(texts.filter((text) => /[.!?]\)”$/.test(text))).toEqual([]); // no speech closed after its aside
    expect(texts.join("\n")).not.toMatch(/\u2063/); // the invisible separator is removed
  });

  it("keeps every passage playable: balanced quotation marks, under the hard cap, no repeats", () => {
    for (const text of texts) {
      expect(text, text).not.toMatch(/“”|‘’|”“|’‘/); // no empty or run-together quotations
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(count(text, /‘/g), text).toBe(count(text, /’/g));
      expect(count(text, /\(/g), text).toBe(count(text, /\)/g));
      expect(count(text, /"/g) + count(text, /'/g), text).toBe(0); // straight quotes are curled
      expect(text.length, text).toBeLessThanOrEqual(488);
      expect(text.length, text).toBeGreaterThanOrEqual(30);
    }
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["경멸하는 시선을 던지었다.", "남편이 돌아왔다."], // 술 권하는 사회
      ["화난다 하였다.", "어느 날 새벽,"], // 술 권하는 사회
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

// 상록수 (The Evergreen), 심훈: checks the built book file directly (public/books/sangnoksu.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=sangnoksu --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/sangnoksu.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/**
 * Where a block or a letter meets the text around it: a line break or a passage's edge. The boundary review
 * may merge neighbours of a chapter up to 488 characters, and a merge puts back the line break the cut took
 * out, so the checks hold before and after the review (checked against simulated merges from none to all).
 */
const BEFORE = "(?:^|\\n)";
const AFTER = "(?:\\n|$)";
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};

/** The author's 14 chapter titles, rebuilt over Wikisource's 17 subpages (checked against OKHC gongu:9000609). */
const CHAPTERS = [
  "쌍두취 행진곡",
  "일적천금",
  "기상나팔",
  "가슴속의 비밀",
  "해당화 필 때",
  "제3의 고향",
  "불개미와 같이",
  "그리운 명절",
  "반가운 손님",
  "새로운 출발",
  "이별",
  "이역의 하늘",
  "천사의 임종",
  "최후의 일인",
];
const HANJA = "\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uF900-\\uFAFF";

/**
 * Every block of short lines in the novel (':'-indented in the source, or the bare date and sign-off
 * of chapter 6's letter): songs and verse, the reveille, the receipt, the signboard, and the four
 * letter sign-offs. They are the only text set on lines of its own; the only other line breaks set
 * a letter off from the narration (LETTERS).
 */
const BLOCKS = [
  "어젯밤 비만 해도\n보리에는 무던하다.\n그만 갤 것이지\n어이 이리 굳이 오노.\n봄비는 찰지다는데\n질어 어이 왔는가.\n비 맞은 나뭇가지\n새 움이 뾰죽뾰죽.\n잔디 속잎이\n파릇파릇 윤이 난다.\n자네도 그 비를 맞어서\n정이 치나 자랐네.",
  "도도 도도 미도 도도\n솔도 도미도――\n미미 미미 솔미 솔미\n도미 솔솔 도――",
  "××만과 ××산이\n마르고 닳도록\n정들고 아름다운\n우리 한곡 만세!\n(후렴) 비바람이 험궂고\n물결은 사나워도\n피와 땀을 흘려 가며\n우리 고향 지키세!\n우리들은 가난하고\n힘은 아직 약하나\n송백같이 청청하고\n바위처럼 버티네!",
  "한 줌 흙도 움켜쥐고\n놓치지 말아라\n이 목숨이 끊기도록\n북돋우며 나가세!",
  "잠자는 자 잠을 깨고\n눈먼 자 눈을 떠라.\n부지런히 일을 하야\n살 길을 닦아 보세.",
  "만수산 만수봉에 만년장수 있사온데,\n그 물로 빚은 술을 만년 배에 가득 부어,\n이삼 배 잡수시오면 만수무강하오리다.",
  "높은 산에 눈 날리듯\n얕은 산에 재 날리듯\n억수 장마 비 퍼붓듯\n대천 바다 조수 밀듯",
  "얼씨구 좋다 절씨구\n지화자 좋다 저리시구",
  "삼천리 반도 금수강산\n하나님이 주신 내 동산",
  "일하러 가세! 일하러 가!",
  "一金 貳百七拾圓也 靑石洞婦人親睦契員 一同",
  "한 줌 흙도 움켜쥐고\n놓치지 말어라.\n이 목숨이 끊지도록\n북돋우며 나가자!",
  "오락한 곳마다 모두 방황하여도\n일간두옥 내 집만한 곳이 없고나!",
  "날빛보다 더 밝은 천당\n믿는 것으로 멀리 뵈네.\n있을 곳 예비하신 구주\n우리들을 기다리시네.",
  "우리의 天使 蔡永信之柩",
  "××월 ××일\n당신께도 하나뿐인 채영신 올림",
  "××월 ××일 당신의 영신",
  "당신의 영원한 보호 병정",
  "×월 ××일 당신의 박동혁",
];

/**
 * The novel's letters, which are not in quotation marks, as [their first words, their last words
 * before any sign-off]: a line break sets each off from the narration around it inside a passage.
 * Those ending on a sign-off end their passage (see BLOCKS).
 */
const LETTERS: [string, string | null][] = [
  ["그날 밤은 여간 실례를", "더욱 감사하겠습니다."],
  ["……건강에는 자신이 있었건만,", "그곳에 도착할 예정입니다."],
  ["무한한 감사와 가슴 벅찬", null],
  ["사업이 첫째구, 연애는", "어떻게 허면 좋을까요?"],
  ["청석골의 친절한 여러 교인과", null],
  ["무사히 퇴원하신 것을", null],
  ["전 선생님 보구 싶어요.", "저만 두구 보께요."],
  ["이제야 취조가 일단락이", "혈색 좋은 얼굴을 보여 주십시오."],
  ["지금 놓여 나오는 길입니다.", null],
];
/** Hanja the author's text needs: the signboard, the receipt, and the glosses kept on purpose. */
const KEPT_HANJA = ["天使 蔡永信之柩", "一金 貳百七拾圓也 靑石洞婦人親睦契員 一同", "정말(丁抹)", "높을존(尊)자", "사랑애(愛)자"];

describe("상록수 (sangnoksu)", () => {
  it("is one book, 상록수", () => {
    expect(book.id).toBe("sangnoksu");
    expect(book.books).toEqual(["상록수"]);
    // 1,507 before the review; merging every boundary it may merge would leave 633.
    expect(book.passages.length).toBeGreaterThan(610);
    expect(book.passages.length).toBeLessThan(1600);
  });

  it("has Korean metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/ko/sangnoksu.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("상록수");
    expect(field("author")).toBe("심훈");
    expect(field("yearLabel")).toBe("1935–1936");
    expect(field("description")).toBe("한곡리와 청석골에서 농촌 계몽에 젊음을 바친 박동혁과 채영신의 이야기.");
    expect(field("category")).toBe("novels");
    // Only the search title stays in English.
    expect(field("englishTitle")).toBe("The Evergreen");
    for (const name of ["title", "author", "yearLabel", "description"]) expect(field(name), name).not.toMatch(/[A-Za-z]/);
  });

  it("has the novel's 14 titled chapters, in order, labelled '제N장 <title>'", () => {
    expect(book.sections).toEqual(CHAPTERS.map((title, i) => [0, `제${i + 1}장 ${title}`]));
    expect(book.sections[0][1]).toBe("제1장 쌍두취 행진곡");
    expect(book.sections[13][1]).toBe("제14장 최후의 일인");
    // No English anywhere in the book title or the labels.
    for (const text of [...book.books, ...book.sections.map(([, label]) => label)]) expect(text).toMatch(/^[가-힣0-9 ]+$/);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(13);
  });

  it("opens with the students' reception and closes with Dong-hyeok walking to the evergreens", () => {
    expect(
      texts[0].startsWith(
        "가을 학기가 되자, ○○일보사에서 주최하는 학생계몽운동에 참가하였던 대원들이 돌아왔다. 오늘 저녁은 각처에서 모여든 대원들을 위로하는 다과회가 그 신문사 누상에서 열린 것이다.",
      ),
    ).toBe(true);
    // (Over the last passage or the last two, which the review may join with a space.)
    expect(
      texts.slice(-2).join(" ").endsWith(
        "앞으로 가지가지 새로이 활동할 생각을 하며 걷자니, 그는 제풀에 어깻바람이 났다. " +
          "회관 근처까지 다가온 동혁은 누가 등뒤에서, '엇, 둘! 엇, 둘!' 하고 구령을 불러 주는 것처럼 다리를 쭉쭉 내뻗었다. 상록수 그늘을 향하여 뚜벅뚜벅 걸었다.",
      ),
    ).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("restores the syllables the Wikisource transcription lost (read in OKHC gongu:9000609)", () => {
    const all = texts.join(" ");
    for (const fixed of ["들으시구 여깄는 줄", "나 여깄에요.", "내 여깄에요.", "그 뙉볕에서", "너 멫 해 만에", "당최 벜에 들어설", "집구석 벜구석에서", "낼버텀 일쯕 오께요", "붙였다가 일쯕 일어나야", "빠질 차롈세."]) {
      expect(all).toContain(fixed);
    }
    expect(all).not.toMatch(/일뽢|차례세|계통문\(/);
  });

  it("leaves out markup, Hanja glosses, editorial notes and placeholders", () => {
    const gloss = new RegExp(`[\\uAC00-\\uD7A3] ?[(（〔［\\[][${HANJA}·,、 ]+[)）〕］\\]]`, "u");
    const withoutKept = (text: string) => KEPT_HANJA.reduce((t, kept) => t.replaceAll(kept, ""), text);
    for (const text of texts) {
      expect(text).not.toMatch(/[{}<>|=\[\]]|''|&[a-z]+;|&#\d+;/); // wiki or HTML markup
      expect(withoutKept(text)).not.toMatch(gloss); // 행진곡(雙頭鷲行進曲), 낫〔鎌〕
      expect(text).not.toMatch(/[\uE000-\uF8FF□�]/); // private-use glyphs (lost syllables, the build's placeholders), □, U+FFFD
      expect(text).not.toMatch(/[\u0000-\u0009\u000B-\u001F]/); // a leaked scene-break token
      expect(text).not.toMatch(/[가-힣]\?[가-힣]|(?:^|\s)\?[가-힣]/); // a lost syllable
      expect(text).not.toMatch(/찬송가 전문 생략|―-/); // the transcriber's note, dash artefacts
      expect(text.replace(/[ㄱㄴ](?=[허,]|부터)/g, "")).not.toMatch(/[ㄱ-ㅣ]/); // only the alphabet lesson's ㄱ, ㄴ
    }
    // Hanja is left only where the author's text needs it: the signboard, the receipt, 정말(丁抹)
    // (Denmark; without the gloss it reads as 'really'), and the 尊 and 愛 that the sentence is about.
    const hanja = new RegExp(`[${HANJA}]`, "u");
    expect(texts.filter((text) => hanja.test(text))).toHaveLength(5);
    for (const text of texts) expect(withoutKept(text)).not.toMatch(hanja);
    expect(count(texts.join(" "), /정말\(丁抹\)/g)).toBe(2);
    passageWith("'존경' 두 자의 높을존(尊)자가 떨어지고 그 대신으로 사랑애(愛)자가 또렷이 달렸다.");
  });

  it("sets songs, verse and sign-offs on lines of their own, and sets letters off from the narration", () => {
    for (const block of BLOCKS) {
      const at = texts.filter((text) => new RegExp(`${BEFORE}${escape(block)}${AFTER}`).test(text));
      expect(at, block).toHaveLength(1);
    }
    // A letter starts a passage or a line, and ends one.
    for (const [first, last] of LETTERS) {
      expect(passageWith(first), first).toMatch(new RegExp(`${BEFORE}${escape(first)}`));
      if (last) expect(passageWith(last), last).toMatch(new RegExp(`${escape(last)}${AFTER}`));
    }
    for (const text of texts) {
      // Every line break is inside a block, between a block and the text around it, or where a
      // letter meets the narration.
      let rest = BLOCKS.reduce((t, block) => t.replace(new RegExp(`(?<=${BEFORE})${escape(block)}(?=${AFTER})`), "§"), text);
      for (const [first, last] of LETTERS) {
        rest = rest.replace(new RegExp(`\\n(?=${escape(first)})`), "");
        if (last) rest = rest.replace(new RegExp(`(?<=${escape(last)})\\n`), "");
      }
      expect(rest.replace(/\n(?=§)|(?<=§)\n/g, ""), text).not.toContain("\n");
      expect(text).not.toMatch(/ \n|\n | {2}/);
    }
    // The narration that leads into a letter stays with its first words.
    passageWith("이번 편지는 퇴원을 하느라고 부산한 중에 급히 쓴 연필 글씨로,\n청석골의 친절한 여러 교인과");
    passageWith("금분이가 공책에다가 연필로 꼭꼭 박아서,\n전 선생님 보구 싶어요.");
    passageWith("바늘 구멍처럼 뚫어 놓은 봉함엽서의 가장자리를 조옥 뜯었다.\n이제야 취조가 일단락이 져서");
    // ...and the narration that resumes after a letter starts a line.
    passageWith("더욱 감사하겠습니다.\n동혁은 두번 세번 읽으며");
    passageWith("저만 두구 보께요.\n글자도 몇 자 틀리지 않고");
    // Dong-hwa's short letter is kept whole, with the sentence that introduces it.
    passageWith("아우의 급한 편지를 받고 한곡리로 돌아왔다.\n사업이 첫째구,");
    expect(passageWith("사업이 첫째구,")).toMatch(new RegExp(`이 일을 어떻게 허면 좋을까요\\?${AFTER}`));
    // A song stays with the lead-in it completes and the quotative line after it.
    passageWith("원재는 눈을 감고 생각하다가,\n날빛보다 더 밝은 천당\n믿는 것으로 멀리 뵈네.\n있을 곳 예비하신 구주\n우리들을 기다리시네.\n를 고요히 고요히 뜯기 시작하는데,");
    passageWith("그러면 윗반에서는『농민독본』을 펴놓고,\n잠자는 자 잠을 깨고\n눈먼 자 눈을 떠라.\n부지런히 일을 하야\n살 길을 닦아 보세.\n하며 목청이 찢어져라고");
    passageWith("풍악에 맞추어,\n만수산 만수봉에 만년장수 있사온데,\n그 물로 빚은 술을 만년 배에 가득 부어,\n이삼 배 잡수시오면 만수무강하오리다.\n하고 권주가를 부른다.");
    passageWith("대천 바다 조수 밀듯\n하고 이 댁에 돈과 곡식이 쏟아지고 밀려들라고 덕담을 늘어놓으면, 기생들은 대청 위에서,\n얼씨구 좋다 절씨구\n지화자 좋다 저리시구\n하고 팔을 벌리고");
    passageWith("현관 앞에 세워 놓은,\n우리의 天使 蔡永信之柩\n라고 흰 글씨로 쓴 붉은 명정 앞까지 와서 모자를 벗었다.");
    passageWith("정이 치나 자랐네.\n이런 때 이런 경우에 동혁이가 시를 좋아하는 사람이었다면");
    // A letter's sign-off ends its passage, or a line where the review joined the next to it.
    for (const signOff of ["따로이 쓰겠습니다.\n××월 ××일\n당신께도 하나뿐인 채영신 올림", "답장은 청석골로――\n××월 ××일 당신의 영신", "그것만이 부탁이외다.\n당신의 영원한 보호 병정", "실컷 하십시다.\n×월 ××일 당신의 박동혁"]) {
      expect(passageWith(signOff), signOff).toMatch(new RegExp(`${escape(signOff)}${AFTER}`));
    }
  });

  it("keeps every passage whole: balanced quotations, no dangling quotative or lead-in", () => {
    for (const text of texts) {
      expect(count(text, /"/g) % 2, text).toBe(0);
      expect(count(text, /'/g) % 2, text).toBe(0);
      expect(text, text).not.toMatch(/^["']*(?:하고|하는|하며|하면서도?|하다가|한다\.|는 |고 |라고 |를 |한 (?:것|뒤|다음|후))/);
      expect(text.length).toBeGreaterThanOrEqual(30);
      expect(text.length).toBeLessThanOrEqual(488);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // No passage ends on a lead-in: the longest, before Dong-hyeok's speech at the meeting, comes to 430
    // characters with the speech and its two quotatives, which a passage holds.
    expect(texts.filter((text) => /,["']*$/.test(text)).map((text) => text.slice(-12))).toEqual([]);
    // A short quotation, or a run of them, stays with the verb or the sentence that frames it.
    for (const frame of [
      '동혁이가, "여보게, 궁상은 고만 떨게. 온, 밥이 체허겠네그려." 하고 숟가락을 놓더니,',
      '"금분아, 너 왜 우니? 응 왜 울어? 선생님은 아무렇지두 않단다." 하고 달래 주고는,',
      '이이들은, "나두 가유." "선생님 우리두 갈 테유." 하고 뒤를 따른다.',
      '"이게 얼마 만인가?" "어디루 해 오는 길인가?" 하고 동시에 묻고는',
      '그러자, "웃을 얘기가 아니오!" "쉬― 조용들 헙시다." 하고 꾸짖듯 하는 소리가',
      '"얘, 저어기 우리 선생님 오신다." 한 아이가 외치자,',
      '하고 팔을 뽐내는 것을, "아서라. 그건 모기를 보구 환도를 뽑는 격이지,',
      '"어디 연설 말씀을 헐 줄 알어야지요." 한 것이 중요한 대화였다.',
      '뒤적거리더니, "금년에 활동한 계몽 대원 중에',
      '"얘, 흙이래두 끼얹어라, 어서 어서!" 동혁은 나직이 호통을 하며',
      // A lead-in stays with the speech it introduces; the cut moves inside the long speech before it.
      '하고 숟가락을 놓더니, "허지만, 우리 농민들의 육체는',
      '하고 주먹으로 테이블을 탁 치고는, "이 밖에 우리 남쪽 조선에밖에',
      "원재에게 업혀 내려왔다. 내려와서는 턱 쓰러지며 고만 정신을 잃었다.",
      // A longer speech keeps a short sentence that names its speaker.
      '별명을 지었어요." 입바른 소리 잘 하는 동화의 대답이다.',
      '"왜요? 선생님, 왜 글을 안 가르쳐 주신대유?" 그 중에 머리가 좀 굵은 아이가 발딱 일어나며 질문을 한다.',
      '주는 것이 몹시 불쾌합니다." 새되고 결곡한 목소리다.',
      '물참이 되기만 기다리는데, "여보게 동혁이――" 귀에 익은 목소리가 등뒤에서 들렸다.',
      // A run of thoughts stays with the quotative they share, as a run of speeches does.
      "큰 마당터까지 와서는, '칩칩허게 음식이나 얻어먹으러 애들까지 데리고 오는 줄이나 알지 않을까.' '아무튼 그 집의 경사날인데, 우르르 몰려가는 건 체면상 좀 재미 적은걸.' 하고 두세 번 돌쳐설까 하고 망설였다.",
      "참는 도리밖에 없다.' '자아를 희생할 줄 모르는 곳에,",
      // A short thought carried over two paragraphs is not cut either.
      "칠 할 가량이나 된다. 오십 이상 늙은이와 젖먹이를 빼어놓으면 거진 다 눈을 띄어 준 셈이다. 더구나 부인 친목계를",
      // The farmers' band: each sound comes before the player whose clause it belongs to.
      '"깽무깽, 깽깽, 깽무, 깽무, 깨갱깽." 상쇠잡이가 앞장을 서고, "떵떵 떵더꿍 떵기떵기 떵더꿍." 장구잡이는 뒤를 따른다.',
    ]) {
      passageWith(frame);
    }
    expect(passageWith("'아무튼 그 집의 경사날인데,")).toContain("'칩칩허게");
    expect(passageWith("오십 이상 늙은이와")).toContain("않느냐.' 하고 자못 만족한 웃음을 지었다.");
    // No passage ends on a short quotation that a '-고,' clause runs into: its main clause follows.
    expect(texts.filter((text) => /(?<![하허])고, (["'])[^"']{1,38}\1$/.test(text))).toEqual([]);
  });

  it("opens and closes the quotation marks of a speech or thought that runs past a passage", () => {
    // Each of these is in the middle of a speech too long for one passage (Dong-hyeok's speeches at
    // the reception and the opening of the hall, the prayer for Yeong-sin): its passage opens it.
    for (const inside of [
      "첫해에는 아이들을 잔뜩 모아는 놨어두",
      "지금부터 육칠 년 전 노서아의 청년들이",
      "'아이구 인제는 죽는구나', '너나 헐 것 없이",
      "다만 한 가지 자랑하고 싶은 것은, 이 집은",
      "주여! 그는 청춘입니다.",
      "주여! 오오, 사랑이 충만하신 주여!",
    ]) {
      const text = passageWith(inside);
      expect(count(text.slice(0, text.indexOf(inside)), /"/g) % 2, inside).toBe(1);
    }
    // A ' citation inside a speech stays in one passage, or where a passage ends in it, it is closed and
    // reopened inside the speech's marks.
    const cited = passageWith("내버려두지도 않는다.");
    if (cited.includes("항상 굳은 자신과 성산을")) expect(cited).toContain("내버려두지도 않는다. 항상 굳은 자신과 성산을");
    else {
      expect(cited).toMatch(/않는다\.'"(?: |$)/);
      expect(passageWith("항상 굳은 자신과 성산을")).toMatch(/(?:^| )"'항상/);
    }
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["따라 일어선다.", "두 사람은 큰길로"], // 제1장 쌍두취 행진곡
      ["이태나 되는 듯이――", "\"이게 무슨 소리야!\""], // 제2장 일적천금
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

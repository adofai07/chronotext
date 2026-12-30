// 김유정 단편선 (scripts/works/ko/kim-yu-jeong-stories.mjs): the built book file, read directly.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const work = JSON.parse(readFileSync(new URL("../../../public/books/kim-yu-jeong-stories.json", import.meta.url), "utf8")) as CompactWork;
const texts = work.passages.map(([, , text]) => text);
const bookOf = (passage: CompactWork["passages"][number]) => work.books[work.sections[passage[0]][0]];
const passagesOf = (book: string) => work.passages.filter((p) => bookOf(p) === book).map(([, , text]) => text);
/**
 * A passage opens (closes) with `piece`. The boundary review may join neighbouring passages of a section up
 * to 488 characters, with a space in prose, so the piece may also follow (precede) that space; 가을's bill of
 * sale and the line added to it stand on lines of their own, so a join beside them is a line break
 * (closesLine, and holdsLines for a passage that holds the bill whole). The checks hold before and after the
 * review (checked against simulated merges from none to all).
 */
const opensWith = (text: string, piece: string) => ` ${text}`.includes(` ${piece}`);
const closesWith = (text: string, piece: string) => `${text} `.includes(`${piece} `);
const closesLine = (text: string, piece: string) => `${text}\n`.includes(`${piece}\n`);
const holdsLines = (text: string, piece: string) => `\n${text}\n`.includes(`\n${piece}\n`);

/** Each story (book), in order of first publication. */
const STORIES = [
  "산골 나그네",
  "총각과 맹꽁이",
  "소낙비",
  "금 따는 콩밭",
  "노다지",
  "금",
  "떡",
  "산골",
  "만무방",
  "솥",
  "봄·봄",
  "아내",
  "심청",
  "봄과 따라지",
  "가을",
  "두꺼비",
  "이런 음악회",
  "동백꽃",
  "야앵",
  "생의 반려",
  "정조",
  "따라지",
  "땡볕",
  "연기",
];
/** 산골's five titled parts, as the 공유마당 text heads them. */
const PARTS = ["산", "마을", "돌", "물", "길"];

describe("김유정 단편선", () => {
  it("has Korean metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/ko/kim-yu-jeong-stories.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("김유정 단편선");
    expect(field("author")).toBe("김유정");
    expect(field("yearLabel")).toBe("1933–1937");
    expect(field("description")).toBe("「봄·봄」과 「동백꽃」을 비롯해 강원도 산골과 서울 뒷골목의 가난한 사람들을 해학으로 그린 단편 스물네 편.");
    expect(field("category")).toBe("series-canons");
    // Only the search title stays in English.
    expect(field("englishTitle")).toBe("Spring, Spring and Other Stories");
    for (const name of ["title", "author", "yearLabel", "description"]) expect(field(name), name).not.toMatch(/[A-Za-z]/);
  });

  it("has the twenty-four stories in order of first publication", () => {
    expect(work.books).toEqual(STORIES);
  });

  it("cites each story by its own title, and 산골 by its five titled parts, in reading order", () => {
    const expected = STORIES.flatMap((title, book): Array<[number, string]> =>
      title === "산골" ? PARTS.map((part) => [book, part]) : [[book, title]],
    );
    expect(work.sections).toEqual(expected);
    // No English left in a book title or a section label.
    expect([...work.books, ...work.sections.map(([, label]) => label)].filter((s) => /[A-Za-z]/.test(s))).toEqual([]);
    const order = work.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section >= order[i - 1])).toBe(true);
    // More than 3,000 characters each (연기 has 3,140): over 20 passages before the review, 8 or more after it.
    for (const title of STORIES) expect(passagesOf(title).join(" ").length, title).toBeGreaterThan(3000);
    // Each part of 산골 opens on its own first line.
    const openings = ["머리 위에서 굽어보던 햇님이", "두 손등으로 눈물을 씻고", "이뿐이는 남다른 부끄럼으로", "가득히 품에 찬 서러움을", "모든 새들은 어제와 같이"];
    PARTS.forEach((part, i) => {
      const section = work.sections.findIndex(([book, label]) => work.books[book] === "산골" && label === part);
      const first = work.passages.find(([s]) => s === section)!;
      expect(first[2].startsWith(openings[i]), part).toBe(true);
    });
  });

  it("opens with 산골 나그네's first lines and closes with 연기's last", () => {
    expect(
      texts[0].startsWith(
        "밤이 깊어도 술군은 역시 들지 않는다. 메주 뜨는 냄새와 같이 쾨쾨한 냄새로 방 안은 괴괴하다. 웃간에서는 쥐들이 찍찍거린다. 홀어머니는 쪽떨어진 화로를 끼고 앉아서 쓸쓸한대로 곰곰 생각에 젖는다.",
      ),
    ).toBe(true);
    expect(` ${texts.at(-1)}`.endsWith(" 이불속에는 아즉도 아까의 그 연기가 남아 있는것이다.")).toBe(true);
  });

  it("starts and ends each story on its own first and last lines", () => {
    const edges: Record<string, [string, string]> = {
      소낙비: ["음산한 검은 구름이 하늘에 뭉게뭉게 모여드는 것이", "아내를 모양내어 보냈다."],
      금: ["금점이란 헐없이 똑 난장판이다.", "“아이구!” 참혹한 비명이다."],
      솥: ["들고나갈거라곤 인제 매함지와 키쬬각이 있을뿐이다.", "「아니야 글세, 우리것이 아니라니깐 그러네 참!」"],
      "봄·봄": ["“장인님! 인젠 저…….”", "“이 자식! 장인 입에서 할아버지 소리가 나오도록 해?”"],
      아내: ["우리 마누라는 누가 보든지 뭐 이쁘다고는 안 할 것이다.", "아무렇게 따져도 나보담은 났지 않은가."],
      // The closing sentence, set on three lines in the record (the swallow's cry on the middle one), whole.
      심청: [
        "거반 오정이나 바라보도록 요때기를 들쓰고 누웠던",
        "때는 화창한 봄날이었다. 전신줄에서 물찌똥을 내려깔기며 “비리구 배리구.” 지저귀는 제비의 노래는 그 무슨 곡조인지 하나도 알려는 사람이 없었다.",
      ],
      동백꽃: ["오늘도 또 우리 수탉이 막 쫓기었다.", "산 위로 치빼지 않을 수 없었다."],
      "생의 반려": ["동무에 관한 이야기를 쓰는것이 옳지 않은 일일는지 모른다.", "낯을 찌프리는 사람이었다."],
    };
    for (const [title, [first, last]] of Object.entries(edges)) {
      const story = passagesOf(title);
      expect(story[0].startsWith(first), title).toBe(true);
      expect(story.at(-1)!.endsWith(last), title).toBe(true);
    }
  });

  it("leaves out headers, source credits, editors' glosses and date stamps", () => {
    const all = texts.join("\n");
    for (const leftover of ["출전", "(끝)", "김유정 <", "라이선스", "PD-old", "을해", "사소한 일에는", "(억세게 사나운)", "(알량한)", "(목수질)", "先綵", "닭벼슬을 좋아한다면서도"]) {
      expect(all, leftover).not.toContain(leftover);
    }
    // The edition's restoration brackets and the record's doubtful-syllable brackets are resolved.
    expect(all).not.toMatch(/\((?:꾸|여|랫|꼭두|견|갈|끓|매|엄짓|의|컹킹|붙)\)/);
    // Its Arabic numerals are back to words, and its hyphens to dashes.
    expect(all).toContain("한 초롱에 오륙십 전 떨어진다");
    expect(texts.filter((t) => /\d|\s-\s|[가-힣]-\s/.test(t))).toEqual([]);
  });

  it("keeps the sentences and words the Wikisource copies dropped", () => {
    const all = texts.join("\n");
    for (const kept of [
      "시방 생각하면 이때 죽었을 걸 혹 사관으로 살았는지도 모른다.",
      "구경을 나온 어머니. 아들은 어머니의 치맛자락을",
      "언제 구웠는지 아직도 더운 김이",
      "가무잡잡한 점순이의 얼굴이",
      "주먹이 들어온다. 때려라 때려라, 그래도",
      "배도 좋고 사과 과자도 좋고",
      "제법 나왔으나 그러나 그러나 뚝",
      "집에 돌아온 것은 이럭저럭",
      "벽을 두드리며 아리랑 찾는 놈에",
    ]) {
      expect(all, kept).toContain(kept);
    }
    expect(all).not.toContain("점순의의");
    expect(all).not.toContain("〈아리랑〉");
  });

  it("corrects the transcription slips each source has against the other", () => {
    const all = texts.join("\n");
    for (const [slip, fixed] of [
      ["곰살궃게", "이런 의미를 곰살궂게 간곡히"],
      ["모샇나보다", "고개만 기울일 뿐 소리는 못하나 보다."],
      ["앚아서는", "밝기가 무섭게 일어나 앉아서는"],
      ["바른 팔로 발꿈치를", "또 바른 팔로 다는 그 팔꿈치를"],
      ["들어오며며", "왜냐면 뭉태가 들어오며 「오늘두"],
      ["결딀수가", "당최 견딜수가 없어"],
      // Doubled syllables and a wrong particle of the 공유마당 records (솥, 생의 반려, 금), as
      // Wikisource reads them.
      ["직을를", "고생도 하직을 하자하니 구엽고도"],
      ["싶은 듯 누런", "산지 얼마 안되는 듯 싶은 누런 시게에 누런 줄이었다."],
      ["장번인인", "혼자 먹고 달아날 장번인 듯."],
      ["근식이을", "뒤에 우뚝 서있는 근식이를 돌아다보고"],
    ]) {
      expect(all, slip).not.toContain(slip);
      expect(all, fixed).toContain(fixed);
    }
  });

  it("puts a space between two words at a line wrap of the record, and none inside a word", () => {
    const all = texts.join("\n");
    for (const [glued, spaced] of [
      // Hard wraps of the 공유마당 text that the 가을 page set as spaces, a stray space inside a word of
      // the 이런 음악회 record, and a space the 동백꽃 page lost after a comma.
      ["복만이 가", "침을 발라셋것만 복만이가 또다시 공손히"],
      ["복만이 도", "그 담부터는 복만이도 영득이도 우리 동리에서"],
      ["바이오린 도", "실상 바이오린도 잘했거니와"],
      ["죽어라,죽어라", "제 닭 가지고 하듯이 또 죽어라, 죽어라, 하고 패는 것이다."],
      // A stray space before a closing bracket in the 솥 record.
      ["아고파! 」", "「아, 아, 아고파!」 하고 근식이가 응석을"],
      ["다행이라안", "불행 중 다행이라 안 할 수 없으리라."],
      ["버릇이있다", "더 떠먹는 버릇이 있다."],
      ["있었는데아마", "오래 있었는데 아마 그때"],
      ["원이어디서", "돈 이백 원이 어디서 생기겠는가."],
      ["부딪쳐면상을", "옆집 돌담에 부딪쳐 면상을 깐 것만"],
      ["낳아봐서그래", "애를 못 낳아봐서 그래.”"],
      ["띠여볼려니까아", "붙잡고 띠여볼려니까 아, 아, 나 죽는다."],
      ["그와가치", "말하자면 그와 가치 생의 절망을"],
      ["아 내보다도", "어멈은 뭐랬는가. 아내보다도 더 분한 듯이"],
      ["어깨 가,", "구부정한 그 어깨가, 정숙이는"],
      ["월급에 서", "그 월급에서 오원, 십원,"],
    ]) {
      expect(all, glued).not.toContain(glued);
      expect(all, spaced).toContain(spaced);
    }
  });

  it("keeps its two longest sentences whole, each as a passage of its own", () => {
    // About 445 characters, with no boundary inside to split at (the module's `long`).
    for (const [start, end] of [
      ["징역살이 맨 마지막 밤이 깊었을 제", "몸 잘 갖고 있으라 하고 딱 떼는 것이 아닌가."],
      ["잠시 입을 삐죽이 내밀고", "똑똑히 일곱 손가락을 펴뵈는 것이다."],
    ]) {
      const passage = texts.find((t) => t.includes(start));
      expect(passage, start).toBeDefined();
      expect(opensWith(passage!, start) && closesWith(passage!, end), start).toBe(true);
    }
    expect(texts.filter((t) => t.length > 488)).toEqual([]);
  });

  it("keeps a quotation and the quotative verb that finishes its sentence in one passage", () => {
    // Any form of 하다 or the quotative 라 after a closing quotation mark, as the chunker reads it (the
    // 1930s records glue the next word on: '하고대뜸'). No passage after a quotation opens with one.
    const quotative = /^(?:하|허|해|했|한|할|함|합|하였|하셨|하시|라|이라|란)[가-힣]{0,6}(?=[\s,.!?…'"”’」』〉》)]|$)/;
    // ('한 고랑을 마치고', one furrow, and '하지만', but, open sentences of their own.)
    const ownSentence = /^(?:한 고랑|하지만 )/;
    const split = work.passages.filter(
      ([section, , text], i) =>
        i > 0 && work.passages[i - 1][0] === section && /[”"」』’'〉》]$/.test(work.passages[i - 1][2]) && quotative.test(text) && !ownSentence.test(text),
    );
    expect(split.map(([, , text]) => text)).toEqual([]);
    for (const whole of [
      // 봄·봄: the record has the quotation and '하고' on one line.
      "‘돈 있으면 양반이지 별게 있느냐!’ 하고 일부러 아랫배를",
      "\"에그머니!\" 하고 외마디를 질렀다.",
      "「왜 남의 솟은 빼가는거야?」 하고대뜸 게집에게로 달라붓는다.",
      "「누가 그따위 소릴 해 그래?」 할제에야 비로소 입을 여는것이",
      "\"뭐 울아버지가 그래 고자야?\" 할 양으로 열벙거지가 나서",
      // Unquoted words and their '하곤' (one sentence in the record).
      "눈총을 몹시 쏘았다. 이런 상년의 자식! 하곤 싶으나",
    ]) {
      expect(texts.some((t) => t.includes(whole)), whole).toBe(true);
    }
    // The invisible separator that holds them together is gone.
    expect(texts.filter((t) => /[⁣\u001F]/.test(t))).toEqual([]);
  });

  it("keeps a ‘…’ thought and a run of short cries inside a speech in one passage", () => {
    for (const whole of [
      "‘아아! 내 뭘 보구 그랬던가. 검붉은 그 얼굴,",
      "그 상판때기를 뭘 보구? 에! 추해!’ 하고 아씨는",
      "‘저게 눈물을 짓는 것이 아닌가? 정숙이가 왜 또 저렇게 풀이 죽었을까?",
      "아닐 텐데 ─’ 하고 경자는 아리송한 생각을",
      "‘애두! 누긴 걘 줄 아나? 아이 망할 년 같으니!",
      "그래 내게 도루 써먹는거야? 시큰둥헌 년! 제가 교양이 뭔지나 알며 그러나?’ 하고",
      "밤낮 저만 안다지. 그리고 그 교양인가 빌어먹을 건",
      "못 내보낸담? 쩨! 쩨! 쩨!” 하고 서방님은 도끼눈으로 혀를 찬다.",
      "\"점순아! 점순아! 이년이 바느질을 하다 말구 어딜 갔어?\" 하고",
      "“아! 아! 할아버지! 살려 줍쇼, 할아버지!” 하고 두 팔을",
      "닭이냐? 술이냐? 국수냐?\"",
    ]) {
      expect(texts.some((t) => t.includes(whole)), whole).toBe(true);
    }
  });

  it("spaces a quotation and its quotative verb where the record has them on two lines", () => {
    for (const title of ["봄·봄", "생의 반려", "야앵", "정조"]) {
      expect(passagesOf(title).filter((t) => /”하[가-힣]/.test(t)), title).toEqual([]);
    }
    expect(texts.some((t) => t.includes("“이 자식아! 성례구 뭐구 미처 자라야지!” 하고 만다."))).toBe(true);
  });

  it("keeps a sentence that runs on through a dash in one passage (the dash may end a sentence)", () => {
    for (const whole of [
      // 산골: the speech '소리가――' introduces (once across a stray scene break of the page).
      "뱃심 유한 소리가―― \"난 지팽이 꺾으러 왔다.\"",
      "이뿐이를 건너대고 하는 소리가―― \"너 데련님하고 그랬대지.\"",
      // 솥: a speech broken off with a dash, and the clause that finishes its sentence.
      "얼마쯤 보다가 「그게 그래봬두 두장은 헐씬 넘을걸 ―」 마주 싱그레 웃어주었다.",
    ]) {
      expect(texts.some((t) => t.includes(whole)), whole).toBe(true);
    }
    // 산골's 490-character sentence breaks where its source paragraph does, before one whole speech.
    expect(texts.some((t) => closesWith(t, "하고 되레 퉁명스러이 뻗댐에는 더 책하지 않고,"))).toBe(true);
    expect(texts.some((t) => opensWith(t, "\"어 망할 자식두 다 많어이!\" 하고") && t.includes("\"너보고 누가 밭 매달랬어? 가, 어여 가, 가.\" 하고"))).toBe(true);
  });

  it("ends every passage on a sentence end but three: a long sentence of 산골 and 가을's bill of sale", () => {
    // The same test as scripts/check-book.mjs, without its allowance for a final comma.
    const complete = /(?:[.!?…—―;:]|\])[\s'"’”」』〉》)\]*_]*$/;
    const expected: Array<[string, string]> = [
      // About 490 characters: broken at a comma before the speech the page sets apart.
      ["산골", "퉁명스러이 뻗댐에는 더 책하지 않고,"],
      // Unpunctuated in both sources.
      ["가을", "갑술년 시월 이십일\n조복만\n황거풍 전"],
      ["가을", "내 안해는 물러달라지 않기로 맹세합니다"],
    ];
    const open = work.passages.filter(([, , text]) => !complete.test(text.trim()));
    // The review may join the passage after one of them to it (after a space, or after the line break that
    // ends the bill's lines), so fewer may be left, but no other.
    for (const [book, end] of expected) expect(passagesOf(book).some((t) => (book === "가을" ? closesLine(t, end) : closesWith(t, end))), end).toBe(true);
    const left = expected.filter(([book, end]) => open.some((p) => bookOf(p) === book && p[2].endsWith(end)));
    expect(open.map((p, i) => [bookOf(p), p[2].slice(-(left[i]?.[1].length ?? 24))])).toEqual(left);
  });

  it("sets 가을's bill of sale on its own lines, as a passage of its own, and the line added to it", () => {
    // (A passage of its own before the review, which may join it to the sentences around it, on lines of its own.)
    const bill = "매매게약서\n일금 오십원야라\n우금은 내 안해의 대금으로써 정히 영수합니다\n갑술년 시월 이십일\n조복만\n황거풍 전";
    expect(texts.some((t) => holdsLines(t, bill))).toBe(true);
    const added = texts.find((t) => t.includes("써주라 하니까\n"));
    expect(closesLine(added!, "옆에서 복만이가 그대루 써주라 하니까\n어떠한 일이 있드라도 내 안해는 물러달라지 않기로 맹세합니다")).toBe(true);
    expect(passagesOf("가을").join("\n")).toContain("물러달라지 않기로 맹세합니다\n그제서야 조끼 단추구녁에");
    // Its six line breaks, and those that set it off where the review joined a passage to it, are the only ones in the work.
    const rest = texts.map((t) => t.replace(bill, "§").replace("써주라 하니까\n어떠한", "써주라 하니까 어떠한").replace(/\n(?=§)|(?<=§|맹세합니다)\n/g, ""));
    expect(rest.filter((t) => t.includes("\n"))).toEqual([]);
    expect(passagesOf("가을").join(" ").split("\n").length - 1).toBeGreaterThanOrEqual(6);
  });

  it("keeps the 공유마당 record's own spacing in 봄·봄 and 솥", () => {
    const all = texts.join("\n");
    for (const spaced of ["하고 내 귀를 뒤로 잡아당기며", "사실 장모님은 점순이보다도 귀때기", "일을 안 한다든가 집으로 달아난다든가", "산에 불 좀 놓았다구 징역 간 거", "제 애비번으로 노름질도하고 에미를", "않을것이다 허나 어미의", "약이올랐다 게집년이"]) {
      expect(all, spaced).toContain(spaced);
    }
  });

  it("has no leftover markup, all-Hanja glosses, private-use characters or placeholders", () => {
    const bad = (re: RegExp) => texts.filter((t) => re.test(t));
    expect(bad(/[{}<>[\]]|''|&[a-z]+;|&#\d+;|\|/)).toEqual([]);
    expect(bad(/[가-힣]\s?[(（[［〔][㐀-鿿豈-﫿·,、 ]+[)）\]］〕]/u)).toEqual([]);
    expect(bad(/[-�]/)).toEqual([]);
    expect(bad(/[□〇⎯]/)).toEqual([]);
    expect(bad(/[\u0000-\u0009\u000B-\u001F\u007F]/)).toEqual([]);
    expect(bad(/[A-Za-z]/)).toEqual([]);
    expect(bad(/[ᄀ-ᇿꥠ-꥿ힰ-퟿]/)).toEqual([]);
  });

  it("keeps word spacing whole: no split particles or tense infixes, no space before closing marks", () => {
    const bad = (re: RegExp) => texts.filter((t) => re.test(t));
    expect(bad(/ [었았였겠][가-힣]/)).toEqual([]);
    expect(bad(/[가-힣] [!?,.」』”)]/)).toEqual([]);
    expect(bad(/[.!?,…] [」』”’]/)).toEqual([]);
    // A comma between two words takes a space, except before the quotative '라고' ('아니다,라고').
    expect(bad(/[가-힣],(?!라고)[가-힣]/)).toEqual([]);
    expect(bad(/[가-힣][.?][가-힣]/)).toEqual([]);
    expect(bad(/ {2}/)).toEqual([]);
  });

  it("balances every quotation, ‘…’ thoughts included (Korean has no apostrophe)", () => {
    const count = (t: string, re: RegExp) => (t.match(re) ?? []).length;
    const unbalanced = texts.filter(
      (t) =>
        count(t, /“/g) !== count(t, /”/g) ||
        count(t, /"/g) % 2 === 1 ||
        count(t, /‘/g) !== count(t, /’/g) ||
        count(t, /「/g) !== count(t, /」/g) ||
        count(t, /『/g) !== count(t, /』/g),
    );
    expect(unbalanced).toEqual([]);
    // 따라지: the landlady's reply, whose opening mark the page lost, stays with the words it answers.
    expect(texts.some((t) => t.includes('"내 시방 죽는 몸이오. 가만있수." "글쎄 죽는 건 죽는 거고 방세는 방세가 아니오.'))).toBe(true);
  });

  it("keeps the passages on either side of a scene break apart, whatever a review would join", () => {
    // The passage after a scene break opens after a hard break (`breakBefore`, scripts/lib/scenes.mjs), which no merge
    // crosses: the last words before these breaks and the first after them stay in passages of their own.
    for (const [before, after] of [
      ["서서 기다리고 있었다.", "나뭇잎에서 빗방울은"], // 소낙비
      ["가분가분 내리달렸다.", "춘호는 아직도 분이"], // 소낙비
    ]) {
      expect(texts.filter((text) => text.includes(before)), before).toHaveLength(1);
      expect(texts.filter((text) => text.includes(after)), after).toHaveLength(1);
      expect(texts.some((text) => text.includes(before) && text.includes(after)), `${before} | ${after}`).toBe(false);
    }
  });
});

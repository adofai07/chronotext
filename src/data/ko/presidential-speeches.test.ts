// 대한민국 역대 대통령 연설 (presidential-speeches): checks the built book file directly
// (public/books/presidential-speeches.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=presidential-speeches --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/presidential-speeches.json", import.meta.url), "utf8")) as CompactWork;
/** The work's metadata, read from the module's source (the built file holds only books, sections and passages). */
const source = readFileSync(new URL("../../../scripts/works/ko/presidential-speeches.mjs", import.meta.url), "utf8");
const meta = source.slice(source.lastIndexOf("export default {"));
const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
const texts = book.passages.map(([, , text]) => text);
// The boundary review may merge neighbouring passages of a speech up to 488 characters, joining them as the cut
// parted them: with a space inside the text, with a line break where a heading or the closing lines meet it.
// The checks hold before and after it (checked against simulated merges from none to all).
const joined = texts.join("\n");
const bookOf = (section: number) => book.books[book.sections[section][0]];
/** One president's section labels, in order. */
const labelsOf = (president: string) => book.sections.filter(([b]) => book.books[b] === president).map(([, label]) => label);
/** One speech's passages, in order. */
const speech = (president: string, label: string) => {
  const s = book.sections.findIndex(([b, l]) => book.books[b] === president && l === label);
  expect(s, `${president} · ${label}`).toBeGreaterThanOrEqual(0);
  return book.passages.filter(([i]) => i === s).map(([, , text]) => text);
};

const PRESIDENTS = ["이승만", "윤보선", "박정희", "최규하", "전두환", "노태우", "김영삼", "김대중", "노무현", "이명박", "박근혜", "문재인", "윤석열"];
/** Speeches per president: the five kinds, all of 최규하's, 윤보선's inaugural. */
const SPEECHES = [55, 1, 102, 55, 42, 25, 27, 30, 33, 28, 18, 25, 12];
/** Every inauguration, labelled with the archive's titles. */
const INAUGURALS: Record<string, string[]> = {
  이승만: ["1948.7.24 대통령 취임사", "1952.8.15 대통령 취임사", "1956.8.15 제3대 대통령 취임사"],
  윤보선: ["1960.8.13 제4대 윤보선 대통령 취임사"],
  박정희: [
    "1963.12.17 제5대 대통령 취임식 대통령 취임사",
    "1967.7.1 제6대 대통령 취임사",
    "1971.7.1 제7대 대통령 취임사",
    "1972.12.27 제8대 대통령 취임식 취임사",
    "1978.12.27 제9대 대통령 취임사",
  ],
  최규하: ["1979.12.21 제10대 대통령 취임사"],
  전두환: ["1980.9.1 제11대 대통령 취임사", "1981.3.3 제12대 대통령 취임사"],
  노태우: ["1988.2.25 제13대 대통령 취임사"],
  김영삼: ["1993.2.25 제14 대통령 취임사"],
  김대중: ["1998.2.25 제15 대통령 취임사"],
  노무현: ["2003.2.25 제16 대 대통령 취임사"],
  이명박: ["2008.2.25 제17 대 대통령 취임사"],
  박근혜: ["2013.2.25 제18대 대통령 취임식"],
  문재인: ["2017.5.10 제19대 대통령 취임식"],
  윤석열: ["2022.5.10 제20대 대통령 취임식"],
};
const COMPLETE = /(?:[.!?…—―;:。！？；：]|\])[\s'"’”」』〉》)\]*_]*$/;
const SIGN_OFF = /,[’”"]?$/;

describe("대한민국 역대 대통령 연설 (presidential-speeches)", () => {
  it("has one book per president, in order of office, and one section per speech", () => {
    expect(book.id).toBe("presidential-speeches");
    expect(book.books).toEqual(PRESIDENTS);
    expect(PRESIDENTS.map((president) => labelsOf(president).length)).toEqual(SPEECHES);
    expect(book.sections).toHaveLength(453);
    // 15,414 before the review; merging every boundary it may merge would leave 5,684.
    expect(texts.length).toBeGreaterThan(5500);
    expect(texts.length).toBeLessThan(16500);
    // Passages never cross speeches: each section is one run of passages.
    expect(book.passages.every(([s], i) => i === 0 || s === book.passages[i - 1][0] || s === book.passages[i - 1][0] + 1)).toBe(true);
    expect(book.passages.at(-1)![0]).toBe(book.sections.length - 1);
  });

  it("has Korean metadata and credits the archive's KOGL Type 3 licence", () => {
    expect(field("title")).toBe("대한민국 역대 대통령 연설");
    expect(field("englishTitle")).toBe("Speeches of the Presidents of the Republic of Korea");
    expect(field("author")).toBe("역대 대통령");
    expect(field("category")).toBe("history-documents");
    expect(field("yearLabel")).toBe("1948–2024");
    expect(field("description")).toBe("이승만부터 윤석열까지 역대 대통령 열세 명의 취임사와 신년사, 3·1절·광복절 기념사, 국회 연설, 그리고 최규하의 연설 전부.");
    for (const name of ["title", "author", "yearLabel", "description"]) expect(field(name), name).not.toMatch(/[A-Za-z]/);
    expect(meta).toContain('credit: { text: "대통령기록관 연설기록, 공공누리 제3유형(출처표시·변경금지)", url: "https://www.pa.go.kr/research/contents/speech/index.jsp" }');
  });

  it("labels each speech '<date> <title>' in date order, with Latin letters only where the archive's title has them", () => {
    for (const president of PRESIDENTS) {
      const labels = labelsOf(president);
      expect(new Set(labels).size, president).toBe(labels.length);
      for (const label of labels) expect(label).toMatch(/^\d{4}(?:\.\d{1,2}){0,2} \S/);
      const years = labels.map((label) => Number(label.slice(0, 4)));
      expect(years.every((year, i) => i === 0 || year >= years[i - 1]), president).toBe(true);
    }
    // Hanja glosses and subtitles stay out of the labels; the date drops its leading zeros.
    expect(labelsOf("이승만")[0]).toBe("1948.7.24 대통령 취임사");
    expect(labelsOf("박정희")).toContain("1966.3.1 제47회 3·1절 경축사");
    expect(labelsOf("김영삼")).toContain("1997.10.20 1998년도 예산안제출에 즈음한 시정 연설");
    expect(labelsOf("이승만")).toContain("1948.8.15 해방 3주년 기념사");
    expect(labelsOf("이승만")).toContain("1955.7 이대통령 예산교서, 단기 4288년도 예산안에 대한 시정방침");
    expect(book.sections.map(([, label]) => label).filter((label) => /[A-Za-z]{2}/.test(label))).toEqual([
      "1952.12.31 UN군 장병에게 신년 멧세지",
      "2011.10.28 한·미 FTA 비준동의에 관한 국정 연설",
      "2018.1.1 2018 신년 산행 SNS 메시지",
    ]);
  });

  it("fixes the archive's wrong dates and title in the labels only", () => {
    // Most of 박근혜's records are dated a day early.
    for (const label of [
      "2013.3.1 제94주년 3·1절 기념식",
      "2013.8.15 제68주년 광복절 경축식",
      "2014.10.29 2015년도 예산안 시정연설",
      "2016.2.16 국정에 관한 국회 연설",
      "2016.6.13 제20대 국회 개원연설",
      "2016.10.24 2017 예산안 시정연설",
    ]) {
      expect(labelsOf("박근혜")).toContain(label);
    }
    // Every other 3·1절 and 광복절 label is dated on the day; these three keep the archive's dates.
    const labels = book.sections.map(([b, label]) => `${book.books[b]} ${label}`);
    expect(labels.filter((label) => /3·1절|삼일절/.test(label) && !/\.3\.1 /.test(label))).toEqual([
      "이승만 1952.2.29 삼일절에 제하여 이북 동포들에게 보내는 멧세지",
      "이승만 1952.3.3 3·1절 기념식 및 민족선언, 학도대회에서의 훈시",
      "이승만 1956.3.3 제37회 3·1절 기념사",
    ]);
    expect(labels.filter((label) => /광복절/.test(label) && !/\.8\.15 /.test(label))).toEqual([]);
    // The archive's '제44주년 광부절 경축사'; its text says 광복.
    expect(labelsOf("노태우")).toContain("1989.8.15 제44주년 광복절 경축사");
  });

  it("has every president's inaugural address, and no other inauguration", () => {
    for (const president of PRESIDENTS) expect(labelsOf(president).filter((label) => /취임(?:사|식)/.test(label)), president).toEqual(INAUGURALS[president]);
  });

  it("covers the five kinds of speech for every president who gave them", () => {
    for (const president of PRESIDENTS.filter((p) => !["윤보선", "최규하"].includes(p))) {
      const labels = labelsOf(president);
      expect(labels.some((label) => /3·1절|삼일절/.test(label)), president).toBe(true);
      expect(labels.some((label) => /광복|해방|8·15|정부수립|대한민국 50년/.test(label)), president).toBe(true);
      expect(labels.some((label) => /신년|새해/.test(label)), president).toBe(true);
      expect(labels.some((label) => /시정|국회|교서|국정 ?연설/.test(label)), president).toBe(true);
    }
    expect(labelsOf("박정희").filter((label) => /연두교서/.test(label))).toEqual([
      "1964.1.10 1964년 대통령 연두교서",
      "1965.1.16 1965년 대통령 연두교서",
      "1966.1.18 1966년 대통령 연두교서",
      "1967.1.17 1967년 대통령 연두교서",
    ]);
    expect(labelsOf("전두환").filter((label) => /국정연설/.test(label))).toHaveLength(7);
    // 최규하: all his speeches but the press conference and the two joint communiqués.
    const choi = labelsOf("최규하");
    expect(choi[0]).toBe("1979.10.27 국가비상시국에 관한 대통령권한대행 특별담화");
    expect(choi.at(-1)).toBe("1980.8.16 통일주체국민회의 대의원들에게 보내는 친서");
    expect(choi).toContain("1980.5.25 광주시민에게 보내는 특별담화");
    expect(choi.filter((label) => /기자회견|공동성명|신문발표/.test(label))).toEqual([]);
  });

  it("has the speeches of these kinds whose titles do not name them", () => {
    for (const label of [
      "1949.3.1 기미독립운동 정신",
      "1950.1.1 용기와 신념과 천우로 만난을 극복, 1950년을 희망으로 환영",
      "1950.4 4283년도(1950년) 예산에 대한 대통령 연설",
      "1952.1.1 4285년을 맞이하며",
      "1952.12.20 제15회 정기국회 개회식에 보내는 서한",
      "1953.8.15 독립절 기념사",
      "1953.12.29 이북동포들에게 보내는 년두사",
    ]) {
      expect(labelsOf("이승만")).toContain(label);
    }
    expect(speech("박정희", "1964.6.26 시국수습에 관한 대통령교서")[0].startsWith("존경하는 국회의장 그리고 의원 여러분!")).toBe(true);
    expect(speech("노태우", "1989.8.15 제44주년 광복절 경축사")[0].startsWith("친애하는 6천만 내외동포 여러분,")).toBe(true);
    // (The last passage, or the end of the run the review joined into it.)
    expect(` ${speech("문재인", "2018.1.1 2018 신년 산행 SNS 메시지").at(-1)}`.endsWith(" 국민 여러분, 지난해 정말 수고 많으셨습니다. 새해엔 더 큰 복 받으시고, 모두 건강하십시오.")).toBe(true);
  });

  it("opens with 이승만's 1948 inaugural and closes with 윤석열's 2024 광복절 address, word for word", () => {
    // The first passage, then the second (which the review may join to it with a space).
    expect(
      texts
        .slice(0, 2)
        .join(" ")
        .startsWith(
          "여러 번 죽었던 이 몸이 하나님의 은혜와 동포의 애호(愛護)로 지금까지 살아오다가 오늘에 이와 같이 영광스러운 추대(推戴)를 받은 나로서는 일변(一邊) 감격(感激)한 마음과 일변 심당(心當)키 어려운 책임을 지고 두려운 생각을 금하기 어렵습니다. " +
            "기쁨이 극(極)하면 우슴으로 변하여 눈물이 된다는 것을 글에서 보고 말을 들었든 것입니다. 요사이 나의 치하(致賀)하는 남여동포가 모다 눈물을 씻으며",
        ),
    ).toBe(true);
    // The dateline and signature close it, each on its own line; the archive's source note does not.
    expect(speech("이승만", "1948.7.24 대통령 취임사").at(-1)!.endsWith("만년반석(萬年盤石) 위에 세우기로 결심합니다.\n대한민국 30년 7월24일\n대한민국 대통령 이승만")).toBe(true);
    expect(bookOf(book.passages.at(-1)![0])).toBe("윤석열");
    expect(book.sections.at(-1)![1]).toBe("2024.8.15 제79주년 광복절 경축식");
    expect(` ${texts.at(-1)}`.endsWith(" 더 큰 대한민국, 통일 대한민국으로 더 굳게 손잡고 우리 모두 힘차게 나아갑시다! 감사합니다.")).toBe(true);
  });

  it("keeps the archive's wording: the spelling of the day, Hanja glosses, typos and lost characters", () => {
    for (const kept of [
      "죽었던 민족이 다시 사는 것이 오날 이에서 표면(表面)되는 까닭입니다.",
      "겨레가 쌓은 이 성단에 서게 되었읍니다.",
      "금년 8?15 경축일은 민국독립 제2회 기념일로서",
      "창조경제?문화융성을 통한 일자리 창출",
      "새로운 대한민국을 향해 첫걸음을내딛습니다.",
      "이것이 곧 3ㆍ1의 眞正한 정신(精神)인 것입니다.",
      "풍우표요(風雨飄?)한 이 처지에서",
    ]) {
      expect(joined).toContain(kept);
    }
  });

  it("joins lines broken inside a sentence, and sets headings, slogans and sign-offs on lines of their own", () => {
    // 윤석열's teleprompter lines, 윤보선's wrapped paragraph, a word the archive broke over two lines.
    expect(joined).toContain("올해는 정전협정 체결 70주년이자 한미동맹 체결 70주년이 되는 해입니다.");
    expect(joined).toContain("국민의 복리를 위해서는 내 신명을 걸기로 했거니와");
    expect(joined).toContain("역사상 가장 훌륭한 ‘인류화합의 축제’");
    expect(joined).toContain("어려움이 가중될 것으로 예상되는 농어촌 지역이");
    expect(joined).toContain("우리들에게는 대의명분에 입각한 국정토론만이");
    // A heading opens the passage it heads, or a line where the review joined that passage to the one before.
    for (const heading of ["<민국의 안전>\n민국정부가 수립되던", "2. 경제부흥\n존경하는 국민 여러분,", "<외교,국방>\n정부는 지난 해의 국제정세와"]) {
      expect(texts.some((text) => `\n${text}`.includes(`\n${heading}`)), heading).toBe(true);
    }
    // The second of 이승만's two 1952 New Year messages opens under its own title (its third passage before the review).
    expect(speech("이승만", "1952.1.1 4285년을 맞이하며").some((text) => `\n${text.normalize("NFC")}`.includes("\n연두사(年頭辭)\n공산군의 침략으로"))).toBe(true);
    expect(speech("노태우", "1992.6.29 제14대 국회 개원식 연설")[0].startsWith("희망(希望)의 정치 창조(創造)의 정치\n존경하는 국회의장")).toBe(true);
    expect(speech("김대중", "2000.8.15 제55주년 광복절 경축사")[0].startsWith("- 평화와 도약의 한반도시대를 엽시다 -\n존경하고 사랑하는 국민 여러분!")).toBe(true);
    expect(speech("이승만", "1950.3.1 해외동포에게 보내는 삼일절 기념사").at(-1)!.endsWith("\n단기 사이팔사년 삼월 일일\n대한민국 대통령\n리승만")).toBe(true);
    // Every other line break is one of these.
    for (const text of texts) expect(text).not.toMatch(/\n\n|^\n|\n$/);
  });

  it("leaves out only the title blocks, the archive's notes, a second item and two speeches' footnotes", () => {
    expect(joined).not.toMatch(/담화집|훈화록|週報|『주보』|財政』|중앙문화협회|방송요지/);
    for (const title of ["2015년도 예산안 대통령 시정연설", "제70주년 광복절 경축사\n", "2009년 01월 02일", "<임인년 새해가 밝았습니다.>", "(1952.1.1)"]) {
      expect(joined).not.toContain(title);
    }
    // The 1950 New Year broadcast ends on its last sentence, the 1953 광복절 address before the statement on handicrafts.
    expect(
      ` ${speech("이승만", "1950.1.1 용기와 신념과 천우로 만난을 극복, 1950년을 희망으로 환영").at(-1)}`.endsWith(
        " 그러나 이것을 우리의 용기와 신념과 천우로 다 정복하고 나갈 것이니 이로서 1950년을 기쁜 마음과 많은 희망으로 환영하는 바이다.",
      ),
    ).toBe(true);
    expect(speech("이승만", "1953.8.15 독립절 기념사").at(-1)!.endsWith("어떻게 하든지 좀 더 연명만 해서 참아 주기를 부탁하는 바입니다.")).toBe(true);
    expect(joined).not.toMatch(/일용품을 자족자급하라|수공업이 관계되는 예전 방식/);
    // C1 control characters, the archive's mojibake; the rest of the garbled words stays.
    expect(joined).not.toMatch(/[\u0080-\u009F]/);
    expect(joined).toContain("마치 뮤r의 실책을 갑흔 것");
    expect(joined).toContain("넘실거리는 들却?격양가소리도");
    // The footnotes and their markers ('보도1)').
    expect(joined).not.toMatch(/[가-힣.]\d\)|(?:^|\n)\d\) /);
    expect(joined).toContain("새로운 물결이 태동하고 있다고 보도하는 등");
    expect(joined).toContain("유엔의 평화유지 활동에도 적극 참여하고 있습니다.");
    // A post's headline goes; the sentence that repeats it stays.
    expect(speech("문재인", "2022.1.1 2022 임인년 새해 메시지")[0].startsWith("임인년 새해가 밝았습니다.")).toBe(true);
  });

  it("has none of the kinds of record left out", () => {
    const labels = book.sections.map(([, label]) => label);
    // Press conferences, interviews, receptions and meals, guest books; party-political items; foreign parliaments.
    expect(labels.filter((label) => /회견|인터뷰|대담|간담회|오찬|만찬|다과|리셉션|인사회|교례회|하례|법회|방명록|공동성명/.test(label))).toEqual([]);
    expect(labels.filter((label) => /당원|전당대회|창당|총재|동지에게|민주정의당|민주자유당|신한국당|국민의힘|지원방송/.test(label))).toEqual([]);
    expect(labels.filter((label) => /(?:일본|헝가리|몽골)\s*국회|전국회원대회|국회의원연맹/.test(label))).toEqual([]);
    // 윤보선's two 조선일보 reports, Q&A transcripts, texts in English.
    expect(labelsOf("윤보선")).toEqual(["1960.8.13 제4대 윤보선 대통령 취임사"]);
    expect(joined).not.toMatch(/출처\s*:\s*조선일보|(?:^|\n)(?:질문|답변)\s*:/);
    for (let s = 0; s < book.sections.length; s++) {
      const text = book.passages.filter(([i]) => i === s).map(([, , t]) => t).join(" ");
      expect((text.match(/[A-Za-z]/g) ?? []).length, book.sections[s][1]).toBeLessThan((text.match(/[가-힣]/g) ?? []).length / 5);
    }
    // Two mis-filed records.
    expect(labels).not.toContain("1957 제38회 3·1절 리대통령 기념사");
    expect(labels).not.toContain("1956.3.2 3·1절 기념식전의 질서정연함에 대하여");
  });

  it("keeps one copy of each speech", () => {
    // 이승만's year-only records repeat dated ones ('1952 신년축하사' is the first message of 1952.1.1); one stands alone.
    expect(labelsOf("이승만").filter((label) => /^\d{4} /.test(label))).toEqual(["1955 일본거류 동포들에게 신년만복을 축하(메시지)"]);
    expect(speech("이승만", "1952.1.1 4285년을 맞이하며")[0].startsWith("내가 오랫동안 몸이 피곤했든 여지에 이 신년 기회를 이용하여")).toBe(true);
    expect(labelsOf("이승만").filter((label) => label.startsWith("1950.8.15"))).toEqual(["1950.8.15 기념사, 제2회 광복절을 맞이하여"]);
    // The 담화집's shortened 1949 3·1절 address ('국가 민족을 수호하라') gives way to the full one.
    expect(labelsOf("이승만").filter((label) => label.startsWith("1949.3."))).toEqual(["1949.3.1 기미독립운동 정신"]);
    expect(texts.filter((text) => text.includes("30년전 오늘에 13도 대표인 33인이") || text.includes("30년 전 오늘에 13도 대표인 33인이"))).toHaveLength(1);
    expect(labelsOf("문재인").filter((label) => label.startsWith("2019.3.1") || label.startsWith("2019.8.15"))).toEqual([
      "2019.3.1 제100주년 3·1절 기념식",
      "2019.8.15 제74주년 광복절 경축식",
    ]);
    expect(texts.filter((text) => text.includes("오늘 취임식에서 내가 다시 지게 되는 책임은"))).toHaveLength(1);
  });

  it("keeps every sentence whole on a card unless it is longer than one, cutting those at a comma where it can", () => {
    const lengths = texts.map((text) => text.length);
    expect(Math.max(...lengths)).toBeLessThanOrEqual(488);
    expect(Math.min(...lengths)).toBeGreaterThanOrEqual(53);
    // The passages that stop inside a sentence are 이승만's run-on sentences, and one passage ends on the archive's stray '¡'.
    const cut = book.passages.filter(([, , text]) => !COMPLETE.test(text.trim()) && !SIGN_OFF.test(text.trim()));
    // Under 0.2% of the 15,414 passages before the review (19); a merge never adds one, but lowers the passage count.
    expect(cut.length).toBeLessThan(31);
    for (const [s, , text] of cut) {
      expect(bookOf(s) === "이승만" || text.endsWith("감사합니다. ¡"), text.slice(-40)).toBe(true);
    }
  });
});

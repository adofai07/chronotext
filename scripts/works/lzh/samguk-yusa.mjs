// 삼국유사 (三國遺事, Memorabilia of the Three Kingdoms), by the monk 일연 (一然), about 1281: the
// classical-Chinese original (漢文, language "lzh").
//
// Source: 국사편찬위원회 (NIKH) 한국사데이터베이스's punctuated 원문, as published on data.go.kr
// (dataset 15053634, "교육부 국사편찬위원회_한국사데이터베이스 정보_삼국유사 원문", file version 20260810)
// under 공공누리 제1유형 (출처표시: free use and changes with the source credited, hence `credit`). The text
// is the 1512 정덕본 (규장각본) with NIKH's 2015 punctuation (표점). The ZIP is vendored byte for byte in
// scripts/sources/samguk-yusa/ and pinned by SHA-256, for the reasons given in samguk-sagi.mjs (the
// download id changes with each revision; the licence allows redistribution).
//
// Scope: the eight 편 as books, in order: 기이 (권1–2), 흥법 and 탑상 (권3), 의해 (권4), 신주, 감통, 피은
// and 효선 (권5). Left out: 왕력 (권1's chronological table), the byline that opens 권5 (國尊曹溪宗…
// 一然撰) and the closing title that ends it (三國遺事卷第五). Sections are the 조목 (entries), cited by
// volume and Korean reading ("제2권 · 만파식적"); NIKH's per-article Korean headings are editorial and
// not shown.
//
// Title lines: most entries open with their title on a line of its own ("万波息笛"), which is the
// section label and not repeated in the text. Where the title line carries the author's own note or
// words ("孝昭王代竹㫖郎（亦作竹曼，亦名智官）", "南扶餘·前百濟·北扶餘已見上"), it stays, as the first line of
// the entry's first passage, so the note is not lost; a title line whose note is too long to stay whole
// (五伽耶's) runs into the text instead, as a passage boundary may fall inside its note.
//
// Text and grouping as in samguk-sagi.mjs (see _hdb-xml.mjs): 원주 in （…）, NIKH's notes out, full-width
// punctuation, nested “…” as ‘…’, each entry grouped on its own; 일연's long notes run over passages
// more often than 김부식's, closed and reopened at each passage boundary ("…當矣。）" / "（而本朝…"). The
// verses are kept whole, though NIKH ends some of their lines with 。: the 향가, in 향찰 (Han characters
// read as Korean) and as printed, the other songs, and each 讚 and 解 quatrain (verseSpans), and every
// verse in regular lines (regularVerseSpans: the 太平頌, 調信's 詞, the 偈 of 南白月二聖, the poem on
// 包山's two sages). The ERRATA close speeches and quotations NIKH left open where 일연 resumes
// (checked against NIKH's own translation where the end was not plain), close a quotation left open
// inside a note, add the final 。 three paragraphs lack and move one misplaced 。; the words are never
// changed.

import { fileURLToPath } from "node:url";
import { scaled } from "../../lib/languages.mjs";
import { HAN, childLevels, groupWithNotes, hasLongNote, isClassicalChinese, levelParagraphs, loadVolumes, mainTitle, regularVerseSpans } from "./_hdb-xml.mjs";

const SOURCE = fileURLToPath(new URL("../../sources/samguk-yusa/sy-wonmun-20260810.zip", import.meta.url));
const SOURCE_SHA256 = "a68f6c2e7df8da85f1321c71d69a02ced24cb49e1f42b70af4e99db66aa697f6";

/** Each 편 (an XML level2, by its title) → the book it belongs to. 기이 spans 권1 and 권2. */
const PARTS = {
  紀異第一: "기이",
  紀異第二: "기이",
  興法第三: "흥법",
  塔像第四: "탑상",
  義解第五: "의해",
  神呪第六: "신주",
  感通第七: "감통",
  避隐第八: "피은",
  孝善第九: "효선",
};
/** 권1's chronological table, a level2 like the 편. */
const LEFT_OUT = new Set(["王曆"]);
const BOOKS = [...new Set(Object.values(PARTS))];

/**
 * Each entry (조목, an XML level3) → [its title in the XML, the Korean label]: the title's Korean
 * reading, as in NIKH's Korean headings, with the XML's separators (·) and reign numbers in digits
 * ("제18대 실성왕"). A title that no longer matches throws, so a revised source cannot shift labels.
 */
const SECTIONS = {
  sy_001_0020_0010: ["叙曰", "서왈"],
  sy_001_0020_0020: ["古朝鮮王儉朝鮮", "고조선 왕검조선"],
  sy_001_0020_0030: ["衛滿朝鮮", "위만조선"],
  sy_001_0020_0040: ["馬韓", "마한"],
  sy_001_0020_0050: ["二府", "이부"],
  sy_001_0020_0060: ["七十二國", "칠십이국"],
  sy_001_0020_0070: ["樂浪國", "낙랑국"],
  sy_001_0020_0080: ["北帶方", "북대방"],
  sy_001_0020_0090: ["南帶方", "남대방"],
  sy_001_0020_0100: ["靺鞨· 渤海", "말갈·발해"],
  sy_001_0020_0110: ["伊西國", "이서국"],
  sy_001_0020_0120: ["五伽耶", "오가야"],
  sy_001_0020_0130: ["北扶餘", "북부여"],
  sy_001_0020_0140: ["東扶餘", "동부여"],
  sy_001_0020_0150: ["高句麗", "고구려"],
  sy_001_0020_0160: ["卞韓 百濟", "변한 백제"],
  sy_001_0020_0170: ["辰韓", "진한"],
  sy_001_0020_0180: ["又四節遊宅", "우사절유택"],
  sy_001_0020_0190: ["新羅 始祖 赫居世王", "신라 시조 혁거세왕"],
  sy_001_0020_0200: ["第二 南解王", "제2대 남해왕"],
  sy_001_0020_0210: ["第三 弩禮王", "제3대 노례왕"],
  sy_001_0020_0220: ["第四 脫解王", "제4대 탈해왕"],
  sy_001_0020_0230: ["金閼智 脫解王代", "김알지 탈해왕대"],
  sy_001_0020_0240: ["延烏郞 細烏女", "연오랑 세오녀"],
  sy_001_0020_0250: ["未鄒王 竹葉軍", "미추왕 죽엽군"],
  sy_001_0020_0260: ["奈勿王金堤上", "나물왕 김제상"],
  sy_001_0020_0270: ["第十八代 實聖王", "제18대 실성왕"],
  sy_001_0020_0280: ["射琴匣", "사금갑"],
  sy_001_0020_0290: ["智哲老王", "지철로왕"],
  sy_001_0020_0300: ["眞興王", "진흥왕"],
  sy_001_0020_0310: ["桃花女 鼻荊郞", "도화녀 비형랑"],
  sy_001_0020_0320: ["天賜玉帶", "천사옥대"],
  sy_001_0020_0330: ["善德王 知幾三事", "선덕왕 지기삼사"],
  sy_001_0020_0340: ["眞德王", "진덕왕"],
  sy_001_0020_0350: ["金庾信", "김유신"],
  sy_001_0020_0360: ["太宗春秋公", "태종 춘추공"],
  sy_001_0020_0370: ["長春郞 罷郞", "장춘랑 파랑"],
  sy_002_0010_0010: ["文武王法敏", "문무왕 법민"],
  sy_002_0010_0020: ["万波息笛", "만파식적"],
  sy_002_0010_0030: ["孝昭王代竹㫖郎", "효소왕대 죽지랑"],
  sy_002_0010_0040: ["聖徳王", "성덕왕"],
  sy_002_0010_0050: ["水路夫人", "수로부인"],
  sy_002_0010_0060: ["孝成王", "효성왕"],
  sy_002_0010_0070: ["景徳王·忠談師·表訓大徳", "경덕왕·충담사·표훈대덕"],
  sy_002_0010_0080: ["惠恭王", "혜공왕"],
  sy_002_0010_0090: ["元聖大王", "원성대왕"],
  sy_002_0010_0100: ["早雪", "조설"],
  sy_002_0010_0110: ["興德王·鸚鵡", "흥덕왕·앵무"],
  sy_002_0010_0120: ["神武大王·閻長·弓巴", "신무대왕·염장·궁파"],
  sy_002_0010_0130: ["景文大王", "경문대왕"],
  sy_002_0010_0140: ["處容郞 望海寺", "처용랑 망해사"],
  sy_002_0010_0150: ["眞聖女大王·居陀知", "진성여대왕·거타지"],
  sy_002_0010_0160: ["孝恭王", "효공왕"],
  sy_002_0010_0170: ["景明王", "경명왕"],
  sy_002_0010_0180: ["景哀王", "경애왕"],
  sy_002_0010_0190: ["金傅大王", "김부대왕"],
  sy_002_0010_0200: ["南扶餘·前百濟·北扶餘", "남부여·전백제·북부여"],
  sy_002_0010_0210: ["武王", "무왕"],
  sy_002_0010_0220: ["後百濟·甄萱", "후백제·견훤"],
  sy_002_0010_0230: ["駕洛國記", "가락국기"],
  sy_003_0010_0010: ["順道肇麗", "순도조려"],
  sy_003_0010_0020: ["難陁闢濟", "난타벽제"],
  sy_003_0010_0030: ["阿道基羅", "아도기라"],
  sy_003_0010_0040: ["原宗興法 厭髑滅身", "원종흥법 염촉멸신"],
  sy_003_0010_0050: ["法王禁殺", "법왕금살"],
  sy_003_0010_0060: ["寶藏奉老 普德移庵", "보장봉로 보덕이암"],
  sy_003_0010_0070: ["東京興輪寺金堂十聖", "동경흥륜사금당십성"],
  sy_003_0020_0010: ["迦葉佛宴坐石", "가섭불연좌석"],
  sy_003_0020_0020: ["遼東城育王塔", "요동성육왕탑"],
  sy_003_0020_0030: ["金官城婆娑石塔", "금관성파사석탑"],
  sy_003_0020_0040: ["高麗靈塔寺", "고려영탑사"],
  sy_003_0020_0050: ["皇龍寺丈六", "황룡사장육"],
  sy_003_0020_0060: ["皇龍寺九層塔", "황룡사구층탑"],
  sy_003_0020_0070: ["皇龍寺鍾 芬皇寺藥師 奉德寺鍾", "황룡사종·분황사약사·봉덕사종"],
  sy_003_0020_0080: ["靈妙寺丈六", "영묘사장육"],
  sy_003_0020_0090: ["四佛山 掘佛山 萬佛山", "사불산 굴불산 만불산"],
  sy_003_0020_0100: ["生義寺石彌勒", "생의사석미륵"],
  sy_003_0020_0110: ["興輪寺壁畵普賢", "흥륜사벽화보현"],
  sy_003_0020_0120: ["三所觀音 衆生寺", "삼소관음 중생사"],
  sy_003_0020_0130: ["栢栗寺", "백률사"],
  sy_003_0020_0140: ["敏藏寺", "민장사"],
  sy_003_0020_0150: ["前後所藏舍利", "전후소장사리"],
  sy_003_0020_0160: ["弥勒仙花·未尸郎·真慈師", "미륵선화·미시랑·진자사"],
  sy_003_0020_0170: ["南白月二聖 努肹夫得 怛怛朴朴", "남백월이성 노힐부득 달달박박"],
  sy_003_0020_0180: ["芬皇寺千手大悲 盲兒得眼", "분황사천수대비 맹아득안"],
  sy_003_0020_0190: ["洛山二大聖 觀音 正趣 調信", "낙산이대성 관음 정취 조신"],
  sy_003_0020_0200: ["魚山佛影", "어산불영"],
  sy_003_0020_0210: ["臺山五萬眞身", "대산오만진신"],
  sy_003_0020_0220: ["溟州 五臺山寶叱徒太子傳記", "명주 오대산 보질도 태자 전기"],
  sy_003_0020_0230: ["臺山月精寺五類聖衆", "대산월정사오류성중"],
  sy_003_0020_0240: ["南月山", "남월산"],
  sy_003_0020_0250: ["天龍寺", "천룡사"],
  sy_003_0020_0260: ["鍪藏寺弥陁殿", "무장사미타전"],
  sy_003_0020_0270: ["伯嚴寺石塔舍利", "백엄사석탑사리"],
  sy_003_0020_0280: ["靈鷲寺", "영축사"],
  sy_003_0020_0290: ["有德寺", "유덕사"],
  sy_003_0020_0300: ["五臺山文殊寺石塔記", "오대산문수사석탑기"],
  sy_004_0010_0010: ["圓光西學", "원광서학"],
  sy_004_0010_0020: ["寶壤梨木", "보양이목"],
  sy_004_0010_0030: ["良志使錫", "양지사석"],
  sy_004_0010_0040: ["歸竺諸師", "귀축제사"],
  sy_004_0010_0050: ["二惠同塵", "이혜동진"],
  sy_004_0010_0060: ["慈藏定律", "자장정률"],
  sy_004_0010_0070: ["元曉不羈", "원효불기"],
  sy_004_0010_0080: ["義湘傳敎", "의상전교"],
  sy_004_0010_0090: ["蛇福不言", "사복불언"],
  sy_004_0010_0100: ["眞表傳簡", "진표전간"],
  sy_004_0010_0110: ["關東楓岳鉢淵藪石記", "관동풍악발연수석기"],
  sy_004_0010_0120: ["勝詮髑髏", "승전촉루"],
  sy_004_0010_0130: ["心地繼祖", "심지계조"],
  sy_004_0010_0140: ["賢瑜珈海華嚴", "현유가해화엄"],
  sy_005_0010_0010: ["密本摧邪", "밀본최사"],
  sy_005_0010_0020: ["惠通降龍", "혜통항룡"],
  sy_005_0010_0030: ["明朗神印", "명랑신인"],
  sy_005_0020_0010: ["仙桃聖母隨喜佛事", "선도성모수희불사"],
  sy_005_0020_0020: ["郁面婢念佛西昇", "욱면비염불서승"],
  sy_005_0020_0030: ["廣德嚴莊", "광덕엄장"],
  sy_005_0020_0040: ["憬興遇聖", "경흥우성"],
  sy_005_0020_0050: ["眞身受供", "진신수공"],
  sy_005_0020_0060: ["月明師兜率歌", "월명사 도솔가"],
  sy_005_0020_0070: ["善律還生", "선율환생"],
  sy_005_0020_0080: ["金現感虎", "김현감호"],
  sy_005_0020_0090: ["融天師 彗星歌－真平王代", "융천사 혜성가 진평왕대"],
  sy_005_0020_0100: ["正秀師救氷女", "정수사구빙녀"],
  sy_005_0030_0010: ["朗智乘雲 普賢樹", "낭지승운 보현수"],
  sy_005_0030_0020: ["緣會逃名 文殊岾", "연회도명 문수점"],
  sy_005_0030_0030: ["惠現求靜", "혜현구정"],
  sy_005_0030_0040: ["信忠掛冠", "신충괘관"],
  sy_005_0030_0050: ["包山二聖", "포산이성"],
  sy_005_0030_0060: ["永才遇賊", "영재우적"],
  sy_005_0030_0070: ["勿稽子", "물계자"],
  sy_005_0030_0080: ["迎如師", "영여사"],
  sy_005_0030_0090: ["布川山五比丘景徳王代", "포천산 오비구 경덕왕대"],
  sy_005_0030_0100: ["念佛師", "염불사"],
  sy_005_0040_0010: ["眞定師孝善雙美", "진정사효선쌍미"],
  sy_005_0040_0020: ["大城孝二世父母 神文代", "대성효이세부모 신문대"],
  sy_005_0040_0030: ["向得舍知割股供親 景德王代", "향득사지할고공친 경덕왕대"],
  sy_005_0040_0040: ["孫順埋兒 興德王代", "손순매아 흥덕왕대"],
  sy_005_0040_0050: ["貧女養母", "빈녀양모"],
};

/**
 * <newChar href="KC…"/> glyphs: 址, from NIKH's translation ("진여원(眞如院)터"); the glyph in 法王禁殺's
 * 讚 has no known code point (NIKH's 교감주 gives the 서울대규장각본's form as 羽+戍), so it is 〓.
 */
const NEW_CHARS = { KC00719: "址", KC03391: "〓" };

/** Paragraphs that are not 일연's text: the byline that opens 권5 and the closing title that ends it. */
const DROP = {
  sy_005_0010_0010_0010: ["國尊曹溪宗迦智山下麟角寺住持圓鏡冲照大禪師一然撰"],
  sy_005_0040_0050_0020: ["三國遺事卷第五"],
};

/**
 * Exact fixes per article (each must match once), all to NIKH's punctuation:
 * - a quotation or speech left open where 일연 resumes: the 史論 he quotes from 삼국사기 (sy_002 金傅大王),
 *   the 古典記 (sy_002 南扶餘), 長春's account (sy_003 敏藏寺, closed where NIKH's translation closes it),
 *   圓安's account (sy_004 圓光西學), the 金光寺夲記 (sy_005 明朗神印), the 仙桃山 goddess's words
 *   (sy_005 仙桃聖母) and 元曉's verse (sy_005 朗智乘雲);
 * - a quotation left open inside a note (sy_003 原宗興法, 郷傳云);
 * - a paragraph missing its final 。 (sy_001 靺鞨·渤海, sy_003 臺山五萬眞身 twice);
 * - a 。 one character early (sy_001 南解王: "或云呼貴人之稱。或曰次次雄", as 삼국사기 reads).
 */
const ERRATA = {
  sy_001_0020_0100_0050: [["靺鞨兵大入北境襲大嶺柵過泥河", "靺鞨兵大入北境襲大嶺柵過泥河。"]],
  sy_001_0020_0200_0020: [["呼貴人之。稱或曰", "呼貴人之稱。或曰"]],
  sy_002_0010_0190_0070: [["豈非隂徳也歟。新羅旣納", "豈非隂徳也歟。”新羅旣納"]],
  sy_002_0010_0200_0030: [["至三十一世義慈王歴一百二十年。", "至三十一世義慈王歴一百二十年。”"]],
  sy_003_0010_0040_0020: [["刑以僞傳王命。）", "刑以僞傳王命。”）"]],
  sy_003_0020_0140_0010: [["至此纔戌初即天寳", "至此纔戌初”即天寳"]],
  sy_003_0020_0210_0040: [["侍衛不知所歸於是還國", "侍衛不知所歸於是還國。"]],
  sy_003_0020_0210_0050: [["爲首一萬文殊", "爲首一萬文殊。"]],
  sy_004_0010_0010_0040: [["餘惟衣盋而已。（載逹凾。）", "餘惟衣盋而已。”（載逹凾。）"]],
  sy_005_0010_0030_0010: [["因名金光焉。（僧傳作金羽寺，誤。）", "因名金光焉。”（僧傳作金羽寺，誤。）"]],
  sy_005_0020_0010_0010: [["以爲恒規。（夲朝屈弗池龍", "以爲恒規。”（夲朝屈弗池龍"]],
  sy_005_0030_0010_0050: [["飛以微滴投龍淵。（云云。）", "飛以微滴投龍淵。”（云云。）"]],
};

/** A sentence longer than this is broken at its clauses (a passage's cap, less two added quotation marks). */
const LONGEST = scaled(650, "lzh") - 2;
/** groupProse's minKeep for classical Chinese: a paragraph's first sentence shorter than this joins the next. */
const MIN_KEEP = scaled(40, "lzh");
/** A passage that a cut inside a note or quotation leaves shorter than this joins the passage across the cut. */
const SHORT = scaled(80, "lzh");

/**
 * The songs quoted in the text, each kept whole, as [its book, its first characters, its last
 * characters before the final mark]: the fourteen 향가 in 향찰 (모죽지랑가, 헌화가, 안민가, 찬기파랑가,
 * 처용가, 서동요, 도천수대비가, 풍요, 원왕생가, 도솔가, 제망매가, 혜성가, 원가, 우적가), the 海歌 and the
 * 龜旨歌. NIKH ends some of their lines with 。, which would otherwise let a passage end mid-song. Each
 * must be found in its book.
 */
const SONGS = [
  ["기이", "去隱春皆理米", "蓬次叱巷中宿尸夜音有叱下是"],
  ["기이", "龜乎龜乎出水路", "入網捕掠燔之喫"],
  ["기이", "紫布岩乎过希", "花肹折叱可獻乎理音如"],
  ["기이", "君隱父也", "國惡太平恨音叱如"],
  ["기이", "咽嗚爾處米", "雪是毛冬乃乎尸花判也"],
  ["기이", "東京明期月良", "奪叱良乙何如為理古"],
  ["기이", "善化公主主隠", "薯童房乙夜矣卵乙抱遣去如"],
  ["기이", "龜何龜何", "燔灼而喫也"],
  ["탑상", "膝肹古召旀", "放冬矣用屋尸慈悲也根古"],
  ["의해", "來如來如來如", "㓛徳修叱如良来如"],
  ["감통", "月下，伊底亦西方", "四十八大願成遣賜去"],
  ["감통", "今日此矣散花唱良", "弥勒座主陪立羅良"],
  ["감통", "生死路隠", "道修良待是古如"],
  ["감통", "舊理東尸汀叱", "此也友物比所音叱彗叱只有叱故"],
  ["피은", "物叱好支栢史", "世理都之叱逸烏隐第也"],
  ["피은", "自矣心米", "安攴尚宅都乎隐以多"],
];

/** The songs in a paragraph, as [start, end) spans; each one found is added to `found`. */
const songSpans = (text, found) =>
  SONGS.flatMap((song) => {
    const [, first, last] = song;
    const start = text.indexOf(first);
    const end = start < 0 ? -1 : text.indexOf(last, start);
    if (end < 0) return [];
    found?.add(song);
    return [[start, end + last.length]];
  });

/** A 讚 (일연's closing verse) or a 解 (a song's rendering in Chinese) is a quatrain of seven-character lines: 28 characters, however punctuated. */
const VERSE_CHARS = 28;
const IS_HAN = new RegExp(`^[${HAN}]$`, "u");
// A 讚 opens after 讃曰 (a 解 after 解曰); a second 讚 after the first's "右X。" ("the above is on X"), when a line follows.
const VERSE_START = /[讃解]曰[。，：]?“?|(?<=[。，])右[^，。！？“”（）]{1,4}[。，](?=[^，。！？“”（）]{7}[，。])/g;
const VERSE_TAIL = /^[。，！？”]*右[^，。！？“”（）]{1,4}/;

/**
 * The verses of a paragraph as [start, end) spans, kept whole (groupWithNotes' `keep`): each song
 * (SONGS), and each 讚 or 解 from 讃曰 / 解曰 (or, for a second 讚, from after the first one's "右X。")
 * to its 28th character, with a "右X" that names what it praises. Songs found are added to `found`.
 */
export function verseSpans(text, found) {
  const spans = songSpans(text, found);
  for (const m of text.matchAll(VERSE_START)) {
    const start = m[0].startsWith("讃") ? m.index : m.index + m[0].length;
    let at = m.index + m[0].length;
    let count = 0;
    while (at < text.length && count < VERSE_CHARS) {
      const ch = String.fromCodePoint(text.codePointAt(at));
      if (IS_HAN.test(ch)) count++;
      at += ch.length;
    }
    if (count < VERSE_CHARS) continue;
    spans.push([start, at + (VERSE_TAIL.exec(text.slice(at))?.[0].length ?? 0)]);
  }
  return spans;
}

const outsideNotes = (text) => text.replace(/（[^（）]*）/g, "");
const NOT_HAN = new RegExp(`[^${HAN}]`, "gu");
const hanOf = (text) => [...text.replace(NOT_HAN, "")];

/**
 * Whether an entry's first paragraph is its title line: no sentence end outside its notes, sharing a
 * character with the title and not much longer (the line often uses variant forms: 文虎王法敏 for the
 * XML's 文武王法敏, 真徳王 for 眞德王). Returns "drop" for a bare title, "keep" for one with a note or words
 * of its own, or null for running text. Throws on an unpunctuated opening that is not the title.
 */
function titleLine(paragraph, title) {
  const bare = outsideNotes(paragraph);
  if (/[。！？]/.test(bare)) return null;
  const titleChars = hanOf(title);
  const lineChars = hanOf(bare);
  if (!titleChars.some((ch) => lineChars.includes(ch)) || lineChars.length > titleChars.length * 2 + 2) {
    throw new Error(`samguk-yusa: "${paragraph}" opens "${title}" without a sentence end, but is not its title`);
  }
  return paragraph.includes("（") || lineChars.length > titleChars.length ? "keep" : "drop";
}

/**
 * An entry's paragraphs: the byline left out, and its title line dropped or set as the first line
 * (or, when grouping may cut its long note, left to run into the text).
 */
function entryParagraphs(level, title, used) {
  const paragraphs = levelParagraphs(level, { newChars: NEW_CHARS, errata: ERRATA, used, label: "samguk-yusa" })
    .filter(({ id, text }) => {
      const drop = DROP[id]?.includes(text);
      if (drop) used.add(`drop:${id}`);
      return !drop;
    })
    .map((p) => p.text);
  const line = paragraphs.length > 1 ? titleLine(paragraphs[0], title) : null;
  if (line === "drop") return paragraphs.slice(1);
  if (line === "keep") return hasLongNote(paragraphs[0]) ? paragraphs : [`${paragraphs[0]}\n${paragraphs[1]}`, ...paragraphs.slice(2)];
  return paragraphs;
}

/** The 편 of the source in order, each with its volume: [{ volume, title, level }]. */
function parts(volumes) {
  const out = [];
  for (const [n, root] of [...volumes].sort((a, b) => a[0] - b[0])) {
    // 권1 is an <item> holding its <level1>; the other volumes are a <level1>.
    for (const level1 of root.name === "item" ? childLevels(root) : [root]) {
      for (const level of childLevels(level1)) {
        const title = mainTitle(level);
        if (LEFT_OUT.has(title)) continue;
        if (!PARTS[title]) throw new Error(`samguk-yusa: unknown 편 "${title}" in volume ${n}`);
        out.push({ volume: n, title, level });
      }
    }
  }
  return out;
}

/** One book's passages: each entry of its 편, grouped on its own. */
function bookUnits(book, volumes, { groupProse, splitSentences }) {
  const used = new Set();
  const songs = new Set();
  const dropped = [];
  const units = [];
  const mine = parts(volumes).filter((part) => PARTS[part.title] === book);
  for (const { volume, level: part } of mine) {
    for (const level of childLevels(part)) {
      const id = level.attrs.id;
      const title = mainTitle(level);
      const section = SECTIONS[id];
      if (!section) throw new Error(`samguk-yusa: ${id} "${title}" has no label in SECTIONS`);
      if (section[0] !== title) throw new Error(`samguk-yusa: ${id} is "${title}", not "${section[0]}"`);
      used.add(id);
      const onDrop = (text) => dropped.push(`${id}: ${text.slice(0, 40)}… (${text.length})`);
      const keep = (text) => [...verseSpans(text, songs), ...regularVerseSpans(text, { longest: LONGEST })];
      const options = { quoteStyle: "curly", longest: LONGEST, glueBelow: MIN_KEEP, shortBelow: SHORT, keep, onDrop };
      // Each passage keeps the marks added where it was cut (opens, closes), so a later join can drop them.
      for (const passage of groupWithNotes(groupProse, splitSentences, entryParagraphs(level, title, used), options)) {
        units.push({ section: `제${volume}권 · ${section[1]}`, ...passage });
      }
    }
  }
  const prefixes = mine.map(({ level }) => `${level.attrs.id}_`);
  const expected = [...Object.keys(SECTIONS), ...Object.keys(ERRATA), ...Object.keys(DROP).map((id) => `drop:${id}`)];
  const unused = expected.filter((key) => prefixes.some((prefix) => key.replace(/^drop:/, "").startsWith(prefix)) && !used.has(key));
  if (unused.length) throw new Error(`samguk-yusa ${book}: never used ${unused.join(", ")}`);
  const lost = SONGS.filter((song) => song[0] === book && !songs.has(song));
  if (lost.length) throw new Error(`samguk-yusa ${book}: song(s) not found: ${lost.map((song) => song[1]).join(", ")}`);
  if (dropped.length) console.warn(`samguk-yusa ${book}: ${dropped.length} passage(s) left out as too long:\n  ${dropped.join("\n  ")}`);
  const foreign = units.filter((u) => !isClassicalChinese(u.text.replace(/\n/g, "")));
  if (foreign.length) throw new Error(`samguk-yusa ${book}: unexpected characters in "${foreign[0].text.slice(0, 60)}"`);
  return units;
}

export default {
  id: "samguk-yusa",
  title: "삼국유사",
  englishTitle: "Samguk Yusa",
  language: "lzh",
  author: "일연",
  category: "history-documents",
  yearLabel: "1281년경",
  description: "단군 신화에서 향가까지, 일연이 모은 삼국의 신이한 역사와 불교 설화의 원문(한문).",
  credit: { text: "국사편찬위원회 한국사데이터베이스 원문, 공공누리 제1유형", url: "https://www.data.go.kr/data/15053634/fileData.do" },
  books: BOOKS.map((book) => ({
    title: book,
    load: () => loadVolumes(SOURCE, SOURCE_SHA256),
    units: (volumes, helpers) => bookUnits(book, volumes, helpers),
  })),
};

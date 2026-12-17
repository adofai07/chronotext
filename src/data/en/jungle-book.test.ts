// The Jungle Book (Kipling, 1894): checks the built book file directly (public/books/jungle-book.json),
// so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=jungle-book --no-catalog
// The checks hold before and after the boundary review, which joins neighbouring passages of a section up to
// 650 characters (MERGED_MAX) as the cut parted them: with a line break between lines of verse and between
// verse and prose, a blank line before a stanza, else with a space.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/jungle-book.json", import.meta.url), "utf8")) as CompactWork;
const texts = book.passages.map(([, , text]) => text);
const labels = book.sections.map(([, label]) => label);
const all = texts.join("\n");
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
const labelOf = (needle: string) => {
  passageWith(needle);
  return labels[book.passages.find(([, , text]) => text.includes(needle))![0]];
};

/** The book's contents: the seven stories, each followed by its song. */
const CONTENTS = [
  "Mowgli’s Brothers",
  "Hunting-Song of the Seeonee Pack",
  "Kaa’s Hunting",
  "Road-Song of the Bandar-Log",
  "“Tiger! Tiger!”",
  "Mowgli’s Song",
  "The White Seal",
  "Lukannon",
  "“Rikki-Tikki-Tavi”",
  "Darzee’s Chant",
  "Toomai of the Elephants",
  "Shiv and the Grasshopper",
  "Her Majesty’s Servants",
  "Parade Song of the Camp Animals",
];

describe("The Jungle Book (jungle-book)", () => {
  it("is one book of about 1,170 passages before the review", () => {
    expect(book.id).toBe("jungle-book");
    expect(book.books).toEqual(["The Jungle Book"]);
    // 1,171 from groupProse and the verse grouping; merging every boundary the review may merge would leave 520.
    expect(texts.length).toBeGreaterThanOrEqual(520);
    expect(texts.length).toBeLessThan(1200);
  });

  it("has its catalog metadata", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/jungle-book.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("The Jungle Book");
    expect(field("author")).toBe("Rudyard Kipling");
    expect(field("language")).toBe("en");
    expect(field("category")).toBe("fairy-tales-kids");
    expect(field("yearLabel")).toBe("1894");
    expect(field("description")).toMatch(/^Mowgli among the Seeonee wolves, .+ every story and every song\.$/);
    expect(meta).toContain("fetchText(236)");
  });

  it("cites every story and song by its title, in the order of the contents", () => {
    expect(labels).toEqual(CONTENTS);
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(labelOf("Rikki-tikki had a right to be proud of himself.")).toBe("“Rikki-Tikki-Tavi”");
    expect(labelOf("This is the great deep-sea song that all the St. Paul seals sing")).toBe("Lukannon");
  });

  it("opens on the Night-Song and closes on the Parade Song's last line", () => {
    expect(texts[0]).toMatch(/^Now Rann the Kite brings home the night\nThat Mang the Bat sets free—\nThe herds are shut in byre and hut\n/);
    expect(texts.at(-1)).toMatch(/\nChildren of the Camp are we,\nServing each in his degree;\nChildren of the yoke and goad,\nPack and harness, pad and load!$/);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
    // The prose after the verse runs on without line breaks.
    expect(passageWith("It was seven o’clock of a very warm evening in the Seeonee hills")).toMatch(/It was seven o’clock of a very warm evening in the Seeonee hills[^\n]*$/);
  });

  it("keeps verse on its lines and stanzas apart", () => {
    expect(passageWith("Here we go in a flung festoon,")).toMatch(/^Here we go in a flung festoon,\nHalf-way up to the jealous moon!\nDon’t you envy our pranceful bands\?/);
    expect(passageWith("Are bad for baby seals, dear rat,")).toContain("And summer gales and Killer Whales\nAre bad for baby seals.\n\nAre bad for baby seals, dear rat,\nAs bad as bad can be;");
    // The Maxims of Baloo run past the transcription's wrap and are set as printed.
    expect(passageWith("His spots are the joy of the Leopard")).toContain(
      "His spots are the joy of the Leopard: his horns are the Buffalo’s pride.\nBe clean, for the strength of the hunter is known by the gloss of his hide.\n" +
        "If ye find that the Bullock can toss you, or the heavy-browed Sambhur can gore;\nYe need not stop work to inform us: we knew it ten seasons before.",
    );
    // A line the transcription wrapped is one line again.
    passageWith("\nOver and under, so weave I my music—so weave I the house that I sew.");
    passageWith("\nRikk-tikki-tikki, the ivory-fanged, the hunter with eyeballs of flame!");
    expect(count(all, /\nOh, it’s our delight on a mountain height, with a leg or two to spare!(?:\n|$| )/g)).toBe(2);
    // …but a short line in lower case is a line of its own.
    passageWith("The elephant and the battery mul’,\nand they all got into the Ark\nFor to get out of the rain!");
    // Mowgli's Song: a verse to a line, however long.
    for (const verse of [
      "These two things fight together in me as the snakes fight in the spring. The water comes out of my eyes; yet I laugh while it falls. Why?",
      "He is not Ikki to dig holes, nor Mao, the Peacock, that he should fly. He is not Mang the Bat, to hang in the branches. Little bamboos that creak together, tell me where he ran?",
      "Up and kill! Here is meat; break the necks of the bulls!",
    ]) {
      // One line, whole: a line break or a passage's edge on either side.
      const text = passageWith(verse);
      const at = text.indexOf(verse);
      expect(`${text.slice(at - 1, at)}|${text.slice(at + verse.length, at + verse.length + 1)}`, verse).toMatch(/^(?:|\n)\|(?:|\n)$/);
    }
    // 237 line breaks inside passages, all in verse (a review join adds those its cut took out); no line starts or
    // ends with a space.
    expect(count(texts.join(" "), /\n/g)).toBeGreaterThan(230);
    expect(texts.filter((text) => /^\s|\s$| \n|\n | {2}|\n{3}/.test(text))).toEqual([]);
  });

  it("keeps the songs' subtitles and singers with their verse, but not the sources set under the opening verses", () => {
    passageWith("(Sung in honor of Rikki-tikki-tavi)\nSinger and tailor am I—\nDoubled the joys that I know—");
    passageWith("(The song that Toomai’s mother sang to the baby)\nShiv, who poured the harvest and made the winds to blow,");
    passageWith("THAT HE SANG AT THE COUNCIL ROCK WHEN HE DANCED ON SHERE KHAN’S HIDE\nThe Song of Mowgli—I, Mowgli, am singing.");
    for (const singer of ["ELEPHANTS OF THE GUN TEAMS", "GUN BULLOCKS", "CAVALRY HORSES", "SCREW-GUN MULES", "COMMISSARIAT CAMELS", "ALL THE BEASTS TOGETHER"]) {
      // A singer opens a stanza: a passage, or a gap before it.
      expect(passageWith(`${singer}\n`), singer).toMatch(new RegExp(`(?:^|\\n\\n)${singer}\\n[A-Z]`));
    }
    expect(passageWith("(Here Rikki-tikki interrupted, and the rest of the song is lost.)")).toMatch(/eyeballs of red!\n\n\(Here Rikki-tikki interrupted, and the rest of the song is lost\.\)$/);
    for (const source of ["Night-Song in the Jungle", "Maxims of Baloo", "Seal Lullaby"]) expect(all, source).not.toContain(source);
  });

  it("never repeats the refrain of Shiv and the Grasshopper as a passage of its own", () => {
    // Once in Toomai of the Elephants and twice in the song, each with lines around it.
    expect(count(all, /He made all,?—\nThorn for the camel, fodder for the kine,\nAnd mother’s heart for sleepy head, O little son of mine!/g)).toBe(3);
    expect(labelOf("He made all—\n")).toBe("Toomai of the Elephants");
    const key = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    expect(new Set(texts.map(key)).size).toBe(texts.length);
  });

  it("cuts the three sentences longer than a card at a semicolon instead of leaving them out", () => {
    expect(passageWith("Matkah taught him to follow the cod and the halibut")).toMatch(/as they went down the wind;$/);
    expect(passageWith("how to jump three or four feet clear of the water like a dolphin")).toMatch(/^how to jump three or four feet clear of the water like a dolphin,/);
    expect(passageWith("What Little Toomai liked was to scramble up bridle paths")).toMatch(/when nobody knew where they would camp that night;$/);
    expect(passageWith("the steady, cautious drive of the wild elephants")).toMatch(/^the steady, cautious drive of the wild elephants,/);
    expect(passageWith("There were white-tusked wild males")).toMatch(/young elephants with their tusks just beginning to show, and very proud of them;$/);
    expect(passageWith("lanky, scraggy old-maid elephants")).toMatch(/^lanky, scraggy old-maid elephants,/);
    // These are the only passages that open in lower case.
    expect(texts.filter((text) => /^\p{Ll}/u.test(text)).map((text) => text.slice(0, 20))).toEqual(["how to jump three or", "the steady, cautious", "lanky, scraggy old-m"]);
  });

  it("keeps Kipling's glosses and reads the transcription's marks as the book's", () => {
    passageWith("Who are we, the Gidur-log [the jackal people], to pick and choose?”");
    passageWith("but sag [dogs], as a man should.");
    passageWith("I have some skill in these [he held out his hands], and if ever thou art in a trap");
    // "`" for an opening single quotation mark; "--" for a dash; _italics_.
    passageWith("shouting ‘Thieves and fire!’ Sit down, and keep your silly neck quiet.”");
    passageWith("it is true what Hathi the Wild Elephant says: ‘To each his own fear’;");
    passageWith("It was the jackal—Tabaqui, the Dish-licker—and the wolves of India despise Tabaqui");
    expect(all).not.toMatch(/`|--|_|\[Illustration|Cold Lairs”\]/);
  });

  it("keeps every passage whole and playable", () => {
    for (const text of texts) {
      expect(count(text, /“/g), text).toBe(count(text, /”/g));
      expect(text, text).toMatch(/[.!?;:—)][’”]*$/);
      expect(text, text).not.toMatch(/<[a-z/]|&[a-z#0-9]+;|\{|\}/);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(650);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // Every word of the fourteen pieces is in the book once: about 50,700 words.
    const words = texts.join(" ").split(/\s+/).length;
    expect(words).toBeGreaterThan(50500);
    expect(words).toBeLessThan(51000);
  });
});

// Der Amokläufer, Stefan Zweig (1881–1942): the Novelle that opens and names his book "Amok. Novellen einer
// Leidenschaft" (Leipzig, Insel-Verlag, 1922), here in that first edition.
//
// Source: Project Gutenberg #57850, "Amok: Novellen einer Leidenschaft" (released 5 September 2018, prepared by Peter
// Becker, Jens Sadowski and the Online Distributed Proofreading Team from the Bayerische Staatsbibliothek's page
// images), read from Gutenberg's mirror: the ebook's HTML (pg57850-images.html, cached as
// .cache/web/de/gutenberg/pg57850-images.html) and its plain-text file (the build's .cache/gutenberg/57850.txt), each
// pinned by its SHA-256 (loadEbook in reigen.mjs). The text is the HTML's, which sets the print's marks as it sets
// them, „…“ and ‚…‘, where the plain text, made for Latin-1, writes »…« and >…<; the plain text is read against it word
// by word (sameWords in reigen.mjs), and the two agree throughout the story. The same file holds Brief einer
// Unbekannten (brief-einer-unbekannten.mjs), read with the same reader (zweigStory below).
//
// Edition: the title page reads "Amok / Novellen einer Leidenschaft / von Stefan Zweig / Im Insel-Verlag zu Leipzig
// 1922", "1. bis 10. Tausend": the first edition, with no editor. The transcribers corrected obvious misprints silently
// and list the others, made partly with the help of later editions; one falls in this story, which the sense needs
// ("den Sarg mit den Trägern und dem Gatten, die ihn gemeinsam niederhißten", where the print has "dem Träger"), and it
// stands.
//
// Cleaning, typography only: the transcribers' marks for Antiqua and emphasis (the HTML's spans) go, and so do the
// page numbers; the print's decorated initials are their letters.
//
// Left out: the book's title pages, its dedication to Frans Masereel and the poem set before the five Novellen ("Tu
// auf dich, Unterwelt der Leidenschaften"), which belong to the book rather than to this story; the story's heading;
// the other four Novellen; the table of contents, the publisher's list, the printer's line and the transcribers' notes.
//
// Sections: the story has no parts of its own, so its passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in
// scripts/lib/corpus-rules.mjs). The print parts its scenes with an asterisk, seventeen times (after the opening
// paragraph on the accident at Naples, and where the doctor's tale in the night breaks off and goes on): each is a
// scene break, and the passage after it opens after a hard break (`breakBefore`), which no merge crosses.
//
// Quotations: the doctor's tale is one quotation over many paragraphs, which the print opens with „ at the start of a
// paragraph and closes with “ many paragraphs later, without opening each paragraph again; the words he quotes inside
// it are „…“ too, and a word or title he quotes inside those ‚…‘. Once a quotation the tale quotes ends where the tale
// does ("„Nein ... ich habe volle Gewißheit über meinen Zustand.““", shortened), the two closing marks are read as the
// inner and the outer one (INNER).
//
// Passages: grouped by singleQuoteUnits (das-schloss.mjs), which groups with storyUnits (bunte-steine.mjs) and
// sectionUnits (die-elixiere-des-teufels.mjs): groupBlocks, which cuts a sentence longer than a card at its clauses,
// joins a fragment too short for a passage to a neighbour, closes a quotation a passage cuts and reopens it in the
// next (the ‚…‘ too), and reads every passage back against the text, so that nothing is left out.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { singleQuoteUnits } from "./das-schloss.mjs";
import { BREAK, scenesOf } from "./die-elixiere-des-teufels.mjs";
import { applyErrata, ebookBlocks, loadEbook, printedMarks, sameWords, textOf } from "./reigen.mjs";

const ID = "der-amoklaeufer";
export const GUTENBERG = 57850;
export const SHA256 = "c38f5dc78f2fdc4611106b8c9234854580d711ce6e88eaf1fba79ba9edc3a510";
export const HTML_SHA256 = "a0ae5182ae7984d23f02d7f9594cd057816fdd32e61718432337be4854bd66c9";
/** The book's five Novellen, as the print heads them, in order. */
export const NOVELLEN = ["Der Amokläufer", "Die Frau und die Landschaft", "Phantastische Nacht", "Brief einer Unbekannten", "Die Mondscheingasse"];
export const STAGES = taleStagesFor("de");

/** The book's ebook, both renderings, pinned. */
export const loadAmok = (helpers, id) => loadEbook(helpers, { id, gutenberg: GUTENBERG, sha256: SHA256, htmlSha256: HTML_SHA256 });

/**
 * One Novelle of the book as scenes for groupBlocks (scenesOf in die-elixiere-des-teufels.mjs): its paragraphs from its
 * heading to the next, the print's asterisks scene breaks, with `errata` ([as read, as printed, times]) made; throws
 * unless it has `breaks` of them, and unless the plain text has its words in order (sameWords).
 */
export function zweigStory({ text, html }, title, { id, breaks, errata = [] }) {
  const blocks = ebookBlocks(html, id).filter((block) => textOf(block.node));
  const heads = blocks.flatMap((b, i) => (b.tag === "h2" && b.classes.includes("novella") ? [[textOf(b.node), i]] : []));
  if (heads.map(([head]) => head).join("|") !== NOVELLEN.join("|")) throw new Error(`${id}: the book's Novellen are headed ${heads.map(([head]) => head).join(", ")}`);
  const n = NOVELLEN.indexOf(title);
  const end = n + 1 < heads.length ? heads[n + 1][1] : blocks.findIndex((b) => b.tag === "h2" && b.classes.includes("toc"));
  const story = blocks.slice(heads[n][1] + 1, end);
  const amend = applyErrata(errata, id);
  let found = 0;
  const scenes = scenesOf(
    story,
    (block) => {
      if (block.tag !== "p" || block.within.length) throw new Error(`${id}: a ${block.tag} block in ${title}: "${textOf(block.node).slice(0, 60)}"`);
      if (block.classes.includes("tb")) {
        if (textOf(block.node) !== "*") throw new Error(`${id}: a scene break reading "${textOf(block.node)}"`);
        found++;
        return BREAK;
      }
      if (block.classes.some((c) => c !== "first" && c !== "first1")) throw new Error(`${id}: a paragraph of class "${block.classes}"`);
      return { text: amend.apply(printedMarks(textOf(block.node))) };
    },
    id,
  );
  amend.check();
  if (found !== breaks) throw new Error(`${id}: ${found} scene breaks, not ${breaks}`);
  sameWords(scenes.flat().map((block) => block.text).join("\n"), text, id, errata);
  return scenes;
}

/**
 * A story's scenes as units, each cited by the stage of the story it falls in: grouped by singleQuoteUnits, with
 * `inner` ([as printed, as grouped]) giving a quotation inside another the marks of one while it is grouped (see the
 * header), and set back after.
 */
export function storyStages(scenes, helpers, { id, inner = [] }) {
  const used = inner.map(() => 0);
  const encoded = scenes.map((scene) =>
    scene.map((block) => ({
      ...block,
      text: inner.reduce((t, [printed, grouped], i) => {
        used[i] += t.split(printed).length - 1;
        return t.replaceAll(printed, grouped);
      }, block.text),
    })),
  );
  used.forEach((count, i) => {
    if (count !== 1) throw new Error(`${id}: "${inner[i][0]}" is found ${count} times, not once`);
  });
  const back = (text) => inner.reduce((t, [printed, grouped]) => t.replaceAll(grouped, printed), text);
  const units = singleQuoteUnits(encoded, helpers, { section: id, what: id }).map((unit) => ({
    ...unit,
    text: back(unit.text),
    ...(unit.opens ? { opens: back(unit.opens) } : {}),
    ...(unit.closes ? { closes: back(unit.closes) } : {}),
  }));
  if (inner.some(([, grouped]) => units.some((unit) => unit.text.includes(grouped)))) throw new Error(`${id}: a quotation's marks not set back`);
  return units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] }));
}

/** The asterisks between the story's scenes. */
export const SCENE_BREAKS = 17;
/** The tale's closing mark after the lady's words, which close at the same place: those words in ‚…‘ while grouped. */
export const INNER = [["„Nein ... das ist nicht nötig ... ich habe volle Gewißheit über meinen Zustand.““", "‚Nein ... das ist nicht nötig ... ich habe volle Gewißheit über meinen Zustand.‘“"]];

export default {
  id: ID,
  title: "Der Amokläufer",
  englishTitle: "Amok",
  language: "de",
  author: "Stefan Zweig",
  category: "novels",
  yearLabel: "1922",
  description: "Auf der Überfahrt von Kalkutta nach Europa erzählt ein Arzt dem Erzähler nachts an Deck, wie ihn eine verschleierte Engländerin, der er die verlangte Hilfe verweigerte, in einer tropischen Station zum Amokläufer machte.",
  books: [
    {
      title: "Der Amokläufer",
      load: (helpers) => loadAmok(helpers, ID),
      units: (ebook, helpers) => storyStages(zweigStory(ebook, "Der Amokläufer", { id: ID, breaks: SCENE_BREAKS }), helpers, { id: ID, inner: INNER }),
    },
  ],
};

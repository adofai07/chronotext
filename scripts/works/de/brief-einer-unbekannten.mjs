// Brief einer Unbekannten, Stefan Zweig (1881–1942): the fourth of the Novellen of his book "Amok. Novellen einer
// Leidenschaft" (Leipzig, Insel-Verlag, 1922), here in that first edition.
//
// Source: Project Gutenberg #57850, "Amok: Novellen einer Leidenschaft" (released 5 September 2018, prepared by Peter
// Becker, Jens Sadowski and the Online Distributed Proofreading Team from the Bayerische Staatsbibliothek's page
// images), the file Der Amokläufer is read from, with the same reader (zweigStory in der-amoklaeufer.mjs): the ebook's
// HTML and its plain-text file, each pinned by its SHA-256, the text the HTML's, which sets the print's „…“ and ‚…‘,
// and the plain text read against it word by word, the two agreeing throughout the story.
//
// Edition: "Amok / Novellen einer Leidenschaft / von Stefan Zweig / Im Insel-Verlag zu Leipzig 1922", "1. bis 10.
// Tausend": the first edition, with no editor (pp. 209–268). The transcribers corrected obvious misprints silently and
// list the others; one falls in this story, which the sense needs ("die Frauen, die ihrem Mann, dem zärtlich wartenden,
// in seinem Hause Kinder schenken", where the print has "ihren"), and it stands.
//
// Cleaning, typography only: the transcribers' marks for Antiqua and emphasis go, and so do the page numbers; the
// print's decorated initials are their letters.
//
// Left out: the book's title pages, its dedication to Frans Masereel and its poem before the five Novellen, which
// belong to the book; the story's heading; the other four Novellen; the table of contents, the publisher's list, the
// printer's line and the transcribers' notes.
//
// Sections: the story has no parts of its own, so its passages are cited by the stage of the story they fall in, the
// passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in
// scripts/lib/corpus-rules.mjs). The print parts its scenes with an asterisk, six times: before the letter, four times
// where the letter breaks off and begins again ("Mein Kind ist gestern nacht gestorben"), and after it, as R. lays it
// down. Each is a scene break, and the passage after it opens after a hard break (`breakBefore`), which no merge
// crosses.
//
// Quotations: the letter opens with „ ("„Mein Kind ist gestern gestorben") and is never closed; inside it the print
// quotes in „…“. A passage that cuts the letter's first paragraph closes the quotation it opens and the next reopens
// it, as at any cut; the paragraphs after it open outside any quotation, as the print sets them.
//
// Passages: grouped as Der Amokläufer's are (storyStages in der-amoklaeufer.mjs: singleQuoteUnits in das-schloss.mjs,
// which groups with groupBlocks, cuts a sentence longer than a card at its clauses, closes a quotation a passage cuts
// and reopens it in the next, and reads every passage back against the text, so that nothing is left out).

import { loadAmok, storyStages, zweigStory } from "./der-amoklaeufer.mjs";

const ID = "brief-einer-unbekannten";
/** The asterisks between the story's scenes. */
export const SCENE_BREAKS = 6;

export default {
  id: ID,
  title: "Brief einer Unbekannten",
  englishTitle: "Letter from an Unknown Woman",
  language: "de",
  author: "Stefan Zweig",
  category: "novels",
  yearLabel: "1922",
  description: "An seinem einundvierzigsten Geburtstag liest der Wiener Romanschriftsteller R. den Brief einer Frau, die ihn seit ihrer Kindheit geliebt hat, ein Kind von ihm hatte und die er nie erkannte.",
  books: [
    {
      title: "Brief einer Unbekannten",
      load: (helpers) => loadAmok(helpers, ID),
      units: (ebook, helpers) => storyStages(zweigStory(ebook, "Brief einer Unbekannten", { id: ID, breaks: SCENE_BREAKS }), helpers, { id: ID }),
    },
  ],
};

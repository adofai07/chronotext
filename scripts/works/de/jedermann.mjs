// Jedermann, Hugo von Hofmannsthal (1874–1929): "Das Spiel vom Sterben des reichen Mannes", his renewal of the English
// morality play Everyman, first published by S. Fischer, Berlin, in 1911, here in that first edition.
//
// Source: Project Gutenberg #28949, "Jedermann: Das Spiel vom Sterben des reichen Mannes" (released 24 May 2009,
// updated 5 January 2021, prepared by Jana Srna, mcbax and the Online Distributed Proofreading Team from page images of
// Bielefeld University's copy), read from Gutenberg's mirror: the ebook's HTML (pg28949-images.html, cached as
// .cache/web/de/gutenberg/pg28949-images.html) and its plain-text file (the build's .cache/gutenberg/28949.txt), each
// pinned by its SHA-256 (loadEbook in reigen.mjs). The text is the HTML's, whose markup tells a speaker's heading, a
// stage direction and a line of verse apart, and which sets the print's marks („…“, ’) where the plain text, made for
// Latin-1, writes »…« and '; the plain text is read against it word by word (sameWords in reigen.mjs), and the two
// agree throughout.
//
// Edition: the title page reads "Jedermann / Das Spiel vom Sterben des reichen Mannes / erneuert von Hugo von
// Hofmannsthal / S. Fischer, Verlag, Berlin / 1911": the first edition, the text the play is known by, with no editor
// (the cuts of the Salzburg stage are not in it). The transcribers mended thirteen misprints and list them, each with
// the print's reading (a word with a letter too few, "ihn" for "ihm", "weißem" for "weißen", "weists" and "Weist" for
// the print's "weißt" elsewhere, seven "das" and "Das" for the conjunction the print spells "daß" seventy-eight times,
// and a direction's missing full stop); their corrections stand.
//
// Cleaning, typography only: the print's dash, which the ebook writes –, is —, as the German works set it (printedMarks
// in reigen.mjs); the transcribers' marks for italics and letter-spacing go, and so do the page numbers and the
// indents the ebook gives a line of verse that finishes one begun by another speaker.
//
// Left out: the title page, the rights and copyright lines, the list of characters ("Dramatis personae"), the print's
// "Ende.", the list of Hofmannsthal's works at Fischer's and the printer's line, and the transcribers' notes and their
// list of corrections. Kept: Hofmannsthal's own note after the play on the sources of his renewal (the English
// Everyman, Hans Sachs, a prayer of Dürer's, the songs from a collection of the Minnesänger), dated "Begonnen April
// 1903 – beendet September 1911", which the print sets on a page of its own without a heading.
//
// Sections: the play has no acts or scenes, so its passages are cited by the stage of the play they fall in, the
// passages divided into five equal runs: Anfang, Erster Teil, Mitte, Letzter Teil, Schluss (TALE_STAGES.de in
// scripts/lib/corpus-rules.mjs); Hofmannsthal's note is "Nachwort".
//
// Stage directions: they stay, as in Reigen and the other plays of the catalog that keep them, since the play's
// action happens in them (Death standing among the guests, Mammon rising from the chest, Jedermann sinking into his
// grave): those between speeches on lines of their own, without a speaker's name; a direction the print sets under a
// speaker's name ("JEDERMANN / (zum Hausvogt):") after the name, where the cards set the name apart and keep the
// direction in the text, the speech's first line of verse after it and held to it; the Spielansager's, which the print
// sets without parentheses ("tritt vor und sagt das Spiel an."), on the name's line, his verse after it; and a
// direction between two runs of one speech's verse on a line of its own inside the speech, never cut, but for the one
// after which the guests at the table's foot sing ("„Floret silva undique“"), whose song stands, like the direction,
// between speeches and under no name, as the print sets it (SUNG). Eleven speeches are a direction alone ("JEDERMANN
// (sieht hin.)", "ENGEL (singen.)"), and show as they are.
//
// Speakers: in capitals, as the print sets them and the cards read them, and as the print names them, which is not
// always the same way for one character ("DICKER VETTER" and "DER DICKE VETTER", "GOTT DER HERR" and "GOTT"); the
// print's colon after a name is the card's full stop, which the cards do not show.
//
// Passages: grouped as Reigen's are (playUnits in reigen.mjs): every line of verse a line, two to six lines or a
// short exchange to a passage, each speech opening with its speaker's name, a passage keeping on to the end of the
// speaker's sentence; a passage that carries on a speech names its speaker again and records what a merge needs to join
// the two. Nothing is left out.

import { taleStagesFor } from "../../lib/corpus-rules.mjs";
import { ebookBlocks, loadEbook, playUnits, printedMarks, Scene, sameWords, speakerName, speechesText, textOf } from "./reigen.mjs";

const ID = "jedermann";
const GUTENBERG = 28949;
const SHA256 = "4bb97f32627579176cdfd99e3a91a73570aef553a8426f5753b6618d915b88e4";
const HTML_SHA256 = "0fa39a8bb1a0811d55e7722b811cac0188c8223a597d6da604eabfedcded8f22";

export const STAGES = taleStagesFor("de");
/**
 * How many passages end inside a sentence: one, a period of Jedermann's too long for a card, cut at a comma at a line's
 * end (1 of 335 passages, 0.30%, under the 0.5% the corpus tests allow any work). The guests' song, "„Floret silva
 * undique“", which the print ends without a stop, ends no passage.
 */
export const CUT = 1;
/** The print's last line of the play, left out. */
const END = "Ende.";
/** The transcribers' corrections, as the ebook marks them: how many (see the header). */
export const CORRECTIONS = 13;
/**
 * The direction after which the guests at the table's foot sing, between two runs of Jedermann's verse: the song is
 * theirs, under no speaker's heading, so the direction and the song's line stand between speeches, without a name.
 */
export const SUNG = "(Er setzt sich wieder, Buhlschaft schmiegt sich an ihn. Die am untern Ende des Tisches singen.)";
/** A speaker's heading: the name with the print's colon, before the speech. */
const NAME = /^(\p{Lu}[\p{Lu}ß’ ]*(?: und \p{Lu}[\p{Lu}ß’ ]*)*):$/u;
/** A speaker's heading without its colon: the name over a direction set under it. */
const BARE = /^\p{Lu}[\p{Lu}ß’ ]*(?: und \p{Lu}[\p{Lu}ß’ ]*)*$/u;
/** A speaker's heading with a direction set in it ("JEDERMANN (sieht hin.)"). */
const WITH_DIRECTION = /^(\p{Lu}[\p{Lu}ß’ ]*(?: und \p{Lu}[\p{Lu}ß’ ]*)*) (\([^()]*\))$/u;

/** The play and Hofmannsthal's note: { parts, note }, the play a Scene's runs of speeches (one run), the note its paragraphs. */
export function readPlay({ text, html }) {
  const blocks = ebookBlocks(html, ID).filter((block) => textOf(block.node));
  const start = blocks.findIndex((b) => b.classes.includes("person") && textOf(b.node) === "SPIELANSAGER");
  const end = blocks.findIndex((b) => b.classes.includes("center") && textOf(b.node) === END);
  if (start < 0 || end < start) throw new Error(`${ID}: the Spielansager's heading or the print's "${END}" was not found`);
  const marked = (node) => node.children.reduce((n, c) => n + (typeof c === "string" ? 0 : Number(c.classes.includes("corr")) + marked(c)), 0);
  const corrections = blocks.slice(start).reduce((n, b) => n + marked(b.node), 0);
  if (corrections !== CORRECTIONS) throw new Error(`${ID}: ${corrections} corrections marked, not ${CORRECTIONS}`);
  const read = (node) => printedMarks(textOf(node));
  const kind = (block) => (block ? block.classes.join(" ") || block.tag : "end");
  const scene = new Scene(ID);
  const play = blocks.slice(start, end);
  let sung = 0;
  play.forEach((block, i) => {
    if (block.taken) return;
    const k = kind(block);
    const words = read(block.node);
    if (k === "person") {
      const named = NAME.exec(words);
      const within = WITH_DIRECTION.exec(words);
      if (named) scene.speaker(speakerName(named[1], ID));
      else if (within) scene.speaker(speakerName(within[1], ID), within[2]);
      else if (BARE.test(words) && kind(play[i + 1]) === "dir") {
        // The direction the print sets under the name; one without parentheses (the Spielansager's) stands on the
        // name's line, and the verse starts a line of its own.
        const under = read(play[i + 1].node);
        scene.speaker(speakerName(words, ID), under, { glue: under.startsWith("(") });
        play[i + 1].taken = true;
      } else throw new Error(`${ID}: a speaker's heading "${words}"`);
    } else if (k === "dir") {
      if (words === SUNG) {
        scene.direction(words);
        play[i + 1].sung = true;
        sung++;
      } else if (kind(play[i - 1]) === "play" && kind(play[i + 1]) === "play") scene.aside(words);
      else scene.direction(words);
    } else if (k === "play") {
      for (const line of words.split("\n")) {
        if (block.sung) scene.direction(line);
        else scene.words(line);
      }
    } else throw new Error(`${ID}: a block of class "${k}": "${words.slice(0, 60)}"`);
  });
  if (sung !== 1) throw new Error(`${ID}: the direction before the guests' song is found ${sung} times, not once`);
  const note = blocks.slice(end + 1).filter((b) => b.within.includes("nachwort")).map((b) => read(b.node));
  if (note.length !== 2 || !note[1].startsWith("Begonnen April 1903")) throw new Error(`${ID}: the note after the play reads ${JSON.stringify(note)}`);
  const parts = scene.done();
  sameWords(`${speechesText(parts)}\n${END}\n${note.join("\n")}`, text, ID);
  return { parts, note };
}

export default {
  id: ID,
  title: "Jedermann",
  englishTitle: "Everyman",
  language: "de",
  author: "Hugo von Hofmannsthal",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1911",
  description: "Vom Spielansager und Gottes Auftrag an den Tod bis zu Jedermanns Gang ins Grab, den ihm Glaube und Werke allein begleiten, das Spiel vom Sterben des reichen Mannes in Hofmannsthals Erneuerung.",
  // Lines of verse stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Jedermann",
      load: (helpers) => loadEbook(helpers, { id: ID, gutenberg: GUTENBERG, sha256: SHA256, htmlSha256: HTML_SHA256 }),
      units: (ebook, helpers) => {
        const { parts, note } = readPlay(ebook);
        const units = playUnits(parts, helpers, { section: STAGES[0], what: ID });
        const nachwort = new Scene(`${ID}: Nachwort`);
        for (const paragraph of note) nachwort.direction(paragraph);
        return [
          ...units.map((unit, i) => ({ ...unit, section: STAGES[Math.floor((i * STAGES.length) / units.length)] })),
          ...playUnits(nachwort.done(), helpers, { section: "Nachwort", what: ID }),
        ];
      },
    },
  ],
};

// Frühlings Erwachen, Frank Wedekind (1864–1918): "Eine Kindertragödie" in three acts, first published at the author's
// expense by Jean Groß, Zürich, in 1891, the year given (`yearLabel`), here in Albert Langen's printing of 1907.
//
// Source: Project Gutenberg #45091, "Frühlings Erwachen: Eine Kindertragödie" (released 9 March 2014, updated 24
// October 2024, prepared by Peter Becker, Marc-Andre Seekamp and the Online Distributed Proofreading Team from the
// University of Toronto's copy at the Internet Archive), read from Gutenberg's mirror: the ebook's HTML
// (pg45091-images.html, cached as .cache/web/de/gutenberg/pg45091-images.html) and its plain-text file (the build's
// .cache/gutenberg/45091.txt), each pinned by its SHA-256 (loadEbook in reigen.mjs). The text is the HTML's, whose
// markup tells a speaker's heading, a stage direction and a scene's heading apart; the plain text is read against it
// word by word (sameWords in reigen.mjs), and the two agree throughout.
//
// Edition: the title page reads "Frank Wedekind / Frühlings Erwachen / Eine Kindertragödie / Elfte bis fünfzehnte
// Auflage / Albert Langen / Verlag für Litteratur und Kunst / München 1907": a printing of Wedekind's lifetime, with no
// editor. It differs from the first edition (the Deutsches Textarchiv's wedekind_erwachen_1891) in its spelling, which
// follows the rules of 1901 ("Gegenteil", "tun", "Tür" for "Gegentheil", "thun", "Thür"), and in some words and
// directions (Moritz "kommt" over the graves in 1891 and "stapft" in 1907): the later text, nearer the author's final
// one than the first edition, which is the version the German works take where the original is not the famous one. It
// was not compared with the text of Wedekind's Gesammelte Werke. The transcription lists no corrections.
//
// Cleaning, typography only: the print's apostrophe, which the ebook writes as a prime (′), is ’, as the German works
// set it (printedMarks in reigen.mjs); the transcribers' marks for letter-spaced, bold and Antiqua words go, and so do
// the page numbers and the pictures (the publisher's mark on the title page, and the drawing of Wendla's gravestone in
// the last scene, whose inscription the print sets in the picture and the ebook under it as text: its lines are kept,
// as Melchior's speech reads them).
//
// Left out: the title pages, "Übersetzungs- und Aufführungsrecht vorbehalten …", the list of Wedekind's books at
// Langen's, the publisher's advertisements after the play and the printer's line, and the transcribers' note. Kept:
// Wedekind's dedication, "Dem vermummten Herrn / der Verfasser", the figure who leads Melchior away in the last scene.
//
// Sections: "Widmung" for the dedication, which the print does not head, then the scenes, cited with their act as
// German cites them, "Erster Akt, Erste Szene" … "Dritter Akt, Siebente Szene" (nineteen scenes). Inside Moritz's last
// scene (Zweiter Akt, Siebente Szene) the print sets two rows of dashes where his thoughts break off before he reaches
// the riverbank: a scene break, and the passage after it opens after a hard break (`breakBefore`), which no merge
// crosses.
//
// Stage directions: they stay, as in Reigen and the other prose plays of the catalog: each scene's setting and the
// directions between speeches on lines of their own, without a speaker's name; a direction the print sets after or
// under a speaker's name ("Frau Bergmann (sie küssend)") after the name, where the cards set the name apart and keep
// the direction in the text, held to the words after it; and a direction inside a speech where it stands, never cut.
// Hänschen Rilow's monologue (Zweiter Akt, Dritte Szene) has no speaker's heading: the scene's setting names him,
// "Hänschen Rilow (ein Licht in der Hand, verriegelt die Tür hinter sich und öffnet den Deckel).", which is read as his
// heading and its direction. Frau Gabor's letter to Moritz keeps its salutation and its closing lines on lines of their
// own.
//
// Speakers: in capitals, as the cards read them, and as the print names them ("Hänschen Rilow" and "Hänschen", "Moritz"
// and "Moritz Stiefel"); ß becomes SS. The print shortens two titles with a full stop, which the cards cannot take
// inside a name: "Dr. Prokrustes" and "Dr. von Brausepulver" are DOKTOR PROKRUSTES and DOKTOR VON BRAUSEPULVER (NAMES).
//
// Passages: grouped as Reigen's are (playUnits in reigen.mjs): each speech a line, a paragraph of prose cut at its
// sentences into pieces about a line of the source long, two to six lines or a short exchange to a passage, each
// speech opening with its speaker's name; a passage that carries on a speech names its speaker again and records what a
// merge needs to join the two. Nothing is left out.

import { ebookBlocks, loadEbook, playUnits, printedMarks, Scene, sameWords, speakerName, speechesText, textOf } from "./reigen.mjs";

const ID = "fruehlings-erwachen";
const GUTENBERG = 45091;
const SHA256 = "e88238a1ca8706019967a15b1c5e02a08f4845736af2d385d9488fb8476beb12";
const HTML_SHA256 = "d23fac91926690153ca70b90a372a626e450155f64ecbb8020495b8302cfa5b5";

export const ACTS = ["Erster Akt", "Zweiter Akt", "Dritter Akt"];
/** How many scenes each act has, as the print heads them. */
const SCENES = [5, 7, 7];
const ORDINALS = ["Erste", "Zweite", "Dritte", "Vierte", "Fünfte", "Sechste", "Siebente"];
/** The dedication, on the print's lines. */
export const DEDICATION = ["Dem vermummten Herrn", "der Verfasser"];
/** The speakers' headings the print shortens, written out (see the header). */
export const NAMES = { "Dr. Prokrustes": "Doktor Prokrustes", "Dr. von Brausepulver": "Doktor von Brausepulver" };
/**
 * Where the plain text and the reading differ, [as the plain text has them, as read, how many times]: the speakers'
 * headings the module writes out, and the plain text's label for the picture of the gravestone, whose inscription both
 * give.
 */
const DIFFERENCES = [
  ...Object.entries(NAMES).map(([printed, name]) => [`=${printed}=`, `=${name}=`, printed.startsWith("Dr. P") ? 2 : 3]),
  ["[Illustration:", "[", 1],
];
/** The scene whose setting names the speaker of its monologue, and the setting as printed. */
const MONOLOGUE = { section: "Zweiter Akt, Dritte Szene", setting: /^(Hänschen Rilow) (\([^()]*\)\.)$/ };
/**
 * The share of passages that may end inside a sentence (check-book's --cut-limit, the corpus tests' limit for this
 * work): the dedication, five directions the print ends without a stop ("(geht vorüber und grüßt)", "(Das Bild fällt in
 * die Tiefe; er schließt den Deckel)", the churchyard's setting, the mourners leaving, "(rennt davon)"), and one of
 * Sonnenstich's periods too long for a card, cut at a comma: 7 of 505 passages (1.39%).
 */
export const CUT_LIMIT = 0.014;
/** The print's scene breaks: the rows of dashes in Moritz's last scene. */
export const SCENE_BREAKS = 1;
const DASHES = /^[— \n]+$/;

/** A speaker's heading (class "sprecher"): the name as printed, and the direction set after it, if any. */
function heading(node) {
  const direction = node.children.find((child) => typeof child !== "string" && child.classes.includes("regie"));
  const name = textOf(node, (child) => child === direction);
  return { name, direction: direction ? textOf(direction) : null };
}

/** The dedication and the nineteen scenes: { dedication, scenes: [{ label, parts }] }, each a Scene's runs of speeches. */
export function readPlay({ text, html }) {
  const blocks = ebookBlocks(html, ID).filter((block) => block.tag === "hr" || textOf(block.node));
  const start = blocks.findIndex((b) => b.tag === "h2" && textOf(b.node) === ACTS[0]);
  const end = blocks.findIndex((b) => b.classes.includes("p6") && textOf(b.node).startsWith("Albert Langen Verlag"));
  if (start < 0 || end < start) throw new Error(`${ID}: the first act or the publisher's list after the play was not found`);
  // The dedication: its two lines, on the page before the first act.
  const at = blocks.findIndex((b) => textOf(b.node) === DEDICATION[0]);
  if (at < 0 || at + 2 !== start || textOf(blocks[at + 1].node) !== DEDICATION[1]) throw new Error(`${ID}: the dedication was not found before the first act`);
  const read = (node) => printedMarks(textOf(node));
  const kind = (block) => (block ? (block.tag === "p" ? block.classes.join(" ") || "p" : block.tag) : "end");
  const scenes = [];
  let act = null;
  let scene = null;
  let breaks = 0;
  const play = blocks.slice(start, end);
  play.forEach((block, i) => {
    const before = kind(play[i - 1]);
    const after = kind(play[i + 1]);
    const k = kind(block);
    if (block.tag === "h2") {
      act = textOf(block.node);
      if (act !== ACTS[scenes.length ? ACTS.indexOf(scenes.at(-1).act) + 1 : 0]) throw new Error(`${ID}: an act headed "${act}"`);
      return;
    }
    if (block.tag === "h3") {
      const n = scenes.filter((s) => s.act === act).length;
      if (textOf(block.node) !== `${ORDINALS[n]} Szene`) throw new Error(`${ID}: ${act}, scene ${n + 1} is headed "${textOf(block.node)}"`);
      const label = `${act}, ${ORDINALS[n]} Szene`;
      scene = new Scene(`${ID}: ${label}`);
      scenes.push({ act, label, scene });
      return;
    }
    if (block.tag !== "p") throw new Error(`${ID}: a ${block.tag} block in ${scene.what}`);
    if (k === "sprecher") {
      const { name, direction } = heading(block.node);
      // A direction set under the name, on a line of its own, is the heading's too.
      const under = after === "regie" && !block.node.children.some((c) => c.classes?.includes("regie")) ? play[i + 1] : null;
      scene.speaker(speakerName(name, ID, NAMES), direction ? printedMarks(direction) : under ? read(under.node) : null);
      if (under) under.taken = true;
      return;
    }
    if (block.taken) return;
    if (k === "regie") {
      const words = read(block.node);
      // The setting of a monologue that has no speaker's heading names its speaker.
      if (before === "h3" && after === "p" && scenes.at(-1).label === MONOLOGUE.section) {
        const [, name, direction] = MONOLOGUE.setting.exec(words) ?? [];
        if (!name) throw new Error(`${ID}: the monologue's setting reads "${words}"`);
        scene.speaker(speakerName(name, ID), direction);
        return;
      }
      // The inscription on Wendla's gravestone, in the picture: lines of Melchior's speech, as printed, kept together.
      if (block.within.includes("figcenter")) {
        scene.block(words.split("\n"));
        return;
      }
      if (before !== "h3" && /^(p|center|right)$/.test(before) && after === "p") scene.aside(words);
      else scene.direction(words);
      return;
    }
    if (k === "center" && DASHES.test(textOf(block.node))) {
      scene.sceneBreak();
      breaks++;
      return;
    }
    // A paragraph of a speech, and the salutation and closing lines of Frau Gabor's letter.
    if (!/^(p|center|right)$/.test(k)) throw new Error(`${ID}: a paragraph of class "${k}" in ${scene.what}`);
    for (const line of read(block.node).split("\n")) scene.words(line);
  });
  if (scenes.length !== SCENES.reduce((a, b) => a + b) || ACTS.some((a, n) => scenes.filter((s) => s.act === a).length !== SCENES[n])) {
    throw new Error(`${ID}: the scenes are ${scenes.map((s) => s.label).join(", ")}`);
  }
  if (breaks !== SCENE_BREAKS) throw new Error(`${ID}: ${breaks} scene breaks, not ${SCENE_BREAKS}`);
  const result = scenes.map(({ label, scene: s }) => ({ label, parts: s.done() }));
  // The plain text heads each act and scene and names each speaker as the print does, in mixed case.
  const reading = [
    ...DEDICATION,
    ...result.map(({ label, parts }, n) => `${n === 0 || result[n - 1].label.split(",")[0] !== label.split(",")[0] ? label.replace(", ", "\n") : label.split(", ")[1]}\n${speechesText(parts)}`),
  ].join("\n");
  sameWords(reading.toUpperCase(), text.toUpperCase(), ID, DIFFERENCES.map(([plain, ours, times]) => [plain.toUpperCase(), ours.toUpperCase(), times]));
  return { dedication: DEDICATION, scenes: result };
}

export default {
  id: ID,
  title: "Frühlings Erwachen",
  englishTitle: "Spring Awakening",
  language: "de",
  author: "Frank Wedekind",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1891",
  description: "Von Wendlas vierzehntem Geburtstag bis zu Melchiors Begegnung mit dem vermummten Herrn auf dem Friedhof, die Kindertragödie in ihren drei Akten.",
  // Lines of a speech stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Frühlings Erwachen",
      load: (helpers) => loadEbook(helpers, { id: ID, gutenberg: GUTENBERG, sha256: SHA256, htmlSha256: HTML_SHA256 }),
      units: (ebook, helpers) => {
        const { dedication, scenes } = readPlay(ebook);
        const widmung = new Scene(`${ID}: Widmung`);
        for (const line of dedication) widmung.direction(line);
        return [
          ...playUnits(widmung.done(), helpers, { section: "Widmung", what: ID }),
          ...scenes.flatMap(({ label, parts }) => playUnits(parts, helpers, { section: label, what: ID })),
        ];
      },
    },
  ],
};

// Ubu roi, Alfred Jarry (Mercure de France, 1896).
//
// Source: French Wikisource, "Ubu roi (1896)" (ROOT, pinned at revision 15981686), whose table lists the cast and the
// five acts, one page each (CAST, PAGES), each pinned to its revision and read as MediaWiki renders it (wsRenderedPages
// in scripts/lib/sources/wikisource.mjs, cached as .cache/web/fr/ws/parse-<revid>.json); the module checks that the
// table lists those pages, in that order. The pages transclude the scan "Jarry - Ubu roi.djvu" (BnF ark bpt6k709226),
// whose pages are all validated (checkQuality throws for any page below proofread, the dedication's page 10 among
// them); the dedication and the scenes as read are pinned by their digest (READ_SHA256), so that a proofreader's later
// change to a scan page fails loudly.
//
// Edition: the first, Mercure de France, Paris, 1896 ("restitué en son intégrité tel qu'il a été représenté par les
// marionnettes du Théâtre des Phynances en 1888"), the text the Théâtre de l'Œuvre staged that December, with
// Jarry's dedication to Marcel Schwob. Project Gutenberg #16884, keyed from a Gallica copy of the same printing, is a
// witness here, not the source: it drops words ("merdre" in the first scene) and keys others wrongly ("Oui t'empêche").
//
// The transcription departs from the print. It was collated word by word and mark by mark with Gutenberg's keying, with
// the scan's own OCR text layer (the Commons DjVu) and, where the scan is damaged, with archive.org's OCR of another
// BnF copy of the printing (bnf-bpt6k6332679t); every place where they disagree was read on the scan. The 45 departures
// found in the dialogue (about 4 in 1,000 words) are put right (ERRATA, each with its scan page; RELABEL): commas the
// print does not set ("Ainsi tu vas rester gueux", "Ici nous serons en sûreté"), ! where it sets a full stop or a
// comma ("Hé, messieurs", "voilà ton compte."), capitals it does not set ("la mère Ubu", "le capitaine Bordure", "Oh !
// il perd", "Grâce au ciel"), the plurals it sets ("croupions de dinde", "sacs à vins", "tous les saints"), "M. Ubu"
// for its "Monsieur Ubu", "Va-t'en" for its "Va-t-en", "Père Ubu" for Jarry's "l'affreux Père Ub.", a "le" it does not
// have ("qui voudra"), and a speech the print heads "Bordure." (scan page 47) given to "Capitaine Bordure". One more
// erratum mends a stop the transcription sets after a direction's parenthesis rather than inside it ("(Éclats de
// rire).", scan page 92), which would be left doubled once the direction goes. Afterwards ten pages drawn at random
// (scan pages 41, 57, 59, 74, 85, 100, 114, 155, 162 and 166, about 700 words) and pages 75–76 differ from the build
// nowhere. Kept as the transcription has them: accents on capitals ("À la porte", "Ô Bougrelas" where the print sets
// "A", "O"), as French typography sets them now; the print's doubled "de de ce pas" (scan page 118), which the
// transcription reads "de ce pas"; and the two words worn away on scan page 54 ("A[tte]ndons … et [ne] renonçons"),
// as the transcription fills them and the other copy prints them.
//
// Spelling: as printed, the print's long s as s ("vous eſtes" → "vous estes"). Jarry's spellings stay: "estes",
// "oneilles", "phynance", "merdre", "Rbue", "conséiquent", "pôche", "ji vous mets", "j'entrevoi".
//
// What is taken: the dedication, as one passage of two lines ("Ce Livre est dédié à MARCEL SCHWOB", and the mock
// epigraph under it, "Adonc le Père Ubu hoscha la poire…"), and the five acts, from "Merdre." to "S'il n'y avait pas
// de Pologne il n'y aurait pas de Polonais !". Left out: the title page and the two portraits of Monsieur Ubu, the
// cast list, the table of contents (which the page itself says is not part of the original), the lines that close an
// act ("Fin du premier Acte.") and the play ("FIN."), and, as in the other plays of the catalog, the stage directions:
// the cast and the setting at each scene's head, those set between speeches, after a speaker's name ("Mère Ubu (à
// part). —") and inside a speech. The print sets every direction in parentheses and italics, and the transcription
// marks most of them as directions, so every group in parentheses goes (withoutDirections), with the stop or comma
// after it left to the words before it, but for Ubu's own aside in roman among his words, "(si au moins ça pouvait lui
// ôter les épines du caractère)", which stays (ASIDES).
//
// Speakers: in capitals, as the cards read them, with their accents ("Père Ubu." → PÈRE UBU), the print's & or et
// between two names as et ("Pile & Cotice." → PILE et COTICE); "UBU parle en dormant." heads Ubu's dream, whose
// direction goes (NAMES).
//
// Sections: "Dédicace", then each scene, labelled with its act and its number as the print heads them, "Acte premier,
// scène première" to "Acte V, scène IV". The transcription heads the second act's second scene "Scène deuxième",
// where the print sets "Scène II", as it numbers every scene after the first.
//
// Grouping: each scene's speeches with groupPlayLines (scripts/lib/chunker.mjs, bound to French): a paragraph of
// prose cut at its sentences and clauses into pieces about a line of the source long (PLAY_LINE_MAX), joined with a
// space on the card, and Mère Ubu's three lines of mock verse in the fifth act each on a line of its own; each passage
// opens with its first speaker's name, and speechSeams records where one carries a speech on. Nothing is left out. The
// abbreviations the dialogue keeps ("gros P. U.") are initials, which end no sentence. French spacing is set on every
// line as it is read (frenchSpacing in scripts/lib/french-spacing.mjs).
//
// No caution: the text was measured against the scan after the errata, as above. No credit: Wikisource asks for none.

import { frenchSpacing } from "../../lib/french-spacing.mjs";
import { PLAY_LINE_MAX } from "../../lib/parsers.mjs";
import { speechSeams } from "../../lib/repeats.mjs";
import { pinned, textSha256, wikisource } from "../../lib/sources/wikisource.mjs";

const ID = "ubu-roi";
const { checkQuality, pageLinks, renderedText, scanPages, wsRenderedPages } = wikisource("fr");

/** The root page, whose scan pages hold the dedication and whose table lists the cast and the five acts. */
export const ROOT = ["Ubu roi (1896)", 15981686];
/** The pages the root's table lists, in its order, each pinned to its revision; the cast list is left out. */
export const CAST = ["Ubu roi (1896)/Personnages", 12359571];
export const PAGES = [
  ["Ubu roi (1896)/Acte 1", 12359572],
  ["Ubu roi (1896)/Acte 2", 12359574],
  ["Ubu roi (1896)/Acte 3", 12359575],
  ["Ubu roi (1896)/Acte 4", 12359576],
  ["Ubu roi (1896)/Acte 5", 12359577],
];
/** The scan page of the dedication, the one page of the root's that the work takes. */
export const DEDICATION_PAGE = "Page:Jarry - Ubu roi.djvu/10";

/** U+E050–U+E053 (private use): where a speaker's name and a stage direction open and close, while a page is read. */
const NAME_OPEN = "\uE050";
const NAME_CLOSE = "\uE051";
const STAGE_OPEN = "\uE052";
const STAGE_CLOSE = "\uE053";
const MARKS = /[\uE050-\uE053]/g;

/** The acts as the print heads them, as the labels name them. */
export const ACTS = ["Acte premier", "Acte II", "Acte III", "Acte IV", "Acte V"];
/** The scenes of each act, as many as the print heads. */
export const SCENES = [7, 7, 8, 7, 4];
/** Roman numerals to ten, as the print numbers its scenes after the first. */
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
/** A scene's heading as the transcription gives it: "Scène Première", "Scène première", "Scène II", "Scène deuxième". */
const SCENE = /^Scène (Première|première|deuxième|[IVX]+)$/;
/** The line that closes an act or the play in the print ("Fin du premier Acte.", "FIN."). */
const END = /^(Fin du \S+ Acte\.|FIN\.)$/;

/**
 * A rendered page with each speaker's name and each stage direction (the transcription's classes "personnage" and
 * "didascalie", on a span or a div) marked where it opens and closes, by private-use characters that renderedText
 * keeps as text.
 */
export function markedHtml(html) {
  let out = "";
  let at = 0;
  const open = [];
  for (const m of html.matchAll(/<(\/?)(span|div)\b([^>]*)>/g)) {
    out += html.slice(at, m.index);
    at = m.index + m[0].length;
    if (m[1]) {
      const kind = open.pop();
      if (kind === undefined) throw new Error(`${ID}: a </${m[2]}> that closes nothing`);
      out += (kind ? kind : "") + m[0];
      continue;
    }
    const cls = /\sclass="([^"]*)"/.exec(m[3])?.[1].split(/\s+/) ?? [];
    const kind = cls.includes("personnage") ? NAME_CLOSE : cls.includes("didascalie") ? STAGE_CLOSE : "";
    open.push(kind);
    out += m[0] + (kind === NAME_CLOSE ? NAME_OPEN : kind === STAGE_CLOSE ? STAGE_OPEN : "");
  }
  if (open.length) throw new Error(`${ID}: ${open.length} elements never close`);
  return out + html.slice(at);
}

const tidy = (text) => text.replace(/\s+/g, " ").trim();
/** The print's long s, which the transcription keeps, as s (the spelling rule of the French works). */
const longS = (text) => text.replace(/ſ/g, "s");

/**
 * Ubu's own words in parentheses, in roman among his words, where the print's directions are in italics: kept, each
 * met once.
 */
export const ASIDES = ["(si au moins ça pouvait lui ôter les épines du caractère)"];
/** U+E054–U+E055 (private use): the parentheses of an aside kept, while its line is read. */
const ASIDE_OPEN = "\uE054";
const ASIDE_CLOSE = "\uE055";

/**
 * A line of a speech without its stage directions: every group in parentheses but Ubu's asides (ASIDES, each counted
 * in `kept`), since the print sets each direction so, in italics, and the transcription marks most of them as
 * directions, sometimes in pieces around a name it sets in small capitals ("(Pendant ce temps les Âmes de Venceslas…
 * entrent dans la grotte,"); then any direction the transcription marks without parentheses. Each direction left out
 * is listed in `left`. The words a direction parts are joined with one space, and a stop or a comma after it stays
 * with the words before it.
 */
export function withoutDirections(line, left, kept = new Map()) {
  let text = line;
  for (let changed = true; changed; ) {
    changed = false;
    text = text.replace(/\([^()]*\)/g, (group) => {
      changed = true;
      const words = tidy(longS(group.replace(MARKS, "")));
      if (ASIDES.includes(words)) {
        kept.set(words, (kept.get(words) ?? 0) + 1);
        return `${ASIDE_OPEN}${group.slice(1, -1)}${ASIDE_CLOSE}`;
      }
      left.push(words);
      return " ";
    });
  }
  // A mark whose partner went with a group in parentheses ("(Ils sortent avec la" marked, " Mère Ubu.)" not) marks
  // nothing now.
  let paired = "";
  let open = -1;
  for (const ch of text) {
    if (ch === STAGE_OPEN) {
      if (open >= 0) paired = paired.slice(0, open) + paired.slice(open + 1);
      open = paired.length;
    } else if (ch === STAGE_CLOSE) {
      if (open < 0) continue;
      open = -1;
    }
    paired += ch;
  }
  if (open >= 0) paired = paired.slice(0, open) + paired.slice(open + 1);
  text = paired.replace(/\uE052([^\uE050-\uE053]*)\uE053/g, (_, stage) => {
    if (/[\p{L}\p{N}]/u.test(stage)) left.push(tidy(stage));
    return " ";
  });
  if (/[()\uE050-\uE053]/.test(text)) throw new Error(`${ID}: a direction or a name left in "${text}"`);
  return tidy(text.replace(/\uE054/g, "(").replace(/\uE055/g, ")")).replace(/ ([.,…])/g, "$1");
}

/** The speakers whose heading the cards cannot take as the print sets it: Ubu's sleep, the direction in his name. */
export const NAMES = { "UBU PARLE EN DORMANT": "UBU" };

/**
 * A speaker's heading as the cards take it: in capitals, with its accents, the print's & or et between two names as et
 * in lower case, the full stop gone ("Pile & Cotice." → PILE et COTICE).
 */
export function speakerOf(heading) {
  const name = longS(tidy(heading.replace(MARKS, "")))
    .replace(/\.$/, "")
    .split(/ (?:&|et) /)
    .map((part) => part.toLocaleUpperCase("fr"))
    .join(" et ");
  return NAMES[name] ?? name;
}

/** A scene heading's number: Première → première, deuxième → II, "VII" as it is. */
function sceneNumber(heading) {
  const [, n] = SCENE.exec(heading) ?? [];
  if (!n) throw new Error(`${ID}: a scene heading "${heading}"`);
  return /^première$/i.test(n) ? "I" : n === "deuxième" ? "II" : n;
}

/**
 * The scenes of the five acts from their rendered pages (PAGES, in order): [{ label, speeches: [{ speaker, lines }] }],
 * each line as the transcription gives it (its spaces plain, the long s as s), and what was left out or set apart,
 * `left`: the headings, the speakers' names as transcribed, the directions (the cast at a scene's head, the setting,
 * those after a name and those in a line) and the lines that close an act.
 */
export function readScenes(pages) {
  if (pages.length !== PAGES.length) throw new Error(`${ID}: ${pages.length} act pages, not ${PAGES.length}`);
  const scenes = [];
  const left = { headings: [], names: [], stages: [], ends: [] };
  const kept = new Map();
  for (const [a, page] of pages.entries()) {
    const { headings, paragraphs, missingPages } = renderedText(markedHtml(page.html));
    if (missingPages.length) throw new Error(`${ID}: ${PAGES[a][0]} lacks ${missingPages.join(", ")}`);
    let h = 0;
    let scene = null;
    let speech = null;
    let seen = 0;
    const headingsBefore = (i) => {
      for (; h < headings.length && headings[h].index <= i; h++) {
        const title = tidy(headings[h].title.replace(MARKS, ""));
        left.headings.push(title);
        if (headings[h].level === 2) {
          if (title.toLocaleLowerCase("fr") !== `acte ${a ? ROMAN[a].toLowerCase() : "premier"}`) throw new Error(`${ID}: act ${a + 1} is headed "${title}"`);
          continue;
        }
        const number = sceneNumber(title);
        if (number !== ROMAN[seen]) throw new Error(`${ID}: ${ACTS[a]} heads its scene ${ROMAN[seen]} "${title}"`);
        seen += 1;
        scenes.push((scene = { label: `${ACTS[a]}, scène ${number === "I" ? "première" : number}`, speeches: [] }));
        speech = null;
      }
    };
    for (const [i, raw] of paragraphs.entries()) {
      headingsBefore(i);
      const paragraph = longS(raw);
      if (!scene) throw new Error(`${ID}: text before ${ACTS[a]}'s first scene: "${paragraph.slice(0, 60)}"`);
      const name = /^\uE050([^\uE050-\uE053]*)\uE051/.exec(paragraph);
      if (name) {
        left.names.push(tidy(name[1]));
        speech = { speaker: speakerOf(name[1]), lines: [] };
        scene.speeches.push(speech);
        // A direction after the name ("Mère Ubu (à part). — Oh ! merdre !"), and the full stop and dash before the speech.
        const rest = paragraph.slice(name[0].length).replace(/^\s*\uE052([^\uE050-\uE053]*)\uE053/, (_, stage) => {
          left.stages.push(tidy(stage));
          return "";
        });
        for (const [k, line] of rest.split("\n").entries()) {
          const text = withoutDirections(line, left.stages, kept);
          // The full stop and dash that part the heading from the speech, once a direction between them is gone.
          const words = k === 0 ? text.replace(/^\.?\s*—\s*/, "") : text;
          if (words) speech.lines.push(words);
        }
        continue;
      }
      const plain = tidy(paragraph.replace(MARKS, ""));
      if (END.test(plain)) {
        left.ends.push(plain);
        continue;
      }
      // Before a scene's first speech, the cast and the setting; after it, a direction set apart ("(Lascy s'en va.)").
      if (!speech || !withoutDirections(paragraph, [])) {
        left.stages.push(plain);
        continue;
      }
      // The words of the speech before, set on in a paragraph of their own (Mère Ubu's lines of verse and after).
      for (const line of paragraph.split("\n")) {
        const text = withoutDirections(line, left.stages, kept);
        if (text) speech.lines.push(text);
      }
    }
    headingsBefore(Infinity);
    if (seen !== SCENES[a]) throw new Error(`${ID}: ${ACTS[a]} has ${seen} scenes, not ${SCENES[a]}`);
  }
  for (const aside of ASIDES) if (kept.get(aside) !== 1) throw new Error(`${ID}: the aside "${aside}" is met ${kept.get(aside) ?? 0} times, not once`);
  for (const s of scenes) {
    for (const sp of s.speeches) if (!sp.lines.length) throw new Error(`${ID}: ${s.label}: ${sp.speaker} says nothing`);
    if (!s.speeches.length) throw new Error(`${ID}: ${s.label} has no speech`);
  }
  return { scenes, left };
}

/**
 * The dedication from the root's rendered page: the print's lines "Ce Livre est / dédié / à / MARCEL SCHWOB" as one,
 * and the mock epigraph under it ("Adonc le Père Ubu hoscha la poire…"), each a line.
 */
export function readDedication(html) {
  const { paragraphs } = renderedText(html);
  const at = paragraphs.findIndex((p) => /^Ce Livre e[sſ]t\n/.test(p));
  if (at < 0 || !/^Adonc le Père Ubu/.test(paragraphs[at + 1] ?? "")) throw new Error(`${ID}: no dedication on the root page`);
  return [tidy(paragraphs[at]), paragraphs[at + 1]].map(longS);
}

/**
 * The transcription's departures from the print, put right in the lines as read: [as transcribed, as printed, times,
 * scan page], each found as many times as it says (see the header). Written as the lines read before French spacing,
 * the long s as s; applied in this order.
 */
export const ERRATA = [
  ["Comment ! Après avoir été roi", "Comment ! après avoir été roi", 1, 17],
  ["Ainsi, tu vas rester gueux", "Ainsi tu vas rester gueux", 1, 20],
  ["croupion de dinde", "croupions de dinde", 1, 25],
  ["Exquis, exquis ! Vive la Mère Ubu !", "Exquis, exquis ! Vive la mère Ubu.", 1, 27],
  ["Vive la Mère Ubu !", "Vive la Mère Ubu.", 1, 27],
  ["Eh ! nous n’avons pas dîné !", "Eh ! nous n’avons pas dîné.", 1, 28],
  ["À la porte, tout le monde ! Restez", "À la porte tout le monde ! Restez", 1, 28],
  ["Oh ! oh ! je vous aime", "Oh ! Oh ! je vous aime", 1, 31],
  ["ce n’est pas moi, c’est la Mère Ubu et Bordure", "ce n’est pas moi, c’est la mère Ubu et Bordure", 1, 34],
  ["Hé ! messieurs, tenez-vous", "Hé, messieurs, tenez-vous", 1, 39],
  ["impertinent avec M. Ubu", "impertinent avec Monsieur Ubu", 1, 42],
  ["sacs à vin,", "sacs à vins,", 1, 51],
  ["Ici, nous serons en sûreté.", "Ici nous serons en sûreté.", 1, 52],
  ["vous savez, c’est la Mère Ubu qui a voulu", "vous savez, c’est la mère Ubu qui a voulu", 1, 60],
  ["Oh ! Il perd, il perd", "Oh ! il perd, il perd", 1, 62],
  ["Eh ! le Capitaine Bordure.", "Eh ! le capitaine Bordure.", 1, 67],
  ["besoin de lui, il peut bien", "besoin de lui il peut bien", 1, 67],
  ["Cinquième Noble, qui es-tu ?", "Cinquième noble, qui es-tu ?", 1, 73],
  ["Dans la trappe, les financiers !", "Dans la trappe les financiers !", 1, 78],
  ["à la Saint-Mathieu", "à la Saint Mathieu", 1, 83],
  ["Avec ce système, j’aurai", "Avec ce système j’aurai", 1, 83],
  // The full stop the transcription sets after the parenthesis of "(Éclats de rire.)", which the print sets inside it.
  ["pour m’entendre.. Ou plutôt", "pour m’entendre. Ou plutôt", 1, 92],
  ["Va-t’en, sagouin, ou je te poche", "Va-t-en, sagouin, ou je te poche", 1, 92],
  ["Saint Antoine et tout les saints", "Saint Antoine et tous les saints", 1, 93],
  ["Ah ! maintenant, je vais monter à cheval", "Ah ! maintenant je vais monter à cheval", 1, 97],
  ["par l’affreux Père Ubu.", "par l’affreux Père Ub.", 1, 105],
  ["Eh ! Voilà la Mère Ubu qui sort", "Eh ! voilà la Mère Ubu qui sort", 1, 105],
  ["Monsieuye ! Il est étonnant", "Monsieuye ! il est étonnant", 1, 107],
  ["Ah ! voyez-vous ça !", "Ah ! voyez-vous ça.", 1, 115],
  ["Tiens, Jean Sobiesky, voilà ton compte !", "Tiens, Jean Sobiesky, voilà ton compte.", 1, 116],
  ["Eh ! J’y vais de ce pas.", "Eh ! j’y vais de ce pas.", 1, 118],
  ["Moi, je n’ose pas le regarder", "Moi je n’ose pas le regarder", 1, 120],
  ["Oui ! Je n’ai plus peur", "Oui ! je n’ai plus peur", 1, 123],
  ["Ah ! non ! par exemple", "Ah, non ! par exemple", 1, 125],
  ["Et puis, il me semble", "Et puis il me semble", 1, 131],
  ["Oh ! prends garde ! il a bougé.", "Oh, prends garde ! il a bougé.", 1, 132],
  ["Ah ! c’est trop fort, à la fin !", "Ah, c’est trop fort, à la fin !", 1, 133],
  ["Et puis, j’ai sommeil, moi !", "Et puis j’ai sommeil, moi !", 1, 134],
  ["Il n’en aura pas. Voilà tout.", "Il n’en aura pas, voilà tout.", 1, 134],
  ["Enfin, me voilà sauvée.", "Enfin me voilà sauvée.", 1, 142],
  ["ira le chercher qui le voudra.", "ira le chercher qui voudra.", 1, 143],
  ["Grâce au Ciel j’entrevoi", "Grâce au ciel j’entrevoi", 1, 143],
  ["Vous êtes marié, monsieur Ubu.", "Vous êtes marié, Monsieur Ubu.", 1, 146],
  ["c’est que ça ? Il est fou, ma finance", "c’est que ça ? il est fou, ma finance", 1, 156],
  ["Oh ! ça évidemment !", "Oh ! ça, évidemment !", 1, 169],
];

/**
 * The speech the transcription gives to another speaker than the print: on the field of the review (scan page 47) the
 * print heads "Hurrah ! en avant !" "Bordure.", where the transcription sets "Capitaine Bordure.". [scene, the speech's
 * first words, the speaker as transcribed, as printed].
 */
export const RELABEL = [["Acte II, scène II", "Hurrah ! en avant !", "CAPITAINE BORDURE", "BORDURE"]];

/** The errata applied to the scenes' lines (see ERRATA), each found exactly as many times as it says, and RELABEL. */
export function applyErrata(scenes, errata = ERRATA) {
  const lines = scenes.flatMap((s) => s.speeches.flatMap((sp) => sp.lines.map((_, i) => [sp.lines, i])));
  for (const [wrong, right, times] of errata) {
    let found = 0;
    for (const [list, i] of lines) {
      const n = list[i].split(wrong).length - 1;
      if (n) {
        found += n;
        list[i] = list[i].replaceAll(wrong, right);
      }
    }
    if (found !== times) throw new Error(`${ID}: the erratum "${wrong}" is found ${found} times, not ${times}`);
  }
  for (const [label, words, from, to] of RELABEL) {
    const found = scenes.find((s) => s.label === label)?.speeches.filter((sp) => sp.speaker === from && sp.lines[0].startsWith(words)) ?? [];
    if (found.length !== 1) throw new Error(`${ID}: ${label} has ${found.length} speeches of ${from} opening "${words}", not one`);
    found[0].speaker = to;
  }
  return scenes;
}

/** The scenes with their errata and French spacing, as the cards read them. */
export function spacedScenes(scenes, errata = ERRATA) {
  return applyErrata(scenes, errata).map(({ label, speeches }) => ({ label, speeches: speeches.map(({ speaker, lines }) => ({ speaker, lines: lines.map(frenchSpacing) })) }));
}

/** The digest of the dedication and the scenes as read, before the errata, which a module change or a scan page's later edit changes. */
export const READ_SHA256 = "5f7122a28966e4cff0a44734c34186db7e39b8039b314228d2e2de9adbaa0fba";

/** The rendered pages: the root (its table checked) and the five acts, after checking every scan page they take. */
async function loadPages(helpers) {
  const [root, ...acts] = await wsRenderedPages(helpers, [ROOT, ...PAGES].map(([title, revid]) => [revid, title]));
  const listed = pageLinks(root.html).map(({ title }) => title);
  const expected = [CAST, ...PAGES].map(([title]) => title);
  if (JSON.stringify(listed) !== JSON.stringify(expected)) throw new Error(`${ID}: the root lists ${listed.join(", ")}`);
  if (!scanPages(root.html).includes(DEDICATION_PAGE)) throw new Error(`${ID}: the root no longer takes ${DEDICATION_PAGE}`);
  await checkQuality(helpers, [DEDICATION_PAGE, ...new Set(acts.flatMap((page) => scanPages(page.html)))], { what: ID, name: `${ID}-quality` });
  return { root, acts };
}

/** The dedication and the scenes from the rendered pages, checked against their pinned digest. */
export function readWork({ root, acts }) {
  const dedication = readDedication(root.html);
  const { scenes } = readScenes(acts);
  pinned(textSha256([dedication, scenes]), READ_SHA256, `${ID}: the dedication and the scenes as read`);
  return { dedication, scenes: spacedScenes(scenes) };
}

/**
 * The units: the dedication as one passage, its two lines kept; then each scene's speeches grouped by groupPlayLines
 * (a paragraph of prose cut at its sentences and clauses into pieces about a line of the print long, joined with a
 * space on the card; a line of verse on a line of its own), with the seams speechSeams records.
 */
export function workUnits(work, helpers) {
  const { dedication, scenes } = readWork(work);
  return [
    { section: "Dédicace", text: dedication.map(frenchSpacing).join("\n") },
    ...scenes.flatMap(({ label, speeches }) => {
      const passages = helpers.groupPlayLines(speeches, { proseWidth: PLAY_LINE_MAX });
      const seams = speechSeams(passages, speeches, { what: `${ID}: ${label}` });
      return passages.map((text, i) => ({ section: label, text, ...seams[i] }));
    }),
  ];
}

export default {
  id: ID,
  title: "Ubu roi",
  englishTitle: "Ubu Roi",
  language: "fr",
  author: "Alfred Jarry",
  category: "plays-epics",
  // A play: the cards set each speaker's name apart, as in the English plays.
  format: "play",
  yearLabel: "1896",
  description:
    "Poussé par la Mère Ubu, le Père Ubu massacre le roi Venceslas, s’empare du trône de Pologne et décervelle nobles, magistrats et financiers, jusqu’à ce que Bougrelas et l’armée russe le chassent vers la France.",
  // The lines of a speech, and of the dedication, stay on their own lines when passages are joined.
  joiner: "\n",
  books: [
    {
      title: "Ubu roi",
      load: (helpers) => loadPages(helpers),
      units: (work, helpers) => workUnits(work, helpers),
    },
  ],
};

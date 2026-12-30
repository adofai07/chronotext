// Bunte Steine, Adalbert Stifter (1805–1868): "Bunte Steine. Ein Festgeschenk", Pesth: Gustav Heckenast, and Leipzig:
// Georg Wigand, 1853 (out in December 1852), in two volumes, the collection's first edition, the only one in Stifter's
// lifetime: his preface and introduction and six stories (Granit, Kalkstein, Turmalin; Bergkristall, Katzensilber,
// Bergmilch).
//
// Source: the Deutsches Textarchiv's TEI files stifter_steine01_1853 and stifter_steine02_1853 (copy: Sammlung Klein),
// read from its core-corpus Belletristik ZIP of 10 February 2026, which scripts/works/de/_dta.mjs pins by SHA-256, each
// file pinned besides (VOLUMES). The DTA read them by OCR and had native speakers correct them against the print under
// its transcription rules; its XML is CC BY-SA 4.0, credited (`credit`). Edition: Stifter's own text, as he saw it
// through the press. Gutenberg's #29553 is a 1922 popular edition with an afterword by Bruno Adler, still protected,
// and is not used.
//
// Cleaning, by the DTA prose reader in die-elixiere-des-teufels.mjs and the typography step below: _dta.mjs's spelling
// rule (ſ becomes s, a word broken at a line's end joined); the print's spelling and punctuation stay, Stifter's own
// among them ("Blike", "sezen", "Stük", "Jezt", "Kazensilber", "nehmlich", "an zu bieten", and the series without
// commas, "Gerechtigkeit Einfachheit Bezwingung seiner selbst"); the DTA's corrections of misprints are taken
// ("Aufruhr", "bedeutend", "Sohlen", "braunen"). Typography (typography): a comma the transcription keys as a low
// single quotation mark (‚) is a comma (four times), and the print's hyphen, which it keys as an en dash before "und"
// or "oder", is the hyphen ("Vorder- und Hinterstift", "Röthel- oder Bleifederzeichen"); a dash set against the word on
// one side gets its space ("Sommer — und", twice). Errata (VOLUMES' `errata`), each read on the DTA's page images: a
// full stop the transcription reads for the print's comma ("Grau, Gelblich, Röthlich, Rosenfarbig", Kalkstein, p. 119),
// and the closing mark the print leaves out before "sagte der Schloßherr" (Bergmilch, p. 245), without which grouping
// would read the narrative after it as speech. Kept as printed: the marks the print sets for a speech inside another,
// doubled („„…““) or guillemets the other way round (»…«), and the grandfather's tale in Granit, which the print opens
// with „ and runs on over many paragraphs, the bird's song among them, to the “ that closes it.
//
// Left out: the title pages and each volume's table of contents; the half-title page before Granit; the printer's line
// and the publisher's notice at the end of the volumes.
//
// Books and sections: one book for each piece, as the print heads it: Stifter's preface ("Vorrede") and his
// introduction ("Einleitung"), each with its date and signature ("Im Herbste 1852.", "Adalbert Stifter."; "Der
// Verfasser.") on lines of their own, and the six stories, titled without the number the print sets before each in its
// volume ("I. Bergkristall"; the first story's is printed "1."), in the print's spelling ("Kazensilber"). Each book is
// one section of the same name. The bird's song in Granit is verse. The rule the print sets inside Turmalin, between
// the story of the Rentherr and that of his daughter years later, is a scene break: the passage after it opens after a
// hard break (`breakBefore`), which no merge crosses.
//
// Passages: each piece grouped by storyUnits below, which groups with sectionUnits (die-elixiere-des-teufels.mjs:
// groupBlocks, which cuts a sentence longer than a card at its clauses, after a comma where no ; or : will do, keeps a
// line of verse whole, joins a fragment too short for a passage to a neighbour, and reads every passage back against
// the text, so that nothing is left out).
//
// The typography step, the reader and storyUnits are shared with der-nachsommer, immensee and der-schimmelreiter.

import { curlyUnpaired } from "../../lib/corpus-rules.mjs";
import { dtaTei, sections } from "./_dta.mjs";
import { BREAK, curlyApostrophes, errataFor, readDta, scenesOf, sectionUnits } from "./die-elixiere-des-teufels.mjs";

const ID = "bunte-steine";

// ── Shared: Stifter's and Storm's DTA texts ───────────────────────────────────────────────────────────────────────

/**
 * The transcription's typography as German sets it now, counting each change in `counts`: the space an older print
 * sets before a semicolon, colon, exclamation or question mark ("schön ;", "gemalt ?“") goes (`spaces`); a low single
 * quotation mark the transcription keys for a comma before a space ("anstrebenswerth‚ und") is the comma (`commas`); a
 * straight double mark it keys for a closing one ("ein Meier?" fragte") is the closing mark (`straight`); the print's
 * hyphen (Fraktur's ⸗), keyed as an en dash inside a compound or before "und" or "oder" ("Nord–West–Ecke", "Vorder– und
 * Hinterstift"), is the hyphen (`hyphens`); a dash set against the word on one side and with a space on the other
 * ("Sommer —und", "könne— und") gets its space on both (`dashes`); and the print's apostrophe, keyed straight, is the
 * curved one.
 */
export function typography(text, counts) {
  const count = (key) => () => {
    counts[key] = (counts[key] ?? 0) + 1;
  };
  const spaces = count("spaces");
  const commas = count("commas");
  const straight = count("straight");
  const hyphens = count("hyphens");
  const dashes = count("dashes");
  return curlyApostrophes(
    text
      .replace(/(?<=[\p{L}\p{N}]) (?=[;:!?](?:[\s“”«»]|$))/gu, () => (spaces(), ""))
      .replace(/(?<=\p{L})‚(?=\s)/gu, () => (commas(), ","))
      .replace(/(?<=\S)"/g, () => (straight(), "“"))
      .replace(/(?<=\p{L})–(?=\p{Lu}| (?:und|oder) )/gu, () => (hyphens(), "-"))
      .replace(/(?<= )—(?=\p{L})|(?<=\p{L})—(?= )/gu, (dash, at, all) => (dashes(), all[at - 1] === " " ? "— " : " —")),
  );
}

/**
 * A DTA file as read for these works: pinned (`sha256`), its `fixes` made in the TEI (fixTei, in die-elixiere-des-
 * teufels.mjs), its printed rules scene breaks. `read(text)` gives a paragraph or line with its `errata` made
 * (errataFor) and its typography set (typography); `check()` throws unless each erratum was made as often as it says
 * and each typographic change as often as `expected` says ({ spaces, commas, straight, hyphens, dashes }, each none
 * if not given).
 */
export function dtaText(xml, { what, sha256, fixes = [], errata = [], expected = {} }) {
  const doc = readDta(xml, { what, sha256, fixes });
  const made = errataFor(errata, what);
  const counts = {};
  return {
    doc,
    read: (text) => typography(made.apply(text), counts),
    check: () => {
      made.check();
      for (const key of new Set([...Object.keys(counts), ...Object.keys(expected)])) {
        if ((counts[key] ?? 0) !== (expected[key] ?? 0)) throw new Error(`${what}: typography "${key}" made ${counts[key] ?? 0} times, not ${expected[key] ?? 0}`);
      }
    },
  };
}

/**
 * The print's own guillemets (Bunte Steine quotes a speech inside a speech »…«) while a scene is grouped, as the
 * white corner marks 『』, which sectionUnits leaves alone (it sets a quotation inside another in » « while it groups)
 * and groupBlocks closes and reopens where a passage cuts one (`inner`). No German text has them.
 */
const OWN_GUILLEMETS = { "»": "『", "«": "』" };
const GUILLEMETS_BACK = { "『": "»", "』": "«" };

/**
 * A section's scenes (scenesOf) as units, grouped by sectionUnits, with what these prints need besides:
 *   - the print's own guillemets are tracked as a quotation of their own (OWN_GUILLEMETS);
 *   - `closer`: the mark the print closes „ with, where it is not “ (Der Schimmelreiter's ”): the text is grouped with “,
 *     which sectionUnits reads, and every “ is set back to it after, the marks grouping adds included;
 *   - `untracked`: quotations (each whole, from its „ to its closing mark, as read) that stand inside a quotation a
 *     paragraph before them opened and left open (the bird's song inside the grandfather's tale in Granit). A block
 *     starts outside any quotation as groupProse reads it, so it would take such a „ for the outer quotation opened
 *     again and close that one before it, inside the passage; their marks are set as ‹ › while the scene is grouped,
 *     which nothing tracks, and each must stand whole in one passage.
 * A quotation that runs on over several paragraphs without a mark to reopen it (a tale told inside the story, which
 * the print opens with „ and closes many paragraphs later) needs nothing more: groupProse reopens it with „ at the
 * start of the passage that closes it (`opens`), as at a cut, and closes it with an added mark at the end of a passage
 * that leaves it open (`closes`). Every passage is checked to keep its „ and “ paired (curlyUnpaired).
 */
export function storyUnits(scenes, helpers, { section, what, closer = "“", untracked = [] }) {
  const where = `${what}: ${section}`;
  const swap = closer !== "“";
  const hidden = untracked.map((quotation) => {
    if (!quotation.startsWith("„") || !quotation.endsWith(closer)) throw new Error(`${where}: "${quotation.slice(0, 40)}" is no whole quotation`);
    return `‹${quotation.slice(1, -1)}›`;
  });
  const found = untracked.map(() => 0);
  const encode = (text) => {
    if (/[『』‹›]/.test(text) || (swap && text.includes("“"))) throw new Error(`${where}: a text with 『』‹›${swap ? " or “" : ""}: "${text.slice(0, 60)}"`);
    let out = untracked.reduce((t, quotation, i) => {
      found[i] += t.split(quotation).length - 1;
      return t.replaceAll(quotation, hidden[i]);
    }, text);
    out = out.replace(/[»«]/g, (mark) => OWN_GUILLEMETS[mark]);
    return swap ? out.replaceAll(closer, "“") : out;
  };
  const decode = (text) => {
    const out = text.replace(/[『』]/g, (mark) => GUILLEMETS_BACK[mark]).replaceAll("‹", "„").replaceAll("›", "“");
    return swap ? out.replaceAll("“", closer) : out;
  };
  const encoded = scenes.map((scene) => scene.map((block) => ({ ...block, text: encode(block.text) })));
  found.forEach((n, i) => {
    if (n !== 1) throw new Error(`${where}: the quotation "${untracked[i].slice(0, 40)}" found ${n} times, not once`);
  });
  return sectionUnits(encoded, helpers, { section, what, inner: ["reversed", "corner", "whiteCorner"] }).map((unit) => {
    if ((unit.text.match(/‹/g) ?? []).length !== (unit.text.match(/›/g) ?? []).length) throw new Error(`${where}: a passage cuts the quotation "${unit.text.slice(0, 60)}"`);
    const text = decode(unit.text);
    if (curlyUnpaired(text, "de")) throw new Error(`${where}: a passage with its quotation marks unpaired: "${text.slice(0, 80)}"`);
    return { ...unit, text, ...(unit.opens ? { opens: decode(unit.opens) } : {}), ...(unit.closes ? { closes: decode(unit.closes) } : {}) };
  });
}

// ── Bunte Steine ─────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * The two volumes: their TEI files and digests (pinned besides the ZIP's), the errata made in the text as read, the
 * typographic changes expected (typography), and the pieces each holds, by their headings as printed.
 */
export const VOLUMES = [
  {
    dirName: "stifter_steine01_1853",
    sha256: "ca034708a5db640332b6eb98ccb25dc1751a461add61958ee4cb0f7bd407fc18",
    // A full stop the transcription reads for the print's comma (Kalkstein, p. 119).
    errata: [["Gelblich, Röthlich. Rosenfarbig", "Gelblich, Röthlich, Rosenfarbig"]],
    expected: { commas: 2, hyphens: 2 },
    pieces: { "Vorrede.": "Vorrede", "Einleitung.": "Einleitung", "1. Granit.": "Granit", "II. Kalkstein.": "Kalkstein", "III. Turmalin .": "Turmalin" },
    // The bird's song inside the grandfather's tale in Granit (see storyUnits).
    untracked: { Granit: ["„Eßt Enzian und Pimpinell,\nSteht auf, sterbt nicht so schnell.\nEßt Enzian und Pimpinell\nSteht auf, sterbt nicht so schnell.“"] },
  },
  {
    dirName: "stifter_steine02_1853",
    sha256: "50c1f00b906187cd7d586375f1d63e0f9495fa22cfe3f251cf6d2b90e775b28f",
    // The closing mark the print leaves out before the narrative goes on (Bergmilch, p. 245).
    errata: [["tausendmal schlechter ist er, sagte der Schloßherr", "tausendmal schlechter ist er,“ sagte der Schloßherr"]],
    expected: { commas: 2, dashes: 2 },
    pieces: { "I. Bergkristall.": "Bergkristall", "II. Kazensilber.": "Kazensilber", "III. Bergmilch.": "Bergmilch" },
    untracked: {},
  },
];

/** The books, in order: each piece of the two volumes. */
export const BOOKS = VOLUMES.flatMap((volume, v) => Object.values(volume.pieces).map((title) => ({ title, volume: v })));

const volumes = new Map();

/**
 * One volume's pieces: Map(title → scenes), each a list of blocks for groupBlocks (scenesOf). The date and signature
 * under the preface and the introduction are lines of their own. Read once per volume.
 */
export function readVolume(xml, volume) {
  if (volumes.has(volume.dirName)) return volumes.get(volume.dirName);
  const what = `${ID}: ${volume.dirName}`;
  const text = dtaText(xml, { what, sha256: volume.sha256, errata: volume.errata, expected: volume.expected });
  const out = new Map();
  for (const run of sections(text.doc.body)) {
    const heading = run.path.at(-1);
    const title = volume.pieces[heading];
    if (!title || (run.path.length > 1 && heading !== "1. Granit.") || out.has(title)) throw new Error(`${what}: text under ${JSON.stringify(run.path)}`);
    const scenes = scenesOf(
      run.blocks,
      (block) => {
        if (block.kind === "break") return BREAK;
        if (block.kind === "p" && (!block.within?.length || block.within.join() === "closer")) return { text: text.read(block.text), line: block.within?.includes("closer") };
        if (block.kind === "lg" && !block.within?.length) return { lines: block.lines.map(text.read) };
        throw new Error(`${what}: a ${block.kind} block in ${title}`);
      },
      `${what}: ${title}`,
    );
    out.set(title, scenes);
  }
  text.check();
  if ([...out.keys()].join("|") !== Object.values(volume.pieces).join("|")) throw new Error(`${what}: the pieces are ${[...out.keys()].join(", ")}`);
  volumes.set(volume.dirName, out);
  return out;
}

/** One book's units: its piece's scenes grouped (storyUnits), the piece's title its section. */
function bookUnits(xml, { title, volume }, helpers) {
  const scenes = readVolume(xml, VOLUMES[volume]).get(title);
  return storyUnits(scenes, helpers, { section: title, what: ID, untracked: VOLUMES[volume].untracked[title] ?? [] });
}

export default {
  id: ID,
  title: "Bunte Steine",
  englishTitle: "Motley Stones",
  language: "de",
  author: "Adalbert Stifter",
  category: "series-canons",
  yearLabel: "1853",
  description: "Von Stifters Vorrede über das sanfte Gesetz bis zum weißen Mantel im Wasserschloss von Bergmilch, die sechs nach Steinen benannten Erzählungen, mit Bergkristall, in der sich zwei Kinder am Heiligen Abend auf dem Gletscher verirren.",
  credit: { text: "Deutsches Textarchiv", url: `https://www.deutschestextarchiv.de/${VOLUMES[0].dirName}` },
  books: BOOKS.map((book) => ({
    title: book.title,
    load: () => dtaTei("kernBelletristik", VOLUMES[book.volume].dirName),
    units: (xml, helpers) => bookUnits(xml, book, helpers),
  })),
};

// Ratón Pérez, Luis Coloma (1851–1915): the tale of the tooth mouse and the boy king Buby, which Coloma wrote for
// Alfonso XIII when the king, aged eight, lost his first milk tooth in 1894. Its year is that one, the year it was
// written: the printing here calls itself a reprint (below), and the first is not known from it.
//
// Source: Project Gutenberg #36558 (released 29 June 2011), pinned by the SHA-256 of the file as the build's
// fetchText returns it and read with scripts/works/es/_gutenberg.mjs. The printing is "Ratón Pérez. Cuento infantil",
// Madrid, Administración de Razón y Fe, 1911 (Sucesores de Rivadeneyra), with drawings by M. Pedrero, in its own
// spelling (obscuro, fué, á), transcribed by Distributed Proofreaders.
//
// Scope: the tale, from "Entre la muerte del rey que rabió y el advenimiento al trono de la reina Mari-Castaña" to
// "…de que había sido Rey, es decir, hermano mayor, acá en la tierra...". Left out: the title page, Coloma's
// dedication of the 1911 reprint to the Prince of Asturias ("Hace cerca de veinte años que escribí estas páginas…")
// and the epigraph after it ("Sembrad en los niños la idea…"), which stand before the tale rather than in it, the
// publisher's advertisements at the end (El Marqués de Mora, Boy), the two footnotes ("[A] Famosa tienda de
// ultramarinos…", "[B] Especie de ómnibus…") with their calls, the pictures ("[imagen]", "[imagen: Ama á tu
// prójimo]") and the row of asterisks with which the print breaks the tale once, as Buby goes to bed (the passages on
// either side of it are grouped apart, and the one after it is marked as opening after a hard break, `breakBefore`,
// which no merge crosses: reviewable in scripts/lib/review.mjs). The italics lose their marks, and Distributed Proofreaders' -- is set as the
// dash it stands for ("--Mamá..." → "—Mamá...").
//
// Passages: at the usual size the tale would come to only 89 passages, so it is grouped as the built-in short
// tales are (TALE_CHUNKS in scripts/build-books.mjs: one or two sentences a passage, which groupProse scales for
// Spanish to about 66–165 characters), a short tale for the corpus tests (SHORT_TALES in src/data/books.test.ts).
// Nothing is left out: no sentence is longer than that profile's longest passage, and every short one finds a
// neighbour.
//
// Sections: the tale has no parts, so, as for the English short tales, each passage is cited by the stage of the
// story it falls in, the passages divided into five equal runs: Comienzo, Primera parte, Mitad, Última parte, Final
// (TALE_STAGES in scripts/lib/corpus-rules.mjs, the Spanish for the English tales' Beginning, Early, Middle, Late,
// Finale).

import { TALE_STAGES } from "../../lib/corpus-rules.mjs";
import { gutenbergText } from "./_gutenberg.mjs";

const GUTENBERG = 36558;
const SHA256 = "49fbdda49a1d7c02d5ea8d3af145c52832bb5f42086e6462b568c749b673fc71";

/** The built-in short tales' profile (TALE_CHUNKS in scripts/build-books.mjs), which groupProse scales for Spanish. */
const TALE_CHUNKS = { min: 60, target: 100, max: 150, maxSentences: 2, minKeep: 25, hardMax: 480 };
/** The stage of the story a passage falls in: the passages in five equal runs (stageOf in scripts/build-books.mjs). */
const stageOf = (i, total) => TALE_STAGES.es[Math.floor((i * TALE_STAGES.es.length) / total)];
/** The tale's first words, and the row of asterisks that breaks it and the one before the advertisements. */
const OPENING = "Entre la muerte del rey que rabió";
const BREAK = /^\s*\*(?:\s+\*){4}\s*$/;

/** The tale's two parts, on either side of its break: each a list of paragraphs, cleaned as the header says. */
export function taleParts(text) {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => line.startsWith(OPENING));
  const breaks = lines.map((line, i) => (BREAK.test(line) ? i : -1)).filter((i) => i > start);
  if (start < 0 || breaks.length !== 2) throw new Error(`raton-perez: the opening or the two rows of asterisks were not found (${breaks.length})`);
  const after = lines.slice(breaks[1] + 1).join("\n");
  if (!/Biblioteca de RAZÓN Y FE/.test(after) || /Entre la muerte|rey Buby/.test(after)) throw new Error("raton-perez: the advertisements do not follow the tale");
  const part = (from, to) =>
    lines
      .slice(from, to)
      .filter((line) => !/^\[imagen(?::[^\]]*)?\]$/.test(line.trim()))
      .join("\n")
      .split(/\n(?:[ \t]*\n)+/)
      .map((p) =>
        p
          .replace(/\[[A-Z]\]/g, "")
          .replace(/_/g, "")
          .replace(/--/g, "—")
          .replace(/\s+/g, " ")
          .trim(),
      )
      .filter(Boolean);
  const parts = [part(start, breaks[0]), part(breaks[0] + 1, breaks[1])];
  const left = parts.flat().find((p) => /[[\]_]/.test(p));
  if (left) throw new Error(`raton-perez: a mark of the transcription is left in "${left.slice(0, 60)}"`);
  return parts;
}

export default {
  id: "raton-perez",
  title: "Ratón Pérez",
  englishTitle: "Perez the Mouse",
  language: "es",
  author: "Luis Coloma",
  category: "fairy-tales-kids",
  yearLabel: "1894",
  description: "Desde el primer diente que se le cae al rey Buby hasta su oración por los Gilitos pobres, el cuento de su viaje nocturno con Ratón Pérez.",
  books: [
    {
      title: "Ratón Pérez",
      load: (helpers) => gutenbergText(helpers, GUTENBERG, SHA256),
      units: (text, { groupProse }) => {
        const dropped = [];
        const [before, after] = taleParts(text).map((paragraphs) => groupProse(paragraphs, { ...TALE_CHUNKS, onDrop: (t) => dropped.push(t) }));
        // No sentence is longer than the profile's longest passage, and every fragment finds a neighbour.
        if (dropped.length) throw new Error(`raton-perez: groupProse left out ${dropped.length} passage(s), e.g. "${dropped[0].slice(0, 40)}"`);
        const passages = [...before, ...after];
        return passages.map((passage, i) => ({ section: stageOf(i, passages.length), text: passage, ...(i === before.length ? { breakBefore: true } : {}) }));
      },
    },
  ],
};

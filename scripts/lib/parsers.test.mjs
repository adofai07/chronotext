// Speaker headings in German and French plays (parsePlay, parseSpeeches in scripts/lib/parsers.mjs): names in any
// script's capitals, with hyphens and ß, an ordinal before them and a direction in parentheses after them. The speeches
// are Faust I's as the DTA gives them (goethe_faust01_1808), set in the layout of Project Gutenberg's plays; the forms
// Faust does not have (an ordinal, a hyphen, French names) are made up.

import { describe, expect, it } from "vitest";
import { parsePlay, parseSpeeches } from "./parsers.mjs";

/** A play's text between Gutenberg's markers, as parsePlay and parseSpeeches read one. */
const gutenberg = (lines) => ["*** START OF THE PROJECT GUTENBERG EBOOK FAUST ***", "", ...lines, "", "*** END OF THE PROJECT GUTENBERG EBOOK FAUST ***"].join("\n");

describe("German and French speaker headings", () => {
  it("reads headings in German and French capitals, with an ordinal before them or a direction after them", () => {
    const play = gutenberg([
      "SCENE I. Vor dem Thor.",
      "",
      "ZWEYTER SCHÜLER (zum ersten).",
      "Nicht so geschwind! dort hinten kommen zwey,",
      "Sie sind gar niedlich angezogen,",
      "",
      "DRITTER BÜRGER.",
      "Herr Nachbar, ja! so laß ich’s auch geschehn,",
      "",
      "ALTE (zu den Bürgermädchen.)",
      "Ey! wie geputzt! das schöne junge Blut!",
      "",
      "1. BÜRGER.",
      "Nein, er gefällt mir nicht der neue Burgemeister!",
      "",
      "MARIE-ANTOINETTE et MONSIEUR JOURDAIN.",
      "Ah\u202F!",
      "",
      "MEPHISTOPHELES (allein). Gebraucht der Zeit, sie geht so schnell von hinnen,",
      "Doch Ordnung lehrt euch Zeit gewinnen.",
    ]);
    const [scene] = parsePlay(play);
    expect(scene.speeches.map((speech) => speech.speaker)).toEqual(["ZWEYTER SCHÜLER", "DRITTER BÜRGER", "ALTE", "1. BÜRGER", "MARIE-ANTOINETTE et MONSIEUR JOURDAIN", "MEPHISTOPHELES"]);
    // The direction goes, as the play's other directions do; the speech keeps its lines.
    expect(scene.speeches[0].lines).toEqual(["Nicht so geschwind! dort hinten kommen zwey,", "Sie sind gar niedlich angezogen,"]);
    expect(scene.speeches.at(-1).lines).toEqual(["Gebraucht der Zeit, sie geht so schnell von hinnen,", "Doch Ordnung lehrt euch Zeit gewinnen."]);
  });

  it("reads a speech's opening line with its speaker in German capitals, as F. Storr's Sophocles is set", () => {
    const play = gutenberg(["SCHÜLER. Ich bin alhier erst kurze Zeit,", "Und komme voll Ergebenheit,", "", "MEPHISTOPHELES (lächelnd). Eure Höflichkeit erfreut mich sehr!", "", "Chor. kein Sprecher in Großbuchstaben"]);
    const schueler = { speaker: "SCHÜLER", lines: ["Ich bin alhier erst kurze Zeit,", "Und komme voll Ergebenheit,"] };
    expect(parseSpeeches(play, { headingDirections: true })[0].speeches).toEqual([schueler, { speaker: "MEPHISTOPHELES", lines: ["Eure Höflichkeit erfreut mich sehr!"] }]);
    // Without headingDirections, as the Oedipus trilogy is built, a heading with a direction opens no speech.
    expect(parseSpeeches(play)[0].speeches).toEqual([schueler]);
  });
});

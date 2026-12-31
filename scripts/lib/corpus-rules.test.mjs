// The German and French corpus rules (scripts/lib/corpus-rules.mjs), which the corpus tests and check-book apply to
// every passage by its language, on passages of public-domain texts: the DTA's Fontane (Der Stechlin 1899), Storm (Der
// Schimmelreiter 1888), Keller (Die Leute von Seldwyla 1856) and Goethe (Werther 1774), and Project Gutenberg's Madame
// Bovary (#14155), given French spacing as a French work gets it when it is loaded. Cases no sample has are made up
// and say so.

import { describe, expect, it } from "vitest";
import { curlyUnpaired, endsComplete, markupFor, quotesUnpaired, sentenceEndFor, spacingFault, taleStagesFor } from "./corpus-rules.mjs";
import { frenchSpacing } from "./french-spacing.mjs";

describe("where a German or French passage may end", () => {
  it("ends on a German sentence closed by its own marks, and on a French one closed by » with its space", () => {
    // Der Stechlin and Keller.
    const german = ["„Dr. Koseleger, Generalsuperintendent.“", "»Was tragen Sie für ein Stück Holz in der Brust?«", "Und neben diesem Geschenk lag ein Zettelchen: ‚Wurst wider Wurst‘.“"];
    expect(german.filter((text) => !endsComplete(text, "de"))).toEqual([]);
    expect(german.filter((text) => endsComplete(text, "en"))).toEqual([]);
    // Madame Bovary.
    const french = frenchSpacing("il entrait toujours en répétant la même phrase: «Bonsoir la compagnie!»");
    expect([endsComplete(french, "fr"), endsComplete(french)]).toEqual([true, false]);
    expect(endsComplete(frenchSpacing("Le Proviseur nous fit signe de nous rasseoir; puis, se tournant vers le maître d’études:"), "fr")).toBe(true);
    // The sentence end, unanchored, for a module's own PASSAGE_END to extend.
    expect([sentenceEndFor("de").test("Komm!“ sagte"), sentenceEndFor("fr").test("Viens\u202F!\u202F» dit")]).toEqual([true, true]);
  });

  it("ends on a comma only on a letter's closing line, in which the writer signs as the reader's own", () => {
    // Made up, as letters close in German and French prints.
    const closings = [
      ["de", "Lebe wohl, mein Lieber.\nDein treuer Freund,"],
      ["de", "Ihr ergebenster Diener,"],
      ["de", "„Euer gehorsamer Sohn,“"],
      ["fr", "Je vous embrasse.\nVotre ami dévoué,"],
      ["fr", "Ton frère affectionné,\u202F»"],
      ["fr", "Votre très humble serviteur,"],
      ["de", "Mit herzlichem Gruß\nIhr ganz ergebenster,"],
      ["de", "Deine treue Schwester,"],
      ["fr", "Votre tout dévoué,"],
      ["fr", "Je suis, Monsieur, votre très humble et très obéissant serviteur,"],
      ["fr", frenchSpacing("Ta sœur affectionnée,")],
    ];
    expect(closings.filter(([lang, text]) => !endsComplete(text, lang))).toEqual([]);
    // Any other comma is a cut inside a sentence: the same words in a sentence that runs on, or in a long line.
    const cuts = [
      ["de", "Es war eine große Neigung, was sie zusammenführte, und er ging mit seinem Freunde,"],
      ["de", "Er sah ihr nach,"],
      ["fr", "et il se tournait vers son ami,"],
      ["fr", "et votre père,"],
    ];
    expect(cuts.filter(([lang, text]) => endsComplete(text, lang))).toEqual([]);
    // Lines of verse a play's passage may end on, holding a possessive or one of the words: Faust I (DTA, 1808) and
    // Mithridate (Gutenberg #27625), which once passed for closing lines.
    const verse = [
      ["de", "Ihr guten Herrn, ihr schönen Frauen,"],
      ["de", "Ihr gingt in jedes Krankenhaus,"],
      ["de", "Ihr seyd noch ziemlich wohlgebaut,"],
      ["de", "Grau, theurer Freund, ist alle Theorie,"],
      ["de", "Ey sage mir, du Sohn der Hölle,"],
      ["de", "Gar treu bis an das Grab,"],
      ["fr", frenchSpacing("Votre devoir ici n'a point dû vous conduire,")],
      ["fr", frenchSpacing("D'un père à qui je fus dévoué dès l'enfance,")],
      ["fr", frenchSpacing("L'amitié des Romains ? Le fils de Mithridate,")],
      ["fr", frenchSpacing("Votre père est content, il connaît votre zèle,")],
    ];
    expect(verse.filter(([lang, text]) => endsComplete(text, lang))).toEqual([]);
    expect(cuts.filter(([, text]) => !endsComplete(text))).toEqual([]);
  });
});

describe("German and French markup", () => {
  it("finds what Gutenberg and Wikisource leave in German and French passages, and nothing else", () => {
    const german = ["Projekt Gutenberg-DE", "Anmerkung zur Transkription: Offensichtliche Druckfehler wurden berichtigt.", "[Fußnote 3: Siehe oben.]", "eine Note [12] hier", "[[Autor:Theodor Fontane|Fontane]]"];
    expect(german.filter((text) => !markupFor("de").test(text))).toEqual([]);
    const french = ["Projet Gutenberg", "Note du transcripteur: l’orthographe a été conservée.", "Notes de transcription", "[Note 1: Voir plus haut.]", "une note [3] ici", "[[Auteur:Gustave Flaubert|Flaubert]]"];
    expect(french.filter((text) => !markupFor("fr").test(text))).toEqual([]);
    // Real text keeps none (Der Stechlin, Madame Bovary), and the other languages' passages are held to their own lists.
    expect([markupFor("de").test("Am 21. September war das Jubiläum gewesen, am 21. Oktober erkrankte er."), markupFor("fr").test("— Des moyens\u202F? répliqua M. Homais.")]).toEqual([false, false]);
    expect([markupFor("es").test("Projekt Gutenberg"), markupFor().test("Projet Gutenberg")]).toEqual([false, false]);
  });
});

describe("German and French quotation marks", () => {
  it("pairs German „ with the “ or ” that closes it, and “ ” as English does, where every other language counts “ against ”", () => {
    // Der Stechlin, Der Schimmelreiter, and Der Stechlin's „ inside „ („Für die ist es ein „Schloß“, …“).
    // Werther closes one „ with ‟.
    const paired = ["„Gott, er hat doch immer so treu gewählt,“ sagte sie.", "„Ist hier Versammlung?” frug ich ihn.", "„Für die ist es ein „Schloß“, aber sonst ist es ein alter Kasten und weiter nichts.“", "Er sagte “yes” dann.", "„Sie möchten den Herrn inkommodiren.‟"];
    expect(paired.filter((text) => curlyUnpaired(text, "de"))).toEqual([]);
    expect(["„Gott, er hat doch immer so treu gewählt,", "treu gewählt,“ sagte sie.", "„Ist hier Versammlung?"].filter((text) => !curlyUnpaired(text, "de"))).toEqual([]);
    // Every other language counts “ against ”, as before: German „…“ is unpaired there, and English “…” is paired.
    expect([curlyUnpaired(paired[0]), curlyUnpaired(paired[0], "fr"), curlyUnpaired("“Yes,” he said."), curlyUnpaired("“Yes, he said.")]).toEqual([true, true, false, true]);
  });

  it("pairs German guillemets the way the passage sets them, and leaves the single marks of an inner quotation alone", () => {
    // Keller's »…«; a Swiss «…»; ‚…‘ inside „…“ (Der Stechlin), which no language's check counts.
    const paired = ["»Was wollen Sie denn!« sagte sie »ist es je erhört!«", "«Was wollen Sie denn!» sagte sie.", "lag ein Zettelchen: ‚Wurst wider Wurst‘.", "ein Zettelchen: ‚Wurst wider Wurst."];
    expect(paired.filter((text) => quotesUnpaired(text, "de"))).toEqual([]);
    expect(["»Was wollen Sie denn!", "sagte sie »ist es je erhört!", "Holz in der Brust?« sagte sie »ist", "«Komm!» sagte er «und"].filter((text) => !quotesUnpaired(text, "de"))).toEqual([]);
    // Marks set against a dash say the way by their other side: a Swiss «— … —», and German »— … —«, — »Was …«.
    expect(["«— Hätte mir das ein Mensch übel deuten können? — Nein! —» Hier wurde er unterbrochen.", "»— Nein! —« sagte er.", "— »Was hat er gesagt?«"].filter((text) => quotesUnpaired(text, "de"))).toEqual([]);
    expect(quotesUnpaired("«— Hätte mir das ein Mensch übel deuten können?", "de")).toBe(true);
    // No other language reads German guillemets.
    expect([quotesUnpaired("»Was wollen Sie denn!", "en"), quotesUnpaired("»Was wollen Sie denn!", "ja")]).toEqual([false, false]);
  });

  it("pairs French « » with their spaces, a guillemet de suite reopening a quotation", () => {
    // Madame Bovary, given French spacing.
    const homais = frenchSpacing("il entrait toujours en répétant la même phrase: «Bonsoir la compagnie!» Puis, quand il s’était posé à sa place");
    expect([quotesUnpaired(homais, "fr"), quotesUnpaired(homais.replace("\u202F»", ""), "fr")]).toEqual([false, true]);
    // Made up, as a letter over several paragraphs is printed: each opens with a guillemet de suite, and a passage joins
    // them with a plain space.
    const letter = ["«\u202FMon cher frère, je vous écris.", "»\u202FIl faut partir.", "»\u202FAdieu.\u202F»"];
    expect([quotesUnpaired(letter.join(" "), "fr"), quotesUnpaired(letter.slice(1).join(" "), "fr"), quotesUnpaired(letter[0], "fr")]).toEqual([false, false, true]);
    // A » after a plain space and before a plain one closes: Gutenberg's « Viens ! » Il partit. is paired before French spacing too.
    expect(quotesUnpaired("« Viens ! » Il partit.", "fr")).toBe(false);
    // Les Misérables: a « after an elision, as French spacing sets it.
    expect(quotesUnpaired(frenchSpacing("dans l'atelier des femmes que Fantine «écrivait des lettres» et qu'«elle avait des allures»."), "fr")).toBe(false);
    // Spanish reads its «» as before.
    expect([quotesUnpaired("«Primero. »Siguió.»", "es"), quotesUnpaired("Fin.»", "es")]).toEqual([false, true]);
  });
});

describe("French spacing", () => {
  it("finds a French passage loaded without French spacing, and holds no other language to it", () => {
    // Madame Bovary, as Gutenberg types it and as a French work loads it.
    const typed = "Il entrait toujours en répétant la même phrase: «Bonsoir la compagnie!» Puis, quand il s’était posé à sa place";
    expect(spacingFault(typed, "fr")).toEqual({ index: 46, found: " même phrase: «Bonsoir l", expected: " même phrase\u00A0: «\u202FBonsoir" });
    expect(spacingFault(frenchSpacing(typed), "fr")).toBeNull();
    // A passage that joins paragraphs, a guillemet de suite after the joining space.
    expect(spacingFault("«\u202FMon cher frère, je vous écris. »\u202FIl faut partir.\u202F»", "fr")).toBeNull();
    expect([spacingFault(typed), spacingFault(typed, "es"), spacingFault(typed, "de")]).toEqual([null, null, null]);
  });
});

describe("German and French short tales", () => {
  it("names a short tale's five stages in German and in French", () => {
    expect(taleStagesFor("de")).toEqual(["Anfang", "Erster Teil", "Mitte", "Letzter Teil", "Schluss"]);
    expect(taleStagesFor("fr")).toEqual(["Début", "Première partie", "Milieu", "Dernière partie", "Fin"]);
    expect(taleStagesFor("es")).toEqual(["Comienzo", "Primera parte", "Mitad", "Última parte", "Final"]);
  });
});

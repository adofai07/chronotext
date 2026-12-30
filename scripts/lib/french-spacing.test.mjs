// French spacing (scripts/lib/french-spacing.mjs) on lines of Project Gutenberg's Madame Bovary (#14155), which sets
// no space before its marks or inside its guillemets, Les Misérables (#17489), À rebours (#56149) and La Peau de
// chagrin (#71773), whose proofreaders run the dash together with the words on both sides, Le Dernier Jour d'un
// condamné as fr.wikisource gives it, and the tables of De la Terre à la Lune (#38674) and Le Tour du monde (#46541);
// and on the forms other sources set (a plain space, a no-break one, a thin one), made up where no sample has them.
// Every French book built (public/books, the works of scripts/works/fr) is read too: French spacing gives each of its
// passages the same text the second time as the first.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { frenchSpacing, frenchSpacingFault } from "./french-spacing.mjs";

/** Spaces made visible: ⍽ for U+202F, ° for U+00A0. */
const show = (text) => text.replaceAll("\u202F", "⍽").replaceAll("\u00A0", "°");
const spaced = (text) => show(frenchSpacing(text));
/** The French works' ids: the modules of scripts/works/fr, but its helpers (_…) and their tests. */
const FRENCH_IDS = readdirSync(new URL("../works/fr/", import.meta.url))
  .filter((name) => /^[a-z].*\.mjs$/.test(name) && !name.endsWith(".test.mjs"))
  .map((name) => name.slice(0, -4));
const BOOKS = FRENCH_IDS.map((id) => [id, new URL(`../../public/books/${id}.json`, import.meta.url)]).filter(([, file]) => existsSync(file));

describe("frenchSpacing", () => {
  it("sets U+202F before ; ! ? and a closing », and after «, and U+00A0 before :, where Gutenberg sets none", () => {
    expect(spaced("Le Proviseur nous fit signe de nous rasseoir; puis, se tournant vers le maître d’études:")).toBe(
      "Le Proviseur nous fit signe de nous rasseoir⍽; puis, se tournant vers le maître d’études°:",
    );
    expect(spaced("— Des moyens? répliqua M. Homais; lui! des moyens?")).toBe("—°Des moyens⍽? répliqua M. Homais⍽; lui⍽! des moyens⍽?");
    expect(spaced("il entrait toujours en répétant la même phrase: «Bonsoir la compagnie!» Puis, quand")).toBe("il entrait toujours en répétant la même phrase°: «⍽Bonsoir la compagnie⍽!⍽» Puis, quand");
    expect(spaced("on trépignait, on répétait: Charbovari! Charbovari!), puis qui roula")).toBe("on trépignait, on répétait°: Charbovari⍽! Charbovari⍽!), puis qui roula");
    // Les Misérables: a mark between guillemets, and one after a closing guillemet.
    expect(spaced("Ceux qui avaient déclaré ce nouveau venu «un ambitieux», saisirent avec transport cette occasion que tous les hommes souhaitent de s'écrier: «Là! qu'est-ce que nous avions dit?»")).toBe(
      "Ceux qui avaient déclaré ce nouveau venu «⍽un ambitieux⍽», saisirent avec transport cette occasion que tous les hommes souhaitent de s'écrier°: «⍽Là⍽! qu'est-ce que nous avions dit⍽?⍽»",
    );
  });

  it("turns whatever spaces a source sets there into the one French sets, and sets U+00A0 before a % after a figure", () => {
    // Made up: a plain space, a no-break one, a thin one (U+2009), two spaces, and a figure with its %.
    expect(spaced("« Viens ! » dit-il ; puis\u00A0: «\u00A0Non\u2009?\u00A0»  Il partit,  à 45 % ou 45%.")).toBe("«⍽Viens⍽!⍽» dit-il⍽; puis°: «⍽Non⍽?⍽»  Il partit,  à 45°% ou 45°%.");
  });

  it("leaves alone the marks French does not space: in a run, after an opening mark, between figures, inside a word", () => {
    // Made up.
    expect(spaced("Quoi?! vraiment?..")).toBe("Quoi⍽?! vraiment⍽?..");
    expect(spaced("(?) et (!) à 10:30, verset 3:16, http://exemple.fr, Yahoo!Mail, &amp; le reste")).toBe("(?) et (!) à 10:30, verset 3:16, http://exemple.fr, Yahoo!Mail, &amp; le reste");
    expect(spaced("? au début de la ligne")).toBe("? au début de la ligne");
  });

  it("reads a » that opens a line as a guillemet de suite, with U+202F after it and none before", () => {
    // Made up, as nineteenth-century prints set a letter over several paragraphs, or a quotation over lines of verse.
    expect(spaced("«Mon cher frère, je vous écris.\n» Il faut partir.\n»Adieu.»")).toBe("«⍽Mon cher frère, je vous écris.\n»⍽Il faut partir.\n»⍽Adieu.⍽»");
  });

  it("gives each of two guillemets side by side its own space, closing or opening", () => {
    // Made up: a quotation that closes with the one inside it, and one that opens with another.
    expect(spaced("« Il dit : « Viens. » »")).toBe("«⍽Il dit°: «⍽Viens.⍽»⍽»");
    expect(spaced("«Il dit: «Viens.»» Et il partit.")).toBe("«⍽Il dit°: «⍽Viens.⍽»⍽» Et il partit.");
    expect(spaced("« « Viens », dit-il. »")).toBe("«⍽«⍽Viens⍽», dit-il.⍽»");
    // The 1877 printing of Splendeurs et misères des courtisanes (#77519) closes the duchess's words and the cry they
    // quote with one mark; the second is put in.
    expect(spaced("Méditerranée: —«Mon Dieu! sauvez-moi, et plus jamais!»» Certes")).toBe("Méditerranée°: —°«⍽Mon Dieu⍽! sauvez-moi, et plus jamais⍽!⍽»⍽» Certes");
  });

  it("sets a dash with a space on each side, U+00A0 after one that opens a line or follows punctuation or an opening mark", () => {
    // À rebours: a line of dialogue, replies run on in a paragraph, a reply after a colon, and an aside.
    expect(spaced("—Brou! fit-il, attristé")).toBe("—°Brou⍽! fit-il, attristé");
    expect(spaced("Des Esseintes haussa les épaules.--Tu n'y es pas; oh! mais pas du".replaceAll("--", "—"))).toBe("Des Esseintes haussa les épaules. —°Tu n'y es pas⍽; oh⍽! mais pas du");
    expect(spaced("Des Esseintes l'écoutait pensif:—Viens boire, dit-il.")).toBe("Des Esseintes l'écoutait pensif°: —°Viens boire, dit-il.");
    expect(spaced("les Jésuites dont il fait—plus que Durtal—l'éloge, il était devenu")).toBe("les Jésuites dont il fait — plus que Durtal — l'éloge, il était devenu");
    // À rebours: a reply after a cry and its closing guillemet, and the pause after a semicolon.
    expect(spaced("attends un peu, salope!»—Aussitôt, de même")).toBe("attends un peu, salope⍽!⍽» —°Aussitôt, de même");
    expect(spaced("«la Mort des Amants»,—«l'Ennemi»;—au milieu")).toBe("«⍽la Mort des Amants⍽», —°«⍽l'Ennemi⍽»⍽; —°au milieu");
    // A dash after an opening guillemet or bracket, or a guillemet de suite, keeps to it; a dash before a mark takes
    // no space before it; a dash before dots opens a reply all the same.
    expect(spaced("comme surhumaines. «—Ici, Chimère, arrête-toi")).toBe("comme surhumaines. «⍽—°Ici, Chimère, arrête-toi");
    expect(spaced("»—Non; jamais.» Bercé")).toBe("»⍽—°Non⍽; jamais.⍽» Bercé");
    expect(spaced("milles (—99,640 lieues)")).toBe("milles (—°99,640 lieues)");
    expect(spaced("plus haute et plus calme—: Que même")).toBe("plus haute et plus calme —°: Que même");
    expect(spaced("Madame Vernou leva la tête.—... A souper")).toBe("Madame Vernou leva la tête. —°... A souper");
    // Le Dernier Jour d'un condamné, as fr.wikisource sets it: its spaces become French's, its en dashes too.
    expect(spaced("— S’il ne s’agissait que de mourir")).toBe("—°S’il ne s’agissait que de mourir");
    expect(spaced("de sa chaise en disant : – Allons ! personne")).toBe("de sa chaise en disant°: –°Allons⍽! personne");
    expect(spaced("qu’on lui lie les mains, – le sommait")).toBe("qu’on lui lie les mains, –°le sommait");
    // Jean-Christophe (#61868): a dash after a word, and one after a comma, where a passage may begin.
    expect(spaced("Ne pouvant—(elle le regrettait)—les")).toBe("Ne pouvant — (elle le regrettait) — les");
    expect(spaced("Brusquement,—(il ne sut ce qui lui passait")).toBe("Brusquement, —°(il ne sut ce qui lui passait");
    // A dash that ends a line keeps to the word before it.
    expect(spaced("y auront-ils contribué… —")).toBe("y auront-ils contribué…°—");
  });

  it("leaves alone a hyphen, a dash between figures, an en dash inside a word, a run of dashes and a line of dashes", () => {
    // Made up, but for the tables of De la Terre à la Lune ("— —" for a ditto) and Le Tour du monde ("——").
    expect(spaced("1870—71, 1870–71, Paris–Rouen, Saint-Denis")).toBe("1870—71, 1870–71, Paris–Rouen, Saint-Denis");
    expect(spaced("De Suez à Bombay, paquebot 13 ——")).toBe("De Suez à Bombay, paquebot 13 ——");
    expect(spaced("Leibnitz 65° — — 7600")).toBe("Leibnitz 65° — — 7600");
    for (const line of ["—", "— — —", "——"]) expect(frenchSpacing(line)).toBe(line);
  });

  it("spaces an en dash run together with a mark, which is no en dash inside a word", () => {
    expect(spaced("il dit oui–; puis")).toBe("il dit oui –⍽; puis");
    expect(spaced("de 1814 à 1870–» et")).toBe("de 1814 à 1870 –⍽» et");
  });

  it("is idempotent, so that a module may space a text its source has already spaced", () => {
    const lines = [
      "Le Proviseur nous fit signe de nous rasseoir; puis, se tournant vers le maître d’études:",
      "il entrait toujours en répétant la même phrase: «Bonsoir la compagnie!» Puis, quand",
      "«Mon cher frère, je vous écris.\n» Il faut partir.\n»Adieu.»",
      "« Viens ! » dit-il ; puis\u00A0: «\u00A0Non\u2009?\u00A0»  Il partit,  à 45 %.",
      "« Il dit : « Viens. » »",
      "« « Viens », dit-il. »",
      "—Oui.—Non!—Et toi?—Moi:—jamais.",
      "il fait—plus que Durtal—l'éloge; et puis...—(il toussa)—et puis",
      "»—Non; jamais.» —«Si!»—",
      // An en dash run together with a mark rather than a letter on one side is no en dash inside a word.
      "il dit oui–; puis",
      "« de 1814 à 1870–» et",
      "Paris–Rouen–(par Mantes)",
    ];
    for (const line of lines) expect(frenchSpacing(frenchSpacing(line))).toBe(frenchSpacing(line));
  });

  it.skipIf(!BOOKS.length).each(BOOKS)("is idempotent on every passage of %s", (id, file) => {
    const { passages } = JSON.parse(readFileSync(file, "utf8"));
    const unstable = passages.map(([, , text]) => text).filter((text) => frenchSpacing(frenchSpacing(text)) !== frenchSpacing(text));
    expect(unstable.slice(0, 3), id).toEqual([]);
  });
});

describe("frenchSpacingFault", () => {
  it("finds where a passage departs from French spacing, reading a » after the plain space between paragraphs as a guillemet de suite", () => {
    const letter = ["«Mon cher frère, je vous écris.", "» Il faut partir.", "»Adieu.»"].map(frenchSpacing).join(" ");
    expect(frenchSpacingFault(letter)).toBe(null);
    expect(frenchSpacingFault(frenchSpacing("il entrait toujours en répétant la même phrase: «Bonsoir la compagnie!» Puis"))).toBe(null);
    // Gutenberg's text as it is: the first ; with no space before it.
    const fault = frenchSpacingFault("Le Proviseur nous fit signe de nous rasseoir; puis, se tournant vers le maître d’études:");
    expect(fault?.index).toBe("Le Proviseur nous fit signe de nous rasseoir".length);
    // A plain space before a closing mark is a fault too.
    expect(frenchSpacingFault("« Viens ! » Il partit.")?.index).toBe(1);
  });

  it("takes two guillemets side by side with a space each", () => {
    expect(frenchSpacingFault(frenchSpacing("« Il dit : « Viens. » » Et il partit."))).toBe(null);
    // The second closing mark with no space before it, or a plain one.
    expect(frenchSpacingFault("«\u202FIl dit\u00A0: «\u202FViens.\u202F»» Et")?.index).toBe("«\u202FIl dit\u00A0: «\u202FViens.\u202F»".length);
    expect(frenchSpacingFault("«\u202FIl dit\u00A0: «\u202FViens.\u202F» » Et")?.index).toBe("«\u202FIl dit\u00A0: «\u202FViens.\u202F»".length);
  });

  it("finds a dash run together with its words, or spaced otherwise than French spaces it", () => {
    // Gutenberg's dashes as its proofreaders type them, made the print's dash and nothing more.
    expect(frenchSpacingFault("il fait—plus que Durtal—l'éloge")?.index).toBe("il fait".length);
    expect(frenchSpacingFault("—Viens.")?.index).toBe(1);
    expect(frenchSpacingFault("Oui. —Non.")?.index).toBe("Oui. —".length);
    // A plain space after the dash of a reply, where the line may not break there; two spaces after an aside's dash.
    expect(frenchSpacingFault("Oui. — Non.")?.index).toBe("Oui. —".length);
    expect(frenchSpacingFault("il fait —  plus que Durtal — l'éloge")?.index).toBe("il fait — ".length);
    expect(frenchSpacingFault("il fait — plus que Durtal — l'éloge")).toBe(null);
    expect(frenchSpacingFault(frenchSpacing("il fait—plus que Durtal—l'éloge; et puis...—(il toussa)—et puis"))).toBe(null);
  });

  it("reads the dashes that opened and ended the paragraphs a passage joins with a plain space by their spaces", () => {
    // Made up: a paragraph that ends on a dash, one that opens a line of dialogue after a comma, and replies.
    const paragraphs = ["Tu sais le reste.—", "—Viens, dit-il,", "—Oui. Mais «non", "» Il partit.»", "Et puis—"];
    expect(frenchSpacingFault(paragraphs.map(frenchSpacing).join(" "))).toBe(null);
    expect(frenchSpacingFault(paragraphs.map(frenchSpacing).join("\n"))).toBe(null);
  });
});

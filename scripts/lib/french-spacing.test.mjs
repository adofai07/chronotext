// French spacing (scripts/lib/french-spacing.mjs) on lines of Project Gutenberg's Madame Bovary (#14155), which sets
// no space before its marks or inside its guillemets, and Les Misérables (#17489); and on the forms other sources set
// (a plain space, a no-break one, a thin one), made up where no sample has them.

import { describe, expect, it } from "vitest";
import { frenchSpacing, frenchSpacingFault } from "./french-spacing.mjs";

/** Spaces made visible: ⍽ for U+202F, ° for U+00A0. */
const show = (text) => text.replaceAll("\u202F", "⍽").replaceAll("\u00A0", "°");
const spaced = (text) => show(frenchSpacing(text));

describe("frenchSpacing", () => {
  it("sets U+202F before ; ! ? and a closing », and after «, and U+00A0 before :, where Gutenberg sets none", () => {
    expect(spaced("Le Proviseur nous fit signe de nous rasseoir; puis, se tournant vers le maître d’études:")).toBe(
      "Le Proviseur nous fit signe de nous rasseoir⍽; puis, se tournant vers le maître d’études°:",
    );
    expect(spaced("— Des moyens? répliqua M. Homais; lui! des moyens?")).toBe("— Des moyens⍽? répliqua M. Homais⍽; lui⍽! des moyens⍽?");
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

  it("is idempotent, so that a module may space a text its source has already spaced", () => {
    const lines = [
      "Le Proviseur nous fit signe de nous rasseoir; puis, se tournant vers le maître d’études:",
      "il entrait toujours en répétant la même phrase: «Bonsoir la compagnie!» Puis, quand",
      "«Mon cher frère, je vous écris.\n» Il faut partir.\n»Adieu.»",
      "« Viens ! » dit-il ; puis\u00A0: «\u00A0Non\u2009?\u00A0»  Il partit,  à 45 %.",
    ];
    for (const line of lines) expect(frenchSpacing(frenchSpacing(line))).toBe(frenchSpacing(line));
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
});

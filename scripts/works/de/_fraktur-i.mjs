// Fraktur sets I and J with one capital letter, and the DTA's transcriptions key it either way: by its sound, as German
// writes it now ("Ich", "Ihr"), or always as J ("Jch", "Jhr", "im Jnnern", "Jtalien"). That J is the keying, not the
// print's spelling, as ſ is, and a reader takes it for a misprint; plays set in the same type read "Ich" in one
// transcription and "Jch" in another. German writes no J before a consonant, so a capital J before one is an I, and
// frakturI sets it so. A play whose dialect writes J for G before l or r (the Berlin of Der Biberpelz: "Jleich",
// "Jroschen") passes `{ jForG: true }`, and keeps those. Lower-case i and j are two letters in Fraktur, and stay as
// keyed.
//
//   frakturI(text, { jForG })        → the text, each capital J that opens a word before a consonant an I
//   frakturIScene(scene, { jForG })  → a scene ({ label, speeches: [{ speaker, lines }] }) with frakturI applied to its
//                                      label, each speaker and each line

const CONSONANT = /(?<![\p{L}\p{M}\p{N}])J(?=[bcdfghjklmnpqrstvwxzßBCDFGHJKLMNPQRSTVWXZ])/gu;
const CONSONANT_NOT_LR = /(?<![\p{L}\p{M}\p{N}])J(?=[bcdfghjkmnpqstvwxzßBCDFGHJKMNPQSTVWXZ])/gu;

/** `text` with each capital J that opens a word before a consonant an I (see the header). */
export const frakturI = (text, { jForG = false } = {}) => text.replace(jForG ? CONSONANT_NOT_LR : CONSONANT, "I");

/** A scene with frakturI applied to its label and to each speech's speaker and lines. */
export const frakturIScene = (scene, options) => ({
  ...scene,
  ...(scene.label !== undefined && { label: frakturI(scene.label, options) }),
  speeches: scene.speeches.map((speech) => ({ ...speech, speaker: frakturI(speech.speaker, options), lines: speech.lines.map((line) => frakturI(line, options)) })),
});

// Tests for the pinned Gutenberg reader, scripts/works/es/_gutenberg.mjs, and the digests of
// scripts/works/es/_pin.mjs it checks with. fetchText is faked: nothing here touches the network.

import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { gutenbergText } from "./_gutenberg.mjs";
import { pinned, textSha256 } from "./_pin.mjs";

const FILE = [
  "\uFEFFThe Project Gutenberg eBook of Vida de Lazarillo de Tormes",
  "",
  "Release date: September 1, 1995 [eBook #320]",
  "",
  "*** START OF THE PROJECT GUTENBERG EBOOK VIDA DE LAZARILLO DE TORMES ***",
  "Produced by an anonymous volunteer",
  "",
  "LA VIDA DE LAZARILLO DE TORMES Y DE SUS FORTUNAS Y ADVERSIDADES",
  "",
  "Prólogo",
  "",
  "*** END OF THE PROJECT GUTENBERG EBOOK VIDA DE LAZARILLO DE TORMES ***",
  "",
  "Updated editions will replace the previous one.",
].join("\r\n");

describe("gutenbergText", () => {
  it("returns the text between the markers when the file has the pinned digest", async () => {
    const asked = [];
    const helpers = { fetchText: async (id) => (asked.push(id), FILE) };
    expect(await gutenbergText(helpers, 320, textSha256(FILE))).toBe("LA VIDA DE LAZARILLO DE TORMES Y DE SUS FORTUNAS Y ADVERSIDADES\n\nPrólogo");
    expect(asked).toEqual([320]);
  });

  it("throws, naming the digest the file has now, when Gutenberg has changed it", async () => {
    const helpers = { fetchText: async () => FILE.replace("Prólogo", "Prologo") };
    await expect(gutenbergText(helpers, 320, textSha256(FILE))).rejects.toThrow(/^Gutenberg #320: sha256 [0-9a-f]{64}, expected [0-9a-f]{64} \(the file has changed since it was pinned\)$/);
  });
});

describe("textSha256 and pinned", () => {
  it("hashes a string or Buffer as it is and any other value as JSON", () => {
    const sha = (data) => createHash("sha256").update(data).digest("hex");
    expect(textSha256("Prólogo")).toBe(sha(Buffer.from("Prólogo", "utf8")));
    expect(textSha256(Buffer.from([0, 255]))).toBe(sha(Buffer.from([0, 255])));
    expect(textSha256(["Prólogo", "Tratado Primero"])).toBe(sha(JSON.stringify(["Prólogo", "Tratado Primero"])));
  });

  it("returns the value when the digest matches and throws with the new digest when it does not", () => {
    const value = { paragraphs: ["Yo por bien tengo…"] };
    expect(pinned(value, textSha256(value), "lazarillo")).toBe(value);
    expect(() => pinned(value, "0".repeat(64), "lazarillo")).toThrow(`lazarillo: the text has changed (sha256 ${textSha256(value)})`);
  });
});

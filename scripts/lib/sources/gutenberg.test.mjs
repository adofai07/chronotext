// Tests for the Gutenberg reader and mirror, scripts/lib/sources/gutenberg.mjs, and the digests of
// scripts/lib/sources/pin.mjs it checks with. fetchText is faked: nothing here touches the network.

import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import * as spanish from "../../works/es/_gutenberg.mjs";
import * as spanishPin from "../../works/es/_pin.mjs";
import { GUTENBERG_MIRROR, ftpFolder, gutenbergText, gutenbergUrls } from "./gutenberg.mjs";
import { pinned, textSha256 } from "./pin.mjs";

const FILE = [
  "The Project Gutenberg eBook of Die Leiden des jungen Werther",
  "",
  "*** START OF THE PROJECT GUTENBERG EBOOK DIE LEIDEN DES JUNGEN WERTHER ***",
  "Produced by an anonymous volunteer",
  "",
  "Erstes Buch",
  "",
  "Am 4. Mai 1771.",
  "",
  "*** END OF THE PROJECT GUTENBERG EBOOK DIE LEIDEN DES JUNGEN WERTHER ***",
  "",
  "If you enjoyed this eBook, please consider making a donation to Project Gutenberg.",
].join("\r\n");

describe("gutenbergUrls", () => {
  it("reads from the Foundation's mirror, never from www.gutenberg.org: the generated file, then the ftp tree's UTF-8 file", () => {
    expect(GUTENBERG_MIRROR).toBe("https://gutenberg.pglaf.org");
    expect(gutenbergUrls(2000)).toEqual(["https://gutenberg.pglaf.org/cache/epub/2000/pg2000.txt", "https://gutenberg.pglaf.org/2/0/0/2000/2000-0.txt"]);
    for (const id of [5, 10, 320, 77298]) {
      for (const url of gutenbergUrls(id)) expect(new URL(url).host).toBe("gutenberg.pglaf.org");
    }
  });

  it("names an ebook's folder in the ftp tree by its digits, all but the last, and the id", () => {
    expect(ftpFolder(5)).toBe("0/5");
    expect(ftpFolder(10)).toBe("1/10");
    expect(ftpFolder("320")).toBe("3/2/320");
    expect(ftpFolder(77298)).toBe("7/7/2/9/77298");
    for (const bad of [0, -3, 1.5, "12a", "012"]) expect(() => ftpFolder(bad), String(bad)).toThrow(/bad ebook number/);
  });
});

describe("gutenbergText", () => {
  it("returns the text between the markers when the file has the pinned digest", async () => {
    const asked = [];
    const helpers = { fetchText: async (id) => (asked.push(id), FILE) };
    expect(await gutenbergText(helpers, 2407, textSha256(FILE))).toBe("Erstes Buch\n\nAm 4. Mai 1771.");
    expect(asked).toEqual([2407]);
  });

  it("throws, naming the digest the file has now, when Gutenberg has changed it", async () => {
    const helpers = { fetchText: async () => FILE.replace("Mai", "May") };
    await expect(gutenbergText(helpers, 2407, textSha256(FILE))).rejects.toThrow(/^Gutenberg #2407: sha256 [0-9a-f]{64}, expected [0-9a-f]{64} \(the file has changed since it was pinned\)$/);
  });

  it("is what the Spanish modules import, as are the digests", () => {
    expect(spanish.gutenbergText).toBe(gutenbergText);
    expect(spanishPin.textSha256).toBe(textSha256);
    expect(spanishPin.pinned).toBe(pinned);
  });
});

describe("textSha256 and pinned", () => {
  it("hashes a string or Buffer as it is and any other value as JSON", () => {
    const sha = (data) => createHash("sha256").update(data).digest("hex");
    expect(textSha256("Straße")).toBe(sha(Buffer.from("Straße", "utf8")));
    expect(textSha256(Buffer.from([0, 255]))).toBe(sha(Buffer.from([0, 255])));
    expect(textSha256(["Erstes Buch", "Zweites Buch"])).toBe(sha(JSON.stringify(["Erstes Buch", "Zweites Buch"])));
  });

  it("returns the value when the digest matches and throws with the new digest when it does not", () => {
    const value = { paragraphs: ["Wie froh bin ich, daß ich weg bin!"] };
    expect(pinned(value, textSha256(value), "werther")).toBe(value);
    expect(() => pinned(value, "0".repeat(64), "werther")).toThrow(`werther: the text has changed (sha256 ${textSha256(value)})`);
  });
});

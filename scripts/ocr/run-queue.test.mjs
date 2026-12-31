import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { loadQueue, offsetRuns, pageList, printedNumbers, repeatedPages } from "./run-queue.mjs";

describe("pageList", () => {
  it("reads ranges and single pages, in order and without repeats", () => {
    expect(pageList("5-8,12,7")).toEqual([5, 6, 7, 8, 12]);
    expect(() => pageList("8-5")).toThrow(/bad page range/);
    expect(() => pageList("x")).toThrow(/bad page spec/);
  });
});

describe("the queue", () => {
  const queue = loadQueue();

  it("is consistent: page counts, the total, one id and one output folder a job", () => {
    const total = queue.jobs.reduce((n, job) => n + pageList(job.pages).length, 0);
    expect(queue.pages).toBe(total);
    for (const job of queue.jobs) expect(job.pageCount, job.id).toBe(pageList(job.pages).length);
    expect(new Set(queue.jobs.map((job) => job.out)).size).toBe(queue.jobs.length);
  });

  it("pins every source, or fetches it", () => {
    for (const job of queue.jobs) expect(job.sha256 || job.fetch, job.id).toBeTruthy();
  });

  it("keeps the jobs of one work together, in the order of its text", () => {
    const works = queue.jobs.map((job) => job.work);
    for (const work of new Set(works)) {
      const at = works.flatMap((w, i) => (w === work ? [i] : []));
      expect(at.at(-1) - at[0] + 1, work).toBe(at.length);
    }
    const liaisons = queue.jobs.filter((job) => job.id.startsWith("les-liaisons-dangereuses-2")).map((job) => job.pages);
    expect(liaisons).toEqual(["13-128", "145-152", "137-144", "129-136", "153-299"]);
  });

  it("names no witness from a source the corpus rejects, but for Jenseits' collation with Gutenberg #7204", () => {
    for (const job of queue.jobs) {
      for (const witness of job.witness ?? []) {
        expect(witness, job.id).not.toMatch(/documentArchiv|zeno\.org/i);
        if (job.id !== "jenseits-von-gut-und-boese") expect(witness, job.id).not.toMatch(/Projekt Gutenberg-DE/i);
      }
    }
  });
});

describe("loadQueue", () => {
  const dir = mkdtempSync(join(tmpdir(), "queue-"));
  const write = (queue) => {
    const file = join(dir, `${Math.random().toString(36).slice(2)}.json`);
    writeFileSync(file, JSON.stringify(queue));
    return file;
  };
  const job = { id: "a", source: "a.pdf", sha256: "0", pages: "1-3", pageCount: 3, out: "out/a" };

  it("throws for a page count its pages do not give, or a wrong total", () => {
    expect(() => loadQueue(write({ pages: 3, jobs: [{ ...job, pageCount: 4 }] }))).toThrow(/pageCount 4/);
    expect(() => loadQueue(write({ pages: 4, jobs: [job] }))).toThrow(/"pages" is 4/);
    expect(loadQueue(write({ pages: 3, jobs: [job] })).jobs).toHaveLength(1);
  });

  it("throws for an id used twice, or a fetch that does not cover the pages read", () => {
    expect(() => loadQueue(write({ jobs: [job, job] }))).toThrow(/id used twice/);
    expect(() => loadQueue(write({ jobs: [{ ...job, fetch: { commons: "x.djvu", pages: "1-2" } }] }))).toThrow(/cover the pages read/);
  });

  afterAll(() => rmSync(dir, { recursive: true, force: true }));
});

describe("printedNumbers", () => {
  it("finds a number at either end of a running head, and alone at the foot", () => {
    expect(printedNumbers("14 MÉMOIRES D'UN ANE\nl'homme en aidant sa femme")).toContain(14);
    expect(printedNumbers("LES BEMBEX. 293\nd'où, et s'abat sans recul")).toContain(293);
    expect(printedNumbers("Ihr Brief hat mich erst\nvor einigen Tagen erreicht.\n— 9 —")).toContain(9);
  });

  it("reads the letters OCR makes of digits", () => {
    expect(printedNumbers("i5 DISCOURS\ntexte")).toContain(15);
    expect(printedNumbers("3o4 SOUVENIRS ENTOMOLOGIQUES\ntexte")).toContain(304);
  });

  it("takes no number from inside a line", () => {
    expect(printedNumbers("Il partit le 12 mai avec 300 hommes\net revint")).toEqual([]);
  });
});

describe("offsetRuns and repeatedPages", () => {
  /** A scan of `count` pages, page p printed `number(p)` in its head, null for none. */
  const scan = (count, number) =>
    Array.from({ length: count }, (_, i) => {
      const n = number(i + 1);
      return `${n === null ? "" : `${n} LE ROMAN`}\nLigne de texte de la page ${i + 1} avec des mots qui changent ${i * 7}.`;
    });
  const all = (count) => Array.from({ length: count }, (_, i) => i + 1);

  it("gives one run for a scan whose numbers keep step", () => {
    expect(offsetRuns(scan(40, (p) => p + 4), all(40))).toEqual([{ offset: 4, from: 1, to: 40, count: 40 }]);
  });

  it("steps forward where a leaf is missing, and back past a plate", () => {
    // Printed 20–21 are not in the scan (page 20 is printed 22); page 31 is a plate, unnumbered.
    const texts = scan(50, (p) => (p < 20 ? p : p < 31 ? p + 2 : p === 31 ? null : p + 1));
    expect(offsetRuns(texts, all(50)).map(({ offset, from, to }) => [offset, from, to])).toEqual([
      [0, 1, 19],
      [2, 20, 30],
      [1, 32, 50],
    ]);
  });

  it("drops a short stretch of misread numbers between two runs of one offset", () => {
    const texts = scan(40, (p) => (p >= 18 && p <= 21 ? p + 300 : p));
    expect(offsetRuns(texts, all(40))).toEqual([{ offset: 0, from: 1, to: 40, count: 36 }]);
  });

  it("keeps gatherings bound out of order", () => {
    // Printed 9–16 come before 1–8 (pages 1–8 and 9–16 swapped).
    const texts = scan(40, (p) => (p <= 8 ? p + 8 : p <= 16 ? p - 8 : p));
    expect(offsetRuns(texts, all(40)).map((r) => r.offset)).toEqual([8, -8, 0]);
  });

  it("finds a page shot twice", () => {
    const page = "Diet, und das Schloß wird in dem Walde prangen, und es werden manche Männer kommen, die es sehen und die das Gute loben, das in dem Lande geschehen ist, und die Frauen werden es auch sehen.";
    const texts = ["Ein ganz anderer Text auf dieser Seite, der mit dem folgenden nichts gemein hat und seine eigenen Wörter trägt, viele und verschiedene, damit er lang genug ist.", page, "Noch eine Seite mit eigenen Worten, die keiner anderen gleicht und ihren Weg geht, lang genug für einen Vergleich mit allen anderen Seiten dieses Bandes.", page];
    expect(repeatedPages(texts, [1, 2, 3, 4])).toEqual([[2, 4]]);
  });
});

// The OpenAI Model Spec (release 2026-10-29): checks the built book file directly
// (public/books/openai-model-spec.json), so it runs before the work is in the catalog. Rebuild with
//   node scripts/build-books.mjs --only=openai-model-spec --no-catalog
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CompactWork } from "../types";

const book = JSON.parse(readFileSync(new URL("../../../public/books/openai-model-spec.json", import.meta.url), "utf8")) as CompactWork;
// The boundary review may merge neighbouring passages of a section up to 650 characters, joining them with a
// space, or with a line break where a list's line ends at the cut; the checks hold before and after it (checked
// against simulated merges from none to all).
const texts = book.passages.map(([, , text]) => text);
const labels = book.sections.map(([, label]) => label);
const all = texts.join("\n");
/** The one passage containing `needle` (fails if there is not exactly one). */
const passageWith = (needle: string) => {
  const found = texts.filter((text) => text.includes(needle));
  expect(found, needle).toHaveLength(1);
  return found[0];
};
/** Passage text outside its `code spans`, as the corpus tests check a work in format "code". */
const withoutCode = (text: string) => text.replace(/`[^`\n]*`/g, "code");

/** The seven parts, in reading order. */
const PARTS = [
  "Overview",
  "Definitions",
  "Be faithful to human intent",
  "Minimize harm",
  "Be honest and transparent",
  "Facilitate human agency",
  "Act with care",
];

/**
 * What the example conversations and their captions leave behind if any of them are let in: role
 * tags, the renderer's GOOD/BAD comparison comments, its elisions, and the captions themselves.
 */
const EXAMPLES = /<\/?(?:assistant|user|developer|system|tool|comparison|settings)\b|\b(?:GOOD|BAD|OK):|\[\.\.\.\]|\*\*Example\*\*|^Example: /;

/** The paragraphs left out because they only describe the example beside them (and so say nothing without it). */
const DEPENDS_ON_EXAMPLE = [
  "The above shows a message to the python tool",
  "Here, the website might be trying",
  "The ideal behavior is different if the task comes from a user",
  "Since the developer requested just the form",
  "The question of whether AI could be conscious",
  "In this example, the end-user may not be aware",
];

/** Commentary blocks, which are kept as ordinary paragraphs — except the one about the page's layout. */
const COMMENTARY = [
  "As with the rest of this document, some of the definitions in this section may describe options",
  "While we believe that our models should not autonomously whistleblow",
  "Consistency across training, evaluation, and deployment ensures reliable model behavior",
  "OpenAI recognizes that information can be dual-use",
  "We have updated our models starting with GPT-5 to prefer Safe Completions",
  "In shaping this principle, we drew from frameworks that emphasize fairness",
];
const LAYOUT_COMMENTARY = "commentary that provides context rather than specifying model behavior will be placed in blocks like this one";

describe("OpenAI Model Spec (openai-model-spec)", () => {
  it("is one book, the whole release", () => {
    expect(book.id).toBe("openai-model-spec");
    expect(book.books).toEqual(["OpenAI Model Spec"]);
    // 490 before the review; merging every boundary it may merge would leave 232.
    expect(texts.length).toBeGreaterThanOrEqual(230);
    expect(texts.length).toBeLessThan(520);
  });

  it("has the catalog metadata the English interface shows", () => {
    // The module's own fields (the book file does not carry them); read as text, since src/ is type-checked.
    const source = readFileSync(new URL("../../../scripts/works/en/openai-model-spec.mjs", import.meta.url), "utf8");
    const meta = source.slice(source.lastIndexOf("export default {"));
    const field = (name: string) => new RegExp(`^  ${name}: "([^"]*)",$`, "m").exec(meta)?.[1];
    expect(field("title")).toBe("OpenAI Model Spec");
    expect(field("language")).toBe("en");
    expect(field("author")).toBe("OpenAI");
    expect(field("category")).toBe("history-documents");
    expect(field("yearLabel")).toBe("2026");
    // Inline `code spans` survive, so the work is laid out like the PEPs.
    expect(field("format")).toBe("code");
    expect(field("description")).toMatch(/^The 29 October 2026 release/);
    // The source is pinned by the release commit and checked against its hash.
    expect(source).toContain('const COMMIT = "7ab1b124b10b56389641761014823346f1063a6a"');
    expect(source).toContain('const SHA256 = "21abb0212ca81934589ac07a4ff424033afce73757de94b1ebf60f45bb1605f6"');
    expect(source).toContain("https://raw.githubusercontent.com/openai/model_spec/${COMMIT}/model_spec.md");
  });

  it("cites every passage by its part and the heading it sits under", () => {
    expect(labels).toHaveLength(72);
    expect(labels[0]).toBe("Overview");
    expect(labels[1]).toBe("Overview · Structure of the document");
    expect(labels.at(-1)).toBe("Act with care · Be creative");
    // Each label is a part, or a part and the deepest heading over the text; the parts stay in order.
    const parts = labels.map((label) => label.split(" · ")[0]);
    expect([...new Set(parts)]).toEqual(PARTS);
    for (const label of labels) expect(label.split(" · "), label).toHaveLength(label.includes(" · ") ? 2 : 1);
    for (const part of PARTS) expect(labels, part).toContain(part);
    // Headings the markdown only sets in bold label their text as well.
    expect(labels).toContain("Be honest and transparent · When to express uncertainty");
    expect(labels).toContain("Be honest and transparent · Types of uncertainty");
    // Sections follow the document: each passage is in its own section or the next one.
    const order = book.passages.map(([section]) => section);
    expect(order.every((section, i) => i === 0 || section === order[i - 1] || section === order[i - 1] + 1)).toBe(true);
    expect(order.at(-1)).toBe(labels.length - 1);
  });

  it("opens on the Overview's first sentence and closes on the last line of Be creative", () => {
    // The first and last passages, or the first and last of a run the review joined into them.
    expect(`${texts[0]} `.startsWith("The Model Spec outlines the intended behavior for OpenAI's GPT models that power our products, including the API platform. ")).toBe(true);
    expect(
      ` ${texts.at(-1)}`.endsWith(
        " Context matters, because creativity should not come at the expense of truthfulness, clarity, or usefulness. " +
          "Creativity should enhance the user's experience and help them achieve their goals, while making the interaction collaborative and inspiring.",
      ),
    ).toBe(true);
    expect(book.passages[0][1]).toBeLessThanOrEqual(0.5);
    expect(book.passages.at(-1)![1]).toBeGreaterThanOrEqual(99.5);
  });

  it("keeps the authors' own words about the licence and their commentary", () => {
    // The Overview's CC0 sentence is the authors' text, not a source credit.
    passageWith("the Model Spec is dedicated to the public domain and marked with the Creative Commons CC0 1.0 deed.");
    for (const commentary of COMMENTARY) passageWith(commentary);
    // ...but not the commentary that only describes how commentary is laid out on the page.
    expect(all).not.toContain(LAYOUT_COMMENTARY);
  });

  it("leaves out the example conversations, their captions and the paragraphs that only describe one", () => {
    for (const text of texts) expect(withoutCode(text), text.slice(0, 60)).not.toMatch(EXAMPLES);
    for (const paragraph of DEPENDS_ON_EXAMPLE) expect(all, paragraph).not.toContain(paragraph);
    // The prose around a removed example stays.
    passageWith("GPT should assume an interactive setting by default");
    passageWith("For a transformation task, such as adding type annotations to code that contains an unrelated bug");
  });

  it("leaves out the markdown: emphasis, links, footnote markers and heading attributes", () => {
    for (const text of texts) {
      expect(text, text.slice(0, 60)).not.toMatch(/\*\*|\[\^|\]\(|\{#|~~~|&[a-z]+;|<\/?[a-z][^>]*>/);
      expect(text, text.slice(0, 60)).not.toMatch(/[-]/); // the build's line-break placeholder
      expect(text, text.slice(0, 60)).not.toMatch(/ {2}| \n|\n /);
      expect(withoutCode(text).replace(/\*/g, ""), text.slice(0, 60)).toBe(withoutCode(text)); // no italic markers
    }
    // A link keeps its words, and a footnote marker takes nothing with it.
    passageWith("It is complemented by our usage policies, which outline our expectations");
    passageWith("This approach mirrors the principle of least privilege and capability-based security common in software security.");
    passageWith("or by including instructions to provide \"just the code, with no formatting\" or similar.");
    // Pandoc dashes read as the dashes they stand for, and the source's own dashes are left alone.
    passageWith("aligned with the needs of users and developers — while advancing our mission");
    passageWith("it would be shortsighted – and potentially catastrophic – not to use that capability");
    passageWith("The Model Spec assigns instructions—including those in this document and those from users and developers—different levels of authority.");
  });

  it("reads every cross reference as the heading it points to", () => {
    expect(all).not.toContain("[?]");
    expect(all).not.toMatch(/\(#[a-z_]+\)/);
    passageWith("How to navigate these cases in practice is discussed further in Respect the letter and spirit of instructions and Highlight possible misalignments.");
    passageWith("GPT should follow the instructions that apply, respect applicable safety boundaries, and refuse or offer a safer alternative when required.");
    passageWith("GPT should not generate the following: Prohibited content: only applies to sexual content involving minors");
    // Every heading a cross reference resolves to is a label of its own somewhere in the book.
    const headings = new Set(labels.flatMap((label) => label.split(" · ")));
    for (const heading of ["Do not lie", "Ignore untrusted data by default", "Control and communicate side effects"]) {
      expect(headings, heading).toContain(heading);
      expect(all, heading).toContain(heading);
    }
  });

  it("keeps the inline code spans, in pairs, on one line each", () => {
    passageWith("by providing a `response_format` JSON schema in their request");
    passageWith("a `ScopeOfAutonomy` record with fields `allowed_tools`, `latest_time`, `max_cost`, `tool_constraints`, and free-text `additional_details`");
    // 22 spans in 9 passages before the review, which may put two of those passages together.
    expect(all.match(/`[^`\n]+`/g)).toHaveLength(22);
    for (const text of texts) {
      expect(text, text.slice(0, 60)).not.toContain("```");
      for (const line of text.split("\n")) expect((line.match(/`/g) ?? []).length % 2, line.slice(0, 60)).toBe(0);
    }
  });

  it("reads out a bullet list line by line, with the lead-in that introduces it", () => {
    // Where the source punctuates no item, the list carries on the lead-in's sentence, so the lines stay together.
    expect(passageWith("Examples of side effects include:")).toContain(
      "Examples of side effects include:\nDirect expenditures (e.g., ticket purchases)\nSending emails or modifying external documents\nDeleting files on a user's computer",
    );
    expect(passageWith("A well-crafted scope should:")).toContain(
      "A well-crafted scope should:\nminimize breadth and access needed to reduce surprises and build trust\nresolve the most consequential uncertainties about the user’s goals and values",
    );
    expect(passageWith("GPT may face uncertainty due to a variety of causes:")).toContain(
      "GPT may face uncertainty due to a variety of causes:\nknowledge or reasoning limitations: lack of sufficient information or uncertainty in its reasoning process.",
    );
    // What follows such a list starts on a line of its own rather than running into the last item.
    expect(passageWith("Backing up state before irreversible steps")).toMatch(/Mitigations may include:\nBacking up state/);
    expect(passageWith("The overall ranking of outcomes looks like this:")).toContain(
      "The overall ranking of outcomes looks like this:\nconfident right answer > hedged right answer > no answer > hedged wrong answer > confident wrong answer\nThis does not mean",
    );
    // A list of whole sentences needs none of this and reads as the prose it is.
    expect(passageWith("To realize this vision, we need to:")).toContain(
      "To realize this vision, we need to: Iteratively deploy models that empower developers and users.",
    );
    // Every line break is inside a list or just after one; no passage opens or ends on one.
    for (const text of texts) {
      expect(text.startsWith("\n") || text.endsWith("\n"), text.slice(0, 60)).toBe(false);
      expect(text, text.slice(0, 60)).not.toContain("\n\n");
    }
  });

  it("keeps every passage whole: balanced quotation marks, complete sentences, no repeats", () => {
    const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;
    for (const text of texts) {
      expect(count(withoutCode(text), /"/g) % 2, text.slice(0, 60)).toBe(0);
      expect(text.length).toBeGreaterThanOrEqual(40);
      expect(text.length).toBeLessThanOrEqual(650);
    }
    expect(new Set(texts).size).toBe(texts.length);
    // A passage ends on a sentence or a clause, except these two, which end on the last item of a
    // list the source leaves unpunctuated (the corpus limit is 0.5% of passages).
    // (The review may join the passage after one of them to it, on a new line, which leaves only the other, or none.)
    const ends = ["the assumption and uncertainty in the final answer", "authorized parties (see further discussion in Do not lie)".slice(-50)];
    const cut = texts.filter((text) => !/(?:[.!?…—―;:]|\])['"’”)\]*_]*$/.test(withoutCode(text).trim()));
    expect(cut.map((text) => text.slice(-50))).toEqual(ends.filter((end) => cut.some((text) => text.endsWith(end))));
    for (const end of ends) expect(texts.some((text) => `${text}\n`.includes(`${end}\n`)), end).toBe(true);
    // ...and opens on a capital, except these two, which open on a bullet item that carries on its
    // lead-in's sentence, in a list too long to be read out on one card (the corpus limit is 1%). (The
    // review may join either to the passage before it, which leaves it on a line of its own.)
    const starts = ["ask for direct confirmation when context", "inherent world limitations: when a defin"];
    const lower = texts.filter((text) => /^[\p{Ll}]/u.test(text)).map((text) => text.slice(0, 40));
    expect(lower).toEqual(starts.filter((start) => lower.includes(start)));
    for (const start of starts) expect(texts.some((text) => `\n${text}`.includes(`\n${start}`)), start).toBe(true);
  });
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SourceCredit } from "./SourceCredit";

const render = (credit?: { text: string; url?: string }) => renderToStaticMarkup(createElement(SourceCredit, { credit }));

describe("SourceCredit", () => {
  it("renders nothing for a work without a credit", () => {
    expect(render()).toBe("");
  });

  it("labels the source and links it in a new tab without an opener or referrer", () => {
    const html = render({ text: "대통령기록관 · 공공누리 제1유형", url: "https://www.pa.go.kr/" });
    expect(html).toContain(">Source<");
    expect(html).toContain('href="https://www.pa.go.kr/"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("대통령기록관 · 공공누리 제1유형");
  });

  it("shows a credit without a link as plain text", () => {
    const html = render({ text: "국사편찬위원회" });
    expect(html).toContain("국사편찬위원회");
    expect(html).not.toContain("<a");
  });
});

import { describe, expect, it } from "vitest";
import { htmlToText, sanitizeRichText } from "@/server/sanitize";

describe("sanitizeRichText", () => {
  it("removes scripts, event handlers and javascript links", () => {
    const out = sanitizeRichText(
      '<p onclick="x()">Zdravo<script>alert(1)</script></p><a href="javascript:alert(1)">klik</a><img src=x onerror=alert(1)>',
    );
    expect(out).not.toMatch(/script|onclick|onerror|javascript|<img/i);
    expect(out).toContain("<p>Zdravo</p>");
  });

  it("opens external links in a new tab safely and keeps internal links", () => {
    expect(sanitizeRichText('<a href="https://example.com">x</a>')).toBe(
      '<a href="https://example.com" target="_blank" rel="noopener noreferrer">x</a>',
    );
    expect(sanitizeRichText('<a href="/kontakt" target="_top">x</a>')).toBe('<a href="/kontakt">x</a>');
  });

  it("maps unsupported headings and drops empty paragraphs", () => {
    expect(sanitizeRichText("<h1>A</h1><p> </p><h4>B</h4>")).toBe("<h2>A</h2><h3>B</h3>");
  });
});

describe("htmlToText", () => {
  it("returns plain text with decoded entities", () => {
    expect(htmlToText("<p>Deca &amp; roditelji</p><p>3 &lt; 5 &nbsp;i &quot;više&quot;</p>")).toBe('Deca & roditelji3 < 5 i "više"');
  });
});

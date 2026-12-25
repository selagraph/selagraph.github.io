import assert from "node:assert/strict";
import test from "node:test";

import { grammarExcerpts } from "../src/data/grammar-excerpts.mjs";
import { renderListing, tokenizeLine } from "../src/lib/selagraph-highlight.mjs";

const ENTRIES = Object.entries(grammarExcerpts);

test("every grammar excerpt records where it came from", () => {
  assert.ok(ENTRIES.length >= 10, `only ${ENTRIES.length} excerpts`);
  for (const [key, excerpt] of ENTRIES) {
    assert.equal(excerpt.source, "ceradoc-selagraph.parg", `${key} names its source`);
    assert.match(excerpt.lines, /^\d+(–\d+)?$/, `${key} has a provenance range`);
    const [from, to] = excerpt.lines.split("–").map(Number);
    assert.ok(from >= 1, `${key} starts at line ${from}`);
    assert.ok((to ?? from) >= from, `${key} range is ordered`);
    assert.ok(excerpt.code.length > 0, `${key} is not empty`);
    const lineCount = excerpt.code.split("\n").length;
    assert.equal(lineCount, (to ?? from) - from + 1, `${key} covers its range exactly`);
  }
});

test("no grammar excerpt has absorbed whitespace that is not in the source", () => {
  for (const [key, excerpt] of ENTRIES) {
    assert.ok(!excerpt.code.includes("\t"), `${key} contains a tab`);
    assert.ok(!/\n[ \t]*\n[ \t]*\n/.test(excerpt.code), `${key} has a triple blank line`);
    for (const line of excerpt.code.split("\n")) {
      assert.equal(line, line.replace(/\s+$/, ""), `${key} has trailing whitespace`);
    }
  }
});

test("tokenizing a grammar line reproduces it character for character", () => {
  for (const [key, excerpt] of ENTRIES) {
    for (const line of excerpt.code.split("\n")) {
      const rebuilt = tokenizeLine(line)
        .map((segment) => segment.text)
        .join("");
      assert.equal(rebuilt, line, `${key}: tokenizer altered the line`);
    }
  }
});

test("renderListing shows the source line number in the gutter", () => {
  const html = renderListing(grammarExcerpts.entry_inline.code, { startLine: 297 });
  assert.ok(html.includes('<span class="code-gutter" aria-hidden="true">297</span>'));
  assert.ok(!html.includes("\n"), "renderListing emitted a newline");
});

test("the excerpts name the two entry points", () => {
  assert.equal(grammarExcerpts.entry_document.code.trim(), "entry document: document");
  assert.equal(grammarExcerpts.entry_inline.code.trim(), "entry inline: inline_document");
});

import assert from "node:assert/strict";
import test from "node:test";

import { design } from "../src/data/design.mjs";
import {
  renderDesignListing,
  tokenizeLine,
} from "../src/lib/selagraph-highlight.mjs";

const ENTRIES = Object.entries(design);

test("every design contract is non-empty and free of stray whitespace", () => {
  assert.ok(ENTRIES.length >= 5, `only ${ENTRIES.length} design snippets`);
  for (const [key, snippet] of ENTRIES) {
    assert.ok(snippet.code.length > 0, `${key} is not empty`);
    assert.ok(!snippet.code.includes("\t"), `${key} contains a tab`);
    for (const line of snippet.code.split("\n")) {
      assert.equal(line, line.replace(/\s+$/, ""), `${key} has trailing whitespace`);
    }
  }
});

test("the design registry quotes the specified forms", () => {
  assert.equal(design.mode_markup.code, "mode: markup");
  assert.equal(design.mode_interpretive.code, "mode: interpretive");
  assert.equal(
    design.module_decl.code,
    [
      "module iso-standard {",
      "  type clause extends section { requires: title, allows: [paragraph, list] }",
      "  meta identifier { docnumber: string, edition: integer }",
      "  fn boilerplate(only: below|above) -> block",
      "}",
    ].join("\n")
  );
  assert.equal(design.predicate.code, 'sections[type ~= "*.clause"]');
  assert.equal(
    design.rule_toc.code,
    ['rule toc {', '  for s in sections where type ~= "*.clause" { entry(s.title, s.id) }', "}"].join("\n")
  );
  assert.equal(design.assert_count.code, 'assert count(sections[type ~= "*.clause"]) > 0');
});

test("tokenizing a design line reproduces it character for character", () => {
  for (const [key, snippet] of ENTRIES) {
    for (const line of snippet.code.split("\n")) {
      const rebuilt = tokenizeLine(line)
        .map((segment) => segment.text)
        .join("");
      assert.equal(rebuilt, line, `${key}: tokenizer altered the line`);
    }
  }
});

test("design listings are never mistaken for corpus listings", () => {
  const html = renderDesignListing(design.rule_toc.code);
  assert.ok(html.includes('class="design-line'));
  assert.ok(!html.includes("code-line"), "a design listing must not carry the corpus class");
  assert.ok(!html.includes("code-gutter"), "a design listing must not invent a line gutter");
  assert.ok(!html.includes("data-line"), "a design listing must not carry corpus provenance");
});

test("renderDesignListing emits no whitespace of its own", () => {
  const html = renderDesignListing(design.assert_count.code);
  assert.ok(!html.includes("\n"));
  assert.ok(!html.includes("\t"));
  assert.ok(html.includes('<span class="design-line" data-design-line="1">'));
});

test("renderDesignListing marks only the lines asked for", () => {
  const html = renderDesignListing(design.rule_toc.code, { mark: [2] });
  const marked = [...html.matchAll(/class="design-line is-marked" data-design-line="(\d+)"/g)].map(
    (match) => Number(match[1])
  );
  assert.deepEqual(marked, [2]);
});

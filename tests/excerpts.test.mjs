import assert from "node:assert/strict";
import test from "node:test";

import { excerpts } from "../src/data/excerpts.mjs";
import {
  PLAIN,
  renderListing,
  sigilDepth,
  tokenizeLine,
} from "../src/lib/selagraph-highlight.mjs";

const ENTRIES = Object.entries(excerpts);

test("every excerpt records where it came from", () => {
  assert.ok(ENTRIES.length >= 20, `only ${ENTRIES.length} excerpts`);
  for (const [key, excerpt] of ENTRIES) {
    assert.match(excerpt.lines, /^\d+(–\d+)?$/, `${key} has a provenance range`);
    const [from, to] = excerpt.lines.split("–").map(Number);
    assert.ok(from >= 1, `${key} starts at line ${from}`);
    assert.ok((to ?? from) >= from, `${key} range is ordered`);
    assert.ok(excerpt.code.length > 0, `${key} is not empty`);
  }
});

test("no excerpt has absorbed whitespace that is not in the corpus", () => {
  for (const [key, excerpt] of ENTRIES) {
    assert.ok(!excerpt.code.includes("\t"), `${key} contains a tab`);
    assert.ok(!/\n[ \t]*\n[ \t]*\n/.test(excerpt.code), `${key} has a triple blank line`);
    for (const line of excerpt.code.split("\n")) {
      assert.equal(line, line.replace(/\s+$/, ""), `${key} has trailing whitespace`);
    }
  }
});

test("tokenizing a line reproduces it character for character", () => {
  for (const [key, excerpt] of ENTRIES) {
    for (const line of excerpt.code.split("\n")) {
      const rebuilt = tokenizeLine(line)
        .map((segment) => segment.text)
        .join("");
      assert.equal(rebuilt, line, `${key}: tokenizer altered the line`);
    }
  }
});

test("the tokenizer marks the sigils the site is about", () => {
  const classes = (line) => tokenizeLine(line).filter((s) => s.cls !== PLAIN);

  const scope = classes("~~ Scope");
  assert.equal(scope[0].cls, "sg-sigil");
  assert.equal(scope[0].depth, 2);

  assert.equal(classes("~~~ waxy rice")[0].depth, 3);
  assert.equal(classes("~~~~~ Interlaboratory test")[0].depth, 5);

  const imported = classes("use iso-standard");
  assert.deepEqual(
    imported.map((s) => s.cls),
    ["sg-keyword", "sg-module"]
  );

  assert.equal(classes("{ iso-standard.meta.identifier.docnumber }")[0].cls, "sg-interp");
  assert.equal(classes("<<AnnexA>>")[0].cls, "sg-xref");
  assert.ok(
    classes("but excluding _HDK_ (<hdk>)").some((s) => s.cls === "sg-ref" && s.text === "<hdk>")
  );
  assert.equal(classes("review(")[0].cls, "sg-call");
  assert.equal(classes("  // all terms and defs references are dated")[0].cls, "sg-comment");
  assert.equal(classes("[[AnnexA]]")[0].cls, "sg-anchor");
});

test("emphasis is not mistaken for a call", () => {
  const classes = (line) => tokenizeLine(line).filter((s) => s.cls !== PLAIN);
  assert.equal(classes("_HDK_ (<hdk>)")[0].cls, "sg-emph");
  assert.equal(classes("(_Oryza sativa L._)").at(-1).cls, "sg-punct");
});

test("sigilDepth reads the ladder and nothing else", () => {
  assert.equal(sigilDepth("~~ Scope"), 2);
  assert.equal(sigilDepth("~~~~~ Interlaboratory test"), 5);
  assert.equal(sigilDepth("type: iso-standard.section.scope"), 0);
  assert.equal(sigilDepth(""), 0);
});

test("renderListing emits no whitespace of its own", () => {
  // Inside a `pre`, any newline in this string would become a blank line in
  // the listing, and any indentation would reindent the corpus.
  const html = renderListing(excerpts.metadata_generic.code, { startLine: 38 });
  assert.ok(!html.includes("\n"), "renderListing emitted a newline");
  assert.ok(!html.includes("\t"), "renderListing emitted a tab");
  assert.ok(html.includes('<span class="code-gutter" aria-hidden="true">38</span>'));
});

test("renderListing escapes markup that appears in the corpus", () => {
  const html = renderListing("<<AnnexA>> and <hdk>", { startLine: 1 });
  assert.ok(!/<AnnexA>/.test(html), "an unescaped angle bracket would eat the text");
  assert.ok(html.includes("&lt;&lt;AnnexA&gt;&gt;"));
});

test("renderListing marks only the lines asked for", () => {
  const html = renderListing("a\nb\nc", { startLine: 10, mark: [2] });
  const marked = [...html.matchAll(/class="code-line is-marked" data-line="(\d+)"/g)].map(
    (match) => Number(match[1])
  );
  assert.deepEqual(marked, [11]);
  assert.equal((html.match(/is-marked/g) || []).length, 1);
});

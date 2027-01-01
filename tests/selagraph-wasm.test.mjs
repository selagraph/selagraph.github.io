import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

import { engine } from "../src/data/status.mjs";
import { loadEngine, TARGETS } from "../src/lib/selagraph-wasm.mjs";

const WASM_PATH = "public/wasm/selagraph.wasm";

const DOCUMENT = [
  "~~ A notebook-style document",
  "type: iso-standard.section.clause",
  "",
  "Prose, declarations and derived output live in one document.",
  "",
  "let moisture = 15 %",
  "",
  "The limit is { moisture }.",
  "",
  "{",
  "type: note",
  "",
  "The moisture limit is { moisture }.",
  "}",
  "",
  'assert count(sections[? type ~= "*.clause"]) >= 1',
  "",
].join("\n");

test("the served wasm is the pinned release asset", () => {
  const bytes = readFileSync(WASM_PATH);
  const digest = createHash("sha256").update(bytes).digest("hex");
  assert.equal(engine.wasmPath, "/wasm/selagraph.wasm");
  assert.equal(digest, engine.wasmSha256, "public/wasm/selagraph.wasm does not match engine.wasmSha256");
  const recorded = readFileSync(`${WASM_PATH}.sha256`, "utf8").trim().split(/\s+/);
  assert.equal(recorded[0], digest);
  assert.equal(recorded[1], "selagraph.wasm");
});

test("the engine loads from wasm bytes and reports its C ABI version", async () => {
  const wasm = await loadEngine(readFileSync(WASM_PATH));
  assert.equal(wasm.version(), engine.version);
});

test("the engine runs parse, check and evaluate on a document", async () => {
  const wasm = await loadEngine(readFileSync(WASM_PATH));

  assert.deepEqual(wasm.parse(DOCUMENT), { ok: true });

  const checked = wasm.check(DOCUMENT);
  assert.equal(checked.ok, true);
  assert.deepEqual(checked.diagnostics, []);

  const evaluated = wasm.evaluate(DOCUMENT);
  assert.equal(evaluated.ok, true);
  assert.equal(evaluated.graph.type, "document");
  const clause = evaluated.graph.content[0];
  assert.equal(clause.type, "iso-standard.section.clause");
  assert.equal(clause.slots.title, "A notebook-style document");
  const note = clause.content.find((node) => node && node.type === "note");
  assert.deepEqual(note.content, ["The moisture limit is 15 %."]);
});

test("a malformed document yields diagnostics, never silence", async () => {
  const wasm = await loadEngine(readFileSync(WASM_PATH));
  const bad = "{\ntype: note\n\nunclosed\n";
  const parsed = wasm.parse(bad);
  assert.equal(parsed.ok, false);
  assert.ok(parsed.diagnostics.length > 0);
  assert.match(parsed.diagnostics[0].code, /^SG-/);
  assert.ok(parsed.diagnostics[0].message.length > 0);
  assert.equal(wasm.check(bad).ok, false);
});

test("the engine projects to every target the playground offers", async () => {
  const wasm = await loadEngine(readFileSync(WASM_PATH));
  assert.deepEqual(TARGETS, ["json", "yaml", "xml", "csv", "text", "jsonld", "html"]);

  for (const target of TARGETS) {
    const result = wasm.project(DOCUMENT, target);
    assert.equal(result.ok, true, `${target} projection failed`);
    assert.equal(typeof result.output, "string");
    assert.ok(result.output.length > 0, `${target} projection is empty`);
  }
  assert.equal(JSON.parse(wasm.project(DOCUMENT, "json").output).type, "document");
  assert.match(wasm.project(DOCUMENT, "html").output, /<!DOCTYPE html>/);
  assert.match(wasm.project(DOCUMENT, "yaml").output, /^type: document/);

  const pdf = wasm.project(DOCUMENT, "pdf");
  assert.equal(pdf.ok, true);
  assert.match(pdf.output, /^%PDF-2\.0/);
  const svg = wasm.project(DOCUMENT, "svg");
  assert.equal(svg.ok, true);
  assert.match(svg.output, /<svg/);
});

test("the engine formats the canonical text in place and idempotently", async () => {
  const wasm = await loadEngine(readFileSync(WASM_PATH));
  const formatted = wasm.fmt(DOCUMENT);
  assert.equal(formatted.ok, true);
  assert.match(formatted.text, /^~~ A notebook-style document/);
  assert.match(
    formatted.text,
    /\n\{\n  type: note\n\n  The moisture limit is \{ moisture \}\.\n\}\n/
  );
  assert.equal(wasm.fmt(formatted.text).text, formatted.text, "formatting is not idempotent");
  assert.deepEqual(wasm.evaluate(formatted.text).graph, wasm.evaluate(DOCUMENT).graph);

  const bad = wasm.fmt("{\ntype: note\n\nunclosed\n");
  assert.equal(bad.ok, false);
  assert.ok(bad.diagnostics.length > 0);
  assert.match(bad.diagnostics[0].code, /^SG-/);
  assert.ok(bad.diagnostics[0].message.length > 0);
  assert.equal(bad.text, undefined);
});

test("the engine describes a type and lists the available types", async () => {
  const wasm = await loadEngine(readFileSync(WASM_PATH));
  assert.equal(typeof wasm.describe, "function");
  assert.equal(typeof wasm.types, "function");

  const listed = wasm.types(DOCUMENT);
  assert.equal(listed.ok, true);
  assert.ok(listed.types.includes("note"), `types: ${listed.types}`);
  assert.ok(listed.types.includes("iso-standard.section.clause"), `types: ${listed.types}`);

  const described = wasm.describe("note", DOCUMENT);
  assert.equal(described.ok, true);
  assert.equal(typeof described.description, "object");
  const builtin = wasm.describe("iso-standard.section.clause");
  assert.equal(builtin.ok, true);
  assert.equal(typeof builtin.description, "object");
});

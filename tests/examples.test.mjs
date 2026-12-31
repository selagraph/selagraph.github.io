import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import {
  DEFAULT_DOCUMENT,
  decodeDocParam,
  docParamFor,
  encodeDocParam,
  permalinkFor,
  resolveDocParam,
} from "../src/lib/playground-state.mjs";
import { SAMPLES, playgroundUrlForSample } from "../src/data/samples.mjs";

test("the playground permalink codec round-trips Unicode documents", () => {
  const source = "~~ 米・Rice\nprose — naïve café\n";
  const encoded = encodeDocParam(source);
  assert.match(encoded, /^z:[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodeDocParam(encoded), { kind: "source", source });
  assert.deepEqual(decodeDocParam("notebook"), { kind: "slug", slug: "notebook" });
  assert.deepEqual(decodeDocParam(""), { kind: "none" });
  assert.deepEqual(decodeDocParam("z:!!!not-base64!!!"), { kind: "none" });
  assert.deepEqual(decodeDocParam("Bad Slug!"), { kind: "none" });
});

test("preset slugs resolve and unknown slugs fall back to the default", () => {
  const presets = { notebook: "NOTEBOOK CODE", rice: "RICE CODE" };
  assert.deepEqual(resolveDocParam("notebook", presets), {
    slug: "notebook",
    source: "NOTEBOOK CODE",
    found: true,
  });
  assert.deepEqual(resolveDocParam("z:" + encodeDocParam("custom").slice(2), presets), {
    slug: "custom",
    source: "custom",
    found: true,
  });
  const missing = resolveDocParam("missing", presets);
  assert.equal(missing.found, false);
  assert.equal(missing.source, DEFAULT_DOCUMENT);
});

test("docParamFor chooses the slug for presets and encodes custom documents", () => {
  const presets = { notebook: "NOTEBOOK CODE" };
  assert.equal(docParamFor("NOTEBOOK CODE", presets, "notebook"), "notebook");
  assert.equal(docParamFor("NOTEBOOK CODE", presets, "custom"), "notebook");
  assert.equal(docParamFor(DEFAULT_DOCUMENT, presets, "default"), "default");
  assert.match(docParamFor("custom text", presets, "custom"), /^z:/);
  const url = permalinkFor("https://www.selagraph.org/playground/?doc=old#x", "custom text", presets, "custom");
  assert.match(url, /^https:\/\/www\.selagraph\.org\/playground\/\?doc=z:/);
  assert.ok(!url.includes("#x"));
});

test("every sample has a playground deep link", () => {
  assert.equal(SAMPLES.length, 22);
  for (const sample of SAMPLES) {
    assert.equal(playgroundUrlForSample(sample.slug), `/playground/?doc=${sample.slug}`);
  }
  const component = readFileSync("src/components/Playground.vue", "utf8");
  for (const needle of [
    "import.meta.glob",
    "resolveDocParam",
    "permalinkFor",
    "downloadSource",
    "copyPermalink",
    "selectedPreset",
  ]) {
    assert.ok(component.includes(needle), `Playground.vue missing ${needle}`);
  }
  const page = readFileSync("src/pages/playground.astro", "utf8");
  assert.match(page, /Example preset/);
  assert.match(page, /Copy permalink/);
  assert.match(page, /Download \.sel/);
  assert.match(page, /\?doc=/);
});

test("the examples gallery and detail routes exist in the source", () => {
  const index = readFileSync("src/pages/examples/index.astro", "utf8");
  assert.match(index, /SAMPLES/);
  assert.match(index, /example-search/);
  assert.match(index, /example-category/);
  assert.match(index, /aria-live="polite"/);
  assert.match(index, /playgroundUrlForSample/);
  const detail = readFileSync("src/pages/examples/[slug].astro", "utf8");
  assert.match(detail, /getStaticPaths/);
  assert.match(detail, /sampleOutputs/);
  assert.match(detail, /sandbox=""/);
  assert.match(detail, /playgroundUrlForSample/);
  assert.ok(existsSync("src/lib/sample-output.mjs"));
});

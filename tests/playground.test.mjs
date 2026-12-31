import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { capabilities } from "../src/data/status.mjs";

const COMPONENT = "src/components/Playground.vue";
const PAGE = "src/pages/playground.astro";

test("the playground offers a Format action wired to the engine's fmt verb", () => {
  const component = readFileSync(COMPONENT, "utf8");
  assert.match(component, />\s*Format\s*</);
  assert.match(component, /wasm\.value\.fmt\(/);
  assert.match(component, /@click="formatDocument"/);
  assert.match(component, /:disabled="!wasm \|\| formatting \|\| running"/);
});

test("the playground announces formatting results accessibly", () => {
  const component = readFileSync(COMPONENT, "utf8");
  assert.match(component, /role="status"/);
  assert.match(component, /aria-live="polite"/);
  assert.match(component, /aria-atomic="true"/);
});

test("the playground page copy names formatting and the browser build's limits", () => {
  const page = readFileSync(PAGE, "utf8");
  assert.match(page, /<strong>Format<\/strong>/);
  assert.match(page, /selagraph_fmt/);
  assert.match(page, /selagraph_types/);
  assert.match(page, /selagraph_describe/);
  assert.match(page, /built-in vocabulary/);
  assert.doesNotMatch(page, /loads the same models from the registry/i);
});

test("the playground capability records the Format action", () => {
  const playground = capabilities.find((entry) => entry.id === "playground");
  assert.ok(playground, "no playground capability");
  const text = playground.what.join(" ");
  assert.match(text, /Format action/);
  assert.match(text, /canonical form/);
  assert.match(text, /built-in vocabulary/);
});

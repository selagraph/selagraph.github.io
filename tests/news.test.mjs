import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const POST = "src/content/blog/2026-12-25-introducing-selagraph.md";

// The launch announcement is the site's introduction to the project; the
// network standard is a real introduction of at least 2,000 words, not a
// stub. Counted without frontmatter and without fenced code blocks.
test("the launch announcement is a real introduction (>= 2000 words of prose)", () => {
  const raw = readFileSync(POST, "utf8");
  const body = raw.replace(/^---[\s\S]*?---\n/, "");
  const prose = body.replace(/```[\s\S]*?```/g, "");
  const words = prose.split(/\s+/).filter(Boolean).length;

  assert.ok(words >= 2000, `launch announcement has ${words} words of prose`);
  assert.match(raw, /^title: "/m);
  assert.match(raw, /^description: "/m);
  assert.match(raw, /^pubDate: \d{4}-\d{2}-\d{2}$/m);
});

// The wire registry id is what the hub's dispatch guard accepts; it must be
// declared in spoke.yaml so the notify-hub job sends the right payload.
test("spoke.yaml declares the network site id", () => {
  const spoke = readFileSync("spoke.yaml", "utf8");
  assert.match(spoke, /^id: selagraph$/m);
  assert.match(spoke, /^siteId: selagraph-org$/m);
  assert.match(spoke, /^base: https:\/\/www\.selagraph\.org$/m);
  assert.match(spoke, /^contentDir: src\/content\/blog$/m);
});

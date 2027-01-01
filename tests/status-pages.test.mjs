import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import {
  capabilities,
  crates,
  engine,
  IN_PROGRESS,
  landing,
  packages,
  RELEASED,
  shipped,
} from "../src/data/status.mjs";
import { CONFORMANCE } from "../src/data/conformance.mjs";
import { allDocuments } from "../src/data/specifications.mjs";

test("the conformance record matches the 527-case suite on main and in the released 0.0.21 engine", () => {
  assert.equal(CONFORMANCE.cases, 527);
  assert.equal(CONFORMANCE.passed, 527);
  assert.equal(CONFORMANCE.documents, 16);
  assert.equal(CONFORMANCE.interchangeCases, 23);
  assert.equal(CONFORMANCE.interchangeFiles, 7);
  assert.equal(CONFORMANCE.samples, 21);
  assert.equal(CONFORMANCE.updated, "2027-01-01");
  assert.equal(CONFORMANCE.released.version, "0.0.21");
  assert.equal(CONFORMANCE.released.cases, 527);
  assert.equal(CONFORMANCE.released.passed, 527);
  assert.equal(CONFORMANCE.released.documents, 16);
  assert.deepEqual(CONFORMANCE.released.classes, {
    reader: 25,
    evaluator: 49,
    validator: 114,
    projector: 151,
    engine: 527,
  });
  assert.equal(CONFORMANCE.r8Href, "https://www.selagraph.org/docs/documents/r8/document.html");
  assert.deepEqual(
    CONFORMANCE.classes.map((entry) => [entry.name, entry.cases]),
    [
      ["reader", 25],
      ["evaluator", 49],
      ["validator", 114],
      ["projector", 151],
      ["engine", 527],
    ]
  );
  let previous = 0;
  for (const entry of CONFORMANCE.classes) {
    assert.ok(entry.cases > previous, `${entry.name} must be cumulative`);
    assert.equal(entry.added, entry.cases - previous, `${entry.name} added count`);
    previous = entry.cases;
  }
  assert.ok(CONFORMANCE.runtimes.length >= 4);
  for (const runtime of CONFORMANCE.runtimes) {
    assert.ok(runtime.name && runtime.package && runtime.binding && runtime.runs);
    assert.match(runtime.href, /^https:\/\//);
    assert.match(runtime.quickstart, /^\/start\//);
  }
});

test("every capability has category, since and runtime metadata for the table", () => {
  const categories = new Set();
  const runtimes = new Set();
  for (const capability of capabilities) {
    assert.ok(capability.category, `${capability.id} has no category`);
    assert.ok(capability.runtime, `${capability.id} has no runtime`);
    assert.ok(capability.since, `${capability.id} has no since`);
    if (capability.state === RELEASED) assert.match(capability.since, /^\d+\.\d+\.\d+$/);
    categories.add(capability.category);
    runtimes.add(capability.runtime);
  }
  assert.ok(categories.size >= 5);
  assert.ok(runtimes.size >= 3);
  assert.equal(shipped.length + landing.length, capabilities.length);
  for (const entry of landing) assert.equal(entry.state, IN_PROGRESS);
});

test("the status, conformance, roadmap and status.json pages share the data", () => {
  const status = readFileSync("src/pages/status.astro", "utf8");
  for (const needle of [
    "capability-search",
    "capability-category",
    "capability-state",
    "capability-runtime",
    "capability-count",
    "data-capability",
    "capabilities.map",
    'href="/conformance/"',
    'href="/roadmap/"',
    'href="/status.json"',
  ]) {
    assert.ok(status.includes(needle), `status.astro missing ${needle}`);
  }
  const conformance = readFileSync("src/pages/conformance.astro", "utf8");
  assert.match(conformance, /CONFORMANCE/);
  assert.match(conformance, /CONFORMANCE\.cases/);
  assert.match(conformance, /CONFORMANCE\.interchangeCases/);
  assert.match(conformance, /CONFORMANCE\.released/);
  assert.match(conformance, /--class/);
  assert.match(conformance, /CONFORMANCE\.updated/);
  assert.match(conformance, /CONFORMANCE\.runtimes/);
  const roadmap = readFileSync("src/pages/roadmap.astro", "utf8");
  assert.match(roadmap, /landing/);
  assert.match(roadmap, /entry\.href/);
  assert.match(roadmap, /entry\.ref/);

  const endpoint = readFileSync("src/pages/status.json.ts", "utf8");
  for (const needle of [
    "schemaVersion",
    "engine.version",
    "engine.updated",
    "capabilities",
    "crates",
    "packages",
    "CONFORMANCE",
    "links",
  ]) {
    assert.ok(endpoint.includes(needle), `status.json.ts missing ${needle}`);
  }
  assert.ok(existsSync("public/schemas/status.schema.json"));
  const schema = JSON.parse(readFileSync("public/schemas/status.schema.json", "utf8"));
  for (const key of ["schemaVersion", "version", "updated", "conformance", "capabilities"]) {
    assert.ok(schema.required.includes(key), `schema missing required ${key}`);
  }
  assert.equal(engine.version, "0.0.21");
  assert.equal(crates.find((entry) => entry.id === "cli").version, "0.0.21");
  assert.equal(packages.length, 3);
  assert.equal(allDocuments.length, 36);
});

test("the site search, feed and agent surface endpoints are wired", () => {
  const search = readFileSync("src/pages/search.astro", "utf8");
  for (const needle of ['id="site-search"', 'role="search"', 'aria-live="polite"', 'fetch("/search-index.json")']) {
    assert.ok(search.includes(needle), `search.astro missing ${needle}`);
  }
  const feed = readFileSync("src/pages/feed.json.ts", "utf8");
  assert.match(feed, /https:\/\/jsonfeed\.org\/version\/1\.1/);
  assert.match(feed, /getCollection\("blog"\)/);
  const emit = readFileSync("scripts/emit-agent-surface.mjs", "utf8");
  for (const needle of ["llms.txt", "llms-full.txt", "sitemap.md", "search-index.json", "canonical_url", "last_updated"]) {
    assert.ok(emit.includes(needle), `emit-agent-surface.mjs missing ${needle}`);
  }
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.match(pkg.scripts.build, /emit-agent-surface\.mjs/);
  assert.equal(pkg.scripts["check:a11y"], "node scripts/a11y-check.mjs");
  const workflow = readFileSync(".github/workflows/build_deploy.yml", "utf8");
  assert.match(workflow, /check:a11y/);
  const config = readFileSync("astro.config.mjs", "utf8");
  assert.match(config, /serialize\(item\)/);
  assert.match(config, /lastmod/);
  const base = readFileSync("src/layouts/Base.astro", "utf8");
  for (const needle of [
    "SoftwareSourceCode",
    "SoftwareApplication",
    "BreadcrumbList",
    "TechArticle",
    "BlogPosting",
    "og:image",
    "summary_large_image",
    "article:published_time",
    'type="text/markdown"',
    "data-last-updated",
    "BUILD_DATE",
    "BUILD_SHA_SHORT",
    "feed.json",
  ]) {
    assert.ok(base.includes(needle), `Base.astro missing ${needle}`);
  }
  const blog = readFileSync("src/pages/blog/[slug].astro", "utf8");
  assert.match(blog, /schemaType="BlogPosting"/);
  assert.match(blog, /publishedDate=\{post\.data\.pubDate\}/);
});

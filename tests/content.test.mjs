import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import { capabilities, engine } from "../src/data/status.mjs";
import { brand } from "../src/data/brand.mjs";
import { RICE_EDITION4, EDITION5_REWRITE } from "../src/data/provenance.mjs";
import {
  DOCS,
  SERIES_EDITION,
  SERIES_EDITION_LABEL,
  SERIES_REVDATE,
  SERIES_STATUS,
  SERIES_STATUS_LABEL,
  START_HERE,
  allDocuments,
  formats,
  specifications,
  references,
  guides,
  statements,
  learnLessons,
} from "../src/data/specifications.mjs";
import { SAMPLES } from "../src/data/samples.mjs";

test("the docs hub carries 37 Edition 1.0 documents with four formats each", () => {
  assert.equal(allDocuments.length, 37);
  assert.equal(specifications.length, 15);
  assert.equal(references.length, 8);
  assert.equal(guides.length, 12);
  assert.equal(statements.length, 2);
  assert.equal(SERIES_STATUS, "published");
  assert.equal(SERIES_STATUS_LABEL, "Published");
  assert.equal(SERIES_EDITION, "1.0");
  assert.equal(SERIES_EDITION_LABEL, "Edition 1.0");
  assert.equal(SERIES_REVDATE, "2027-01-01");
  assert.equal(START_HERE.id, "g2");
  assert.equal(START_HERE.title, "A document in ten minutes");
  assert.equal(START_HERE.href, "https://www.selagraph.org/docs/documents/g2/document.html");
  const ids = allDocuments.map((doc) => doc.id);
  for (const id of [
    "core-0", "core-1", "core-2",
    "ext-model", "ext-interchange",
    "r1", "r8",
    "g1", "g5", "g6", "g7", "g8", "g9", "g10", "g11", "g12",
    "policy", "alignment",
  ]) {
    assert.ok(ids.includes(id), `catalogue misses ${id}`);
  }
  for (const doc of allDocuments) {
    assert.equal(doc.status, "published", `${doc.id} status`);
    assert.equal(doc.statusLabel, "Published");
    assert.equal(doc.edition, "1.0");
    assert.equal(doc.revdate, "2027-01-01");
    assert.deepEqual(doc.formats.map((format) => format.label), ["HTML", "PDF", "XML", "RXL"]);
    for (const format of doc.formats) {
      assert.match(format.href, new RegExp(`/documents/${doc.id}/document\\.${format.ext}$`));
    }
    assert.match(doc.sourceHref, new RegExp(`/sources/${doc.id}/document\\.adoc$`));
  }
  assert.deepEqual(formats("g2").map((format) => format.ext), ["html", "pdf", "xml", "rxl"]);
});

test("the /learn/ path is ordered and links docs, playground and examples", () => {
  assert.ok(learnLessons.length >= 11);
  assert.deepEqual(learnLessons.map((lesson) => lesson.number), learnLessons.map((_, index) => String(index + 1).padStart(2, "0")));
  const hrefs = learnLessons.flatMap((lesson) => lesson.links.map((link) => link.href));
  assert.ok(hrefs.some((href) => href.startsWith("https://www.selagraph.org/docs/")));
  assert.ok(hrefs.some((href) => href.startsWith("/playground/")));
  assert.ok(hrefs.some((href) => href === "/examples/"));
  for (const route of ["/models/", "/compliance/", "/showcase/", "/benchmarks/", "/trust/"]) {
    assert.ok(hrefs.includes(route), `learn path misses ${route}`);
  }
  const learn = readFileSync("src/pages/learn.astro", "utf8");
  assert.match(learn, /learnLessons/);
  assert.match(learn, /Start with G2/);
});

test("edition wording is honest on /specifications/ and /about/, and /docs/ is not shadowed", () => {
  const spec = readFileSync("src/pages/specifications.astro", "utf8");
  assert.match(spec, /Edition 1\.0/);
  assert.match(spec, /published/i);
  assert.doesNotMatch(spec, /working draft/i);
  assert.doesNotMatch(spec, /normative series/i);
  assert.doesNotMatch(spec, /Every document is published at/);
  assert.match(spec, /Start with G2/);
  assert.match(spec, /does not define a\s+<code>\/docs\/<\/code> route/);
  assert.match(spec, /\/models\//);
  assert.equal(DOCS, "https://www.selagraph.org/docs/");
  const about = readFileSync("src/pages/about.astro", "utf8");
  assert.match(about, /37 documents/);
  assert.match(about, /SERIES_EDITION_LABEL/);
  assert.doesNotMatch(about, /working drafts/);
  assert.doesNotMatch(about, /edition-5 specification is published —/);
  assert.doesNotMatch(about, /programmative/i);
  assert.doesNotMatch(brand.name.thesis, /programmative/i);
  assert.match(brand.name.thesis, /programmatic/);
  assert.equal(existsSync("src/pages/docs.astro"), false, "no /docs/ Astro route");
  assert.equal(existsSync("src/pages/docs"), false, "no /docs/ Astro directory");
  assert.equal(existsSync("public/docs"), false, "no public/docs shadow");
});

test("the wasm crypto claim is consistent and names the real 0.0.19 behaviour", () => {
  const security = capabilities.find((entry) => entry.id === "security");
  const engineCapability = capabilities.find((entry) => entry.id === "engine");
  const securityText = security.what.join(" ");
  const engineText = engineCapability.what.join(" ");
  for (const text of [securityText, engineText]) {
    assert.match(text, /pure-Rust authenticated encryption/);
    assert.match(text, /no cryptographic (<code>)?SG-Security-010(<\/code>)? stubs/);
    assert.match(text, /selagraph-secret-v1/);
    assert.match(text, /selagraph-public-v1/);
    assert.doesNotMatch(text, /classifies and validates only/);
    assert.doesNotMatch(text, /reports <code>SG-Security-010<\/code> for cryptographic/);
  }
  assert.match(securityText, /AES-256-GCM/);
  assert.match(securityText, /ML-DSA/);
  assert.match(engineCapability.where, /selagraph 0\.0\.22/);
  const raw = readFileSync("src/data/status.mjs", "utf8");
  assert.doesNotMatch(raw, /classifies and validates only/);
  assert.doesNotMatch(raw, /reports <code>SG-Security-010<\/code> for cryptographic/);
  assert.equal(engine.version, "0.0.22");
  const conformance = capabilities.find((entry) => entry.id === "conformance");
  assert.match(conformance.what.join(" "), /686/);
  assert.match(conformance.where, /686-case suite/);
  assert.match(conformance.what.join(" "), /23 canonical LML interchange cases/);
});

test("the 0.0.17–0.0.19 news digest covers the three releases honestly", () => {
  const path = "src/content/blog/2026-12-31-selagraph-0-0-17-to-0-0-19.md";
  const raw = readFileSync(path, "utf8");
  assert.match(raw, /^title: "/m);
  assert.match(raw, /^description: "/m);
  assert.match(raw, /^pubDate: 2026-12-31$/m);
  for (const needle of [
    "## 0.0.17",
    "## 0.0.18",
    "## 0.0.19",
    "485 of 485",
    "SG-Type-013",
    "Extension 6",
    "Extension 8",
    "Extension 2",
    "selagraph-secret-v1",
    "selagraph-public-v1",
    "pure-Rust",
    "SG-Ref-002",
    "82 of 83",
  ]) {
    assert.ok(raw.includes(needle), `digest missing ${needle}`);
  }
  assert.doesNotMatch(raw, /classifies and validates only/);
  assert.doesNotMatch(raw, /programmative/i);
  const history = readFileSync("src/content/blog/2026-12-30-selagraph-0-0-7-to-0-0-15.md", "utf8");
  assert.match(history, /Superseded in 0\.0\.19/);
});

test("edition-4 rice.sel provenance is pinned to the pre-rewrite commit", () => {
  assert.equal(RICE_EDITION4.commit, "9b3db83f2e41ab5b566e8b18ff1740677caa150e");
  assert.equal(RICE_EDITION4.short, "9b3db83");
  assert.match(RICE_EDITION4.href, /blob\/9b3db83f2e41ab5b566e8b18ff1740677caa150e\/rice\.sel$/);
  assert.match(RICE_EDITION4.caption, /edition-4 rice\.sel at commit 9b3db83/);
  assert.equal(EDITION5_REWRITE.commit, "e81cee252227e509f092e1aa2b95ee74f773d969");
  const base = readFileSync("src/layouts/Base.astro", "utf8");
  assert.match(base, /RICE_EDITION4\.href/);
  assert.doesNotMatch(base, /blob\/main\/rice\.sel/);
  assert.doesNotMatch(readFileSync("src/pages/index.astro", "utf8"), /blob\/main\/rice\.sel/);
  assert.doesNotMatch(readFileSync("src/data/use-cases.mjs", "utf8"), /blob\/main\/rice\.sel/);
  const home = readFileSync("src/pages/index.astro", "utf8");
  assert.match(home, /edition-4/);
  assert.match(home, /RICE_EDITION4\.short/);
});

test("the 22 samples are mirrored and have gallery metadata", () => {
  assert.equal(SAMPLES.length, 22);
  const slugs = new Set();
  for (const sample of SAMPLES) {
    assert.ok(sample.slug && sample.file && sample.title && sample.feature && sample.category);
    assert.ok(!slugs.has(sample.slug), `duplicate sample slug ${sample.slug}`);
    slugs.add(sample.slug);
    const path = `src/data/samples/${sample.file}`;
    assert.ok(existsSync(path), `missing ${path}`);
    const code = readFileSync(path, "utf8");
    assert.ok(code.trim().length > 20, `${path} is empty`);
  }
  assert.ok(SAMPLES.some((sample) => sample.slug === "rice" && sample.category === "Reference"));
  assert.ok(existsSync("src/pages/examples/index.astro"));
  assert.ok(existsSync("src/pages/examples/[slug].astro"));
});

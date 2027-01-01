import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import {
  MODEL_GROUPS,
  MODEL_LIBRARY,
  MODEL_ROWS,
  PROFILE_MODELS,
  extraRootClasses,
  profileModelHref,
  registryModuleHref,
} from "../src/data/models.mjs";
import { COMPLIANCE } from "../src/data/compliance.mjs";
import { SHOWCASE } from "../src/data/showcase.mjs";
import { BENCHMARKS } from "../src/data/benchmarks.mjs";
import { DISTRIBUTION, TRUST } from "../src/data/trust.mjs";
import {
  RUNTIME_ENGINE_VERSION,
  capabilities,
  crates,
  engine,
  packages,
} from "../src/data/status.mjs";
import {
  allDocuments,
  document,
  guides,
  references,
  specifications,
  statements,
} from "../src/data/specifications.mjs";
import { FOOTER_GROUPS } from "../src/data/navigation.mjs";
import { USE_CASE_RESOURCES } from "../src/data/use-cases.mjs";

const docIds = new Set(allDocuments.map((entry) => entry.id));
const capabilityById = Object.fromEntries(capabilities.map((entry) => [entry.id, entry]));

test("the specifications catalogue carries the 37 Edition 1.0 documents", () => {
  assert.equal(allDocuments.length, 37);
  assert.equal(specifications.length, 15);
  assert.equal(references.length, 8);
  assert.equal(guides.length, 12);
  assert.equal(statements.length, 2);
  assert.deepEqual(statements.map((entry) => [entry.label, entry.id]), [["P1", "policy"], ["A1", "alignment"]]);
  assert.deepEqual(guides.map((entry) => entry.id), ["g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8", "g9", "g10", "g11", "g12"]);
  const extension12 = specifications.find((entry) => entry.id === "ext-interchange");
  assert.ok(extension12, "Extension 12 is not in the catalogue");
  assert.equal(extension12.number, "Extension 12");
  assert.equal(extension12.href, document("ext-interchange"));
  for (const doc of allDocuments) {
    assert.equal(doc.edition, "1.0", `${doc.id} edition`);
    assert.equal(doc.revdate, "2027-01-01", `${doc.id} revdate`);
    assert.equal(doc.status, "published", `${doc.id} status`);
    assert.equal(doc.formats.length, 4, `${doc.id} formats`);
  }
});

test("the R5 model library carries all 27 published models with root classes and links", () => {
  assert.equal(MODEL_GROUPS.length, 5);
  assert.equal(MODEL_ROWS.length, 27);
  assert.equal(MODEL_LIBRARY.rows, 27);
  assert.equal(MODEL_LIBRARY.moduleEntries, 31);
  assert.equal(MODEL_LIBRARY.registryEntries, 33);
  assert.equal(MODEL_LIBRARY.r5Href, document("r5"));
  const modules = new Set(MODEL_ROWS.flatMap((row) => row.modules));
  assert.equal(modules.size, 31, "distinct module entries across the 27 rows");
  for (const row of MODEL_ROWS) {
    assert.ok(row.models && row.scope, `${row.id}: model name or scope missing`);
    assert.ok(row.rootClasses.length >= 1, `${row.id}: no root classes`);
    assert.ok(row.publishedRootClasses.length >= 1, `${row.id}: no published root classes`);
    assert.ok(docIds.has(row.spec.id), `${row.id}: spec ${row.spec.id} is not a document of the series`);
    assert.equal(row.href, document(row.spec.id));
    assert.ok(row.modules.length >= 1, `${row.id}: no published modules`);
    for (const link of row.moduleLinks) {
      assert.equal(link.href, registryModuleHref(link.module));
      assert.ok(link.href.startsWith("https://github.com/selagraph/selagraph-models/tree/main/registry/"));
    }
  }
  const documentRow = MODEL_ROWS.find((row) => row.id === "document");
  assert.equal(documentRow.modules[0], "iso-standard");
  assert.equal(documentRow.aliases.Clause, "Section.Clause");
  assert.match(documentRow.notes.map((note) => note.note).join(" "), /Bibliography/);
  const units = MODEL_ROWS.find((row) => row.id === "units");
  assert.deepEqual(units.modules, ["units", "unitsml"]);
  assert.ok(extraRootClasses(units).includes("Dimension"));
  const date = MODEL_ROWS.find((row) => row.id === "date-era-han");
  assert.deepEqual(date.modules, ["date", "era", "han"]);
  for (const alias of MODEL_LIBRARY.aliasModules) {
    assert.ok(MODEL_ROWS.some((row) => row.modules.includes(alias) && row.moduleLinks.some((link) => link.module === alias && link.alias)));
  }
  assert.equal(MODEL_GROUPS.reduce((count, group) => count + group.rows.length, 0), 27);
});

test("the interchange profile models are the selm and primmel packages", () => {
  assert.deepEqual(PROFILE_MODELS.map((entry) => entry.name), ["selm", "primmel"]);
  assert.deepEqual(PROFILE_MODELS.map((entry) => entry.namespace), [
    "https://www.selagraph.org/ns/selm#",
    "urn:primmel:vocab:",
  ]);
  for (const profile of PROFILE_MODELS) {
    assert.equal(profile.spec.id, "ext-interchange");
    assert.equal(profile.library, profileModelHref(profile.name, "1.0"));
    assert.ok(profile.rootClasses.length >= 1);
  }
  assert.ok(PROFILE_MODELS[0].rootClasses.includes("ProfileBlock"));
  const selm = readFileSync("src/pages/models.astro", "utf8");
  for (const needle of ["MODEL_GROUPS", "MODEL_ROWS", "PROFILE_MODELS", "extraRootClasses", "registry/catalogue.yaml"]) {
    assert.ok(selm.includes(needle), `models.astro misses ${needle}`);
  }
});

test("the compliance kits, showcase, benchmarks and trust data are honest proposals", () => {
  assert.deepEqual(COMPLIANCE.kits.map((kit) => kit.id), ["machinery", "battery", "cra"]);
  assert.equal(COMPLIANCE.proposedCases, COMPLIANCE.kits.reduce((sum, kit) => sum + kit.proposedCases, 0));
  assert.equal(COMPLIANCE.proposedCases, 29);
  for (const kit of COMPLIANCE.kits) {
    assert.match(kit.instrument, /^Regulation \(EU\)/);
    assert.ok(kit.deadline && kit.module && kit.namespace && kit.summary);
    assert.ok(kit.links.length >= 5);
    assert.ok(kit.links.every((link) => link.href.startsWith("https://github.com/selagraph/selagraph/")));
  }
  assert.ok(COMPLIANCE.status.some((entry) => /not in the standard model registry/.test(entry.detail)));
  assert.ok(COMPLIANCE.status.some((entry) => /selagraph\/selagraph-models#11/.test(entry.detail)));
  assert.ok(COMPLIANCE.status.some((entry) => /selagraph\/testsuite#22/.test(entry.detail)));
  assert.ok(COMPLIANCE.boundaries.some((line) => /not legal advice/i.test(line)));
  assert.ok(COMPLIANCE.issues.some((issue) => issue.ref === "selagraph/selagraph#42"));

  assert.equal(SHOWCASE.artifacts.length, 3);
  assert.deepEqual(SHOWCASE.artifacts.map((entry) => entry.id), ["alignment", "rice-case-study", "measurement-protocol"]);
  assert.equal(SHOWCASE.partners.documents.length, 6);
  assert.ok(SHOWCASE.boundaries.some((line) => /No published case study, partner/.test(line)));
  assert.ok(SHOWCASE.status.some((entry) => /selagraph\/selagraph#34/.test(entry.detail)));
  assert.ok(SHOWCASE.alignment.links.some((link) => link.href === document("alignment")));
  assert.ok(SHOWCASE.partners.issues.some((issue) => issue.ref === "selagraph/selagraph#42"));

  assert.equal(BENCHMARKS.measured.length, 6);
  assert.ok(BENCHMARKS.method.threshold.includes("1.5x"));
  assert.equal(BENCHMARKS.artifacts.length, 4);
  assert.ok(BENCHMARKS.status.some((entry) => /selagraph\/selagraph-rs#184/.test(entry.detail)));
  assert.ok(BENCHMARKS.issues.some((issue) => issue.ref === "selagraph/selagraph-rs#184" && /open/.test(issue.text)));
  assert.ok(BENCHMARKS.incumbent.note.includes("--skip-metanorma"));

  assert.equal(TRUST.traceMapping.rows.length, 11);
  assert.equal(TRUST.c2paMapping.rows.length, 7);
  assert.ok(TRUST.limits.some((line) => /Key custody/.test(line)));
  assert.ok(TRUST.limits.some((line) => /Timestamps are self-reported/.test(line)));
  assert.ok(TRUST.commands.cli.some((line) => line.includes("selagraph provenance create")));
  assert.ok(TRUST.commands.cli.some((line) => line.includes("selagraph provenance verify")));
  assert.equal(TRUST.release.artifacts.length, 4);
  assert.equal(TRUST.release.channels.length, 5);
  assert.ok(TRUST.issues.some((issue) => issue.ref === "selagraph/selagraph-rs#151" && /closed/.test(issue.text)));
  assert.ok(TRUST.issues.some((issue) => issue.ref === "selagraph/selagraph-rs#184" || issue.ref === "selagraph/selagraph-rs#185"));
  assert.equal(DISTRIBUTION.channels.length, TRUST.release.channels.length);
  assert.equal(DISTRIBUTION.docsHref, TRUST.release.docsHref);
});

test("the new pages exist and carry their data", () => {
  for (const [page, needles] of [
    ["src/pages/models.astro", ["MODEL_GROUPS", "PROFILE_MODELS", "MODEL_LIBRARY"]],
    ["src/pages/compliance.astro", ["COMPLIANCE.kits", "COMPLIANCE.status", "COMPLIANCE.boundaries", "COMPLIANCE.issues"]],
    ["src/pages/showcase.astro", ["SHOWCASE.artifacts", "SHOWCASE.flagship", "SHOWCASE.partners", "SHOWCASE.boundaries"]],
    ["src/pages/benchmarks.astro", ["BENCHMARKS.measured", "BENCHMARKS.method", "BENCHMARKS.artifacts", "BENCHMARKS.status"]],
    ["src/pages/trust.astro", ["TRUST.manifest", "TRUST.commands", "TRUST.traceMapping", "TRUST.c2paMapping", "TRUST.limits", "TRUST.release"]],
  ]) {
    assert.ok(existsSync(page), `missing ${page}`);
    const source = readFileSync(page, "utf8");
    for (const needle of needles) assert.ok(source.includes(needle), `${page} misses ${needle}`);
    assert.match(source, /<Page/);
  }
});

test("the footer and use-case resources link the new pages", () => {
  const hrefs = FOOTER_GROUPS.flatMap((group) => group.links).map((link) => link.href);
  for (const route of ["/models/", "/compliance/", "/showcase/", "/benchmarks/", "/trust/"]) {
    assert.ok(hrefs.includes(route), `footer misses ${route}`);
  }
  const resourceHrefs = USE_CASE_RESOURCES.map((entry) => entry.href);
  for (const route of ["/models/", "/compliance/", "/showcase/", "/benchmarks/", "/trust/"]) {
    assert.ok(resourceHrefs.includes(route), `use-case resources miss ${route}`);
  }
});

test("runtime versions and package bindings stay accurate with the engine at 0.0.22", () => {
  assert.equal(engine.version, "0.0.22");
  assert.equal(engine.cliVersion, "0.0.22");
  assert.deepEqual(packages.map((entry) => entry.currentVersion), ["0.0.9", "0.0.10", "0.0.9"]);
  assert.deepEqual(packages.map((entry) => entry.engineVersion), ["0.0.21", "0.0.21", "0.0.21"]);
  assert.equal(RUNTIME_ENGINE_VERSION, "0.0.21");
  for (const pkg of packages) {
    assert.match(pkg.binds, /0\.0\.21/, `${pkg.id} binds copy`);
  }
  const status = readFileSync("src/pages/status.astro", "utf8");
  assert.match(status, /RUNTIME_ENGINE_VERSION/);
  assert.doesNotMatch(status, /bind engine\s+0\.0\.21/);
  const provenance = capabilityById.provenance;
  assert.ok(provenance, "no provenance capability");
  assert.equal(provenance.state, "released");
  assert.equal(provenance.since, "0.0.20");
  assert.equal(provenance.ref, "selagraph/selagraph-rs#151");
  assert.match(provenance.where, /^released/);
  assert.match(provenance.what.join(" "), /NISO TRACE/);
  assert.match(provenance.what.join(" "), /ML-DSA/);
  assert.equal(crates.find((entry) => entry.id === "cli").version, "0.0.22");
});

test("the agent surface carries the new catalogue and pages", () => {
  const emit = readFileSync("scripts/emit-agent-surface.mjs", "utf8");
  for (const needle of [
    "statements",
    "Edition 1.0",
    "MODEL_LIBRARY",
    "/models/",
    "/compliance/",
    "/showcase/",
    "/benchmarks/",
    "/trust/",
    "RUNTIME_ENGINE_VERSION",
    "provenance",
  ]) {
    assert.ok(emit.includes(needle), `emit-agent-surface.mjs misses ${needle}`);
  }
  assert.doesNotMatch(emit, /working drafts/);
  const baseline = readFileSync("scripts/network-baseline-check.mjs", "utf8");
  for (const route of ["/models/", "/compliance/", "/showcase/", "/benchmarks/", "/trust/"]) {
    assert.ok(baseline.includes(`"${route}"`), `network baseline misses ${route}`);
  }
  const check = readFileSync("scripts/site-conformance-check.mjs", "utf8");
  for (const needle of ["MODEL_ROWS", "COMPLIANCE", "SHOWCASE", "BENCHMARKS", "TRUST", "RUNTIME_ENGINE_VERSION", "GROUP_CATALOGUE"]) {
    assert.ok(check.includes(needle), `site-conformance-check.mjs misses ${needle}`);
  }
  for (const file of ["public/well-known/selagraph.json", "public/.well-known/selagraph.json"]) {
    const descriptor = JSON.parse(readFileSync(file, "utf8"));
    assert.equal(descriptor.version, "0.0.22");
    assert.equal(descriptor.cli.verbs, 31);
    assert.equal(descriptor.mcp.releasedTools, 25);
    assert.equal(descriptor.specification.documents, 37);
    assert.equal(descriptor.specification.edition, "1.0");
    assert.equal(descriptor.specification.status, "published");
    assert.equal(descriptor.links.models, "https://www.selagraph.org/models/");
    assert.equal(descriptor.links.compliance, "https://www.selagraph.org/compliance/");
    assert.equal(descriptor.links.showcase, "https://www.selagraph.org/showcase/");
    assert.equal(descriptor.links.benchmarks, "https://www.selagraph.org/benchmarks/");
    assert.equal(descriptor.links.trust, "https://www.selagraph.org/trust/");
  }
});

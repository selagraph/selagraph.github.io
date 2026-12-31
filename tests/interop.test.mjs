import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { INTEROP, INTEROP_ISSUES, INTEROP_MERGED } from "../src/data/interop.mjs";
import { capabilities, IN_PROGRESS, landing } from "../src/data/status.mjs";
import { FOOTER_GROUPS } from "../src/data/navigation.mjs";
import { USE_CASES } from "../src/data/use-cases.mjs";
import { MIGRATION } from "../src/data/comparisons.mjs";
import { LML_PROFILE_SURFACE } from "../src/data/tools.mjs";
import { learnLessons } from "../src/data/specifications.mjs";

const ISSUE_REF = /^[a-z0-9-]+\/[a-z0-9-]+#\d+$/;
const ISSUE_HREF = /^https:\/\/github\.com\//;
const byId = Object.fromEntries(capabilities.map((entry) => [entry.id, entry]));

test("the interchange contract keeps the reserved namespaces and the grammar invariance", () => {
  assert.equal(INTEROP.route, "/lml-interchange/");
  assert.equal(INTEROP.title, "LML interchange");
  assert.deepEqual(
    INTEROP.profiles.reserved.map((profile) => [profile.prefix, profile.namespace]),
    [
      ["primmel", "urn:primmel:vocab:"],
      ["selm", "https://www.selagraph.org/ns/selm#"],
    ]
  );
  const contract = INTEROP.contract.rules.map((rule) => `${rule.title} ${rule.body}`).join(" ");
  assert.match(contract, /no new LML keywords/i);
  assert.match(contract, /canonical LML model package plus a profile manifest/);
  assert.match(contract, /capability/i);
  assert.match(contract, /lossless|without dropping/i);
  assert.match(contract, /fixed-point|fixed point|C\(C\(d\)\)/);
  assert.match(contract, /delegat/i);
  assert.match(INTEROP.today.lead, /0\.0\.19/);
  assert.match(INTEROP.today.lead, /merged on main/);
  assert.match(INTEROP.today.boundary, /not ship in selagraph 0\.0\.19/);
  assert.match(INTEROP.today.boundary, /485-case suite/);
  assert.match(INTEROP.conformance.proved.body, /508 of 508/);
  assert.match(INTEROP.conformance.proved.body, /16 documents/);
  assert.match(INTEROP.conformance.proved.body, /23 canonical LML interchange cases/);
  assert.match(INTEROP.conformance.proved.body, /485-case suite/);
  assert.match(INTEROP.conformance.gaps, /primmel\/primmel-ts#327/);
  assert.match(INTEROP.conformance.gaps, /not yet in a release/);
});

test("the interchange page lists the merged pull requests that landed the proof", () => {
  assert.deepEqual(
    INTEROP_MERGED.map((entry) => entry.ref),
    [
      "selagraph/selagraph-rs#166",
      "selagraph/selagraph-rs#167",
      "selagraph/testsuite#18",
      "selagraph/selagraph-models#6",
      "selagraph/docs#64",
      "selagraph/selagraph-rs#160",
    ]
  );
  for (const entry of INTEROP_MERGED) {
    assert.match(entry.href, /^https:\/\/github\.com\/selagraph\/.+pull\/\d+$/);
    assert.ok(entry.title && entry.title.length > 10);
  }
  const harness = readFileSync("src/pages/lml-interchange.astro", "utf8");
  assert.match(harness, /INTEROP\.merged/);
});

test("the interchange issue map names every program issue with a resolvable link", () => {
  const refs = new Set(INTEROP_ISSUES.map((issue) => issue.ref));
  for (const required of [
    "selagraph/selagraph#38",
    "selagraph/selagraph-rs#161",
    "selagraph/selagraph-rs#162",
    "selagraph/selagraph-rs#163",
    "selagraph/selagraph-rs#164",
    "selagraph/selagraph-rs#165",
    "selagraph/docs#63",
    "selagraph/testsuite#17",
    "selagraph/selagraph-models#5",
    "primmel/spec#108",
    "primmel/spec#107",
    "primmel/primmel-ts#324",
    "primmel/primmel-ts#325",
    "primmel/primmel-ts#326",
    "primmel/primmel-ts#327",
    "primmel/primmel-smart-docs#19",
    "primmel/editor#97",
    "lutaml/docs#27",
    "lutaml/lutaml#2111",
    "lutaml/lutaml-rs#205",
  ]) {
    assert.ok(refs.has(required), `the interchange issue map misses ${required}`);
  }
  for (const issue of INTEROP_ISSUES) {
    assert.match(issue.ref, ISSUE_REF);
    assert.match(issue.href, ISSUE_HREF);
    assert.ok(issue.href.endsWith(issue.ref.split("#")[1]), `${issue.ref} href points at another issue`);
    assert.ok(issue.title && issue.title.length > 10, `${issue.ref} has no title`);
  }
});

test("status.mjs records canonical LML interchange as in progress, not shipped", () => {
  const capability = byId["lml-interchange"];
  assert.ok(capability, "no lml-interchange capability");
  assert.equal(capability.state, IN_PROGRESS);
  assert.equal(capability.ref, "selagraph/selagraph#38");
  assert.equal(capability.href, "https://github.com/selagraph/selagraph/issues/38");
  assert.match(capability.where, /^[a-z]/);
  assert.match(capability.where, /implemented on main/);
  assert.match(capability.where, /0\.0\.19/);
  assert.ok(capability.notYet && capability.notYetClause);
  assert.doesNotMatch(`${capability.where} ${capability.notYet} ${capability.what.join(" ")}`, /^released/);
  assert.ok(capability.what.join(" ").includes("23 canonical LML interchange cases"));
  assert.ok(capability.what.join(" ").includes("508-case suite"));
  assert.ok(capability.what.join(" ").includes("registry/selm/1.0/"));
  assert.ok(landing.includes(capability));
  assert.doesNotThrow(() => new RegExp(capability.mention, "i"));
});

test("the interchange copy never claims a shipped interchange profile", () => {
  const pages = [
    "src/data/interop.mjs",
    "src/data/status.mjs",
    "src/data/use-cases.mjs",
    "src/data/tools.mjs",
    "src/data/comparisons.mjs",
    "src/pages/lml-interchange.astro",
    "src/pages/tools.astro",
    "src/pages/migrate.astro",
    "src/pages/compare/index.astro",
    "src/pages/learn.astro",
    "src/pages/index.astro",
  ];
  const pending = /\bLML\b[^.]{0,32}(?:is in progress|is unreleased|is not released|is not yet released|is still pending|does not exist yet)/i;
  const shipped = /canonical LML interchange[^.]{0,32}(?:is released|is shipped|has shipped|is available|ships today)/i;
  for (const path of pages) {
    const raw = readFileSync(path, "utf8");
    assert.doesNotMatch(raw, pending, `${path}: claims an LML state the status data does not have`);
    assert.doesNotMatch(raw, shipped, `${path}: claims the interchange program is shipped`);
  }
});

test("tools, use cases, migration, navigation and learn carry the interchange links", () => {
  assert.equal(LML_PROFILE_SURFACE.status, IN_PROGRESS);
  assert.ok(LML_PROFILE_SURFACE.rows.length >= 5);
  const surfaces = LML_PROFILE_SURFACE.rows.map((row) => row.surface).join(" | ");
  for (const needle of ["CLI verbs", "C ABI and wasm", "MCP server", "Runtime SDKs", "Evaluator adapter", "Profile manifests"]) {
    assert.ok(surfaces.includes(needle), `tools interchange surface misses ${needle}`);
  }
  for (const row of LML_PROFILE_SURFACE.rows) {
    assert.match(row.ref, ISSUE_REF);
    assert.match(row.href, ISSUE_HREF);
    assert.ok(row.today && row.planned);
  }
  assert.ok(LML_PROFILE_SURFACE.negotiation.some((item) => /manifest/i.test(item)));
  assert.ok(LML_PROFILE_SURFACE.negotiation.some((item) => /verdict/i.test(item)));
  assert.ok(LML_PROFILE_SURFACE.links.some((link) => link.href === "/lml-interchange/"));

  const standards = USE_CASES.find((entry) => entry.slug === "standards-as-code");
  assert.ok(standards.embedding, "the standards use case has no Primmel embedding block");
  assert.equal(standards.embedding.title, "Embedding Primmel models");
  assert.match(standards.embedding.body, /Primmel/);
  assert.match(standards.embedding.body, /canonical LML/i);
  assert.match(standards.embedding.points.join(" "), /in progress/);
  assert.match(standards.embedding.body, /urn:primmel:vocab:/);
  assert.ok(standards.embedding.links.some((link) => link.href === "https://github.com/selagraph/selagraph/issues/38"));
  assert.ok(standards.issues.some((issue) => issue.ref === "selagraph/selagraph#38"));
  assert.ok(standards.issues.some((issue) => issue.ref === "primmel/spec#108"));
  assert.ok(standards.next.some((item) => item.href === "/lml-interchange/"));

  assert.ok(MIGRATION.interchange, "the migration guide has no interchange block");
  assert.equal(MIGRATION.interchange.heading, "Canonical LML interchange");
  assert.match(MIGRATION.interchange.body, /in progress/);
  for (const ref of ["selagraph/selagraph#38", "lutaml/docs#27", "primmel/spec#108"]) {
    assert.ok(MIGRATION.interchange.issues.some((issue) => issue.ref === ref), `migration misses ${ref}`);
  }
  assert.ok(MIGRATION.links.some((link) => link.href === "/lml-interchange/"));

  const footerLink = FOOTER_GROUPS.flatMap((group) => group.links).find(
    (link) => link.href === "/lml-interchange/"
  );
  assert.equal(footerLink?.label, "LML interchange");

  const models = learnLessons.find((lesson) => lesson.id === "models");
  assert.ok(models.links.some((link) => link.href === "/lml-interchange/"));
});

test("the interchange page and descriptors are present in the sources", () => {
  const page = readFileSync("src/pages/lml-interchange.astro", "utf8");
  for (const needle of [
    "INTEROP.contract.heading",
    "INTEROP.profiles.heading",
    "INTEROP.profiles.reserved",
    "INTEROP.exchange.heading",
    "INTEROP.today.heading",
    "INTEROP.program.heading",
    "INTEROP.program.groups",
    "INTEROP.execution.heading",
    "INTEROP.conformance.heading",
    "INTEROP.references",
    "StatusStrip",
  ]) {
    assert.ok(page.includes(needle), `lml-interchange.astro misses ${needle}`);
  }
  for (const file of ["public/well-known/selagraph.json", "public/.well-known/selagraph.json"]) {
    const descriptor = JSON.parse(readFileSync(file, "utf8"));
    assert.equal(descriptor.interchange?.status, IN_PROGRESS, `${file}: interchange status`);
    assert.equal(descriptor.links?.interchange, "https://www.selagraph.org/lml-interchange/");
    assert.equal(descriptor.interchange?.profiles?.selm, "https://www.selagraph.org/ns/selm#");
    assert.equal(descriptor.interchange?.profiles?.primmel, "urn:primmel:vocab:");
    assert.equal(descriptor.conformance?.cases, 508, `${file}: conformance cases`);
    assert.equal(descriptor.conformance?.documents, 16, `${file}: conformance documents`);
    assert.equal(descriptor.conformance?.interchangeCases, 23, `${file}: interchange cases`);
    assert.equal(descriptor.conformance?.released?.cases, 485, `${file}: released conformance cases`);
    assert.equal(descriptor.interchange?.interchangeCases, 23, `${file}: interchange document cases`);
    assert.match(descriptor.interchange?.state ?? "", /implemented on main/);
    assert.ok(descriptor.interchange?.profileModels?.selm, `${file}: selm profile model`);
    assert.ok(descriptor.interchange?.profileModels?.primmel, `${file}: primmel profile model`);
  }
  const baseline = readFileSync("scripts/network-baseline-check.mjs", "utf8");
  assert.match(baseline, /"\/lml-interchange\/"/, "the network baseline does not require /lml-interchange/");
});

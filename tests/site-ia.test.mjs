import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  FOOTER_GROUPS,
  GET_STARTED,
  PRIMARY_NAV,
} from "../src/data/navigation.mjs";
import {
  COMPARISONS,
  CONVERT_SURFACES,
  DIMENSIONS,
  MIGRATION,
  ROUND_TRIP_CLASSES,
  SELAGRAPH_POSITION,
} from "../src/data/comparisons.mjs";
import {
  CLI_GROUPS,
  CLI_VERBS,
  DISCOVERY,
  EDITOR_SUPPORT,
  FFI_EXPORTS,
  MCP_CONFIG,
  MCP_NOTES,
  MCP_PROMPTS,
  MCP_PROTOCOL,
  MCP_RESOURCES,
  MCP_TOOLS,
  RUNTIME_SDKS,
  WASM_BUILDS,
} from "../src/data/tools.mjs";
import {
  HELLO_WORLD,
  INSTALL_TABS,
  QUICKSTARTS,
  START_PATHS,
} from "../src/data/start.mjs";
import { USE_CASES } from "../src/data/use-cases.mjs";
import {
  capabilities,
  crates,
  engine,
  packages,
} from "../src/data/status.mjs";
import { loadEngine } from "../src/lib/selagraph-wasm.mjs";
import { SAMPLES } from "../src/data/samples.mjs";

const SEMVER = /^\d+\.\d+\.\d+$/;
const WASM_PATH = "public/wasm/selagraph.wasm";

// --- navigation -------------------------------------------------------------

test("primary navigation names the site's information architecture", () => {
  assert.deepEqual(
    PRIMARY_NAV.map((entry) => entry.label),
    ["Docs", "Use cases", "Playground", "Tools", "Compare", "Status", "Community", "News"]
  );
  assert.equal(GET_STARTED.label, "Get started");
  assert.equal(GET_STARTED.href, "/start/");
  const modelGraph = FOOTER_GROUPS.flatMap((group) => group.links).find(
    (link) => link.href === "/model-graph/"
  );
  assert.equal(modelGraph.label, "The model graph", "the /modes label/title mismatch is fixed");
  const allLinks = [
    ...PRIMARY_NAV,
    GET_STARTED,
    ...FOOTER_GROUPS.flatMap((group) => group.links),
  ];
  assert.ok(allLinks.every((link) => !/^\/modes\/?$/.test(link.href)), "no link points at /modes");
});

test("every internal navigation and footer link resolves to a known route", () => {
  const routes = new Set([
    "/",
    "/syntax/",
    "/syntax/modules/",
    "/syntax/typed-sections/",
    "/syntax/metadata/",
    "/syntax/terms/",
    "/syntax/references/",
    "/syntax/review/",
    "/model-graph/",
    "/model-authoring/",
    "/lml-interchange/",
    "/interpretive/",
    "/playground/",
    "/grammar/",
    "/specifications/",
    "/model/",
    "/why/",
    "/about/",
    "/status/",
    "/blog/",
    "/privacy/",
    "/terms/",
    "/start/",
    "/learn/",
    "/examples/",
    "/conformance/",
    "/roadmap/",
    "/search/",
    "/use-cases/",
    "/compare/",
    "/migrate/",
    "/tools/",
    "/models/",
    "/compliance/",
    "/showcase/",
    "/benchmarks/",
    "/trust/",
    "/ja/",
    "/fr/",
    ...QUICKSTARTS.map((entry) => entry.route),
    ...SAMPLES.map((entry) => `/examples/${entry.slug}/`),
    ...USE_CASES.map((entry) => entry.route),
    ...COMPARISONS.map((entry) => entry.route),
  ]);
  const links = [
    ...PRIMARY_NAV.filter((entry) => !entry.external),
    GET_STARTED,
    ...FOOTER_GROUPS.flatMap((group) => group.links),
  ].filter((entry) => entry.href.startsWith("/"));
  for (const link of links) {
    const path = link.href.split("#")[0];
    assert.ok(routes.has(path), `navigation link ${link.href} has no known route`);
  }
});

test("the footer is grouped columns whose labels are page titles", () => {
  assert.ok(FOOTER_GROUPS.length >= 4, `only ${FOOTER_GROUPS.length} footer columns`);
  for (const group of FOOTER_GROUPS) {
    assert.ok(group.id && group.label, "a footer column needs an id and label");
    assert.ok(group.links.length >= 5, `${group.id} has ${group.links.length} links`);
    for (const link of group.links) {
      assert.ok(link.href && link.label, `${group.id} has an unnamed link`);
    }
  }
  const modelGraphPage = readFileSync("src/pages/model-graph.astro", "utf8");
  assert.match(modelGraphPage, /title="The model graph"/);
});

test("the layout carries an accessible mobile navigation disclosure", () => {
  const layout = readFileSync("src/layouts/Base.astro", "utf8");
  assert.match(layout, /aria-label="Primary navigation"/);
  assert.match(layout, /id="mobile-nav-toggle"/);
  assert.match(layout, /aria-expanded="false"/);
  assert.match(layout, /aria-controls="mobile-nav-menu"/);
  assert.match(layout, /id="mobile-nav-menu"/);
  assert.match(layout, /e\.key === "Escape"/);
  assert.match(layout, /data-copy-button/);
  assert.match(layout, /aria-live="polite"/);
  assert.match(layout, /FOOTER_GROUPS/);
});

// --- use cases --------------------------------------------------------------

test("the five use cases exist at their routes, with their card titles", () => {
  assert.deepEqual(
    USE_CASES.map((entry) => entry.slug),
    ["standards-as-code", "regulated-publishing", "domain-models", "security", "agents"]
  );
  assert.deepEqual(
    USE_CASES.map((entry) => entry.cardTitle),
    [
      "Standards as code",
      "Regulated documentation",
      "Domain models & knowledge graphs",
      "Security & provenance",
      "Agent-ready docs",
    ]
  );
  for (const useCase of USE_CASES) {
    assert.equal(useCase.route, `/use-cases/${useCase.slug}/`);
    assert.ok(useCase.audience && useCase.lede && useCase.summary);
  }
});

test("every use case follows problem, example, today, proof, next step", () => {
  for (const useCase of USE_CASES) {
    assert.ok(useCase.problem.length > 100, `${useCase.id}: problem is too thin`);
    assert.ok(useCase.problemPoints.length >= 3, `${useCase.id}: fewer than 3 problem points`);
    assert.ok(useCase.example.code.includes("type:") || useCase.example.code.includes("use "), `${useCase.id}: example is not Selagraph`);
    assert.ok(useCase.example.note.length > 20, `${useCase.id}: example has no note`);
    assert.ok(useCase.today.points.length >= 4, `${useCase.id}: fewer than 4 engine points`);
    assert.ok(useCase.today.boundary.length > 20, `${useCase.id}: no not-built boundary`);
    assert.ok(useCase.metrics.length >= 3, `${useCase.id}: fewer than 3 metrics`);
    for (const metric of useCase.metrics) {
      assert.ok(metric.value && metric.label, `${useCase.id}: metric without value/label`);
      assert.match(metric.href, /^(https:\/\/|\/)/, `${useCase.id}: metric href must be a URL or site path`);
    }
    assert.ok(useCase.next.length >= 2, `${useCase.id}: fewer than 2 next steps`);
    assert.ok(useCase.issues.length >= 1, `${useCase.id}: no issue links`);
    for (const issue of useCase.issues) {
      assert.match(issue.ref, /^[a-z0-9-]+\/[a-z0-9-]+#\d+$/, `${useCase.id}: bad issue ref ${issue.ref}`);
      assert.match(issue.href, /^https:\/\/github\.com\//, `${useCase.id}: issue link is not GitHub`);
    }
  }
});

test("use-case claims stay inside what status.mjs records for the current release", () => {
  const raw = readFileSync("src/data/use-cases.mjs", "utf8");
  assert.match(raw, /686 \/ 686/);
  assert.match(raw, /686 \/ 686 in released 0\.0\.22/);
  assert.match(raw, /pure-Rust/);
  assert.doesNotMatch(raw, /classifies and validates only/);
  assert.doesNotMatch(raw, /reports SG-Security-010 for cryptographic/);
  for (const useCase of USE_CASES) {
    assert.ok(useCase.today.lead.includes("0.0.20") || useCase.today.points.join(" ").includes("0.0.20"), `${useCase.id}: does not name the released version`);
  }
  const security = capabilities.find((entry) => entry.id === "security");
  assert.match(security.what.join(" "), /pure-Rust authenticated encryption/);
  assert.match(security.what.join(" "), /no cryptographic <code>SG-Security-010<\/code> stubs/);
  assert.doesNotMatch(security.what.join(" "), /classifies and validates only/);
});

// --- comparisons and migration ---------------------------------------------

test("every comparison covers all eight dimensions for both sides", () => {
  assert.deepEqual(
    DIMENSIONS.map((dimension) => dimension.label),
    [
      "Semantics",
      "Vocabulary authoring",
      "Validation and assertions",
      "Projections",
      "Diff and merge",
      "Model as data",
      "Licenses",
      "Maturity",
    ]
  );
  assert.deepEqual(
    COMPARISONS.map((entry) => entry.slug),
    ["asciidoc", "markdown", "docbook-dita", "rst-latex"]
  );
  for (const comparison of COMPARISONS) {
    assert.equal(comparison.route, `/compare/${comparison.slug}/`);
    assert.ok(comparison.summary.length > 40);
    for (const dimension of DIMENSIONS) {
      assert.ok(SELAGRAPH_POSITION[dimension.id], `Selagraph has no ${dimension.id} cell`);
      assert.ok(
        comparison.incumbent[dimension.id]?.length > 10,
        `${comparison.id}: no incumbent cell for ${dimension.id}`
      );
    }
    assert.ok(comparison.whenToChoose.selagraph.length >= 2);
    assert.ok(comparison.whenToChoose.incumbent.length >= 2);
    assert.ok(comparison.migration.includes("selagraph convert"));
    assert.match(comparison.missing.ref, /^[a-z0-9-]+\/[a-z0-9-]+#\d+$/);
    assert.match(comparison.missing.href, /^https:\/\/github\.com\//);
    assert.ok(comparison.links.length >= 2);
  }
});

test("licence and maturity claims name their sources honestly", () => {
  const asciidoc = COMPARISONS.find((entry) => entry.id === "asciidoc");
  assert.match(asciidoc.incumbent.license, /MIT/);
  assert.match(asciidoc.incumbent.license, /MPL-2\.0/);
  const markdown = COMPARISONS.find((entry) => entry.id === "markdown");
  assert.match(markdown.incumbent.license, /CommonMark/);
  const docbook = COMPARISONS.find((entry) => entry.id === "docbook-dita");
  assert.match(docbook.incumbent.license, /OASIS/);
  assert.match(docbook.incumbent.maturity, /DITA 1\.3/);
  const rst = COMPARISONS.find((entry) => entry.id === "rst-latex");
  assert.match(rst.incumbent.license, /LPPL/);
  assert.match(SELAGRAPH_POSITION.license, /MIT/);
  assert.match(SELAGRAPH_POSITION.maturity, /0\.0\.22/);
  assert.match(SELAGRAPH_POSITION.maturity, /686 of 686/);
  assert.match(SELAGRAPH_POSITION.maturity, /released 0\.0\.22/);
  assert.match(SELAGRAPH_POSITION.maturity, /Edition 1\.0/);
  assert.match(SELAGRAPH_POSITION.maturity, /27 models in the R5/);
  assert.doesNotMatch(SELAGRAPH_POSITION.maturity, /working-draft/);
});

test("the migration guide lifts G1/R2 and the convert surfaces", () => {
  assert.deepEqual(
    CONVERT_SURFACES.map((entry) => entry.id),
    ["asciidoc", "markdown", "pandoc-json"]
  );
  assert.ok(CONVERT_SURFACES[0].aliases.includes("adoc"));
  assert.ok(CONVERT_SURFACES[1].aliases.includes("md"));
  assert.ok(CONVERT_SURFACES[2].aliases.includes("pandoc"));
  assert.ok(MIGRATION.steps.length >= 5);
  assert.ok(MIGRATION.checklist.length >= 5);
  assert.ok(MIGRATION.commands.some((command) => command.includes("--from asciidoc")));
  assert.ok(MIGRATION.commands.some((command) => command.includes("--from markdown")));
  assert.ok(MIGRATION.commands.some((command) => command.includes("--from pandoc-json")));
  assert.ok(MIGRATION.commands.some((command) => command.includes("--round-trip")));
  assert.ok(MIGRATION.missing.issues.some((issue) => issue.ref === "selagraph/selagraph-rs#149"));
  assert.equal(ROUND_TRIP_CLASSES.length, 5);
  assert.deepEqual(
    [...new Set(ROUND_TRIP_CLASSES.map((row) => row.className))].sort(),
    ["lossless", "lossy", "normalized"]
  );
});

// --- tools ------------------------------------------------------------------

test("the CLI inventory is the 31 verbs of selagraph-cli 0.0.22", () => {
  assert.equal(CLI_VERBS.length, 31);
  const verbs = CLI_VERBS.map((entry) => entry.verb);
  assert.equal(new Set(verbs).size, verbs.length, "a CLI verb is listed twice");
  for (const required of [
    "parse", "check", "fmt", "evaluate", "materialize", "project", "render", "convert",
    "diff", "merge", "review", "protect", "verify-chain", "matrix", "round-trip",
    "lock", "test", "lsp", "mcp", "repl", "explain", "new", "completions",
    "import", "export", "profile", "evaluator", "a11y", "l10n", "provenance", "registry",
  ]) {
    assert.ok(verbs.includes(required), `CLI inventory misses ${required}`);
  }
  assert.equal(CLI_GROUPS.length, 8);
  assert.ok(CLI_VERBS.every((entry) => entry.usage && entry.what));
});

test("the merged MCP server lists its 25 tools, resources, prompts, config and security notes", () => {
  assert.equal(MCP_TOOLS.length, 25);
  assert.deepEqual(
    MCP_TOOLS.map((tool) => tool.name),
    [
      "selagraph_parse",
      "selagraph_check",
      "selagraph_fmt",
      "selagraph_diff",
      "selagraph_merge",
      "selagraph_review",
      "selagraph_evaluate",
      "selagraph_materialize",
      "selagraph_project",
      "selagraph_render",
      "selagraph_convert",
      "selagraph_matrix",
      "selagraph_round_trip",
      "selagraph_lock",
      "selagraph_registry",
      "selagraph_test",
      "selagraph_protect",
      "selagraph_verify_chain",
      "selagraph_describe",
      "selagraph_types",
      "selagraph_import_lml",
      "selagraph_export_lml",
      "selagraph_profile_info",
      "selagraph_profile_validate",
      "selagraph_evaluator_check",
    ]
  );
  assert.equal(MCP_PROTOCOL.protocolVersion, "2025-11-25");
  assert.deepEqual(MCP_PROTOCOL.versions, ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]);
  assert.ok(MCP_PROTOCOL.methods.includes("resources/read"));
  assert.ok(MCP_PROTOCOL.methods.includes("prompts/get"));
  assert.ok(MCP_RESOURCES.some((item) => item.includes("selagraph://profiles")));
  assert.deepEqual(MCP_PROMPTS, ["validate", "fix", "project", "convert", "protect", "review"]);
  assert.equal(MCP_CONFIG.mcpServers.selagraph.command, "selagraph");
  assert.deepEqual(MCP_CONFIG.mcpServers.selagraph.args, ["mcp"]);
  assert.ok(MCP_NOTES.some((note) => note.includes("local stdio process")));
  assert.ok(MCP_NOTES.some((note) => note.includes("threat model")));
});

test("runtime SDKs match the packages in status.mjs", () => {
  assert.deepEqual(
    RUNTIME_SDKS.map((sdk) => sdk.id),
    ["python", "ruby", "typescript"]
  );
  for (const sdk of RUNTIME_SDKS) {
    const pkg = packages.find((entry) => entry.id === sdk.id);
    assert.ok(pkg, `no package for ${sdk.id}`);
    assert.equal(sdk.version, pkg.currentVersion);
    assert.equal(sdk.install, pkg.install);
    assert.equal(sdk.href, pkg.href);
    assert.equal(sdk.binds, pkg.binds);
    assert.match(sdk.quickstart, /^\/start\//);
  }
});

test("the C ABI, wasm and editor surface are recorded accurately", () => {
  const names = FFI_EXPORTS.map((entry) => entry.name);
  for (const required of [
    "selagraph_version", "selagraph_parse", "selagraph_parse_json", "selagraph_check",
    "selagraph_diagnostics", "selagraph_evaluate", "selagraph_project", "selagraph_materialize",
    "selagraph_matrix", "selagraph_round_trip", "selagraph_describe", "selagraph_types",
    "selagraph_fmt", "selagraph_test", "selagraph_test_files", "selagraph_install_files",
  ]) {
    assert.ok(names.includes(required), `FFI export list misses ${required}`);
  }
  assert.ok(WASM_BUILDS.some((build) => build.name === "selagraph.wasm" && build.path === engine.wasmPath));
  assert.ok(WASM_BUILDS.some((build) => build.name === "selagraph-cli.wasm"));
  const lsp = EDITOR_SUPPORT.find((entry) => entry.id === "lsp");
  assert.equal(lsp.status, "released");
  for (const id of ["tree-sitter", "vscode"]) {
    const entry = EDITOR_SUPPORT.find((item) => item.id === id);
    assert.equal(entry.status, "in progress");
    assert.match(entry.detail, /source-available/);
  }
});

test("the machine-readable descriptors agree with status.mjs and tools.mjs", () => {
  const descriptor = JSON.parse(readFileSync("public/well-known/selagraph.json", "utf8"));
  assert.equal(descriptor.version, engine.version);
  assert.equal(descriptor.license, engine.license);
  assert.equal(descriptor.conformance.cases, 686);
  assert.equal(descriptor.conformance.passed, 686);
  assert.equal(descriptor.conformance.documents, 16);
  assert.equal(descriptor.conformance.interchangeCases, 23);
  assert.equal(descriptor.conformance.released.version, "0.0.22");
  assert.equal(descriptor.conformance.released.cases, 686);
  assert.equal(descriptor.conformance.released.passed, 686);
  assert.deepEqual(descriptor.conformance.released.classes, {
    reader: 25,
    evaluator: 54,
    validator: 131,
    projector: 197,
    engine: 686,
  });
  assert.equal(descriptor.specification.status, "published");
  assert.equal(descriptor.specification.edition, "1.0");
  assert.equal(descriptor.specification.revdate, "2027-01-01");
  assert.equal(descriptor.specification.documents, 36);
  for (const key of ["models", "compliance", "showcase", "benchmarks", "trust"]) {
    assert.ok(descriptor.links[key], `descriptor links miss ${key}`);
  }
  assert.equal(descriptor.cli.verbs, 31);
  assert.deepEqual(descriptor.cli.verbList, CLI_VERBS.map((entry) => entry.verb));
  assert.deepEqual(descriptor.mcp.tools, MCP_TOOLS.map((entry) => entry.name));
  assert.equal(descriptor.mcp.protocolVersion, MCP_PROTOCOL.protocolVersion);
  assert.equal(descriptor.wasm.sha256, engine.wasmSha256);
  for (const pkg of packages) {
    const entry = descriptor.packages.find((candidate) => candidate.registry === pkg.registry);
    assert.ok(entry, `descriptor misses ${pkg.registry}`);
    assert.equal(entry.version, pkg.currentVersion);
    assert.equal(entry.install, pkg.install);
  }
  for (const crate of crates) {
    const entry = descriptor.crates.find((candidate) => candidate.name === crate.name);
    assert.ok(entry, `descriptor misses crate ${crate.name}`);
    assert.equal(entry.version, crate.version);
  }
  const server = JSON.parse(readFileSync("public/server.json", "utf8"));
  assert.equal(server.version, engine.version);
  assert.equal(server.command, "selagraph");
  assert.deepEqual(server.args, ["mcp"]);
  assert.equal(server.protocolVersion, MCP_PROTOCOL.protocolVersion);
  assert.deepEqual(server.tools, MCP_TOOLS.map((entry) => entry.name));
  assert.equal(server.install.cargo, crates.find((entry) => entry.id === "cli").install);
  assert.ok(DISCOVERY.some((entry) => entry.href === "/well-known/selagraph.json"));
  assert.ok(DISCOVERY.some((entry) => entry.href === "/server.json"));
});

// --- start ------------------------------------------------------------------

test("install tabs offer cargo, pip, gem and npm with status.mjs commands", () => {
  assert.deepEqual(INSTALL_TABS.map((tab) => tab.id), ["cargo", "pip", "gem", "npm"]);
  const commands = INSTALL_TABS.flatMap((tab) => tab.commands.map((entry) => entry.command));
  assert.ok(commands.includes(crates.find((entry) => entry.id === "cli").install));
  assert.ok(commands.includes(crates.find((entry) => entry.id === "engine").install));
  for (const pkg of packages) {
    assert.ok(commands.includes(pkg.install), `install tabs miss ${pkg.install}`);
  }
  const tabById = Object.fromEntries(INSTALL_TABS.map((tab) => [tab.id, tab]));
  assert.equal(tabById.cargo.version, engine.cliVersion);
  assert.equal(tabById.pip.version, packages.find((entry) => entry.id === "python").currentVersion);
  assert.equal(tabById.gem.version, packages.find((entry) => entry.id === "ruby").currentVersion);
  assert.equal(tabById.npm.version, packages.find((entry) => entry.id === "typescript").currentVersion);
  assert.equal(INSTALL_TABS.length, 4);
});

test("the start hub has its four paths and five quickstarts", () => {
  assert.deepEqual(
    START_PATHS.map((path) => path.title),
    [
      "Write a document",
      "Author a model",
      "Migrate from AsciiDoc, Markdown or DITA",
      "Build a tool",
    ]
  );
  assert.deepEqual(
    QUICKSTARTS.map((entry) => entry.slug),
    ["cli", "python", "ruby", "typescript", "c-abi-wasm"]
  );
  for (const runtime of QUICKSTARTS) {
    assert.equal(runtime.route, `/start/${runtime.slug}/`);
    assert.match(runtime.version, SEMVER);
    assert.ok(runtime.install.length >= 1);
    assert.ok(runtime.steps.length >= 3);
    assert.ok(runtime.links.length >= 2);
  }
  const cli = QUICKSTARTS.find((entry) => entry.id === "cli");
  assert.deepEqual(cli.install, [crates.find((entry) => entry.id === "cli").install]);
  assert.equal(cli.version, engine.cliVersion);
  for (const id of ["python", "ruby", "typescript"]) {
    const runtime = QUICKSTARTS.find((entry) => entry.id === id);
    const pkg = packages.find((entry) => entry.id === id);
    assert.deepEqual(runtime.install, [pkg.install]);
    assert.equal(runtime.version, pkg.currentVersion);
    assert.equal(runtime.href, pkg.href);
  }
  const abi = QUICKSTARTS.find((entry) => entry.id === "c-abi-wasm");
  assert.equal(abi.version, engine.version);
  assert.ok(abi.snippet.includes(engine.wasmHref));
});

test("the install tabs component has accessible tabs and keyboard handling", () => {
  const component = readFileSync("src/components/InstallTabs.astro", "utf8");
  assert.match(component, /role="tablist"/);
  assert.match(component, /role="tab"/);
  assert.match(component, /role="tabpanel"/);
  assert.match(component, /aria-selected/);
  assert.match(component, /aria-controls=/);
  assert.match(component, /aria-labelledby=/);
  assert.match(component, /ArrowRight/);
  assert.match(component, /ArrowLeft/);
  assert.match(component, /Home/);
  assert.match(component, /End/);
});

test("the five-minute hello world is checked, evaluated and projected by the pinned engine", async () => {
  const wasm = await loadEngine(readFileSync(WASM_PATH));
  assert.equal(wasm.version(), engine.version);

  const checked = wasm.check(HELLO_WORLD.document);
  assert.equal(checked.ok, true, JSON.stringify(checked.diagnostics));
  assert.deepEqual(checked.diagnostics, []);

  const evaluated = wasm.evaluate(HELLO_WORLD.document);
  assert.equal(evaluated.ok, true);
  const clause = evaluated.graph.content[0];
  assert.equal(clause.type, "iso-standard.section.clause");
  assert.equal(clause.slots.title, "A notebook-style document");
  assert.ok(clause.content.includes("The limit is 15 %."), "the interpolation is resolved");
  const note = clause.content.find((node) => node && node.type === "note");
  assert.ok(note, "the typed note is a node of the clause");
  assert.deepEqual(note.content, ["The moisture limit is 15 %."]);

  const json = JSON.parse(wasm.project(HELLO_WORLD.document, "json").output);
  assert.equal(json.type, "document");
  const html = wasm.project(HELLO_WORLD.document, "html").output;
  assert.match(html, /<section data-type="iso-standard\.section\.clause" lang="en">/);
  assert.match(html, /<h1 lang="en">A notebook-style document<\/h1>/);
  assert.match(html, /<p lang="en">Prose, declarations and derived output live in one document\.<\/p>/);

  assert.ok(HELLO_WORLD.commands.some((entry) => entry.command === "selagraph check hello.sel"));
  assert.ok(HELLO_WORLD.commands.some((entry) => entry.command.includes("--target html")));
  assert.ok(HELLO_WORLD.expectedEvaluate.includes('"The limit is 15 %."'));
  assert.ok(HELLO_WORLD.expectedHtml.includes("<h1 lang=\"en\">A notebook-style document</h1>"));
});

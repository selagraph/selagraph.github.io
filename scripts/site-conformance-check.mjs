#!/usr/bin/env node
// site-conformance-check.mjs — checks the BUILT site, not the sources.
//
// The failure mode this exists to catch is a page that renders empty: Astro
// builds successfully, the route exists, the file is served with a 200, and
// there is nothing in it. So every check below runs against `dist/` HTML and
// asserts on content an empty page cannot have.
//
// Usage:
//   node scripts/site-conformance-check.mjs [--site-dir dist]
//
// Exit code is 0 when every check passes, 1 when any check fails, and 2 on a
// usage or setup error, so it can gate CI directly. Node built-ins only.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, extname } from "node:path";
import { parseArgs } from "node:util";

import { excerpts } from "../src/data/excerpts.mjs";
import { grammarExcerpts } from "../src/data/grammar-excerpts.mjs";
import { design } from "../src/data/design.mjs";
import { brand } from "../src/data/brand.mjs";
import { capabilities, crates, engine, IN_PROGRESS, landing, packages, RELEASED, RUNTIME_ENGINE_VERSION, STATES } from "../src/data/status.mjs";
import { FOOTER_GROUPS, GET_STARTED, PRIMARY_NAV } from "../src/data/navigation.mjs";
import { USE_CASES } from "../src/data/use-cases.mjs";
import {
  COMPARISONS,
  CONVERT_SURFACES,
  DIMENSIONS,
  MIGRATION,
  ROUND_TRIP_CLASSES,
  SELAGRAPH_POSITION,
} from "../src/data/comparisons.mjs";
import {
  CLI_VERBS,
  DISCOVERY,
  FFI_EXPORTS,
  LML_PROFILE_SURFACE,
  MCP_CONFIG,
  MCP_NOTES,
  MCP_PROMPTS,
  MCP_PROTOCOL,
  MCP_RELEASED,
  MCP_RESOURCES,
  MCP_TOOLS,
  RUNTIME_SDKS,
} from "../src/data/tools.mjs";
import { INTEROP, INTEROP_ISSUES, INTEROP_MERGED } from "../src/data/interop.mjs";
import { HELLO_WORLD, INSTALL_TABS, QUICKSTARTS, START_PATHS } from "../src/data/start.mjs";
import {
  DOCS,
  SERIES_EDITION_LABEL,
  SERIES_REVDATE,
  START_HERE,
  allDocuments,
  document,
  learnLessons,
  specifications,
  references,
  guides,
  statements,
} from "../src/data/specifications.mjs";
import { MODEL_GROUPS, MODEL_LIBRARY, MODEL_ROWS, PROFILE_MODELS } from "../src/data/models.mjs";
import { COMPLIANCE } from "../src/data/compliance.mjs";
import { SHOWCASE } from "../src/data/showcase.mjs";
import { BENCHMARKS } from "../src/data/benchmarks.mjs";
import { DISTRIBUTION, TRUST } from "../src/data/trust.mjs";
import { SAMPLES, playgroundUrlForSample } from "../src/data/samples.mjs";
import { CONFORMANCE } from "../src/data/conformance.mjs";
import { LOCALES, TRANSLATIONS } from "../src/data/i18n.mjs";
import { GRAMMAR_SOURCE, RICE_EDITION4 } from "../src/data/provenance.mjs";
import {
  BUILD_DATE,
  BUILD_SHA_SHORT,
  SITE as SITE_ORIGIN,
  lastUpdatedForPath,
} from "../src/lib/site-meta.mjs";

// Every route the site promises, with the headings that must appear on it.
// `headings` are matched as substrings of the page's text content.
const REQUIRED_ROUTES = [
  {
    id: "home",
    route: "/",
    file: "index.html",
    headings: [
      "model-authoring language",
      "model graph",
      "Built for standards, compliance, knowledge and agents",
      "How it works",
      "Works in your stack",
      "Measured, not asserted",
      "One graph, many projections",
      "The model is authored in the same language",
      "The syntax, and the model",
      "One document, four mechanisms",
      "Not another document format",
      "What the design holds to",
    ],
  },
  {
    id: "syntax",
    route: "/syntax/",
    file: "syntax/index.html",
    headings: ["The shape of a document", "The sigil ladder", "What the syntax is not"],
  },
  {
    id: "syntax-modules",
    route: "/syntax/modules/",
    file: "syntax/modules/index.html",
    headings: ["Module import", "Module configuration"],
  },
  {
    id: "syntax-typed-sections",
    route: "/syntax/typed-sections/",
    file: "syntax/typed-sections/index.html",
    headings: [
      "A type declared as an attribute",
      "A type and its prescribed text",
      "A title and a type",
      "Why the type is data",
    ],
  },
  {
    id: "syntax-metadata",
    route: "/syntax/metadata/",
    file: "syntax/metadata/index.html",
    headings: ["Metadata blocks", "Interpolation", "Why the metadata is typed"],
  },
  {
    id: "syntax-terms",
    route: "/syntax/terms/",
    file: "syntax/terms/index.html",
    headings: ["A term entry", "Fields", "Notes, examples and sources"],
  },
  {
    id: "syntax-references",
    route: "/syntax/references/",
    file: "syntax/references/index.html",
    headings: ["Two forms", "Cross-references", "Bibliography entries"],
  },
  {
    id: "syntax-review",
    route: "/syntax/review/",
    file: "syntax/review/index.html",
    headings: ["The form of an annotation", "Why it is a node"],
  },
  {
    id: "model-graph",
    route: "/model-graph/",
    file: "model-graph/index.html",
    headings: [
      "One graph, many models",
      "A programmable graph",
      "Projection and flattening",
      "Where the design stands",
      "selagraph/selagraph#15",
    ],
  },
  {
    id: "model-authoring",
    route: "/model-authoring/",
    file: "model-authoring/index.html",
    headings: [
      "A vocabulary is a Selagraph document",
      "Declaring a semantic type",
      "Declaring a metadata vocabulary",
      "Declaring a function signature",
      "Why authoring it in the language matters",
      "selagraph/selagraph#17",
    ],
  },
  {
    id: "interpretive",
    route: "/interpretive/",
    file: "interpretive/index.html",
    headings: [
      "Evaluation",
      "Contexts",
      "Introspection",
      "Rules and derivation",
      "Executable conformance",
      "Purity",
      "Released in selagraph 0.0.20",
    ],
  },
  {
    id: "playground",
    route: "/playground/",
    file: "playground/index.html",
    headings: ["The playground", "What runs here"],
  },
  {
    id: "grammar",
    route: "/grammar/",
    file: "grammar/index.html",
    headings: [
      "PARG and the grammar source",
      "The two entry points",
      "The rule layer",
      "The sealed artifact",
      "How a grammar change is made",
      "Where to read it",
    ],
  },
  {
    id: "specifications",
    route: "/specifications/",
    file: "specifications/index.html",
    headings: [
      "Start with G2",
      "The specification series",
      "References and guides",
      "Policy and alignment",
      "The model library (R5)",
      "The sample corpus",
      "Reading order",
      "Where the sources live",
    ],
  },
  {
    id: "models",
    route: "/models/",
    file: "models/index.html",
    listing: false,
    headings: [
      MODEL_LIBRARY.title,
      ...MODEL_GROUPS.map((group) => group.label),
      "Interchange profile models",
      "The registry",
      "Conformance",
    ],
  },
  {
    id: "compliance",
    route: COMPLIANCE.route,
    file: "compliance/index.html",
    listing: false,
    headings: [
      COMPLIANCE.title,
      "The three kits",
      "What a kit contains",
      "Status: what runs today and what is proposed",
      "Honest boundaries",
      "Issues and references",
      ...COMPLIANCE.kits.map((kit) => kit.name),
    ],
  },
  {
    id: "showcase",
    route: SHOWCASE.route,
    file: "showcase/index.html",
    listing: false,
    headings: [
      SHOWCASE.title,
      "The showcase artifacts",
      "Standards alignment",
      "The flagship rice.sel",
      "Design partners, governance and community",
      "Status",
      "Honest boundaries",
      "References",
    ],
  },
  {
    id: "benchmarks",
    route: BENCHMARKS.route,
    file: "benchmarks/index.html",
    listing: false,
    headings: [
      BENCHMARKS.title,
      "What is measured",
      "Methodology",
      "Report artifacts",
      "The benchmark workflow",
      "Incumbent-toolchain comparison",
      "Status",
      "Issues and references",
      ...BENCHMARKS.measured.map((entry) => entry.title),
    ],
  },
  {
    id: "trust",
    route: TRUST.route,
    file: "trust/index.html",
    listing: false,
    headings: [
      TRUST.title,
      "What a provenance manifest is",
      "Commands and API",
      TRUST.traceMapping.heading,
      "C2PA-style content credential",
      "Limits",
      "The security layer (Extension 7)",
      "Release supply chain",
      "Issues and references",
    ],
  },
  {
    id: "model",
    route: "/model/",
    file: "model/index.html",
    headings: [
      "Two models, one document",
      "Construct to node",
      "The semantic type is data",
      "The model, authored and evaluated",
    ],
  },
  {
    id: "why",
    route: "/why/",
    file: "why/index.html",
    headings: [
      "The cost of implied semantics",
      "One document, six mechanisms",
      "What the sample does not settle",
      "selagraph/selagraph#18",
    ],
  },
  {
    id: "about",
    route: "/about/",
    file: "about/index.html",
    headings: [
      "What Selagraph is",
      "The name",
      "The mark",
      "The colours",
      "The model graph",
      "The problem it answers",
      "Why it is state of the art",
      "The model is authored in the same language as the document",
      "The document can compute over its own model",
      "It can state and check properties of itself",
      "Origin and position",
      "The model behind it: Ceradoc",
      "Implemented today",
      "In progress",
      "Who builds it",
      // Every reference the status section names comes from the data, so the
      // heading list cannot go stale when a capability moves.
      ...capabilities.map((capability) => capability.ref),
    ],
  },
  {
    id: "status",
    route: "/status/",
    file: "status/index.html",
    headings: [
      "Where the implementation stands",
      "The packages",
      "Implemented today",
      "In progress",
      "What the implementation normalises",
      "What does not exist yet",
      "How to follow it",
      ...capabilities.map((capability) => capability.ref),
    ],
  },
  {
    id: "start",
    route: "/start/",
    file: "start/index.html",
    listing: false,
    headings: [
      "Choose your path",
      "Install",
      "Your first document",
      "What you should see",
      "Next steps",
      "cargo install selagraph-cli",
      "pip install selagraph",
      "gem install selagraph",
      "npm install selagraph",
      "hello.sel",
    ],
  },
  ...QUICKSTARTS.map((runtime) => ({
    id: `start-${runtime.slug}`,
    route: runtime.route,
    file: `start/${runtime.slug}/index.html`,
    listing: false,
    headings: [runtime.title, "Install", "Hello world", "How it works", "Next steps", runtime.install[0]],
  })),
  {
    id: "use-cases",
    route: "/use-cases/",
    file: "use-cases/index.html",
    listing: false,
    headings: [
      "Five audiences, one engine",
      "How to read a use-case page",
      ...USE_CASES.map((useCase) => useCase.cardTitle),
    ],
  },
  ...USE_CASES.map((useCase) => ({
    id: `use-case-${useCase.id}`,
    route: useCase.route,
    file: `use-cases/${useCase.slug}/index.html`,
    listing: false,
    headings: [
      useCase.title,
      "The problem",
      "An example",
      "What the engine provides today",
      "What is not built yet",
      ...(useCase.embedding ? [useCase.embedding.title] : []),
      "Proof and metrics",
      "Next step",
      "Open issues and references",
    ],
  })),
  {
    id: "compare",
    route: "/compare/",
    file: "compare/index.html",
    listing: false,
    headings: ["At a glance", "Comparisons", "Model interchange", "Migrating", ...COMPARISONS.map((entry) => entry.name)],
  },
  ...COMPARISONS.map((comparison) => ({
    id: `compare-${comparison.id}`,
    route: comparison.route,
    file: `compare/${comparison.slug}/index.html`,
    listing: false,
    headings: [
      comparison.name,
      "At a glance",
      "When to choose each",
      "Moving across",
      "Missing importers",
      "References",
    ],
  })),
  {
    id: "migrate",
    route: "/migrate/",
    file: "migrate/index.html",
    listing: false,
    headings: [
      "Migration walkthrough",
      "Convert with selagraph convert",
      "Pandoc JSON",
      "The loss report",
      "Canonical LML interchange",
      "Migration checklist",
      "Missing importers and adapters",
      "References",
      "selagraph convert",
      "--from asciidoc",
      "--from markdown",
      "--from pandoc-json",
      "loss:",
    ],
  },
  {
    id: "lml-interchange",
    route: INTEROP.route,
    file: "lml-interchange/index.html",
    listing: false,
    headings: [
      INTEROP.title,
      INTEROP.contract.heading,
      INTEROP.profiles.heading,
      INTEROP.exchange.heading,
      INTEROP.today.heading,
      INTEROP.program.heading,
      INTEROP.execution.heading,
      INTEROP.conformance.heading,
      "Merged pull requests, open issues and references",
      INTEROP.profiles.reserved[0].namespace,
      INTEROP.profiles.reserved[1].namespace,
    ],
  },
  {
    id: "tools",
    route: "/tools/",
    file: "tools/index.html",
    listing: false,
    headings: [
      "Command line",
      "Runtime SDKs",
      "C ABI and WebAssembly",
      "Editors and LSP",
      "MCP server",
      "Distribution and supply chain",
      "Machine-readable discovery",
      "selagraph mcp",
      "selagraph lsp",
      `${CLI_VERBS.length} verbs`,
      ...MCP_TOOLS.map((tool) => tool.name),
      LML_PROFILE_SURFACE.heading,
    ],
  },
  {
    id: "learn",
    route: "/learn/",
    file: "learn/index.html",
    listing: false,
    headings: ["Start with G2", "The lessons", "Where to go next", ...learnLessons.map((lesson) => lesson.title)],
  },
  {
    id: "examples",
    route: "/examples/",
    file: "examples/index.html",
    listing: false,
    headings: ["Examples gallery", "How to run a sample", "Search samples", "Category"],
  },
  ...SAMPLES.map((sample) => ({
    id: `example-${sample.slug}`,
    route: `/examples/${sample.slug}/`,
    file: `examples/${sample.slug}/index.html`,
    listing: false,
    headings: [sample.title, sample.feature, "Source", "Rendered output", "Open in the playground", "Provenance"],
  })),
  {
    id: "conformance",
    route: "/conformance/",
    file: "conformance/index.html",
    listing: false,
    headings: [
      "The conformance record",
      "R8 conformance classes",
      "How to run the suite",
      "Per-runtime matrix",
      "Update timestamp",
      "686 / 686",
      "686 / 686 in released 0.0.22",
    ],
  },
  {
    id: "roadmap",
    route: "/roadmap/",
    file: "roadmap/index.html",
    listing: false,
    headings: ["In progress", "Recently shipped", "How to follow the roadmap", engine.version],
  },
  {
    id: "search",
    route: "/search/",
    file: "search/index.html",
    listing: false,
    headings: ["Search the site", "Using the index", "/search-index.json"],
  },
  ...LOCALES.filter((locale) => locale.id !== "en").map((locale) => ({
    id: `locale-${locale.id}`,
    route: locale.route,
    file: `${locale.id}/index.html`,
    listing: false,
    headings: [TRANSLATIONS[locale.id].ctaStart, "686 / 686 conformance cases"],
  })),
];

// Files that must exist, be non-empty, and — where it matters — say something.
const REQUIRED_FILES = [
  { file: "404.html", min: 1024, label: "404 page" },
  { file: "sitemap-index.xml", min: 120, label: "sitemap index", contains: ["<sitemapindex", "www.selagraph.org"] },
  { file: "sitemap-0.xml", min: 400, label: "page sitemap", contains: ["<urlset", "www.selagraph.org"] },
  { file: "robots.txt", min: 60, label: "robots.txt", contains: ["Sitemap: https://www.selagraph.org"] },
  { file: "favicon.svg", min: 120, label: "favicon" },
  { file: "CNAME", min: 4, label: "custom domain (CNAME)", contains: ["www.selagraph.org"] },
  { file: "well-known/selagraph.json", min: 500, label: "site descriptor", contains: ["selagraph", "cargo install selagraph-cli"] },
  { file: "server.json", min: 250, label: "MCP server descriptor", contains: ["selagraph", "selagraph_check"] },
  { file: "rss.xml", min: 400, label: "RSS feed", contains: ["<rss", "Selagraph"] },
  { file: "feed.json", min: 400, label: "JSON Feed", contains: ["https://jsonfeed.org/version/1.1", "Selagraph", "items"] },
  { file: "llms.txt", min: 800, label: "llms.txt", contains: ["# Selagraph", "## Start", "/llms-full.txt", "/start/index.md"] },
  { file: "llms-full.txt", min: 20000, label: "llms-full.txt", contains: ["# Selagraph", "canonical_url:", "## "] },
  { file: "sitemap.md", min: 1500, label: "Markdown sitemap", contains: ["# Selagraph sitemap", "last updated", "Markdown"] },
  { file: "status.json", min: 1000, label: "status.json", contains: ['"schemaVersion"', '"version": "0.0.22"', '"conformance"', '"capabilities"'] },
  { file: "search-index.json", min: 1000, label: "search index", contains: ['"entries"', "www.selagraph.org/about/"] },
  { file: "schemas/status.schema.json", min: 500, label: "status JSON Schema", contains: ["$schema", "capabilities"] },
  { file: "og-image.svg", min: 300, label: "Open Graph image", contains: ["<svg", "Selagraph"] },
];

// Claims the site must never make, in either direction. The implementation is
// the selagraph engine on crates.io — not a gem inside ceradoc — so the
// install commands name the selagraph packages. And a capability's state is
// not the copy's to decide: the patterns that keep a landing capability from
// reading as shipped, and a released one from reading as pending, are
// generated from src/data/status.mjs, so they turn over with the data and
// need no edit here.
const SHIPPED = "is released|is shipped|has shipped|is available|ships today";
const PENDING =
  "is in progress|is unreleased|is not released|is not yet released|is still pending|does not exist yet";

const FORBIDDEN_PATTERNS = [
  { re: /gem install\s+ceradoc/i, label: "a stale ceradoc install command" },
  { re: /ships inside[^.]{0,80}ceradoc/i, label: "a claim that the implementation ships inside ceradoc" },
  { re: /released inside[^.]{0,80}ceradoc/i, label: "a claim that the implementation is released inside ceradoc" },
  { re: /ceradoc-ruby#(?:614|630)/i, label: "a stale ceradoc issue reference" },
  { re: /\b3\.0\.2[0-9]\b/, label: "a stale ceradoc version" },
  { re: /about to ship/i, label: "a stale about-to-ship claim" },
  { re: /implementation is in progress/i, label: "a stale in-progress claim" },
  { re: /no released parser/i, label: "a stale nothing-released claim" },
  { re: /nothing to install yet/i, label: "a stale nothing-to-install claim" },
  { re: /no .{0,12}selagraph.{0,12} package/i, label: "a stale no-package claim" },
  ...capabilities.map((capability) => ({
    re: new RegExp(
      `${capability.mention ?? capability.name}[^.]{0,32}(?:${
        capability.state === RELEASED ? PENDING : SHIPPED
      })`,
      "i"
    ),
    label: `a claim that ${capability.name} ${
      capability.state === RELEASED ? "is still pending" : "ships"
    }`,
  })),
  { re: /Co-authored-by:/i, label: "attribution trailers" },
  { re: /Generated with/i, label: "tooling attribution" },
];

// The design-contract snippets of the edition-5 series — not slices of
// rice.sel. They are rendered with `design-line` (never `code-line`), and this
// check holds them to the contract byte for byte.
const KNOWN_DESIGN = new Set(Object.values(design).map((snippet) => snippet.code));
const DESIGN_LINE =
  /<span class="design-line[^"]*" data-design-line="(\d+)"><span class="code-text">([\s\S]*?)<\/span><\/span>/g;

// Every page but the 404 must put real Selagraph on the page: highlighted
// tokens, and the line-numbered gutter that ties a listing back to rice.sel.
// Routes with `listing: false` (the quickstart, use-case, comparison and
// tools pages) show code through CopyableCode and are not held to this check.
const LISTING_PAGES = REQUIRED_ROUTES.filter((route) => route.listing !== false).map(
  (route) => route.file
);
// Every required route, for the checks that apply to every page's copy.
const REQUIRED_PAGES = REQUIRED_ROUTES.map((route) => route.file);

const GROUP_ROUTES = "Required routes and headings";
const GROUP_FILES = "Required files";
const GROUP_LISTINGS = "Listings are on the page";
const GROUP_VERBATIM = "Listings are verbatim";
const GROUP_DESIGN = "Design contracts are verbatim";
const GROUP_HONESTY = "Interpretive claims stay honest";
const GROUP_STATUS = "Status claims match src/data/status.mjs";
const GROUP_BRAND = "The brand is the site's own";
const GROUP_NAME = "The name is explained";
const GROUP_LINKS = "Internal link integrity";
const GROUP_COPY = "Copy stays within what exists";
const GROUP_NAV = "Navigation and footer come from navigation.mjs";
const GROUP_HERO = "Home hero, proof and use-case cards";
const GROUP_USE_CASES = "Use cases are complete and accurate";
const GROUP_COMPARE = "Comparisons and migration are complete";
const GROUP_START = "Quickstarts match the package channels";
const GROUP_TOOLS = "Tools surface matches status.mjs";
const GROUP_DOCS = "Docs hub, learn path and edition claims";
const GROUP_CATALOGUE = "Model library, compliance, showcase, benchmarks and trust pages";
const GROUP_INTEROP = "LML interchange page matches the program data";
const GROUP_EXAMPLES = "Examples gallery and playground presets";
const GROUP_STATUS_SPLIT = "Status, conformance, roadmap and status.json";
const GROUP_AGENT = "Agent surface, structured data and feeds";
const GROUP_SEARCH = "Search, last-updated metadata and build provenance";

const results = [];

function add(group, status, label, detail = "") {
  results.push({ group, status, label, detail });
}
const pass = (group, label, detail = "") => add(group, "pass", label, detail);
const fail = (group, label, detail = "") => add(group, "fail", label, detail);

function usage(message) {
  if (message) console.error(`error: ${message}\n`);
  console.log(`Usage:
  node scripts/site-conformance-check.mjs [--site-dir dist]

Checks the built site. Exit codes: 0 all pass, 1 a check failed, 2 usage error.`);
  process.exit(2);
}

const { values } = parseArgs({
  options: { "site-dir": { type: "string", default: "dist" } },
  strict: true,
});

const siteDir = resolve(values["site-dir"]);
if (!existsSync(siteDir) || !statSync(siteDir).isDirectory()) {
  usage(`no built site at ${siteDir} — run \`npm run build\` first`);
}

// The status data is the contract every other check in this file is written
// against, so it is validated before it is trusted: a capability in a state
// this file does not know about, or without a reference to link, would quietly
// turn its own checks off.
{
  const problems = [];
  for (const capability of capabilities) {
    if (!STATES.includes(capability.state)) {
      problems.push(`${capability.id}: unknown state "${capability.state}"`);
    }
    if (!capability.ref || !/^https:\/\//.test(capability.href ?? "")) {
      problems.push(`${capability.id}: no https reference to link`);
    }
    if (capability.state === IN_PROGRESS && !capability.where) {
      problems.push(`${capability.id}: in progress, but says nowhere it stands`);
    }
    if (capability.state === RELEASED && capability.notYet) {
      problems.push(`${capability.id}: is ${RELEASED}, but still carries "${capability.notYet}"`);
    }
  }
  if (!engine || !engine.name || !/^\d+\.\d+\.\d+$/.test(engine.version ?? "")) {
    problems.push("engine: no name or version");
  }
  for (const crate of crates) {
    if (!crate.name || !/^\d+\.\d+\.\d+$/.test(crate.version ?? "")) {
      problems.push(`crate ${crate.id}: no name or version`);
    }
  }
  for (const pkg of packages) {
    if (!pkg.name || !pkg.registry || !/^\d+\.\d+\.\d+$/.test(pkg.currentVersion ?? "")) {
      problems.push(`package ${pkg.id}: no name, registry or version`);
    }
  }
  if (problems.length) usage(`src/data/status.mjs: ${problems.join("; ")}`);
}

/** Visible text of an HTML document: tags, scripts and styles removed. */
function pageText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ");
}

function walk(dir, found = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, found);
    else found.push(full);
  }
  return found;
}

/** The markup of the document body: the page's own content, not the chrome. */
function mainHtml(html) {
  const main = /<main[^>]*>([\s\S]*?)<\/main>/i.exec(html);
  return main ? main[1] : html;
}

/** Visible text of the document body: the page's own copy, not the chrome. */
function mainText(html) {
  return pageText(mainHtml(html));
}

// 1. Required routes, and the headings that prove they rendered.
for (const route of REQUIRED_ROUTES) {
  const file = join(siteDir, route.file);
  if (!existsSync(file)) {
    fail(GROUP_ROUTES, `${route.route} exists`, `missing ${route.file}`);
    continue;
  }
  const html = readFileSync(file, "utf8");
  if (html.length < 2048) {
    fail(GROUP_ROUTES, `${route.route} exists`, `${route.file} is only ${html.length} bytes`);
    continue;
  }
  const text = pageText(html);
  const missing = route.headings.filter((heading) => !text.includes(heading));
  if (missing.length) {
    fail(
      GROUP_ROUTES,
      `${route.route} renders its headings`,
      `missing: ${missing.join(" | ")}`
    );
    continue;
  }
  pass(GROUP_ROUTES, `${route.route} renders its headings`, `${route.headings.length} checked`);
}

// 2. Required non-HTML files, and what they must say.
for (const required of REQUIRED_FILES) {
  const file = join(siteDir, required.file);
  if (!existsSync(file)) {
    fail(GROUP_FILES, required.label, `missing ${required.file}`);
    continue;
  }
  const body = readFileSync(file, "utf8");
  const size = statSync(file).size;
  if (size < required.min) {
    fail(GROUP_FILES, required.label, `${required.file} is only ${size} bytes`);
    continue;
  }
  const absent = (required.contains ?? []).filter((needle) => !body.includes(needle));
  if (absent.length) {
    fail(GROUP_FILES, required.label, `${required.file} is missing: ${absent.join(", ")}`);
    continue;
  }
  pass(GROUP_FILES, required.label, `${size} bytes`);
}

// 2b. Every route is in the sitemap. A route that renders but is not listed is
// invisible to search engines, which is a failure no other check here catches.
{
  const sitemapFile = join(siteDir, "sitemap-0.xml");
  if (!existsSync(sitemapFile)) {
    fail(GROUP_FILES, "every route is in the sitemap", "missing sitemap-0.xml");
  } else {
    const body = readFileSync(sitemapFile, "utf8");
    const unlisted = REQUIRED_ROUTES.filter(
      (route) => !body.includes(`https://www.selagraph.org${route.route === "/" ? "/" : route.route}`)
    ).map((route) => route.route);
    if (unlisted.length) {
      fail(GROUP_FILES, "every route is in the sitemap", unlisted.join(", "));
    } else {
      pass(GROUP_FILES, "every route is in the sitemap", `${REQUIRED_ROUTES.length} routes`);
    }
  }
}

// 3. Listings: real Selagraph, highlighted, with its provenance gutter. Not
// every construct uses the tilde ladder — a metadata block or a module
// configuration has no `~~` — so the check is for highlighted tokens of any
// class, not for sigils specifically. Syntax pages quote rice.sel; the grammar
// page quotes selagraph.parg.
const GRAMMAR_PROVENANCE = /selagraph\.parg/;

for (const file of LISTING_PAGES) {
  const full = join(siteDir, file);
  if (!existsSync(full)) continue; // already failed above
  const html = readFileSync(full, "utf8");
  const tokens = (html.match(/class="sg-[a-z]+"/g) || []).length;
  const gutters = (html.match(/code-gutter/g) || []).length;
  const provenance = (file === "grammar/index.html" ? GRAMMAR_PROVENANCE : /rice\.sel/).test(html);
  if (tokens === 0 || gutters === 0 || !provenance) {
    fail(
      GROUP_LISTINGS,
      `${file} carries a real listing`,
      `tokens=${tokens} lines=${gutters} provenance=${provenance}`
    );
    continue;
  }
  pass(GROUP_LISTINGS, `${file} carries a real listing`, `${tokens} highlighted spans, ${gutters} lines`);
}

// 3b. Every listing is verbatim. The corpus is quoted, so the rendered text of
// a listing must equal an excerpt byte for byte — including its indentation.
// This is the check that catches a template's own whitespace leaking into a
// `pre` and quietly reindenting the source document. The grammar page quotes
// the grammar source the same way.
const KNOWN_EXCERPTS = new Set(
  [...Object.values(excerpts), ...Object.values(grammarExcerpts)].map((excerpt) => excerpt.code)
);
const CODE_LINE =
  /<span class="code-line[^"]*" data-line="(\d+)"><span class="code-gutter"[^>]*>\d+<\/span><span class="code-text">([\s\S]*?)<\/span><\/span>/g;

function decodeEntities(text) {
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, "&");
}

/** Group rendered lines into listings, splitting where line numbers jump. */
function groupLinesBy(pattern, html) {
  const listings = [];
  let current = null;
  let previous = null;
  for (const match of html.matchAll(pattern)) {
    const number = Number(match[1]);
    const text = decodeEntities(match[2]);
    if (!current || previous === null || number !== previous + 1) {
      current = [];
      listings.push(current);
    }
    current.push(text);
    previous = number;
  }
  return listings.map((lines) => lines.join("\n"));
}

function collectListings(html) {
  return groupLinesBy(CODE_LINE, html);
}

function collectDesignListings(html) {
  return groupLinesBy(DESIGN_LINE, html);
}

{
  let checked = 0;
  const altered = [];
  for (const file of LISTING_PAGES) {
    const full = join(siteDir, file);
    if (!existsSync(full)) continue;
    for (const listing of collectListings(readFileSync(full, "utf8"))) {
      checked += 1;
      if (!KNOWN_EXCERPTS.has(listing)) altered.push(`${file}: ${JSON.stringify(listing.slice(0, 60))}`);
    }
  }
  if (altered.length) {
    fail(GROUP_VERBATIM, "every listing matches its excerpt", altered.slice(0, 6).join(" | "));
  } else if (checked === 0) {
    fail(GROUP_VERBATIM, "every listing matches its excerpt", "no listings found");
  } else {
    pass(GROUP_VERBATIM, "every listing matches its excerpt", `${checked} listings`);
  }
}

// The design-contract snippets of the edition-5 series — the contract at
// selagraph/docs — and not slices of rice.sel: they are rendered as
// `design-line`, so the corpus check above never sees them. This check holds
// each one to the contract byte for byte.
{
  let checked = 0;
  const altered = [];
  for (const file of LISTING_PAGES) {
    const full = join(siteDir, file);
    if (!existsSync(full)) continue;
    for (const listing of collectDesignListings(readFileSync(full, "utf8"))) {
      checked += 1;
      if (!KNOWN_DESIGN.has(listing)) {
        altered.push(`${file}: ${JSON.stringify(listing.slice(0, 60))}`);
      }
    }
  }
  if (altered.length) {
    fail(GROUP_DESIGN, "every design listing matches its contract", altered.slice(0, 6).join(" | "));
  } else if (checked === 0) {
    fail(GROUP_DESIGN, "every design listing matches its contract", "no design listings found");
  } else {
    pass(GROUP_DESIGN, "every design listing matches its contract", `${checked} design listings`);
  }
}

// 3d. Design material is labelled as design. A page that shows a design
// contract must say so: a design snippet is never allowed to read as shipped.
{
  const problems = [];
  for (const file of LISTING_PAGES) {
    const full = join(siteDir, file);
    if (!existsSync(full)) continue;
    const html = readFileSync(full, "utf8");
    if (!collectDesignListings(html).length) continue;
    if (!mainText(html).includes("design contract")) {
      problems.push(`${file}: design listing not labelled as design`);
    }
  }
  if (problems.length) {
    fail(GROUP_HONESTY, "design listings are labelled as design", problems.slice(0, 8).join(" | "));
  } else {
    pass(GROUP_HONESTY, "design listings are labelled as design", "every design figure");
  }
}

// Every HTML file the build produced, from here on.
const htmlFiles = walk(siteDir).filter((file) => extname(file) === ".html");

/** Whether a page's text says a term — the terms are copy, not identifiers. */
const says = (text, term) => text.toLowerCase().includes(term.toLowerCase());

/** Whether a page's text says the state the data gives a capability. */
const saysState = (text, capability) => says(text, capability.state);

// 3e. A page that mentions a capability states it the way the data does, and
// links the reference that tracks it. The trigger is the capability's own
// `mention` in src/data/status.mjs — not a phrase spelled out here — so a new
// capability gets its checks the moment its data is written.
{
  const problems = [];
  for (const file of REQUIRED_PAGES) {
    const full = join(siteDir, file);
    if (!existsSync(full)) continue;
    const html = readFileSync(full, "utf8");
    const text = mainText(html);
    for (const capability of capabilities) {
      if (!capability.mention) continue;
      if (!new RegExp(capability.mention, "i").test(text)) continue;
      if (capability.state === IN_PROGRESS && !saysState(text, capability)) {
        problems.push(`${file}: does not say ${capability.name} is ${capability.state}`);
      }
      if (!html.includes(capability.href)) {
        problems.push(`${file}: no link to ${capability.ref}`);
      }
    }
  }
  if (problems.length) {
    fail(GROUP_HONESTY, "a page that mentions a capability states its state", problems.slice(0, 8).join(" | "));
  } else {
    pass(GROUP_HONESTY, "a page that mentions a capability states its state", "matched to src/data/status.mjs");
  }
}

// 3f. The two status pages carry the inventory, so every capability has to be
// there exactly as src/data/status.mjs has it: the state word, the clause that
// says where it stands, the reference link — plus any clause that keeps it
// honest ("not in a release yet"). This is the check that fires when a release
// changes one field in the data and a page's prose was not rendered from it.
const STATUS_PAGES = ["about/index.html", "status/index.html"];
for (const file of STATUS_PAGES) {
  const full = join(siteDir, file);
  if (!existsSync(full)) continue;
  const html = readFileSync(full, "utf8");
  const text = mainText(html);
  const problems = [];
  for (const capability of capabilities) {
    if (!saysState(text, capability)) {
      problems.push(`${capability.name} is not "${capability.state}"`);
    }
    // The clause is checked as a claim about *this* capability — name and
    // clause together — not as a loose substring: another capability's
    // sentence can otherwise satisfy it by coincidence after a release.
    const claim = `${capability.name} is ${capability.where}`;
    if (!says(text, claim)) {
      problems.push(`does not say "${claim}"`);
    }
    if (capability.notYet && !text.includes(capability.notYet)) {
      problems.push(`${capability.name} does not say "${capability.notYet}"`);
    }
    if (!html.includes(capability.href)) problems.push(`no link to ${capability.ref}`);
    if (capability.also && !html.includes(capability.also.href)) {
      problems.push(`no link to ${capability.also.ref}`);
    }
  }
  for (const crate of crates) {
    if (!text.includes(crate.name)) problems.push(`does not name the ${crate.name} crate`);
    if (!text.includes(crate.version)) problems.push(`does not give ${crate.name} version ${crate.version}`);
  }
  for (const pkg of packages) {
    if (!text.includes(pkg.registry)) problems.push(`does not name ${pkg.registry}`);
    if (!text.includes(pkg.currentVersion)) {
      problems.push(`does not give the ${pkg.registry} version ${pkg.currentVersion}`);
    }
  }
  if (problems.length) {
    fail(GROUP_STATUS, `${file} states the inventory as the data has it`, problems.slice(0, 8).join(" | "));
  } else {
    pass(GROUP_STATUS, `${file} states the inventory as the data has it`, `${capabilities.length} capabilities`);
  }
}

// 3g. The versions the reference pages name are the versions in the data:
// "from X.Y.Z" is the engine release a capability ships from, and "the current
// release is X.Y.Z" is today's. A dated news post may say what was true on its
// date; a reference page may not go stale.
{
  const problems = [];
  // A capability keeps the release it shipped from: "from X.Y.Z" is valid
  // when X.Y.Z is the current release or a release recorded as a capability's
  // `since` in src/data/status.mjs. "the current release is X.Y.Z" is always
  // today's engine version.
  const shippedFrom = new Set([engine.version, ...capabilities.map((entry) => entry.since)]);
  for (const file of REQUIRED_PAGES) {
    const full = join(siteDir, file);
    if (!existsSync(full)) continue;
    const html = readFileSync(full, "utf8");
    for (const [, version] of html.matchAll(/\bfrom (\d+\.\d+\.\d+)/g)) {
      if (!shippedFrom.has(version)) {
        problems.push(`${file}: says from ${version}, not a recorded release (${[...shippedFrom].join(", ")})`);
      }
    }
    for (const [, version] of html.matchAll(/current release is (\d+\.\d+\.\d+)/g)) {
      if (version !== engine.version) {
        problems.push(`${file}: says the current release is ${version}, not ${engine.version}`);
      }
    }
  }
  if (problems.length) {
    fail(GROUP_STATUS, "the engine and versions the pages name are the data's", problems.slice(0, 8).join(" | "));
  } else {
    pass(
      GROUP_STATUS,
      "the engine and versions the pages name are the data's",
      `${engine.name} ${engine.version}, ${crates.length} crates, ${packages.length} runtime packages`
    );
  }
}

// 3h. The name is explained. The etymology is this site's own fact — sela,
// light; graph, write; together, writing with light — and it has to be where a
// reader meets the site: on the About page that exists to say it, in the home
// page's hero, and in the footer tagline every page carries. The terms come
// from src/data/brand.mjs, so the brief and this check are one text. The
// checks read the page's own copy (`mainText`), so a gloss that lives only in
// the footer cannot satisfy them; the footer gets its own check, on the footer.
{
  const problems = [];
  const gloss = brand.name.phrase;
  const morphemes = brand.name.morphemes.map((morpheme) => morpheme.form);
  // A morpheme alone proves nothing — "Selagraph" contains "sela" — so the
  // etymology is checked as a pair: the morpheme, and its gloss, in one breath.
  const etymologies = brand.name.morphemes.map(
    (morpheme) =>
      new RegExp(`\\b${morpheme.form}\\b[^.;]{0,60}?\\b${morpheme.gloss}\\b`, "i")
  );

  const aboutFile = join(siteDir, "about/index.html");
  if (!existsSync(aboutFile)) {
    problems.push("missing about/index.html");
  } else {
    const html = readFileSync(aboutFile, "utf8");
    const body = mainHtml(html);
    const text = mainText(html);
    for (const [index, etymology] of etymologies.entries()) {
      if (!etymology.test(text)) {
        problems.push(`/about/ does not gloss ${morphemes[index]} as ${brand.name.morphemes[index].gloss}`);
      }
    }
    for (const term of [gloss, "state of the art"]) {
      if (!says(text, term)) problems.push(`/about/ does not say "${term}"`);
    }
    // The About page has to hand the reader on from its own copy — the footer
    // links these too, so the check reads the body.
    for (const [needle, label] of [
      ['href="/model-graph/"', "the model graph"],
      ['href="/why/"', "declared semantics"],
      ['href="/interpretive/"', "evaluation"],
      ['href="/model-authoring/"', "model authoring"],
      ['href="https://www.ceradoc.org"', "Ceradoc"],
      ['href="/status/"', "status"],
    ]) {
      if (!body.includes(needle)) problems.push(`/about/ does not link ${label}`);
    }
  }

  const homeFile = join(siteDir, "index.html");
  if (!existsSync(homeFile)) {
    problems.push("missing index.html");
  } else {
    const text = mainText(readFileSync(homeFile, "utf8"));
    for (const [index, etymology] of etymologies.entries()) {
      if (!etymology.test(text)) {
        problems.push(`/ does not gloss ${morphemes[index]} as ${brand.name.morphemes[index].gloss} in its hero`);
      }
    }
    if (!says(text, gloss)) problems.push(`/ does not say "${gloss}" in its hero`);
  }

  // Every page carries the name's meaning in its footer tagline.
  const withoutGloss = [];
  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    // A generated redirect page (e.g. /modes/ -> /model-graph/) is not a page.
    if (/http-equiv="refresh"/i.test(html)) continue;
    const footer = /<footer[\s\S]*?<\/footer>/i.exec(html);
    if (!footer || !says(pageText(footer[0]), gloss)) withoutGloss.push(relative(siteDir, file));
  }
  if (withoutGloss.length) {
    problems.push(`no footer gloss on ${withoutGloss.sort().slice(0, 4).join(", ")}`);
  }

  if (problems.length) {
    fail(
      GROUP_NAME,
      "the name is explained on /about/, in the hero and in the footer",
      problems.join(" | ")
    );
  } else {
    pass(
      GROUP_NAME,
      "the name is explained on /about/, in the hero and in the footer",
      [...morphemes, gloss].join(", ")
    );
  }
}

// 3i. The name is reachable where it comes up: every reference page that uses
// the name links to the page that says what it means, and /about/ links back
// to them. A reader who meets "Selagraph" on /model-graph/ can get to the etymology
// in one click.
{
  const REFERENCE_PAGES = [
    "why/index.html",
    "model-graph/index.html",
    "interpretive/index.html",
    "model-authoring/index.html",
  ];
  const problems = [];
  for (const file of REFERENCE_PAGES) {
    const full = join(siteDir, file);
    if (!existsSync(full)) continue;
    // The footer links /about/ on every page, so this reads the page's own body.
    if (!mainHtml(readFileSync(full, "utf8")).includes('href="/about/')) {
      problems.push(`${file}: no link to /about/ in its own copy`);
    }
  }
  if (problems.length) {
    fail(GROUP_NAME, "the reference pages link /about/, and it links back", problems.join(" | "));
  } else {
    pass(GROUP_NAME, "the reference pages link /about/, and it links back", `${REFERENCE_PAGES.length} pages`);
  }
}

// 3j. The palette on /about/ is the site's palette. Every swatch is a token
// from src/styles/global.css and both of its values, held to the built
// stylesheet — so the brand page cannot drift into a colour the site does not
// use, and a token renamed in the stylesheet fails here.
{
  const css = walk(siteDir)
    .filter((file) => extname(file) === ".css")
    .map((file) => readFileSync(file, "utf8"))
    .join("\n")
    .toLowerCase();
  const aboutFile = join(siteDir, "about/index.html");
  const aboutHtml = existsSync(aboutFile) ? readFileSync(aboutFile, "utf8") : "";
  const problems = [];
  if (!css) problems.push("no stylesheet in the built site");
  const known = new Set();
  for (const colour of brand.palette) {
    known.add(colour.dark.toLowerCase());
    known.add(colour.light.toLowerCase());
    if (!css.includes(`--color-${colour.token}`)) {
      problems.push(`--color-${colour.token} is not in the built stylesheet`);
    }
    for (const value of [colour.dark, colour.light]) {
      if (!css.includes(value.toLowerCase())) {
        problems.push(`${value} (${colour.name}) is not in the built stylesheet`);
      }
    }
    if (!aboutHtml.includes(colour.name)) problems.push(`/about/ does not show ${colour.name}`);
  }
  // And the other way round: a colour the page shows that the palette does not
  // have is a colour nobody declared — the brand page cannot invent one.
  for (const [value] of aboutHtml.matchAll(/#[0-9a-f]{6}\b/gi)) {
    if (!known.has(value.toLowerCase())) {
      problems.push(`/about/ shows ${value}, which is not in the palette`);
    }
  }
  if (problems.length) {
    fail(GROUP_BRAND, "the palette shown is the palette the site uses", problems.slice(0, 8).join(" | "));
  } else {
    pass(
      GROUP_BRAND,
      "the palette shown is the palette the site uses",
      `${brand.palette.length} colours, both themes`
    );
  }
}

// 4. Internal links resolve to a built file.
const internal = new Set();
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  for (const match of html.matchAll(/href="([^"#?]+)(?:[?#][^"]*)?"/g)) {
    const href = match[1];
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue; // absolute or protocol-relative
    internal.add(href.replace(/\/$/, ""));
  }
}
const broken = [];
for (const href of internal) {
  if (href === "") continue;
  const candidates = [
    join(siteDir, href),
    join(siteDir, href, "index.html"),
    join(siteDir, `${href}.html`),
  ];
  if (!candidates.some((candidate) => existsSync(candidate))) broken.push(href);
}
if (broken.length) {
  fail(GROUP_LINKS, "internal links resolve", broken.sort().slice(0, 20).join(", "));
} else {
  pass(GROUP_LINKS, "internal links resolve", `${internal.size} distinct targets`);
}

// 5. The copy must not promise things that do not exist yet. A dated news post
// states what was true on its date and is history, so it is not re-checked
// against today's data.
const DATED_POST = /^blog\/\d{4}-\d{2}-\d{2}-[^/]+\/index\.html$/;
const offenders = [];
for (const file of htmlFiles) {
  const rel = relative(siteDir, file);
  if (DATED_POST.test(rel)) continue;
  const html = readFileSync(file, "utf8");
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.re.test(html)) {
      offenders.push(`${rel}: ${pattern.label}`);
    }
  }
}
if (offenders.length) {
  fail(GROUP_COPY, "no unshipped claims in the copy", offenders.slice(0, 10).join(", "));
} else {
  pass(GROUP_COPY, "no unshipped claims in the copy", `${FORBIDDEN_PATTERNS.length} patterns checked`);
}

// 6. The primary navigation, the Get started CTA and the grouped footer come
// from src/data/navigation.mjs on every page, the nav labels match the target
// page titles, and the mobile menu stays an accessible disclosure.
{
  const problems = [];
  const pageFiles = htmlFiles.filter((file) => {
    const html = readFileSync(file, "utf8");
    return !/http-equiv="refresh"/i.test(html);
  });
  const primaryInternal = PRIMARY_NAV.filter((entry) => !entry.external);
  // The nav label of an internal route is the page's own <h1>.
  for (const entry of [...primaryInternal, GET_STARTED]) {
    const target = join(siteDir, entry.href, "index.html");
    if (!existsSync(target)) {
      problems.push(`${entry.href}: no page for nav label "${entry.label}"`);
      continue;
    }
    const html = readFileSync(target, "utf8");
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
    const title = h1 ? pageText(h1[1]).trim() : "";
    if (title !== entry.label) {
      problems.push(
        `${entry.href}: nav label "${entry.label}" does not match page title "${title}"`
      );
    }
  }
  for (const file of pageFiles) {
    const html = readFileSync(file, "utf8");
    const rel = relative(siteDir, file);
    const header = /<header[\s\S]*?<\/header>/i.exec(html)?.[0] ?? "";
    const footer = /<footer[\s\S]*?<\/footer>/i.exec(html)?.[0] ?? "";
    for (const entry of PRIMARY_NAV) {
      if (!header.includes(`href="${entry.href}"`)) {
        problems.push(`${rel}: header lacks nav link ${entry.href}`);
      }
      if (!pageText(header).includes(entry.label)) {
        problems.push(`${rel}: header lacks nav label ${entry.label}`);
      }
    }
    if (!header.includes(`href="${GET_STARTED.href}"`)) {
      problems.push(`${rel}: header lacks the ${GET_STARTED.label} CTA`);
    }
    if (!pageText(header).includes(GET_STARTED.label)) {
      problems.push(`${rel}: header lacks the ${GET_STARTED.label} label`);
    }
    // Mobile navigation is a disclosure with aria-controls and aria-expanded.
    if (
      !header.includes('id="mobile-nav-menu"') ||
      !header.includes('id="mobile-nav-toggle"') ||
      !header.includes('aria-controls="mobile-nav-menu"') ||
      !header.includes('aria-expanded="false"')
    ) {
      problems.push(`${rel}: mobile navigation lacks its accessible disclosure attributes`);
    }
    if (!header.includes('aria-label="Primary navigation"')) {
      problems.push(`${rel}: header lacks the primary navigation landmark label`);
    }
    // The /modes label/title mismatch is fixed: no link named Modes, and the
    // model graph page is reachable by its own title.
    if (/href="\/modes\/?"[^>]*>\s*Modes\s*</i.test(html) || /<a[^>]*href="\/modes\/?"[^>]*>\s*Modes\s*<\/a>/i.test(html)) {
      problems.push(`${rel}: still links /modes with the stale "Modes" label`);
    }
    if (!footer.includes('href="/model-graph/"') || !pageText(footer).includes("The model graph")) {
      problems.push(`${rel}: footer does not link /model-graph/ as "The model graph"`);
    }
    for (const group of FOOTER_GROUPS) {
      if (!pageText(footer).includes(group.label)) {
        problems.push(`${rel}: footer lacks the "${group.label}" column`);
      }
      for (const link of group.links) {
        if (!footer.includes(`href="${link.href}"`)) {
          problems.push(`${rel}: footer lacks ${link.href}`);
        }
        if (!pageText(footer).includes(link.label)) {
          problems.push(`${rel}: footer lacks the label "${link.label}"`);
        }
      }
    }
    if (!/writing with light/i.test(pageText(footer))) {
      problems.push(`${rel}: footer lacks the name's gloss`);
    }
  }
  if (problems.length) {
    fail(GROUP_NAV, "every page carries the navigation, CTA and grouped footer", problems.slice(0, 10).join(" | "));
  } else {
    pass(
      GROUP_NAV,
      "every page carries the navigation, CTA and grouped footer",
      `${pageFiles.length} pages, ${PRIMARY_NAV.length} nav links, ${FOOTER_GROUPS.length} footer columns`
    );
  }
}

// 7. The home page hero, proof strip and use-case cards say what the site
// promises, from the data: the plain-language outcome, the two primary CTAs,
// the copyable install command, the version/conformance/licence badge, the
// use-case cards and their routes.
{
  const homeFile = join(siteDir, "index.html");
  const html = existsSync(homeFile) ? readFileSync(homeFile, "utf8") : "";
  const text = mainText(html);
  const main = mainHtml(html);
  const problems = [];
  for (const needle of [
    "Get started",
    "Try the playground",
    "cargo install selagraph-cli",
    `v${engine.version}`,
    "686 / 686",
    "686 / 686 in released 0.0.22",
    "SG-Security-010 stubs",
    "2027",
    "Edition 1.0",
    "37",
  ]) {
    if (!text.includes(needle)) problems.push(`missing "${needle}"`);
  }
  if (!text.includes(engine.license)) problems.push(`missing licence ${engine.license}`);
  if (!says(text, "model-authoring language")) problems.push("missing the model-authoring language positioning");
  if (!main.includes('href="/start/"')) problems.push("missing the Get started CTA link");
  if (!main.includes('href="/playground/"')) problems.push("missing the playground CTA link");
  if (!main.includes('href="/tools/"')) problems.push("missing the Tools link");
  if (!main.includes('href="/compare/"')) problems.push("missing the Compare link");
  if (!main.includes(`href="${engine.licenseHref}"`)) problems.push("missing the licence link");
  for (const useCase of USE_CASES) {
    if (!text.includes(useCase.cardTitle)) problems.push(`missing use-case card "${useCase.cardTitle}"`);
    if (!main.includes(`href="${useCase.route}"`)) problems.push(`missing use-case card link ${useCase.route}`);
  }
  if (problems.length) {
    fail(GROUP_HERO, "the home hero, proof strip and use-case cards render from the data", problems.slice(0, 8).join(" | "));
  } else {
    pass(
      GROUP_HERO,
      "the home hero, proof strip and use-case cards render from the data",
      `${USE_CASES.length} use-case cards, version ${engine.version}`
    );
  }
}

// 8. Every use-case page follows problem → example → what the engine provides
// today → proof → next step, with the metrics, issue links and boundary the
// data states.
{
  const problems = [];
  let checked = 0;
  for (const useCase of USE_CASES) {
    const file = join(siteDir, `use-cases/${useCase.slug}/index.html`);
    if (!existsSync(file)) {
      problems.push(`${useCase.route}: missing page`);
      continue;
    }
    checked += 1;
    const html = readFileSync(file, "utf8");
    const text = mainText(html);
    const main = mainHtml(html);
    for (const needle of [
      useCase.audience,
      useCase.problem,
      useCase.problemPoints[0],
      useCase.example.title,
      useCase.example.note,
      useCase.today.lead,
      useCase.today.points[0],
      useCase.today.boundary,
    ]) {
      if (!text.includes(needle)) problems.push(`${useCase.route}: missing copy "${needle.slice(0, 40)}"`);
    }
    for (const point of useCase.problemPoints) {
      if (!text.includes(point)) problems.push(`${useCase.route}: missing problem point`);
    }
    for (const metric of useCase.metrics) {
      if (!text.includes(metric.value)) problems.push(`${useCase.route}: missing metric ${metric.value}`);
      if (!html.includes(metric.href)) problems.push(`${useCase.route}: no link to ${metric.href}`);
    }
    for (const item of useCase.next) {
      if (!html.includes(`href="${item.href}"`)) problems.push(`${useCase.route}: missing next link ${item.href}`);
    }
    if (useCase.embedding) {
      for (const needle of [useCase.embedding.title, useCase.embedding.body, ...useCase.embedding.points]) {
        if (!text.includes(needle)) problems.push(`${useCase.route}: missing embedding copy "${needle.slice(0, 40)}"`);
      }
      for (const link of useCase.embedding.links) {
        if (!html.includes(`href="${link.href}"`)) problems.push(`${useCase.route}: missing embedding link ${link.href}`);
      }
    }
    for (const issue of useCase.issues) {
      if (!text.includes(issue.ref)) problems.push(`${useCase.route}: missing issue ${issue.ref}`);
      if (!html.includes(issue.href)) problems.push(`${useCase.route}: no link to ${issue.ref}`);
    }
    if (!main.includes('href="/start/')) problems.push(`${useCase.route}: no link to a quickstart`);
    if (!main.includes("https://www.selagraph.org/docs/")) problems.push(`${useCase.route}: no link to the docs`);
  }
  const hub = join(siteDir, "use-cases/index.html");
  if (existsSync(hub)) {
    const html = readFileSync(hub, "utf8");
    for (const useCase of USE_CASES) {
      if (!html.includes(`href="${useCase.route}"`)) problems.push(`/use-cases/: missing link ${useCase.route}`);
    }
  }
  if (problems.length) {
    fail(GROUP_USE_CASES, "every use-case page carries its problem, example, status, metrics and next step", problems.slice(0, 10).join(" | "));
  } else {
    pass(
      GROUP_USE_CASES,
      "every use-case page carries its problem, example, status, metrics and next step",
      `${checked} pages`
    );
  }
}

// 9. The comparison pages have their at-a-glance tables and when-to-choose
// sections, and the migration page has the convert walkthrough, loss report,
// round-trip classes and checklist.
{
  const problems = [];
  for (const comparison of COMPARISONS) {
    const file = join(siteDir, `compare/${comparison.slug}/index.html`);
    if (!existsSync(file)) {
      problems.push(`${comparison.route}: missing page`);
      continue;
    }
    const html = readFileSync(file, "utf8");
    const text = mainText(html);
    for (const dimension of DIMENSIONS) {
      if (!text.includes(dimension.label)) problems.push(`${comparison.route}: missing dimension ${dimension.label}`);
      if (!text.includes(SELAGRAPH_POSITION[dimension.id])) {
        problems.push(`${comparison.route}: missing Selagraph position for ${dimension.id}`);
      }
      if (!text.includes(comparison.incumbent[dimension.id])) {
        problems.push(`${comparison.route}: missing incumbent position for ${dimension.id}`);
      }
    }
    for (const item of [...comparison.whenToChoose.selagraph, ...comparison.whenToChoose.incumbent]) {
      if (!text.includes(item)) problems.push(`${comparison.route}: missing when-to-choose item`);
    }
    if (!text.includes(comparison.missing.ref)) problems.push(`${comparison.route}: missing missing-importer issue`);
    if (!html.includes(comparison.missing.href)) problems.push(`${comparison.route}: no link to the missing-importer issue`);
    if (!html.includes('href="/migrate/"')) problems.push(`${comparison.route}: no link to /migrate/`);
  }
  const hub = join(siteDir, "compare/index.html");
  if (existsSync(hub)) {
    const html = readFileSync(hub, "utf8");
    const text = mainText(html);
    for (const dimension of DIMENSIONS) {
      if (!text.includes(dimension.label)) problems.push(`/compare/: missing dimension ${dimension.label}`);
    }
    for (const comparison of COMPARISONS) {
      if (!html.includes(`href="${comparison.route}"`)) problems.push(`/compare/: missing link ${comparison.route}`);
      if (!text.includes(comparison.name)) problems.push(`/compare/: missing ${comparison.name}`);
    }
    if (!text.includes("Model interchange")) problems.push("/compare/: missing the Model interchange section");
    if (!html.includes('href="/lml-interchange/"')) problems.push("/compare/: no link to /lml-interchange/");
  } else {
    problems.push("/compare/: missing page");
  }

  const migrate = join(siteDir, "migrate/index.html");
  if (existsSync(migrate)) {
    const html = readFileSync(migrate, "utf8");
    const text = mainText(html);
    for (const step of MIGRATION.steps) {
      if (!text.includes(step.title)) problems.push(`/migrate/: missing step "${step.title}"`);
    }
    for (const command of MIGRATION.commands) {
      if (!text.includes(command)) problems.push(`/migrate/: missing command "${command}"`);
    }
    for (const item of MIGRATION.checklist) {
      if (!text.includes(item)) problems.push(`/migrate/: missing checklist item`);
    }
    for (const surface of CONVERT_SURFACES) {
      for (const alias of surface.aliases) {
        if (!text.includes(alias)) problems.push(`/migrate/: missing surface alias ${alias}`);
      }
    }
    for (const row of ROUND_TRIP_CLASSES) {
      for (const needle of [row.surface, row.construct, row.className, row.loss]) {
        if (needle !== "—" && !text.includes(needle)) problems.push(`/migrate/: missing round-trip class text "${needle}"`);
      }
    }
    for (const needle of ["loss: <path>: <reason>", "difference: <path>", "class: lossless", "--from asciidoc", "--from markdown", "--from pandoc-json"]) {
      if (!text.includes(needle)) problems.push(`/migrate/: missing "${needle}"`);
    }
    for (const issue of MIGRATION.missing.issues) {
      if (!text.includes(issue.ref)) problems.push(`/migrate/: missing issue ${issue.ref}`);
      if (!html.includes(issue.href)) problems.push(`/migrate/: no link to ${issue.ref}`);
    }
    for (const link of MIGRATION.links) {
      if (!html.includes(`href="${link.href}"`)) problems.push(`/migrate/: missing link ${link.label}`);
    }
    for (const needle of [MIGRATION.interchange.heading, MIGRATION.interchange.body, ...MIGRATION.interchange.points]) {
      if (!text.includes(needle)) problems.push(`/migrate/: missing interchange copy "${needle.slice(0, 40)}"`);
    }
    for (const issue of MIGRATION.interchange.issues) {
      if (!text.includes(issue.ref)) problems.push(`/migrate/: missing interchange issue ${issue.ref}`);
      if (!html.includes(issue.href)) problems.push(`/migrate/: no link to ${issue.ref}`);
    }
    if (!html.includes('href="/lml-interchange/"')) problems.push("/migrate/: no link to /lml-interchange/");
  } else {
    problems.push("/migrate/: missing page");
  }
  if (problems.length) {
    fail(GROUP_COMPARE, "comparisons and the migration guide render from the data", problems.slice(0, 10).join(" | "));
  } else {
    pass(
      GROUP_COMPARE,
      "comparisons and the migration guide render from the data",
      `${COMPARISONS.length} comparisons, ${DIMENSIONS.length} dimensions`
    );
  }
}

// 10. The start hub and every runtime quickstart show the real package
// channels from status.mjs, the copy buttons, the hello world and the links.
{
  const problems = [];
  const start = join(siteDir, "start/index.html");
  if (!existsSync(start)) {
    problems.push("/start/: missing page");
  } else {
    const html = readFileSync(start, "utf8");
    const text = mainText(html);
    for (const tab of INSTALL_TABS) {
      if (!text.includes(tab.registry)) problems.push(`/start/: missing registry ${tab.registry}`);
      if (!text.includes(tab.version)) problems.push(`/start/: missing version ${tab.version}`);
      for (const entry of tab.commands) {
        if (!text.includes(entry.command)) problems.push(`/start/: missing command "${entry.command}"`);
      }
      if (!html.includes(`href="${tab.quickstart}"`)) problems.push(`/start/: no link to ${tab.quickstart}`);
    }
    for (const path of START_PATHS) {
      if (!text.includes(path.title)) problems.push(`/start/: missing path "${path.title}"`);
      if (!html.includes(`href="${path.href}"`)) problems.push(`/start/: missing path link ${path.href}`);
    }
    for (const command of HELLO_WORLD.commands) {
      if (!text.includes(command.command)) problems.push(`/start/: missing hello command "${command.command}"`);
    }
    if (!text.includes("hello.sel")) problems.push("/start/: missing hello.sel");
    if (!text.includes("no output — exit 0")) problems.push("/start/: missing the check result");
    if (!html.includes('data-copy-button')) problems.push("/start/: no copy button");
    if (!html.includes('role="tablist"') || !html.includes('role="tabpanel"')) {
      problems.push("/start/: install tabs lack ARIA tab roles");
    }
    if (!html.includes('href="https://www.selagraph.org/docs/"')) problems.push("/start/: no link to the docs");
    if (!html.includes('href="/playground/"')) problems.push("/start/: no link to the playground");
    if (!html.includes('href="/tools/"')) problems.push("/start/: no link to the tools page");
  }
  for (const runtime of QUICKSTARTS) {
    const file = join(siteDir, `start/${runtime.slug}/index.html`);
    if (!existsSync(file)) {
      problems.push(`${runtime.route}: missing page`);
      continue;
    }
    const html = readFileSync(file, "utf8");
    const text = mainText(html);
    for (const command of runtime.install) {
      if (!text.includes(command)) problems.push(`${runtime.route}: missing install "${command}"`);
    }
    if (!text.includes(runtime.version)) problems.push(`${runtime.route}: missing version ${runtime.version}`);
    if (!html.includes('data-copy-button')) problems.push(`${runtime.route}: no copy button`);
    if (!html.includes('href="/tools/')) problems.push(`${runtime.route}: no link to /tools/`);
    if (!html.includes('href="/start/"')) problems.push(`${runtime.route}: no link to /start/`);
    if (!html.includes('href="/playground/"')) problems.push(`${runtime.route}: no link to /playground/`);
  }
  // Every install command on any page names a real package of this project.
  // A dated news post states what was true on its date and is history, as in
  // the copy check above, so it is not held to today's package list.
  const allowed = new Set(["selagraph", "selagraph-cli"]);
  for (const file of htmlFiles) {
    const rel = relative(siteDir, file);
    if (DATED_POST.test(rel)) continue;
    const html = readFileSync(file, "utf8");
    for (const match of html.matchAll(/\b(?:cargo install|pip install|gem install|npm install)\s+([a-z0-9-]+)/g)) {
      if (!allowed.has(match[1])) {
        problems.push(`${rel}: install command names unknown package "${match[1]}"`);
      }
    }
  }
  if (problems.length) {
    fail(GROUP_START, "the quickstarts match the package channels in status.mjs", problems.slice(0, 10).join(" | "));
  } else {
    pass(
      GROUP_START,
      "the quickstarts match the package channels in status.mjs",
      `${QUICKSTARTS.length} quickstarts, ${INSTALL_TABS.length} install channels`
    );
  }
}

// 11. The tools page covers the CLI verbs, the runtime SDKs, the C ABI and
// wasm, editors and LSP, the MCP server and the machine-readable descriptors.
{
  const problems = [];
  const file = join(siteDir, "tools/index.html");
  if (!existsSync(file)) {
    problems.push("/tools/: missing page");
  } else {
    const html = readFileSync(file, "utf8");
    const text = mainText(html);
    for (const entry of CLI_VERBS) {
      if (!text.includes(entry.verb)) problems.push(`/tools/: missing CLI verb ${entry.verb}`);
    }
    if (!text.includes(`${CLI_VERBS.length} verbs`)) problems.push("/tools/: does not state the CLI verb count");
    for (const entry of FFI_EXPORTS) {
      if (!text.includes(entry.name)) problems.push(`/tools/: missing FFI export ${entry.name}`);
    }
    for (const sdk of RUNTIME_SDKS) {
      if (!text.includes(sdk.install)) problems.push(`/tools/: missing install ${sdk.install}`);
      if (!text.includes(sdk.version)) problems.push(`/tools/: missing version ${sdk.version}`);
      if (!html.includes(`href="${sdk.href}"`)) problems.push(`/tools/: missing link ${sdk.href}`);
      if (!html.includes(`href="${sdk.quickstart}"`)) problems.push(`/tools/: missing quickstart link ${sdk.quickstart}`);
    }
    for (const tool of MCP_TOOLS) {
      if (!text.includes(tool.name)) problems.push(`/tools/: missing MCP tool ${tool.name}`);
    }
    if (!text.includes(`${MCP_TOOLS.length} tools`)) problems.push("/tools/: does not state the MCP tool count");
    if (!text.includes(MCP_PROTOCOL.protocolVersion)) problems.push("/tools/: missing the merged MCP protocol version");
    for (const version of MCP_PROTOCOL.versions) {
      if (!text.includes(version)) problems.push(`/tools/: missing MCP protocol version ${version}`);
    }
    for (const item of MCP_RESOURCES) {
      if (!text.includes(item)) problems.push(`/tools/: missing MCP resource "${item.slice(0, 40)}"`);
    }
    for (const prompt of MCP_PROMPTS) {
      if (!text.includes(prompt)) problems.push(`/tools/: missing MCP prompt ${prompt}`);
    }
    if (!text.includes(`${MCP_RELEASED.tools} tools`)) problems.push("/tools/: does not state the released MCP tool count");
    if (!text.includes("selagraph mcp")) problems.push("/tools/: missing the MCP server command");
    if (!text.includes("selagraph lsp")) problems.push("/tools/: missing the LSP server command");
    if (!text.includes("stdio")) problems.push("/tools/: missing the stdio transport");
    if (!text.includes("mcpServers")) problems.push("/tools/: missing the MCP client configuration example");
    for (const note of MCP_NOTES) {
      if (!text.includes(note)) problems.push(`/tools/: missing MCP security note "${note.slice(0, 40)}"`);
    }
    for (const entry of DISCOVERY) {
      if (!html.includes(`href="${entry.href}"`)) problems.push(`/tools/: missing discovery link ${entry.href}`);
    }
    if (!text.includes(LML_PROFILE_SURFACE.heading)) problems.push("/tools/: missing the LML interchange section heading");
    if (!html.includes('href="/lml-interchange/"')) problems.push("/tools/: no link to /lml-interchange/");
    if (!text.includes(LML_PROFILE_SURFACE.status)) problems.push("/tools/: interchange surface does not state its status");
    for (const row of LML_PROFILE_SURFACE.rows) {
      if (!text.includes(row.surface)) problems.push(`/tools/: missing interchange surface ${row.surface}`);
      if (!text.includes(row.planned)) problems.push(`/tools/: missing interchange plan for ${row.surface}`);
      if (!html.includes(row.href)) problems.push(`/tools/: missing interchange issue ${row.ref}`);
    }
    for (const item of LML_PROFILE_SURFACE.negotiation) {
      if (!text.includes(item)) problems.push(`/tools/: missing negotiation point "${item.slice(0, 40)}"`);
    }
    for (const link of LML_PROFILE_SURFACE.links) {
      if (!html.includes(`href="${link.href}"`)) problems.push(`/tools/: missing interchange link ${link.label}`);
    }
    if (!text.includes(engine.wasmPath)) problems.push("/tools/: missing the wasm path");
    if (!text.includes(engine.wasmSha256)) problems.push("/tools/: missing the wasm sha256");
  }
  // Links from home, start and the agents use case to the tools page.
  for (const source of ["index.html", "start/index.html", "use-cases/agents/index.html"]) {
    const full = join(siteDir, source);
    if (existsSync(full) && !readFileSync(full, "utf8").includes('href="/tools/')) {
      problems.push(`${source}: no link to /tools/`);
    }
  }
  // The descriptors are machine-readable and agree with status.mjs.
  const descriptorFile = join(siteDir, "well-known/selagraph.json");
  if (!existsSync(descriptorFile)) {
    problems.push("missing well-known/selagraph.json");
  } else {
    try {
      const descriptor = JSON.parse(readFileSync(descriptorFile, "utf8"));
      if (descriptor.version !== engine.version) {
        problems.push(`descriptor version ${descriptor.version} != ${engine.version}`);
      }
      if (descriptor.license !== engine.license) problems.push("descriptor licence mismatch");
      if (
        descriptor.conformance?.cases !== CONFORMANCE.cases ||
        descriptor.conformance?.passed !== CONFORMANCE.passed ||
        descriptor.conformance?.documents !== CONFORMANCE.documents ||
        descriptor.conformance?.interchangeCases !== CONFORMANCE.interchangeCases
      ) {
        problems.push("descriptor conformance count mismatch");
      }
      if (
        descriptor.conformance?.released?.cases !== CONFORMANCE.released.cases ||
        descriptor.conformance?.released?.version !== CONFORMANCE.released.version
      ) {
        problems.push("descriptor released conformance count mismatch");
      }
      const verbs = descriptor.cli?.verbList ?? [];
      if (verbs.length !== CLI_VERBS.length || verbs.join(",") !== CLI_VERBS.map((entry) => entry.verb).join(",")) {
        problems.push("descriptor CLI verb list does not match tools.mjs");
      }
      const tools = descriptor.mcp?.tools ?? [];
      if (tools.join(",") !== MCP_TOOLS.map((entry) => entry.name).join(",")) {
        problems.push("descriptor MCP tool list does not match tools.mjs");
      }
      for (const pkg of packages) {
        const match = (descriptor.packages ?? []).find((entry) => entry.registry === pkg.registry);
        if (!match || match.version !== pkg.currentVersion) {
          problems.push(`descriptor package ${pkg.registry} version mismatch`);
        }
      }
      if (descriptor.wasm?.sha256 !== engine.wasmSha256) problems.push("descriptor wasm sha256 mismatch");
      if (descriptor.mcp?.protocolVersion !== MCP_PROTOCOL.protocolVersion) {
        problems.push("descriptor MCP protocolVersion does not match tools.mjs");
      }
    } catch (error) {
      problems.push(`descriptor is not valid JSON: ${error.message}`);
    }
  }
  const serverFile = join(siteDir, "server.json");
  if (!existsSync(serverFile)) {
    problems.push("missing server.json");
  } else {
    try {
      const server = JSON.parse(readFileSync(serverFile, "utf8"));
      if (server.version !== engine.version) problems.push(`server.json version ${server.version} != ${engine.version}`);
      if (server.command !== "selagraph" || !Array.isArray(server.args) || server.args.join(" ") !== "mcp") {
        problems.push("server.json command is not `selagraph mcp`");
      }
      if (server.protocolVersion !== MCP_PROTOCOL.protocolVersion) {
        problems.push("server.json protocolVersion does not match tools.mjs");
      }
      const tools = server.tools ?? [];
      if (tools.join(",") !== MCP_TOOLS.map((entry) => entry.name).join(",")) {
        problems.push("server.json tools do not match tools.mjs");
      }
    } catch (error) {
      problems.push(`server.json is not valid JSON: ${error.message}`);
    }
  }
  if (problems.length) {
    fail(GROUP_TOOLS, "the tools page and descriptors match the engine's tool surface", problems.slice(0, 10).join(" | "));
  } else {
    pass(
      GROUP_TOOLS,
      "the tools page and descriptors match the engine's tool surface",
      `${CLI_VERBS.length} CLI verbs, ${MCP_TOOLS.length} MCP tools, ${FFI_EXPORTS.length} C ABI exports`
    );
  }
}


/** Parse every JSON-LD script on a page; throws on invalid JSON. */
function jsonLdEntries(html) {
  const entries = [];
  for (const match of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    entries.push(JSON.parse(match[1]));
  }
  return entries;
}

function ldTypes(entries) {
  const types = new Set();
  const walk = (value) => {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!value || typeof value !== "object") return;
    const type = value["@type"];
    if (typeof type === "string") types.add(type);
    else if (Array.isArray(type)) type.forEach((entry) => types.add(entry));
    if (value["@graph"]) walk(value["@graph"]);
  };
  walk(entries);
  return types;
}

function parseFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!match) return null;
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const at = line.indexOf(":");
    if (at === -1) continue;
    const key = line.slice(0, at).trim();
    let value = line.slice(at + 1).trim();
    if (value.startsWith('"') && value.endsWith('"')) {
      try {
        value = JSON.parse(value);
      } catch {
        value = value.slice(1, -1);
      }
    }
    data[key] = value;
  }
  return data;
}

/** Map a path on this site to a file in dist, or null for the separate /docs/ collection. */
function distFileForSitePath(pathname) {
  const clean = pathname.split(/[?#]/)[0];
  if (clean.startsWith("/docs/") || clean === "/docs") return null;
  if (clean === "/" || clean === "") return join(siteDir, "index.html");
  if (clean.endsWith("/")) return join(siteDir, clean.slice(1), "index.html");
  return join(siteDir, clean.slice(1));
}


// 12. Docs hub, learn path and working-draft claims.
{
  const problems = [];
  const specFile = join(siteDir, "specifications/index.html");
  const specHtml = existsSync(specFile) ? readFileSync(specFile, "utf8") : "";
  const specText = pageText(specHtml);
  if (!specHtml) problems.push("missing /specifications/");
  for (const needle of ["Start with G2", START_HERE.title, "Edition 1.0", "Published", "HTML", "PDF", "XML", "RXL"]) {
    if (!specText.includes(needle)) problems.push(`/specifications/ missing "${needle}"`);
  }
  if (/working draft/i.test(specText)) problems.push("/specifications/ still says working draft");
  for (const doc of allDocuments) {
    if (!specText.includes(doc.title)) problems.push(`/specifications/ missing title "${doc.title}"`);
    for (const href of [doc.href, doc.sourceHref, ...doc.formats.map((format) => format.href)]) {
      if (!specHtml.includes(`href="${href}"`)) problems.push(`/specifications/ missing link ${href}`);
    }
  }
  for (const bad of [/normative series/i, /Every document is published at/i]) {
    if (bad.test(specText)) problems.push("/specifications/ carries old draft wording");
  }
  if (!specHtml.includes('href="/learn/"')) problems.push("/specifications/ does not link /learn/");
  if (!specHtml.includes('href="/examples/"')) problems.push("/specifications/ does not link /examples/");
  if (!specHtml.includes('href="/models/"')) problems.push("/specifications/ does not link /models/");

  // /docs/ belongs to the deployed Metanorma collection; the site must not shadow it.
  if (existsSync(join(siteDir, "docs")) || existsSync(join(siteDir, "docs/index.html"))) {
    problems.push("the site build shadows /docs/");
  }
  for (const source of ["src/pages/docs.astro", "src/pages/docs/index.astro", "public/docs"]) {
    if (existsSync(source)) problems.push(`the site source defines ${source}`);
  }

  const aboutFile = join(siteDir, "about/index.html");
  const aboutHtml = existsSync(aboutFile) ? readFileSync(aboutFile, "utf8") : "";
  const aboutText = pageText(aboutHtml);
  if (!/37 documents/.test(aboutText)) problems.push("/about/ lacks the 37-document count");
  if (!/Edition 1\.0/.test(aboutText)) problems.push("/about/ lacks the Edition 1.0 claim");
  if (/working drafts/i.test(aboutText)) problems.push("/about/ still says working drafts");
  if (!/Edition 1\.0/.test(aboutText) || !aboutText.includes(SERIES_REVDATE)) problems.push("/about/ lacks the edition revision date");
  if (/programmative/i.test(aboutHtml)) problems.push("/about/ contains the programmative typo");
  for (const href of ['href="/models/"', 'href="/compliance/"', 'href="/showcase/"', 'href="/benchmarks/"', 'href="/trust/"']) {
    if (!aboutHtml.includes(href)) problems.push(`/about/ does not link ${href}`);
  }

  const learnFile = join(siteDir, "learn/index.html");
  const learnHtml = existsSync(learnFile) ? readFileSync(learnFile, "utf8") : "";
  if (!learnHtml) {
    problems.push("missing /learn/");
  } else {
    for (const lesson of learnLessons) {
      if (!pageText(learnHtml).includes(lesson.title)) problems.push(`/learn/ missing lesson "${lesson.title}"`);
      for (const link of lesson.links) {
        if (!learnHtml.includes(`href="${link.href}"`)) problems.push(`/learn/ missing link ${link.href}`);
      }
    }
    for (const href of ['href="/playground/"', 'href="/examples/"', 'href="https://www.selagraph.org/docs/"']) {
      if (!learnHtml.includes(href)) problems.push(`/learn/ missing ${href}`);
    }
  }
  if (problems.length) {
    fail(GROUP_DOCS, "docs hub, learn path and edition claims", problems.slice(0, 8).join(" | "));
  } else {
    pass(GROUP_DOCS, "docs hub, learn path and edition claims", `${allDocuments.length} documents, ${learnLessons.length} lessons`);
  }
}

// 12a. The model library (R5), compliance kits, standards showcase,
// benchmarks and trust pages render their data with honest status claims.
{
  const problems = [];

  // The model library page: all 27 rows, their root classes, specification
  // links and registry modules, and the two interchange profile models.
  const modelsFile = join(siteDir, "models/index.html");
  const modelsHtml = existsSync(modelsFile) ? readFileSync(modelsFile, "utf8") : "";
  if (!modelsHtml) {
    problems.push("missing /models/");
  } else {
    const text = pageText(modelsHtml);
    for (const needle of [MODEL_LIBRARY.title, String(MODEL_LIBRARY.rows), String(MODEL_LIBRARY.registryEntries), "selm", "primmel"]) {
      if (!text.includes(needle)) problems.push(`/models/ missing "${needle}"`);
    }
    for (const row of MODEL_ROWS) {
      for (const rootClass of row.rootClasses) {
        if (!text.includes(rootClass)) problems.push(`/models/ missing root class ${rootClass} (${row.id})`);
      }
      if (!modelsHtml.includes(`href="${row.href}"`)) problems.push(`/models/ missing spec link ${row.href} (${row.id})`);
      for (const link of row.moduleLinks) {
        if (!modelsHtml.includes(`href="${link.href}"`)) problems.push(`/models/ missing registry link ${link.href}`);
      }
    }
    for (const profile of PROFILE_MODELS) {
      if (!modelsHtml.includes(`href="${profile.library}"`)) problems.push(`/models/ missing profile link ${profile.library}`);
      if (!text.includes(profile.namespace)) problems.push(`/models/ missing namespace ${profile.namespace}`);
    }
    for (const href of [MODEL_LIBRARY.r5Href, MODEL_LIBRARY.repositoryHref, MODEL_LIBRARY.catalogueHref, MODEL_LIBRARY.indexHref]) {
      if (!modelsHtml.includes(`href="${href}"`)) problems.push(`/models/ missing link ${href}`);
    }
  }

  // The compliance kits page: the three kits, their deadlines, modules and the
  // proposal boundaries (not registry models, not suite cases, not legal advice).
  const complianceFile = join(siteDir, "compliance/index.html");
  const complianceHtml = existsSync(complianceFile) ? readFileSync(complianceFile, "utf8") : "";
  if (!complianceHtml) {
    problems.push("missing /compliance/");
  } else {
    const text = pageText(complianceHtml);
    for (const kit of COMPLIANCE.kits) {
      for (const needle of [kit.name, kit.instrument, kit.deadline, kit.module, kit.namespace]) {
        if (!text.includes(needle)) problems.push(`/compliance/ missing "${needle.slice(0, 40)}"`);
      }
      if (!complianceHtml.includes(`href="${kit.dirHref}"`)) problems.push(`/compliance/ missing ${kit.dirHref}`);
      for (const link of kit.links) {
        if (!complianceHtml.includes(`href="${link.href}"`)) problems.push(`/compliance/ missing link ${link.href}`);
      }
    }
    for (const needle of ["proposal artifacts", "not legal advice", "29 proposed", "selagraph/selagraph#42", "selagraph-models#11", "testsuite#22"]) {
      if (!text.includes(needle)) problems.push(`/compliance/ missing "${needle}"`);
    }
    for (const issue of COMPLIANCE.issues) {
      if (!complianceHtml.includes(`href="${issue.href}"`)) problems.push(`/compliance/ missing issue ${issue.ref}`);
    }
  }

  // The standards showcase page: the three artifacts and the partner
  // programme — proposals only, no partner or case study claimed.
  const showcaseFile = join(siteDir, "showcase/index.html");
  const showcaseHtml = existsSync(showcaseFile) ? readFileSync(showcaseFile, "utf8") : "";
  if (!showcaseHtml) {
    problems.push("missing /showcase/");
  } else {
    const text = pageText(showcaseHtml);
    for (const artifact of SHOWCASE.artifacts) {
      if (!text.includes(artifact.title)) problems.push(`/showcase/ missing artifact ${artifact.title.slice(0, 40)}`);
      if (!showcaseHtml.includes(`href="${artifact.href}"`)) problems.push(`/showcase/ missing link ${artifact.href}`);
    }
    for (const doc of SHOWCASE.partners.documents) {
      if (!showcaseHtml.includes(`href="${doc.href}"`)) problems.push(`/showcase/ missing partner document ${doc.href}`);
    }
    for (const needle of ["No partner has been identified", "No published case study", "proposal", "selagraph/selagraph#42"]) {
      if (!text.includes(needle)) problems.push(`/showcase/ missing "${needle}"`);
    }
    if (!showcaseHtml.includes(`href="${document("alignment")}"`)) problems.push("/showcase/ missing link to A1");
  }

  // The benchmarks page: the measured operations and the honest boundary that
  // the report files are CI artifacts and the history is not published yet.
  const benchFile = join(siteDir, "benchmarks/index.html");
  const benchHtml = existsSync(benchFile) ? readFileSync(benchFile, "utf8") : "";
  if (!benchHtml) {
    problems.push("missing /benchmarks/");
  } else {
    const text = pageText(benchHtml);
    for (const entry of BENCHMARKS.measured) {
      if (!text.includes(entry.title)) problems.push(`/benchmarks/ missing measurement ${entry.title}`);
    }
    for (const needle of ["CI artifacts", "1.5x", "Asciidoctor", "selagraph/selagraph-rs#184", "benchmark-report", "ubuntu-22.04", "1.89.0"]) {
      if (!text.includes(needle)) problems.push(`/benchmarks/ missing "${needle}"`);
    }
    for (const href of [BENCHMARKS.readmeHref, BENCHMARKS.workflowHref, BENCHMARKS.repositoryHref]) {
      if (!benchHtml.includes(`href="${href}"`)) problems.push(`/benchmarks/ missing link ${href}`);
    }
  }

  // The trust page: the manifest fields, verification, the NISO TRACE and C2PA
  // mapping, the limits and the release supply chain.
  const trustFile = join(siteDir, "trust/index.html");
  const trustHtml = existsSync(trustFile) ? readFileSync(trustFile, "utf8") : "";
  if (!trustHtml) {
    problems.push("missing /trust/");
  } else {
    const text = pageText(trustHtml);
    for (const field of TRUST.manifest.fields) {
      if (!text.includes(field.key)) problems.push(`/trust/ missing manifest member ${field.key}`);
    }
    for (const [concept, member] of [...TRUST.traceMapping.rows, ...TRUST.c2paMapping.rows]) {
      if (!text.includes(concept) || !text.includes(member)) problems.push(`/trust/ missing mapping ${concept} → ${member}`);
    }
    for (const needle of ["NISO TRACE", "C2PA", "ML-DSA", "SHA3-256", "Key custody", "self-reported", "selagraph provenance create", "selagraph provenance verify", "provenance manifest", "released in the engine from 0.0.20"]) {
      if (!text.includes(needle)) problems.push(`/trust/ missing "${needle}"`);
    }
    for (const artifact of TRUST.release.artifacts) {
      if (!text.includes(artifact.name)) problems.push(`/trust/ missing release artifact ${artifact.name}`);
    }
    for (const channel of TRUST.release.channels) {
      if (!text.includes(channel.name)) problems.push(`/trust/ missing channel ${channel.name}`);
    }
    const provenance = capabilities.find((entry) => entry.id === "provenance");
    if (!provenance) problems.push("status.mjs has no provenance capability");
    else if (!trustHtml.includes(provenance.href)) problems.push("/trust/ does not link the provenance reference");
  }

  // The Tools page carries the distribution and supply-chain section.
  const toolsHtml = existsSync(join(siteDir, "tools/index.html")) ? readFileSync(join(siteDir, "tools/index.html"), "utf8") : "";
  if (toolsHtml) {
    const text = pageText(toolsHtml);
    for (const needle of [DISTRIBUTION.heading, "install.sh", "Dockerfile", "Homebrew", "action-check", "SHA256SUMS", "CycloneDX"]) {
      if (!text.includes(needle)) problems.push(`/tools/ missing "${needle}"`);
    }
    if (!toolsHtml.includes(`href="${DISTRIBUTION.docsHref}"`)) problems.push("/tools/ missing docs/distribution.md link");
  }

  // The footer carries every new page, and the new pages are in the sitemap.
  const footer = FOOTER_GROUPS.flatMap((group) => group.links).map((link) => link.href);
  for (const route of ["/models/", "/compliance/", "/showcase/", "/benchmarks/", "/trust/"]) {
    if (!footer.includes(route)) problems.push(`footer misses ${route}`);
  }

  if (problems.length) {
    fail(GROUP_CATALOGUE, "model library, compliance, showcase, benchmarks and trust pages", problems.slice(0, 10).join(" | "));
  } else {
    pass(GROUP_CATALOGUE, "model library, compliance, showcase, benchmarks and trust pages", `${MODEL_ROWS.length} models, ${COMPLIANCE.kits.length} kits, ${SHOWCASE.artifacts.length} showcase artifacts`);
  }
}

// 12b. The LML interchange page, its issue map and the interchange links.
{
  const problems = [];
  const file = join(siteDir, "lml-interchange/index.html");
  if (!existsSync(file)) {
    problems.push("missing /lml-interchange/");
  } else {
    const html = readFileSync(file, "utf8");
    const text = mainText(html);
    const interchange = capabilities.find((entry) => entry.id === "lml-interchange");
    if (!interchange) {
      problems.push("status.mjs has no lml-interchange capability");
    } else {
      if (interchange.state !== RELEASED) problems.push("lml-interchange is not recorded as released");
      if (!saysState(text, interchange)) problems.push("/lml-interchange/ does not say released");
      if (!html.includes(interchange.href)) problems.push(`/lml-interchange/ does not link ${interchange.ref}`);
    }
    for (const needle of [
      INTEROP.lede,
      INTEROP.contract.intro,
      ...INTEROP.contract.rules.flatMap((rule) => [rule.title, rule.body]),
      INTEROP.profiles.intro,
      INTEROP.profiles.note,
      ...INTEROP.profiles.reserved.flatMap((profile) => [profile.profile, profile.prefix, profile.namespace, profile.carries]),
      INTEROP.exchange.intro,
      ...INTEROP.exchange.carriers.flatMap((carrier) => [carrier.name, carrier.what]),
      ...INTEROP.exchange.steps.flatMap((step) => [step.title, step.body]),
      INTEROP.exchange.sketch.label,
      INTEROP.today.lead,
      ...INTEROP.today.points,
      INTEROP.today.boundary,
      INTEROP.program.lead,
      ...INTEROP.program.groups.flatMap((group) => [group.label, group.summary]),
      INTEROP.execution.intro,
      ...INTEROP.execution.sides.flatMap((side) => [side.label, ...side.points]),
      ...INTEROP.execution.rules,
      INTEROP.conformance.proved.body,
      ...INTEROP.conformance.planned.points,
      INTEROP.conformance.gaps,
      ...INTEROP.references.flatMap((entry) => [entry.label]),
    ]) {
      if (!text.includes(needle)) problems.push(`/lml-interchange/ missing copy "${String(needle).slice(0, 50)}"`);
    }
    for (const entry of INTEROP.references) {
      if (!html.includes(entry.href)) problems.push(`/lml-interchange/ no link to ${entry.href}`);
    }
    for (const issue of INTEROP_ISSUES) {
      if (!text.includes(issue.ref)) problems.push(`/lml-interchange/ missing issue ${issue.ref}`);
      if (!html.includes(issue.href)) problems.push(`/lml-interchange/ no link to ${issue.ref}`);
    }
    for (const merged of INTEROP_MERGED) {
      if (!text.includes(merged.ref)) problems.push(`/lml-interchange/ missing merged PR ${merged.ref}`);
      if (!html.includes(merged.href)) problems.push(`/lml-interchange/ no link to merged PR ${merged.ref}`);
    }
    for (const profile of INTEROP.profiles.reserved) {
      if (!text.includes(profile.namespace)) problems.push(`/lml-interchange/ missing namespace ${profile.namespace}`);
    }
    if (!html.includes('href="/tools/#interchange"')) problems.push("/lml-interchange/ no link to the tools interchange section");
    if (!html.includes('href="/migrate/#interchange"')) problems.push("/lml-interchange/ no link to the migrate interchange section");
  }
  // The interchange surfaces on the linked pages link back.
  for (const [rel, href] of [
    ["tools/index.html", "/lml-interchange/"],
    ["migrate/index.html", "/lml-interchange/"],
    ["compare/index.html", "/lml-interchange/"],
    ["learn/index.html", "/lml-interchange/"],
    ["index.html", "/lml-interchange/"],
    ["use-cases/standards-as-code/index.html", "/lml-interchange/"],
  ]) {
    const full = join(siteDir, rel);
    if (existsSync(full) && !readFileSync(full, "utf8").includes(`href="${href}"`)) {
      problems.push(`${rel}: no link to ${href}`);
    }
  }
  // The agent-facing descriptor records the program's state.
  const descriptorFile = join(siteDir, "well-known/selagraph.json");
  if (existsSync(descriptorFile)) {
    try {
      const descriptor = JSON.parse(readFileSync(descriptorFile, "utf8"));
      if (descriptor.interchange?.status !== RELEASED) problems.push("descriptor interchange status is not released");
      if (!descriptor.links?.interchange) problems.push("descriptor lacks links.interchange");
      for (const namespace of Object.values(descriptor.interchange?.profiles ?? {})) {
        if (!INTEROP.profiles.reserved.some((profile) => profile.namespace === namespace)) {
          problems.push(`descriptor carries an unknown interchange namespace ${namespace}`);
        }
      }
    } catch (error) {
      problems.push(`descriptor is not valid JSON: ${error.message}`);
    }
  }
  if (problems.length) {
    fail(GROUP_INTEROP, "LML interchange page, links and descriptor match the program data", problems.slice(0, 10).join(" | "));
  } else {
    pass(
      GROUP_INTEROP,
      "LML interchange page, links and descriptor match the program data",
      `${INTEROP_ISSUES.length} issues, ${INTEROP.profiles.reserved.length} profile namespaces`
    );
  }
}

// 13. Examples gallery and playground presets.
{
  const problems = [];
  const galleryFile = join(siteDir, "examples/index.html");
  const galleryHtml = existsSync(galleryFile) ? readFileSync(galleryFile, "utf8") : "";
  if (!galleryHtml) {
    problems.push("missing /examples/");
  } else {
    const cards = (galleryHtml.match(/<article[^>]*\bdata-sample\b/g) || []).length;
    if (cards !== SAMPLES.length) problems.push(`/examples/ has ${cards} cards for ${SAMPLES.length} samples`);
    for (const id of ["example-search", "example-category", "example-count"]) {
      if (!galleryHtml.includes(`id="${id}"`)) problems.push(`/examples/ missing filter control ${id}`);
    }
    if (!/aria-live="polite"/.test(galleryHtml)) problems.push("/examples/ filter count is not a live region");
  }
  for (const sample of SAMPLES) {
    if (galleryHtml) {
      if (!galleryHtml.includes(`href="/examples/${sample.slug}/"`)) problems.push(`/examples/ missing detail link ${sample.slug}`);
      if (!galleryHtml.includes(`href="${playgroundUrlForSample(sample.slug)}"`)) problems.push(`/examples/ missing playground link ${sample.slug}`);
    }
    const file = join(siteDir, "examples", sample.slug, "index.html");
    if (!existsSync(file)) {
      problems.push(`/examples/${sample.slug}/ missing`);
      continue;
    }
    const html = readFileSync(file, "utf8");
    const text = mainText(html);
    for (const needle of [sample.title, sample.feature, sample.file]) {
      if (!text.includes(needle)) problems.push(`/examples/${sample.slug}/ missing "${needle.slice(0, 40)}"`);
    }
    if (!html.includes(`href="${playgroundUrlForSample(sample.slug)}"`)) {
      problems.push(`/examples/${sample.slug}/ missing playground link`);
    }
    if (!(html.includes("<iframe") || text.includes("does not read model or data files"))) {
      problems.push(`/examples/${sample.slug}/ has neither rendered output nor diagnostics`);
    }
  }
  const playgroundFile = join(siteDir, "playground/index.html");
  const playgroundHtml = existsSync(playgroundFile) ? readFileSync(playgroundFile, "utf8") : "";
  for (const needle of ["Example preset", "Copy permalink", "Download .sel", "examples gallery", "?doc="]) {
    if (!playgroundHtml.includes(needle)) problems.push(`/playground/ page copy missing "${needle}"`);
  }
  const playgroundVue = readFileSync("src/components/Playground.vue", "utf8");
  for (const needle of ["import.meta.glob", "resolveDocParam", "permalinkFor", "downloadSource", "copyPermalink", "Examples gallery"]) {
    if (!playgroundVue.includes(needle)) problems.push(`Playground.vue missing ${needle}`);
  }
  const playgroundState = readFileSync("src/lib/playground-state.mjs", "utf8");
  for (const needle of ["encodeDocParam", "decodeDocParam", "permalinkFor", "resolveDocParam"]) {
    if (!playgroundState.includes(needle)) problems.push(`playground-state.mjs missing ${needle}`);
  }
  if (problems.length) {
    fail(GROUP_EXAMPLES, "examples gallery and playground presets", problems.slice(0, 8).join(" | "));
  } else {
    pass(GROUP_EXAMPLES, "examples gallery and playground presets", `${SAMPLES.length} samples, presets and permalinks`);
  }
}

// 14. Status, Conformance, Roadmap and /status.json from the same data.
{
  const problems = [];
  const statusFile = join(siteDir, "status/index.html");
  const statusHtml = existsSync(statusFile) ? readFileSync(statusFile, "utf8") : "";
  const statusText = pageText(statusHtml);
  for (const id of ["capability-search", "capability-category", "capability-state", "capability-runtime", "capability-count"]) {
    if (!statusHtml.includes(`id="${id}"`)) problems.push(`/status/ missing filter control ${id}`);
  }
  const rows = (statusHtml.match(/<tr[^>]*\bdata-capability\b/g) || []).length;
  if (rows !== capabilities.length) problems.push(`/status/ has ${rows} capability rows for ${capabilities.length} capabilities`);
  for (const capability of capabilities) {
    if (!statusHtml.includes(`data-category="${capability.category}"`)) problems.push(`/status/ missing category ${capability.category}`);
    if (!statusHtml.includes(`data-runtime="${capability.runtime}"`)) problems.push(`/status/ missing runtime ${capability.runtime}`);
    if (!says(statusText, capability.name)) problems.push(`/status/ missing capability ${capability.name}`);
  }
  for (const href of ['href="/conformance/"', 'href="/roadmap/"', 'href="/status.json"']) {
    if (!statusHtml.includes(href)) problems.push(`/status/ missing ${href}`);
  }

  const conformanceFile = join(siteDir, "conformance/index.html");
  const conformanceHtml = existsSync(conformanceFile) ? readFileSync(conformanceFile, "utf8") : "";
  const conformanceText = pageText(conformanceHtml);
  if (!conformanceHtml) {
    problems.push("missing /conformance/");
  } else {
    for (const needle of [
      "686 / 686",
      "686 / 686 in released 0.0.22",
      `${CONFORMANCE.interchangeCases} canonical LML interchange cases`,
      CONFORMANCE.updated,
      "selagraph test --conformance testsuite/",
      "python3 testsuite/tools/validate.py",
    ]) {
      if (!conformanceText.includes(needle)) problems.push(`/conformance/ missing "${needle}"`);
    }
    for (const entry of CONFORMANCE.classes) {
      if (!conformanceText.includes(entry.name)) problems.push(`/conformance/ missing class ${entry.name}`);
      if (!conformanceText.includes(String(entry.cases))) problems.push(`/conformance/ missing class count ${entry.cases}`);
    }
    for (const href of [CONFORMANCE.suiteRepo, CONFORMANCE.r8Href, CONFORMANCE.ciHref, ...CONFORMANCE.runtimes.map((runtime) => runtime.href), ...CONFORMANCE.runtimes.map((runtime) => runtime.quickstart)]) {
      if (!conformanceHtml.includes(`href="${href}"`)) problems.push(`/conformance/ missing link ${href}`);
    }
  }

  const roadmapFile = join(siteDir, "roadmap/index.html");
  const roadmapHtml = existsSync(roadmapFile) ? readFileSync(roadmapFile, "utf8") : "";
  if (!roadmapHtml) {
    problems.push("missing /roadmap/");
  } else {
    const roadmapText = pageText(roadmapHtml);
    for (const entry of landing) {
      if (!roadmapText.toLowerCase().includes(entry.name.toLowerCase())) problems.push(`/roadmap/ missing ${entry.name}`);
      if (!roadmapHtml.includes(entry.href)) problems.push(`/roadmap/ missing link to ${entry.ref}`);
    }
    if (landing.length === 0 && !/nothing in progress/i.test(roadmapText)) problems.push("/roadmap/ lacks the nothing-in-progress statement");
    if (!roadmapHtml.includes('href="/status.json"')) problems.push("/roadmap/ missing status.json link");
  }

  const statusJsonFile = join(siteDir, "status.json");
  if (!existsSync(statusJsonFile)) {
    problems.push("missing /status.json");
  } else {
    try {
      const data = JSON.parse(readFileSync(statusJsonFile, "utf8"));
      if (!data.schema || !data.schema.endsWith("/schemas/status.schema.json")) problems.push("status.json schema link missing");
      if (!/^\d+\.\d+\.\d+$/.test(data.schemaVersion ?? "")) problems.push("status.json schemaVersion invalid");
      if (data.version !== engine.version) problems.push(`status.json version ${data.version} != ${engine.version}`);
      if (data.updated !== engine.updated) problems.push(`status.json updated ${data.updated} != ${engine.updated}`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(data.generated ?? "")) problems.push("status.json generated date invalid");
      if (data.license !== engine.license) problems.push("status.json license mismatch");
      for (const key of ["status", "conformance", "roadmap", "release", "repository", "specifications", "models", "llms", "descriptor", "feed", "interchange", "compliance", "showcase", "benchmarks", "trust"]) {
        if (!data.links?.[key]) problems.push(`status.json missing link ${key}`);
      }
      if (!statusText.includes(`bind engine ${RUNTIME_ENGINE_VERSION}`)) {
        problems.push(`/status/ does not say the runtime packages bind engine ${RUNTIME_ENGINE_VERSION}`);
      }
      if (data.conformance?.cases !== CONFORMANCE.cases || data.conformance?.passed !== CONFORMANCE.passed) problems.push("status.json conformance counts mismatch");
      if (data.conformance?.documents !== CONFORMANCE.documents) problems.push("status.json conformance documents mismatch");
      if (data.conformance?.interchangeCases !== CONFORMANCE.interchangeCases) problems.push("status.json interchange case count mismatch");
      if (data.conformance?.released?.cases !== CONFORMANCE.released.cases || data.conformance?.released?.version !== CONFORMANCE.released.version) problems.push("status.json released conformance count mismatch");
      if ((data.conformance?.classes ?? []).length !== CONFORMANCE.classes.length) problems.push("status.json class count mismatch");
      for (const [index, entry] of (data.conformance?.classes ?? []).entries()) {
        const expected = CONFORMANCE.classes[index];
        if (!expected || entry.id !== expected.id || entry.cases !== expected.cases) problems.push(`status.json class ${entry.id} mismatch`);
      }
      if ((data.capabilities ?? []).length !== capabilities.length) problems.push("status.json capability count mismatch");
      const byId = Object.fromEntries((data.capabilities ?? []).map((entry) => [entry.id, entry]));
      for (const capability of capabilities) {
        const entry = byId[capability.id];
        if (!entry) { problems.push(`status.json missing capability ${capability.id}`); continue; }
        for (const field of ["name", "state", "category", "since", "runtime", "where", "ref", "href"]) {
          if (entry[field] !== capability[field]) problems.push(`status.json ${capability.id}.${field} mismatch`);
        }
      }
      for (const crate of crates) {
        const entry = (data.crates ?? []).find((candidate) => candidate.name === crate.name);
        if (!entry || entry.version !== crate.version) problems.push(`status.json crate ${crate.name} version mismatch`);
      }
      for (const pkg of packages) {
        const entry = (data.packages ?? []).find((candidate) => candidate.registry === pkg.registry);
        if (!entry || entry.version !== pkg.currentVersion) problems.push(`status.json package ${pkg.registry} version mismatch`);
      }
      for (const [key, link] of Object.entries(data.links ?? {})) {
        if (typeof link === "string" && link.startsWith(SITE_ORIGIN)) {
          const target = distFileForSitePath(new URL(link).pathname);
          if (target && !existsSync(target)) problems.push(`status.json link ${key} does not resolve: ${link}`);
        }
      }
    } catch (error) {
      problems.push(`status.json is not valid JSON: ${error.message}`);
    }
  }
  const schemaFile = join(siteDir, "schemas/status.schema.json");
  if (!existsSync(schemaFile)) {
    problems.push("missing /schemas/status.schema.json");
  } else {
    try {
      const schema = JSON.parse(readFileSync(schemaFile, "utf8"));
      for (const key of ["schemaVersion", "version", "updated", "conformance", "capabilities"]) {
        if (!(schema.required ?? []).includes(key)) problems.push(`status schema missing required ${key}`);
      }
    } catch (error) {
      problems.push(`status schema is not valid JSON: ${error.message}`);
    }
  }
  if (problems.length) {
    fail(GROUP_STATUS_SPLIT, "status, conformance, roadmap and status.json render from the same data", problems.slice(0, 10).join(" | "));
  } else {
    pass(GROUP_STATUS_SPLIT, "status, conformance, roadmap and status.json render from the same data", `${capabilities.length} capabilities, ${CONFORMANCE.classes.length} classes`);
  }
}

// 15. Agent surface, structured data and feeds.
{
  const problems = [];
  const llmsFile = join(siteDir, "llms.txt");
  const llmsFullFile = join(siteDir, "llms-full.txt");
  const sitemapMdFile = join(siteDir, "sitemap.md");
  for (const file of [llmsFile, llmsFullFile, sitemapMdFile]) {
    if (!existsSync(file)) problems.push(`missing ${relative(siteDir, file)}`);
  }
  if (existsSync(llmsFile)) {
    const llms = readFileSync(llmsFile, "utf8");
    for (const needle of [
      "# Selagraph", "## Start", "## Documentation", "## News",
      "/llms-full.txt", "/start/index.md", "/learn/index.md", "/examples/index.md",
      "/specifications/index.md", "/lml-interchange/index.md",
      "/models/index.md", "/compliance/index.md", "/showcase/index.md", "/benchmarks/index.md", "/trust/index.md",
      "Edition 1.0", "37 documents", "33 registry entries", "Runtime packages",
    ]) {
      if (!llms.includes(needle)) problems.push(`llms.txt missing "${needle}"`);
    }
    if (/The edition-5 specification series \(27 documents\) is published as working drafts/.test(llms)) problems.push("llms.txt still says working drafts");
    for (const match of llms.matchAll(/\((https:\/\/www\.selagraph\.org\/[^)]+)\)/g)) {
      const url = new URL(match[1]);
      const target = distFileForSitePath(url.pathname);
      if (target && !existsSync(target)) problems.push(`llms.txt link does not resolve: ${url.pathname}`);
    }
  }
  if (existsSync(llmsFullFile)) {
    const full = readFileSync(llmsFullFile, "utf8");
    if (!full.includes("canonical_url:")) problems.push("llms-full.txt lacks Markdown twin frontmatter");
    if ((full.match(/^# /gm) || []).length < 10) problems.push("llms-full.txt is too thin");
  }
  if (existsSync(sitemapMdFile)) {
    const md = readFileSync(sitemapMdFile, "utf8");
    for (const match of md.matchAll(/\((https:\/\/www\.selagraph\.org\/[^)]+)\)/g)) {
      const url = new URL(match[1]);
      const target = distFileForSitePath(url.pathname);
      if (target && !existsSync(target)) problems.push(`sitemap.md link does not resolve: ${url.pathname}`);
    }
    if (!md.includes("last updated")) problems.push("sitemap.md lacks last-updated dates");
  }

  // Per-page Markdown twins and alternates.
  let twins = 0;
  const orgOk = (entries) => {
    const types = ldTypes(entries);
    for (const type of ["Organization", "WebSite", "SoftwareSourceCode", "SoftwareApplication", "BreadcrumbList"]) {
      if (!types.has(type)) return `missing ${type}`;
    }
    const organization = entries.find((entry) => entry["@type"] === "Organization");
    if (!organization || !Array.isArray(organization.sameAs) || !organization.sameAs.includes("https://github.com/selagraph")) {
      return "Organization sameAs incomplete";
    }
    return null;
  };
  for (const file of htmlFiles) {
    const rel = relative(siteDir, file);
    if (rel === "404.html" || rel.endsWith("/404.html")) continue;
    const html = readFileSync(file, "utf8");
    if (/http-equiv="refresh"/i.test(html)) continue;
    const twinRel = rel.replace(/\.html$/, ".md");
    const twinFile = join(siteDir, twinRel);
    if (!existsSync(twinFile)) {
      problems.push(`missing Markdown twin ${twinRel}`);
      continue;
    }
    twins += 1;
    const twin = readFileSync(twinFile, "utf8");
    const fm = parseFrontmatter(twin);
    const canonicalMatch = /<link\s+rel="canonical"\s+href="([^"]+)"/i.exec(html);
    if (!fm?.canonical_url) problems.push(`${twinRel}: missing canonical_url frontmatter`);
    else if (!canonicalMatch || canonicalMatch[1] !== fm.canonical_url) problems.push(`${twinRel}: canonical_url does not match page`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fm?.last_updated ?? "")) problems.push(`${twinRel}: missing last_updated frontmatter`);
    const lastMatch = /<time[^>]*data-last-updated[^>]*>([^<]+)<\/time>/.exec(html);
    if (!lastMatch || lastMatch[1].trim() !== fm?.last_updated) problems.push(`${twinRel}: last_updated does not match page`);
    if (!/^# /m.test(twin)) problems.push(`${twinRel}: no Markdown heading`);
    const twinPath = `/${twinRel}`;
    if (!html.includes(`href="${twinPath}"`)) problems.push(`${rel}: no alternate markdown link to ${twinPath}`);

    let entries;
    try {
      entries = jsonLdEntries(html);
    } catch (error) {
      problems.push(`${rel}: invalid JSON-LD (${error.message})`);
      entries = [];
    }
    if (!entries.length) problems.push(`${rel}: no JSON-LD`);
    const orgProblem = orgOk(entries);
    if (orgProblem) problems.push(`${rel}: JSON-LD ${orgProblem}`);
    if (!/<meta\s+property="og:image"\s+content="https:\/\/www\.selagraph\.org\/og-image\.svg"/i.test(html)) {
      problems.push(`${rel}: missing og:image`);
    }
    if (!/<meta\s+name="twitter:card"\s+content="summary_large_image"/i.test(html)) {
      problems.push(`${rel}: missing twitter:card summary_large_image`);
    }
  }

  // BlogPosting, TechArticle and article metadata.
  const blogDirs = readdirSync(join(siteDir, "blog")).filter((entry) => {
    if (!/^\d{4}-\d{2}-\d{2}-/.test(entry)) return false;
    const file = join(siteDir, "blog", entry, "index.html");
    return existsSync(file) && !/http-equiv="refresh"/i.test(readFileSync(file, "utf8"));
  });
  for (const dir of blogDirs) {
    const html = readFileSync(join(siteDir, "blog", dir, "index.html"), "utf8");
    let entries = [];
    try {
      entries = jsonLdEntries(html);
    } catch {
      // Already reported.
    }
    const post = entries.find((entry) => entry["@type"] === "BlogPosting");
    if (!post) problems.push(`/blog/${dir}/ lacks BlogPosting JSON-LD`);
    else {
      for (const field of ["headline", "datePublished", "dateModified", "author", "publisher", "mainEntityOfPage", "image"]) {
        if (!post[field]) problems.push(`/blog/${dir}/ BlogPosting missing ${field}`);
      }
    }
    for (const property of ["article:published_time", "article:modified_time", "article:section"]) {
      if (!html.includes(`property="${property}"`)) problems.push(`/blog/${dir}/ missing ${property}`);
    }
    if (!/<meta\s+property="og:type"\s+content="article"/i.test(html)) problems.push(`/blog/${dir}/ og:type is not article`);
  }
  const aboutHtml = existsSync(join(siteDir, "about/index.html")) ? readFileSync(join(siteDir, "about/index.html"), "utf8") : "";
  try {
    if (aboutHtml && !ldTypes(jsonLdEntries(aboutHtml)).has("TechArticle")) problems.push("/about/ lacks TechArticle JSON-LD");
  } catch {
    // Already reported.
  }

  // Sitemap lastmod.
  const sitemapFile = join(siteDir, "sitemap-0.xml");
  if (existsSync(sitemapFile)) {
    const xml = readFileSync(sitemapFile, "utf8");
    const urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
    const missingLastmod = urls.filter((match) => !/<lastmod>\d{4}-\d{2}-\d{2}/.test(match[1]));
    if (missingLastmod.length) problems.push(`${missingLastmod.length} sitemap entries lack lastmod`);
  } else {
    problems.push("missing sitemap-0.xml");
  }

  // JSON Feed.
  const feedFile = join(siteDir, "feed.json");
  if (existsSync(feedFile)) {
    try {
      const feed = JSON.parse(readFileSync(feedFile, "utf8"));
      if (feed.version !== "https://jsonfeed.org/version/1.1") problems.push("feed.json is not JSON Feed 1.1");
      if (!Array.isArray(feed.items) || feed.items.length !== blogDirs.length) {
        problems.push(`feed.json has ${feed.items?.length ?? 0} items for ${blogDirs.length} posts`);
      }
      for (const item of feed.items ?? []) {
        for (const field of ["id", "url", "title", "date_published", "content_text"]) {
          if (!item[field]) problems.push(`feed.json item missing ${field}`);
        }
      }
    } catch (error) {
      problems.push(`feed.json is not valid JSON: ${error.message}`);
    }
  } else {
    problems.push("missing feed.json");
  }

  // Search index.
  const searchIndexFile = join(siteDir, "search-index.json");
  if (existsSync(searchIndexFile)) {
    try {
      const index = JSON.parse(readFileSync(searchIndexFile, "utf8"));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(index.generated ?? "")) problems.push("search-index.json generated date invalid");
      if (index.version !== engine.version) problems.push("search-index.json version mismatch");
      const entries = index.entries ?? [];
      const urls = new Set(entries.map((entry) => entry.url));
      if (entries.length < htmlFiles.length) problems.push("search-index.json has fewer entries than pages");
      for (const file of htmlFiles) {
        const rel = relative(siteDir, file);
        if (rel === "404.html" || rel.endsWith("/404.html")) continue;
        const html = readFileSync(file, "utf8");
        if (/http-equiv="refresh"/i.test(html)) continue;
        const route = rel === "index.html" ? "/" : `/${rel.replace(/index\.html$/, "")}`;
        if (!urls.has(`${SITE_ORIGIN}${route}`)) problems.push(`search-index.json missing page ${route}`);
      }
      for (const doc of allDocuments) {
        if (!urls.has(doc.href)) problems.push(`search-index.json missing document ${doc.href}`);
      }
      for (const dir of blogDirs) {
        if (!urls.has(`${SITE_ORIGIN}/blog/${dir}/`)) problems.push(`search-index.json missing news post ${dir}`);
      }
      for (const entry of entries) {
        for (const field of ["url", "title", "type", "text"]) {
          if (!entry[field]) problems.push(`search index entry missing ${field}`);
        }
        if (entry.url.startsWith(SITE_ORIGIN)) {
          const target = distFileForSitePath(new URL(entry.url).pathname);
          if (target && !existsSync(target)) problems.push(`search index URL does not resolve: ${entry.url}`);
        }
      }
    } catch (error) {
      problems.push(`search-index.json is not valid JSON: ${error.message}`);
    }
  } else {
    problems.push("missing search-index.json");
  }
  if (problems.length) {
    fail(GROUP_AGENT, "agent surface, structured data and feeds are generated and valid", problems.slice(0, 10).join(" | "));
  } else {
    pass(GROUP_AGENT, "agent surface, structured data and feeds are generated and valid", `${twins} Markdown twins, JSON-LD, JSON Feed, search index`);
  }
}

// 16. Search, desktop/mobile metadata, build provenance and content accuracy.
{
  const problems = [];
  for (const file of htmlFiles) {
    const rel = relative(siteDir, file);
    if (rel === "404.html" || rel.endsWith("/404.html")) continue;
    const html = readFileSync(file, "utf8");
    if (/http-equiv="refresh"/i.test(html)) continue;
    const route = rel === "index.html" ? "/" : `/${rel.replace(/index\.html$/, "")}`;
    const text = pageText(html);
    const expectedDate = lastUpdatedForPath(route);
    const lastMatch = /<time[^>]*data-last-updated[^>]*>([^<]+)<\/time>/.exec(html);
    if (!lastMatch || lastMatch[1].trim() !== expectedDate) problems.push(`${rel}: last-updated does not match site-meta (${expectedDate})`);
    if (!text.includes(BUILD_DATE)) problems.push(`${rel}: build date missing from footer`);
    if (!html.includes(BUILD_SHA_SHORT)) problems.push(`${rel}: build commit ${BUILD_SHA_SHORT} missing from footer`);
    if (html.includes("/blob/main/rice.sel")) problems.push(`${rel}: rice.sel provenance still links to main`);
    if (!html.includes(RICE_EDITION4.href)) problems.push(`${rel}: missing pinned edition-4 rice.sel link`);
    if (/programmative/i.test(html)) problems.push(`${rel}: contains the programmative typo`);
    if (/classifies and validates only/i.test(html) && rel !== "blog/2026-12-30-selagraph-0-0-7-to-0-0-15/index.html") {
      problems.push(`${rel}: stale wasm crypto claim`);
    }
    if (!/<link\s+rel="alternate"\s+hreflang="en"/i.test(html) || !/<link\s+rel="alternate"\s+hreflang="x-default"/i.test(html)) {
      problems.push(`${rel}: missing en/x-default hreflang scaffold`);
    }
  }
  const homeHtml = existsSync(join(siteDir, "index.html")) ? readFileSync(join(siteDir, "index.html"), "utf8") : "";
  for (const needle of [`hreflang="ja"`, `hreflang="fr"`, `${SITE_ORIGIN}/ja/`, `${SITE_ORIGIN}/fr/`]) {
    if (!homeHtml.includes(needle)) problems.push(`/ missing hreflang ${needle}`);
  }
  for (const locale of LOCALES) {
    const file = join(siteDir, locale.id === "en" ? "index.html" : `${locale.id}/index.html`);
    if (!existsSync(file)) continue;
    const html = readFileSync(file, "utf8");
    if (!html.includes(`<html lang="${locale.htmlLang}"`)) problems.push(`/${locale.id === "en" ? "" : `${locale.id}/`} html lang is not ${locale.htmlLang}`);
    for (const alternate of LOCALES) {
      if (!html.includes(`hreflang="${alternate.htmlLang}"`)) problems.push(`/${locale.id}/ missing hreflang=${alternate.htmlLang}`);
    }
  }
  if (!homeHtml.includes("edition-4") || !homeHtml.includes(RICE_EDITION4.short)) {
    problems.push("/ lacks the edition-4 provenance caption");
  }
  const searchHtml = existsSync(join(siteDir, "search/index.html")) ? readFileSync(join(siteDir, "search/index.html"), "utf8") : "";
  for (const needle of ['id="site-search"', 'role="search"', 'aria-live="polite"', 'fetch("/search-index.json")', "/search-index.json"]) {
    if (!searchHtml.includes(needle)) problems.push(`/search/ missing "${needle}"`);
  }
  const digestFile = join(siteDir, "blog/2026-12-31-selagraph-0-0-17-to-0-0-19/index.html");
  if (!existsSync(digestFile)) {
    problems.push("missing the 0.0.17–0.0.19 news digest");
  } else {
    const digest = pageText(readFileSync(digestFile, "utf8"));
    for (const needle of ["0.0.17", "0.0.18", "0.0.19", "pure-Rust", "selagraph-secret-v1", "selagraph-public-v1", "485"]) {
      if (!digest.includes(needle)) problems.push(`release digest missing "${needle}"`);
    }
  }
  const security = capabilities.find((entry) => entry.id === "security");
  const securityText = security?.what.join(" ") ?? "";
  if (!/pure-Rust authenticated encryption/.test(securityText)) problems.push("status.mjs security capability lacks pure-Rust wasm crypto");
  if (!/no cryptographic <code>SG-Security-010<\/code> stubs/.test(securityText)) problems.push("status.mjs security capability lacks the no-stubs statement");
  if (!/selagraph-secret-v1/.test(securityText) || !/selagraph-public-v1/.test(securityText)) problems.push("status.mjs security capability lacks the key envelope formats");
  for (const file of ["index.html", "status/index.html", "conformance/index.html", "about/index.html"]) {
    const full = join(siteDir, file);
    if (!existsSync(full)) continue;
    const text = pageText(readFileSync(full, "utf8"));
    if (/classifies and validates only|reports SG-Security-010 for cryptographic/i.test(text)) problems.push(`${file}: contradictory wasm crypto claim`);
    if (!/Edition 1\.0/.test(text)) problems.push(`${file}: no Edition 1.0 status claim`);
  }
  if (problems.length) {
    fail(GROUP_SEARCH, "search, last-updated metadata, build provenance and content accuracy", problems.slice(0, 10).join(" | "));
  } else {
    pass(GROUP_SEARCH, "search, last-updated metadata, build provenance and content accuracy", `${htmlFiles.length} pages, build ${BUILD_DATE} ${BUILD_SHA_SHORT}`);
  }
}

// Report.
const order = [
  GROUP_ROUTES,
  GROUP_FILES,
  GROUP_LISTINGS,
  GROUP_VERBATIM,
  GROUP_DESIGN,
  GROUP_HONESTY,
  GROUP_STATUS,
  GROUP_BRAND,
  GROUP_NAME,
  GROUP_LINKS,
  GROUP_COPY,
  GROUP_NAV,
  GROUP_HERO,
  GROUP_USE_CASES,
  GROUP_COMPARE,
  GROUP_START,
  GROUP_TOOLS,
  GROUP_DOCS,
  GROUP_CATALOGUE,
  GROUP_INTEROP,
  GROUP_EXAMPLES,
  GROUP_STATUS_SPLIT,
  GROUP_AGENT,
  GROUP_SEARCH,
];
const tally = { pass: 0, fail: 0 };
for (const group of order) {
  const rows = results.filter((row) => row.group === group);
  if (!rows.length) continue;
  console.log(`\n${group}`);
  for (const row of rows) {
    tally[row.status] += 1;
    const mark = row.status === "pass" ? "ok  " : "FAIL";
    console.log(`  ${mark}  ${row.label}${row.detail ? `  (${row.detail})` : ""}`);
  }
}

const failed = results.filter((row) => row.status === "fail");
console.log(`\n${tally.pass} passed, ${failed.length} failed — ${siteDir}`);
process.exit(failed.length ? 1 : 0);

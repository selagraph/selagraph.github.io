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
import { capabilities, crates, engine, IN_PROGRESS, packages, RELEASED, STATES } from "../src/data/status.mjs";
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
  MCP_CONFIG,
  MCP_NOTES,
  MCP_TOOLS,
  RUNTIME_SDKS,
} from "../src/data/tools.mjs";
import { HELLO_WORLD, INSTALL_TABS, QUICKSTARTS, START_PATHS } from "../src/data/start.mjs";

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
      "Released in selagraph 0.0.19",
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
      "The specification series",
      "References and guides",
      "The sample corpus",
      "Reading order",
      "Where the sources live",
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
    headings: ["At a glance", "Comparisons", "Migrating", ...COMPARISONS.map((entry) => entry.name)],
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
      "Machine-readable discovery",
      "selagraph mcp",
      "selagraph lsp",
      "23 verbs",
      ...MCP_TOOLS.map((tool) => tool.name),
    ],
  },
];

// Files that must exist, be non-empty, and — where it matters — say something.
const REQUIRED_FILES = [
  { file: "404.html", min: 1024, label: "404 page" },
  { file: "sitemap-index.xml", min: 120, label: "sitemap index", contains: ["<sitemapindex", "www.selagraph.org"] },
  { file: "sitemap-0.xml", min: 400, label: "page sitemap", contains: ["<urlset", "www.selagraph.org"] },
  { file: "robots.txt", min: 60, label: "robots.txt", contains: ["Sitemap: https://www.selagraph.org"] },
  { file: "favicon.svg", min: 120, label: "favicon" },
  { file: "CNAME", min: 4, label: "custom domain (CNAME)", contains: ["www.selagraph.org"] },
  { file: ".well-known/selagraph.json", min: 500, label: "site descriptor", contains: ["selagraph", "cargo install selagraph-cli"] },
  { file: "server.json", min: 250, label: "MCP server descriptor", contains: ["selagraph", "selagraph_check"] },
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
  for (const file of REQUIRED_PAGES) {
    const full = join(siteDir, file);
    if (!existsSync(full)) continue;
    const html = readFileSync(full, "utf8");
    for (const [, version] of html.matchAll(/\bfrom (\d+\.\d+\.\d+)/g)) {
      if (version !== engine.version) {
        problems.push(`${file}: says from ${version}, not ${engine.version}`);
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
    "485 / 485",
    "SG-Security-010 stubs",
    "2027",
    "working drafts",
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
  const allowed = new Set(["selagraph", "selagraph-cli"]);
  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    for (const match of html.matchAll(/\b(?:cargo install|pip install|gem install|npm install)\s+([a-z0-9-]+)/g)) {
      if (!allowed.has(match[1])) {
        problems.push(`${relative(siteDir, file)}: install command names unknown package "${match[1]}"`);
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
  const descriptorFile = join(siteDir, ".well-known/selagraph.json");
  if (!existsSync(descriptorFile)) {
    problems.push("missing .well-known/selagraph.json");
  } else {
    try {
      const descriptor = JSON.parse(readFileSync(descriptorFile, "utf8"));
      if (descriptor.version !== engine.version) {
        problems.push(`descriptor version ${descriptor.version} != ${engine.version}`);
      }
      if (descriptor.license !== engine.license) problems.push("descriptor licence mismatch");
      if (descriptor.conformance?.cases !== 485 || descriptor.conformance?.passed !== 485) {
        problems.push("descriptor conformance count mismatch");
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

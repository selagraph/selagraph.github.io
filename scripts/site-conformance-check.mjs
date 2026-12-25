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

// Every route the site promises, with the headings that must appear on it.
// `headings` are matched as substrings of the page's text content.
const REQUIRED_ROUTES = [
  {
    id: "home",
    route: "/",
    file: "index.html",
    headings: [
      "Semantics you",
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
    headings: ["A type declared as an attribute", "A type declared by reference", "Why the type is data"],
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
    id: "model",
    route: "/model/",
    file: "model/index.html",
    headings: ["Two models, one document", "Construct to node", "The semantic type is data"],
  },
  {
    id: "why",
    route: "/why/",
    file: "why/index.html",
    headings: ["The cost of implied semantics", "One document, six mechanisms", "What the sample does not settle"],
  },
  {
    id: "status",
    route: "/status/",
    file: "status/index.html",
    headings: [
      "Where the syntax stands",
      "What the implementation normalises",
      "What does not exist yet",
      "How to follow it",
      "ceradoc-ruby#614",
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
];

// Claims the site must never make, in either direction. There is no package
// named selagraph — the implementation ships inside ceradoc — so no install
// command may name it. And the implementation is released (ceradoc-ruby#614,
// in the ceradoc gem from 3.0.25), so copy that still calls it unreleased or
// in progress has drifted from the implementation's real state just as surely.
const FORBIDDEN_PATTERNS = [
  { re: /gem install\s+selagraph/i, label: "an install command (gem)" },
  { re: /npm (?:install|i)\s+selagraph/i, label: "an install command (npm)" },
  { re: /pip install\s+selagraph/i, label: "an install command (pip)" },
  { re: /implementation is in progress/i, label: "a stale in-progress claim" },
  { re: /no released parser/i, label: "a stale nothing-released claim" },
  { re: /nothing to install yet/i, label: "a stale nothing-to-install claim" },
  { re: /Co-authored-by:/i, label: "attribution trailers" },
  { re: /Generated with/i, label: "tooling attribution" },
];

// Every page but the 404 must put real Selagraph on the page: highlighted
// tokens, and the line-numbered gutter that ties a listing back to rice.sel.
const LISTING_PAGES = REQUIRED_ROUTES.map((route) => route.file);

const GROUP_ROUTES = "Required routes and headings";
const GROUP_FILES = "Required files";
const GROUP_LISTINGS = "Listings are on the page";
const GROUP_VERBATIM = "Listings are verbatim";
const GROUP_LINKS = "Internal link integrity";
const GROUP_COPY = "Copy stays within what exists";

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
// class, not for sigils specifically.
for (const file of LISTING_PAGES) {
  const full = join(siteDir, file);
  if (!existsSync(full)) continue; // already failed above
  const html = readFileSync(full, "utf8");
  const tokens = (html.match(/class="sg-[a-z]+"/g) || []).length;
  const gutters = (html.match(/code-gutter/g) || []).length;
  const provenance = /rice\.sel/.test(html);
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
// `pre` and quietly reindenting the source document.
const KNOWN_EXCERPTS = new Set(Object.values(excerpts).map((excerpt) => excerpt.code));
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

/** Group rendered lines back into listings, splitting where line numbers jump. */
function collectListings(html) {
  const listings = [];
  let current = null;
  let previous = null;
  for (const match of html.matchAll(CODE_LINE)) {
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

// 4. Internal links resolve to a built file.
const htmlFiles = walk(siteDir).filter((file) => extname(file) === ".html");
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

// 5. The copy must not promise things that do not exist yet.
const offenders = [];
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.re.test(html)) {
      offenders.push(`${relative(siteDir, file)}: ${pattern.label}`);
    }
  }
}
if (offenders.length) {
  fail(GROUP_COPY, "no unshipped claims in the copy", offenders.slice(0, 10).join(", "));
} else {
  pass(GROUP_COPY, "no unshipped claims in the copy", `${FORBIDDEN_PATTERNS.length} patterns checked`);
}

// Report.
const order = [
  GROUP_ROUTES,
  GROUP_FILES,
  GROUP_LISTINGS,
  GROUP_VERBATIM,
  GROUP_LINKS,
  GROUP_COPY,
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

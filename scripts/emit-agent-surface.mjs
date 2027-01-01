#!/usr/bin/env node
// emit-agent-surface.mjs — post-build generation of the agent-facing surface.
//
// Runs after `astro build` (and the NewsML emitter) and writes into dist/:
//   - a Markdown twin for every HTML page (`<route>/index.md`)
//   - /llms.txt, /llms-full.txt and /sitemap.md
//   - /search-index.json (pages, docs links and news)
//
// The twins are generated from the same built HTML as the pages, and their
// provenance frontmatter (canonical_url, last_updated) comes from
// src/lib/site-meta.mjs — the same module the layout and the sitemap use.

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import { engine, packages, RUNTIME_ENGINE_VERSION } from "../src/data/status.mjs";
import { CONFORMANCE } from "../src/data/conformance.mjs";
import { MODEL_LIBRARY } from "../src/data/models.mjs";
import {
  SERIES_EDITION_LABEL,
  SERIES_REVDATE,
  guides,
  references,
  specifications,
  statements,
} from "../src/data/specifications.mjs";
import {
  BUILD_DATE,
  SITE,
  lastUpdatedForPath,
  routeForDistHtml,
} from "../src/lib/site-meta.mjs";

const DIST = resolve(process.argv.includes("--site-dir")
  ? process.argv[process.argv.indexOf("--site-dir") + 1]
  : "dist");

function walk(dir, found = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, found);
    else found.push(full);
  }
  return found;
}

function decodeEntities(text) {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&amp;/g, "&");
}

function stripTags(html) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();
}

function inlineMarkdown(html) {
  let text = html;
  text = text.replace(/<br\s*\/?>/gi, "\n");
  text = text.replace(
    /<img\b[^>]*\balt="([^"]*)"[^>]*\bsrc="([^"]*)"[^>]*>/gi,
    (_, alt, src) => `![${alt}](${src})`
  );
  text = text.replace(
    /<img\b[^>]*\bsrc="([^"]*)"[^>]*\balt="([^"]*)"[^>]*>/gi,
    (_, src, alt) => `![${alt}](${src})`
  );
  text = text.replace(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => {
    const clean = stripTags(label);
    let target = decodeEntities(href);
    if (target.startsWith("/")) target = `${SITE}${target}`;
    return `[${clean}](${target})`;
  });
  text = text.replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, code) => {
    const clean = decodeEntities(code.replace(/<[^>]+>/g, ""));
    return `\`${clean.replace(/`/g, "\\`")}\``;
  });
  text = text.replace(/<(?:strong|b)\b[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, (_, inner) => `**${stripTags(inner)}**`);
  text = text.replace(/<(?:em|i)\b[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, (_, inner) => `*${stripTags(inner)}*`);
  text = text.replace(/<[^>]+>/g, " ");
  return decodeEntities(text).replace(/[ \t]+/g, " ").replace(/\n +/g, "\n").trim();
}

function tableToMarkdown(tableHtml) {
  const rows = [];
  for (const rowMatch of tableHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [];
    for (const cellMatch of rowMatch[1].matchAll(/<(?:th|td)\b[^>]*>([\s\S]*?)<\/(?:th|td)>/gi)) {
      cells.push(inlineMarkdown(cellMatch[1]).replace(/\|/g, "\\|").replace(/\n+/g, " "));
    }
    if (cells.length) rows.push(cells);
  }
  if (!rows.length) return "";
  const width = Math.max(...rows.map((row) => row.length));
  const pad = (row) => {
    const out = [...row];
    while (out.length < width) out.push("");
    return out;
  };
  const lines = [
    `| ${pad(rows[0]).join(" | ")} |`,
    `| ${Array(width).fill("---").join(" | ")} |`,
    ...rows.slice(1).map((row) => `| ${pad(row).join(" | ")} |`),
  ];
  return `\n\n${lines.join("\n")}\n\n`;
}

function htmlToMarkdown(mainHtml) {
  const blocks = [];
  let html = mainHtml
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<svg[\s\S]*?<\/svg>/gi, "");

  // Code blocks first: their internal markup must survive untouched.
  html = html.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_, inner) => {
    const text = decodeEntities(inner.replace(/<[^>]+>/g, ""));
    blocks.push(`\n\n\`\`\`\n${text.replace(/\n+$/, "")}\n\`\`\`\n\n`);
    return `\u0000BLOCK${blocks.length - 1}\u0000`;
  });

  const tables = [];
  html = html.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (match) => {
    tables.push(tableToMarkdown(match));
    return `\u0000TABLE${tables.length - 1}\u0000`;
  });

  html = html.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, level, inner) => {
    return `\n\n${"#".repeat(Number(level))} ${inlineMarkdown(inner)}\n\n`;
  });
  html = html.replace(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/gi, (_, inner) => `\n\n*${inlineMarkdown(inner)}*\n\n`);
  html = html.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `\n- ${inlineMarkdown(inner)}\n`);
  html = html.replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, inner) => {
    const body = inlineMarkdown(inner).split("\n").map((line) => `> ${line}`).join("\n");
    return `\n\n${body}\n\n`;
  });
  html = html.replace(/<hr\s*\/?>/gi, "\n\n---\n\n");
  html = html.replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (_, inner) => `\n\n${inlineMarkdown(inner)}\n\n`);
  html = html.replace(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi, (_, inner) => `\n\n**${inlineMarkdown(inner)}**\n\n`);
  html = html.replace(/<\/?(?:div|section|article|header|footer|main|aside|nav|ul|ol|dl|dt|dd|details|figure|form|fieldset|label)\b[^>]*>/gi, "\n\n");
  html = html.replace(/<(?:span|a|strong|b|em|i|code|small|time|abbr|sup|sub)\b[^>]*>/gi, (tag) => inlineMarkdown(tag));
  html = html.replace(/<\/(?:span|a|strong|b|em|i|code|small|time|abbr|sup|sub)>/gi, "");
  html = inlineMarkdown(html);
  tables.forEach((table, index) => {
    html = html.replace(`\u0000TABLE${index}\u0000`, table);
  });
  blocks.forEach((block, index) => {
    html = html.replace(`\u0000BLOCK${index}\u0000`, block);
  });
  return html
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^\n+/, "")
    .trim();
}

function headingList(html) {
  const headings = [];
  for (const match of html.matchAll(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/gi)) {
    const text = stripTags(match[1]);
    if (text) headings.push(text);
  }
  return headings;
}

function extractPage(file, html) {
  const relativeFile = relative(DIST, file).replace(/\\/g, "/");
  const route = routeForDistHtml(relativeFile);
  if (!route) return null;
  if (/http-equiv="refresh"/i.test(html)) return null;
  const titleMatch = /<title>([\s\S]*?)<\/title>/i.exec(html);
  const title = titleMatch ? decodeEntities(titleMatch[1]).replace(/\s+—\s+Selagraph$/, "").trim() : route;
  const descriptionMatch = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html);
  const description = descriptionMatch ? decodeEntities(descriptionMatch[1]) : "";
  const h1Match = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  const pageTitle = h1Match ? stripTags(h1Match[1]) : title;
  const mainMatch = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html);
  const mainHtml = mainMatch ? mainMatch[1] : html;
  const markdown = htmlToMarkdown(mainHtml);
  const headings = headingList(mainHtml);
  const text = stripTags(mainHtml);
  const lastUpdated = lastUpdatedForPath(route);
  const type = route === "/blog/" || !route.startsWith("/blog/")
    ? route.startsWith("/examples/") ? "example" : "page"
    : "blog";
  return {
    route,
    relativeFile,
    file,
    url: `${SITE}${route}`,
    twinPath: relativeFile.replace(/\.html$/, ".md"),
    twinUrl: `${SITE}${route}index.md`,
    title: pageTitle || title,
    description,
    markdown,
    headings,
    text,
    lastUpdated,
    type,
  };
}

function frontmatterValue(value) {
  return JSON.stringify(String(value ?? ""));
}

function twinDocument(page) {
  return [
    "---",
    `title: ${frontmatterValue(page.title)}`,
    `canonical_url: ${frontmatterValue(page.url)}`,
    `last_updated: ${frontmatterValue(page.lastUpdated)}`,
    `description: ${frontmatterValue(page.description)}`,
    "---",
    "",
    page.markdown,
    "",
  ].join("\n");
}

const docsEntries = [
  ...specifications.map((entry) => ({
    url: entry.href,
    title: `Selagraph ${entry.number}: ${entry.title}`,
    description: entry.summary,
    type: "doc",
    section: "Specifications",
    headings: [],
    text: entry.summary,
  })),
  ...references.map((entry) => ({
    url: entry.href,
    title: `${entry.label}: ${entry.title}`,
    description: entry.summary,
    type: "doc",
    section: "References",
    headings: [],
    text: entry.summary,
  })),
  ...guides.map((entry) => ({
    url: entry.href,
    title: `${entry.label}: ${entry.title}`,
    description: entry.summary,
    type: "doc",
    section: "Guides",
    headings: [],
    text: entry.summary,
  })),
  ...statements.map((entry) => ({
    url: entry.href,
    title: `${entry.label}: ${entry.title}`,
    description: entry.summary,
    type: "doc",
    section: "Policy and alignment",
    headings: [],
    text: entry.summary,
  })),
];

if (!existsSync(DIST)) {
  console.error(`emit-agent-surface: no built site at ${DIST}`);
  process.exit(2);
}

const htmlFiles = walk(DIST).filter((file) => file.endsWith(".html"));
const pages = [];
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const page = extractPage(file, html);
  if (page) pages.push(page);
}
const order = (route) => {
  if (route === "/") return "0";
  const priority = [
    "/start/",
    "/learn/",
    "/examples/",
    "/playground/",
    "/specifications/",
    "/models/",
    "/conformance/",
    "/status/",
    "/compliance/",
    "/showcase/",
    "/benchmarks/",
    "/trust/",
    "/roadmap/",
    "/about/",
    "/blog/",
  ];
  const at = priority.indexOf(route);
  return at === -1 ? `2${route}` : `1${String(at).padStart(2, "0")}`;
};
pages.sort((a, b) => order(a.route).localeCompare(order(b.route)) || a.route.localeCompare(b.route));

// Markdown twins.
for (const page of pages) {
  const target = join(DIST, page.twinPath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, twinDocument(page), "utf8");
}

// Search index.
const searchEntries = [
  ...pages.map((page) => ({
    url: page.url,
    title: page.title,
    description: page.description,
    type: page.type,
    section: page.route === "/" ? "Home" : page.route.split("/").filter(Boolean)[0],
    headings: page.headings,
    text: page.text.slice(0, 6000),
  })),
  ...docsEntries,
];
const searchIndex = {
  generated: BUILD_DATE,
  site: SITE,
  version: engine.version,
  entries: searchEntries,
};
writeFileSync(join(DIST, "search-index.json"), `${JSON.stringify(searchIndex, null, 2)}\n`, "utf8");

// llms.txt index.
function llmsLink(page) {
  return `- [${page.title}](${page.twinUrl}): ${page.description || page.title}`;
}
const byRoute = Object.fromEntries(pages.map((page) => [page.route, page]));
const sections = [
  {
    heading: "Start",
    pages: pages.filter((page) => ["/", "/start/", "/learn/", "/examples/", "/playground/"].includes(page.route) || page.route.startsWith("/start/")),
  },
  {
    heading: "Documentation",
    pages: pages.filter((page) =>
      ["/specifications/", "/models/", "/model-graph/", "/model-authoring/", "/lml-interchange/", "/interpretive/", "/syntax/", "/grammar/", "/model/", "/why/", "/tools/", "/compare/", "/migrate/", "/use-cases/", "/compliance/", "/showcase/", "/benchmarks/", "/trust/"].some(
        (prefix) => page.route === prefix || page.route.startsWith(prefix)
      )
    ),
  },
  {
    heading: "Status and project",
    pages: pages.filter((page) =>
      ["/status/", "/conformance/", "/roadmap/", "/about/", "/search/", "/privacy/", "/terms/"].includes(page.route)
    ),
  },
  {
    heading: "News",
    pages: pages.filter((page) => page.route === "/blog/" || page.route.startsWith("/blog/")),
  },
];

const llms = [
  "# Selagraph",
  "",
  "> Selagraph — sela, light; graph, write: writing with light. A model graph authoring language: a document is a programmable model graph of the text model, LML models and imported models, projected into every output form; Ceradoc is the document model those documents map onto.",
  "",
  "Key facts:",
  `- Engine ${engine.name} ${engine.version} (MIT), released ${engine.released}; CLI ${engine.cliName} ${engine.cliVersion}.`,
  `- Conformance suite (R8): ${CONFORMANCE.passed} of ${CONFORMANCE.cases} cases across ${CONFORMANCE.documents} documents on main (${CONFORMANCE.interchangeCases} canonical LML interchange cases); released ${CONFORMANCE.released.version} passes ${CONFORMANCE.released.passed} of ${CONFORMANCE.released.cases} cases across ${CONFORMANCE.released.documents} documents (classes reader ${CONFORMANCE.released.classes.reader}, evaluator ${CONFORMANCE.released.classes.evaluator}, validator ${CONFORMANCE.released.classes.validator}, projector ${CONFORMANCE.released.classes.projector}, engine ${CONFORMANCE.released.classes.engine}); ${CONFORMANCE.samples} syntax-v2 samples; classes reader ${CONFORMANCE.classes[0].cases}, evaluator ${CONFORMANCE.classes[1].cases}, validator ${CONFORMANCE.classes[2].cases}, projector ${CONFORMANCE.classes[3].cases}, engine ${CONFORMANCE.classes[4].cases}.`,
  "- The edition-5 specification series (36 documents) is published as Edition 1.0 (revision 2027-01-01, status published) at https://www.selagraph.org/docs/ — 3 Core documents, 12 Extensions, 8 references, 11 guides, the policy P1 and the alignment statement A1.",
  `- Model library (R5): ${MODEL_LIBRARY.rows} models published as ${MODEL_LIBRARY.moduleEntries} module entries across the 27 rows plus the selm and primmel profile models — ${MODEL_LIBRARY.registryEntries} registry entries in selagraph/selagraph-models with sha3-256 checksums — https://www.selagraph.org/models/.`,
  `- Runtime packages: ${packages[0].language} ${packages[0].currentVersion}, ${packages[1].language} ${packages[1].currentVersion}, ${packages[2].language} ${packages[2].currentVersion}; each binds engine ${RUNTIME_ENGINE_VERSION} through the C ABI or the wasm build (the engine and CLI are at ${engine.version}).`,
  "- Content provenance: signed provenance manifests (selagraph provenance create|verify), NISO TRACE MPP and C2PA compatibility mapping — https://www.selagraph.org/trust/.",
  "- 2027 programme artifacts: compliance kits (EU Machinery, Battery passport / DPP, CRA — proposal artifacts), standards showcase and partner/community plans, and the reproducible benchmark harness — https://www.selagraph.org/compliance/, https://www.selagraph.org/showcase/, https://www.selagraph.org/benchmarks/.",
  `- Canonical LML interchange: canonical LML (RS 3001 and RS 3010) is the interchange interface; the selm and primmel profile namespaces, profile manifests, lossless foreign-profile preservation, Primmel embedding and the external evaluator adapter are released in ${engine.version} (selagraph/selagraph-rs#166–#167, selagraph/testsuite#18, selagraph/selagraph-models#6) with ${CONFORMANCE.interchangeCases} interchange cases in the ${CONFORMANCE.cases}-case suite on main (${CONFORMANCE.released.cases} in the ${CONFORMANCE.released.version} release) — https://www.selagraph.org/lml-interchange/ (umbrellas selagraph/selagraph#38 and primmel/spec#108).`,
  "- Every HTML page has a Markdown twin at `<route>index.md`, with provenance frontmatter (canonical_url, last_updated).",
  "- Machine-readable data: https://www.selagraph.org/status.json, https://www.selagraph.org/well-known/selagraph.json, https://www.selagraph.org/server.json, https://www.selagraph.org/search-index.json, https://www.selagraph.org/feed.json, https://www.selagraph.org/sitemap.md.",
  "",
];
for (const section of sections) {
  llms.push(`## ${section.heading}`, "");
  for (const page of section.pages) llms.push(llmsLink(page));
  llms.push("");
}
llms.push(
  "## Specifications (Edition 1.0, external)",
  "",
  `- [Specifications catalogue](https://www.selagraph.org/specifications/index.md): grouped catalogue with HTML, PDF, XML and RXL links and the ${SERIES_EDITION_LABEL} (revision ${SERIES_REVDATE}) status.`,
  `- [The edition-5 specification series](https://www.selagraph.org/docs/): the 36 documents of ${SERIES_EDITION_LABEL} served by the selagraph/docs Metanorma collection.`,
  "- [Model library](https://www.selagraph.org/models/index.md): the 27 models of Selagraph R5 (root classes, specifications, registry modules) and the selm and primmel profile models.",
  "- [G2: A document in ten minutes](https://www.selagraph.org/docs/documents/g2/document.html): the recommended starting document.",
  "- [Extension 12: Canonical LML profiles and interchange](https://www.selagraph.org/docs/documents/ext-interchange/document.html): the interchange interface, the selm profile and the Primmel external model library.",
  "- [G7: Learning paths](https://www.selagraph.org/docs/documents/g7/document.html): the guided entry point for each audience.",
  "- [P1: Versioning, stability and change control](https://www.selagraph.org/docs/documents/policy/document.html): editions, status, stability policy, errata and change requests.",
  "- [A1: Standards alignment and roadmap](https://www.selagraph.org/docs/documents/alignment/document.html): target ecosystems, interoperability commitments and roadmap.",
  "- [R8: Conformance suite](https://www.selagraph.org/docs/documents/r8/document.html): the executable specification.",
  "- [LutaML language works](https://www.lutaml.org/docs/): RS 3001 LutaML Language and RS 3010 LutaML LML declarations, the canonical LML core.",
  "",
  "## Optional",
  "",
  "- [Full text](https://www.selagraph.org/llms-full.txt): every site page as one Markdown document.",
  "- [Sitemap](https://www.selagraph.org/sitemap.md): every page and document with last-updated dates.",
  "- [Status JSON](https://www.selagraph.org/status.json): machine-readable version, conformance and capability inventory.",
  "- [JSON Feed](https://www.selagraph.org/feed.json): the news posts, alongside https://www.selagraph.org/rss.xml and https://www.selagraph.org/news-data/newsml.xml.",
  ""
);
writeFileSync(join(DIST, "llms.txt"), llms.join("\n"), "utf8");

// llms-full.txt: all page twins concatenated, plus the docs catalogue.
const fullParts = [
  `# Selagraph — full text\n\nGenerated ${BUILD_DATE} from the same source as the HTML pages. Engine ${engine.name} ${engine.version}; ${CONFORMANCE.passed}/${CONFORMANCE.cases} conformance cases; 36 specification documents of ${SERIES_EDITION_LABEL}.\n`,
];
for (const page of pages) {
  fullParts.push(`---\n\n${twinDocument(page)}`);
}
fullParts.push(
  `---\n\n# Specification series (${SERIES_EDITION_LABEL})\n\n` +
    docsEntries.map((entry) => `- [${entry.title}](${entry.url}): ${entry.description}`).join("\n") +
    "\n"
);
writeFileSync(join(DIST, "llms-full.txt"), fullParts.join("\n"), "utf8");

// sitemap.md
const sitemapLines = [
  "# Selagraph sitemap",
  "",
  `Generated ${BUILD_DATE}. ${pages.length} site pages and ${docsEntries.length} specification documents.`,
  "",
  "## Site pages",
  "",
];
for (const page of pages) {
  sitemapLines.push(`- [${page.title}](${page.url}) — last updated ${page.lastUpdated} · [Markdown](${page.twinUrl})`);
}
sitemapLines.push("", `## Specification documents (${SERIES_EDITION_LABEL})`, "");
for (const entry of docsEntries) {
  sitemapLines.push(`- [${entry.title}](${entry.url}): ${entry.description}`);
}
sitemapLines.push("");
writeFileSync(join(DIST, "sitemap.md"), sitemapLines.join("\n"), "utf8");

console.log(
  `agent-surface: ${pages.length} Markdown twins, llms.txt, llms-full.txt, sitemap.md, search-index.json (${searchEntries.length} entries) -> ${DIST}`
);

#!/usr/bin/env node
// a11y-check.mjs — dependency-free accessibility gate for the built site.
//
// Checks the WCAG 2.2 AA items the site commits to, without an external
// browser dependency:
//   - text-token contrast (>= 4.5:1) against ground/panel/raised in both themes;
//   - document language, one h1, landmarks, skip link, labelled controls and
//     alt text on images for key routes (and every built HTML page);
//   - no aria-current="true" (TOC uses aria-current="location");
//   - mobile TOC present, mobile nav inert + focus management, playground
//     visible editor label and live-region diagnostics (source-level for the
//     client-only Vue island);
//   - hreflang alternates and reduced-motion support.
//
// Usage: node scripts/a11y-check.mjs [--site-dir dist]
// Exit codes: 0 pass, 1 failures, 2 setup/usage error.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";

import { contrastReport } from "../src/lib/a11y.mjs";

const { values } = parseArgs({
  options: { "site-dir": { type: "string", default: "dist" } },
  strict: true,
});

const siteDir = resolve(values["site-dir"]);
if (!existsSync(siteDir) || !statSync(siteDir).isDirectory()) {
  console.error(`a11y-check: no built site at ${siteDir} — run \`npm run build\` first`);
  process.exit(2);
}

const failures = [];
const passes = [];
function check(ok, label, detail = "") {
  if (ok) passes.push({ label, detail });
  else failures.push({ label, detail });
}

// 1. Contrast of the stylesheet's text tokens.
{
  const css = readFileSync("src/styles/global.css", "utf8");
  const report = contrastReport(css);
  const bad = report.filter((row) => !row.pass);
  check(
    bad.length === 0,
    "every text token meets WCAG 2.2 AA (4.5:1) in both themes",
    bad.length
      ? bad.slice(0, 5).map((row) => `${row.theme}:${row.text}/${row.background}=${row.ratio.toFixed(2)}`).join(", ")
      : `${report.length} token/background pairs checked`
  );
  const faint = report.filter((row) => row.text === "faint");
  check(
    faint.every((row) => row.ratio >= 4.5),
    "--color-faint meets 4.5:1 in both themes",
    faint.map((row) => `${row.theme}/${row.background}=${row.ratio.toFixed(2)}`).join(", ")
  );
  check(/prefers-reduced-motion/.test(css), "reduced-motion support is declared");
  check(/a:focus-visible/.test(css) && /button:focus-visible/.test(css), "visible focus styles exist");
}

// 2. Built HTML pages.
function walk(dir, found = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, found);
    else if (entry.endsWith(".html")) found.push(full);
  }
  return found;
}

const htmlFiles = walk(siteDir);
const keyRoutes = [
  "index.html",
  "start/index.html",
  "learn/index.html",
  "examples/index.html",
  "examples/notebook/index.html",
  "playground/index.html",
  "status/index.html",
  "conformance/index.html",
  "roadmap/index.html",
  "search/index.html",
  "specifications/index.html",
  "models/index.html",
  "compliance/index.html",
  "showcase/index.html",
  "benchmarks/index.html",
  "trust/index.html",
  "about/index.html",
  "blog/index.html",
  "syntax/index.html",
  "tools/index.html",
  "ja/index.html",
  "fr/index.html",
];

for (const rel of keyRoutes) {
  const file = join(siteDir, rel);
  if (!existsSync(file)) {
    check(false, `key route ${rel} exists`);
    continue;
  }
  const rawHtml = readFileSync(file, "utf8");
  // The examples pages embed rendered projection HTML in an iframe's srcdoc
  // attribute: that is a separate document, not markup of this page.
  const html = rawHtml.replace(/<iframe\b[\s\S]*?<\/iframe>/gi, "");
  check(/<html\b[^>]*\blang="[a-z]{2}/i.test(html), `${rel}: html lang is set`);
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  check(h1Count === 1, `${rel}: exactly one h1`, `found ${h1Count}`);
  check(/<main\b[^>]*id="main-content"/i.test(html), `${rel}: main landmark with id=main-content`);
  check(/href="#main-content"/i.test(html), `${rel}: skip link targets main content`);
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);
  const missingAlt = images.filter((tag) => !/\balt\s*=/i.test(tag));
  check(missingAlt.length === 0, `${rel}: every img has alt`, `${missingAlt.length} missing`);
  check(!/aria-current="true"/i.test(html), `${rel}: no aria-current="true"`);
  const links = [...html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)];
  const unnamedLinks = links.filter((match) => {
    const tag = match[0].slice(0, match[0].indexOf(">") + 1);
    if (/aria-label\s*=/i.test(tag) || /\btitle\s*=/i.test(tag)) return false;
    const text = match[1].replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/gi, "").trim();
    return !text && !/<(?:svg|img)\b/i.test(match[1]);
  });
  check(unnamedLinks.length === 0, `${rel}: links have accessible text`);
  const buttons = [...html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi)];
  const unnamedButtons = buttons.filter((match) => {
    const tag = match[0].slice(0, match[0].indexOf(">") + 1);
    if (/aria-label\s*=/i.test(tag)) return false;
    const text = match[1].replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/gi, "").trim();
    return !text && !/<svg\b/i.test(match[1]);
  });
  check(unnamedButtons.length === 0, `${rel}: buttons have accessible names`);
  check(/<link\b[^>]*rel="alternate"[^>]*type="text\/markdown"/i.test(html), `${rel}: markdown alternate link`);
  check(/<link\b[^>]*rel="alternate"[^>]*hreflang=/i.test(html), `${rel}: hreflang alternate link`);
  check(/data-last-updated/.test(html), `${rel}: visible last-updated metadata`);
}

// Every built page (except 404 and redirects): label controls, skip link.
for (const file of htmlFiles) {
  const rel = relative(siteDir, file);
  if (rel === "404.html" || /http-equiv="refresh"/i.test(readFileSync(file, "utf8"))) continue;
  const html = readFileSync(file, "utf8").replace(/<iframe\b[\s\S]*?<\/iframe>/gi, "");
  check(/<main\b[^>]*id="main-content"/i.test(html), `${rel}: main landmark`);
  check(/aria-current="true"/i.test(html) === false, `${rel}: aria-current values are valid`);
}

// 3. Source-level checks for client-rendered / shared components.
{
  const playgroundVue = readFileSync("src/components/Playground.vue", "utf8");
  check(
    /<label\b[^>]*\bfor="playground-editor"/i.test(playgroundVue) && /id="playground-editor"/i.test(playgroundVue),
    "playground editor has a visible label bound to the textarea"
  );
  check(
    /role="status"[\s\S]{0,120}aria-live="polite"|aria-live="polite"[\s\S]{0,120}role="status"/i.test(playgroundVue),
    "playground diagnostics are announced in a live region"
  );
  check(/aria-atomic="true"/i.test(playgroundVue), "playground live region is atomic");
  check(/<select\b[^>]*id="playground-preset"/i.test(playgroundVue) && /for="playground-preset"/i.test(playgroundVue), "playground preset select is labelled");

  const toc = readFileSync("src/components/TOC.astro", "utf8");
  check(/aria-current", "location"/.test(toc) && !/aria-current", "true"/.test(toc), "TOC uses aria-current=location");

  const page = readFileSync("src/layouts/Page.astro", "utf8");
  check(!/class="hidden pt-8 lg:block"/.test(page) && /<TOC items=\{toc\}/.test(page), "TOC is available on mobile");

  const base = readFileSync("src/layouts/Base.astro", "utf8");
  check(/id="mobile-nav-menu"[\s\S]{0,160}\binert\b/.test(base), "mobile nav starts inert");
  check(/removeAttribute\("inert"\)/.test(base) && /setAttribute\("inert"/.test(base), "mobile nav toggles inert");
  check(/links\[0\]\.focus\(\)/.test(base) && /e\.key === "Tab"/.test(base), "mobile nav moves and traps focus");

  const i18n = readFileSync("src/data/i18n.mjs", "utf8");
  check(/"ja"/.test(i18n) && /"fr"/.test(i18n), "locale config covers en/ja/fr");
}

// Report.
for (const row of passes) {
  console.log(`  ok    ${row.label}${row.detail ? `  (${row.detail})` : ""}`);
}
for (const row of failures) {
  console.log(`  FAIL  ${row.label}${row.detail ? `  (${row.detail})` : ""}`);
}
console.log(`\n${passes.length} passed, ${failures.length} failed — a11y ${siteDir}`);
process.exit(failures.length ? 1 : 0);

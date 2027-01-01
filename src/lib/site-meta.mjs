// Build and page metadata for the site, derived from git and the build
// environment.
//
// This module runs only at build time (Astro frontmatter, the sitemap
// serializer and the post-build agent-surface script). It never enters the
// browser bundle: the page's visible last-updated date, the footer build
// provenance, the sitemap's `lastmod` and the Markdown twins' frontmatter all
// come from this one place, so they cannot disagree.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { QUICKSTARTS } from "../data/start.mjs";
import { USE_CASES } from "../data/use-cases.mjs";
import { COMPARISONS } from "../data/comparisons.mjs";
import { SAMPLES_META } from "../data/samples.mjs";

const ROOT = process.cwd();
export const SITE = "https://www.selagraph.org";

function git(args, fallback = "") {
  try {
    return execFileSync("git", args, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return fallback;
  }
}

function gitDate(path) {
  const value = git(["log", "-1", "--format=%cs", "--", path]);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

function newest(...dates) {
  const valid = dates.filter(Boolean).sort();
  return valid.length ? valid[valid.length - 1] : null;
}

const SOURCE_DATE = gitDate("src");
const BUILD_FALLBACK = process.env.SITE_BUILD_DATE || null;

/** The UTC build date (YYYY-MM-DD). Overridable for reproducible builds. */
export const BUILD_DATE =
  BUILD_FALLBACK || SOURCE_DATE || new Date().toISOString().slice(0, 10);

/** The full build commit SHA, from CI or the local checkout. */
export const BUILD_SHA = process.env.GITHUB_SHA || git(["rev-parse", "HEAD"], "local");

/** The short commit SHA shown in the footer. */
export const BUILD_SHA_SHORT = BUILD_SHA.length >= 7 ? BUILD_SHA.slice(0, 7) : BUILD_SHA;

/** Whether the build SHA is a real commit that can be linked to. */
export const BUILD_SHA_IS_COMMIT = /^[0-9a-f]{7,40}$/i.test(BUILD_SHA);

/** The commit URL of the site build, or null when built outside git. */
export const BUILD_COMMIT_HREF = BUILD_SHA_IS_COMMIT
  ? `https://github.com/selagraph/selagraph.github.io/commit/${BUILD_SHA}`
  : null;

function normalizeRoute(pathname) {
  let value = String(pathname || "/").split(/[?#]/)[0];
  try {
    value = decodeURIComponent(value);
  } catch {
    // Keep the raw path when it is not valid percent-encoding.
  }
  if (value.endsWith("/index.html")) value = value.slice(0, -"index.html".length);
  else if (value.endsWith(".html")) value = value.slice(0, -".html".length);
  if (!value.startsWith("/")) value = `/${value}`;
  if (!value.endsWith("/")) value = `${value}/`;
  return value;
}

let pageDatesCache = null;

/** Route -> last-updated date, from git history of the page's source. */
export function pageDates() {
  if (pageDatesCache) return pageDatesCache;
  const dates = {};
  const set = (route, ...files) => {
    const value = newest(...files.map(gitDate)) || BUILD_DATE;
    dates[normalizeRoute(route)] = value;
  };
  const setFromFiles = (route, ...relativeFiles) => {
    set(route, ...relativeFiles.filter((file) => existsSync(join(ROOT, file))));
  };

  // Static page files under src/pages.
  const pagesRoot = join(ROOT, "src/pages");
  if (existsSync(pagesRoot)) {
    const walk = (dir) => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        const stat = statSync(full);
        if (stat.isDirectory()) {
          walk(full);
          continue;
        }
        if (!entry.endsWith(".astro")) continue;
        const rel = relative(pagesRoot, full).replace(/\\/g, "/");
        if (rel.includes("[")) continue;
        let route;
        if (rel === "index.astro") route = "/";
        else if (rel.endsWith("/index.astro")) route = `/${rel.slice(0, -"index.astro".length)}`;
        else route = `/${rel.slice(0, -".astro".length)}/`;
        setFromFiles(route, `src/pages/${rel}`);
      }
    };
    walk(pagesRoot);
  }

  // Shared data gives the pages that render from status and learn their date.
  for (const route of ["/", "/status/", "/conformance/", "/roadmap/", "/about/"]) {
    if (dates[normalizeRoute(route)]) {
      dates[normalizeRoute(route)] = newest(
        dates[normalizeRoute(route)],
        gitDate("src/data/status.mjs")
      );
    }
  }
  for (const route of ["/", "/specifications/", "/learn/", "/examples/"]) {
    dates[normalizeRoute(route)] = newest(
      dates[normalizeRoute(route)],
      gitDate("src/data/specifications.mjs")
    );
  }
  for (const [route, module] of [
    ["/", "src/data/models.mjs"],
    ["/specifications/", "src/data/models.mjs"],
    ["/models/", "src/data/models.mjs"],
    ["/compliance/", "src/data/compliance.mjs"],
    ["/showcase/", "src/data/showcase.mjs"],
    ["/benchmarks/", "src/data/benchmarks.mjs"],
    ["/trust/", "src/data/trust.mjs"],
    ["/tools/", "src/data/trust.mjs"],
    ["/about/", "src/data/specifications.mjs"],
  ]) {
    dates[normalizeRoute(route)] = newest(dates[normalizeRoute(route)], gitDate(module));
  }

  // Locale landing pages.
  for (const locale of ["ja", "fr"]) {
    setFromFiles(`/${locale}/`, "src/pages/[locale]/index.astro", "src/data/i18n.mjs");
  }

  // Dynamic pages rendered from data modules.
  for (const entry of QUICKSTARTS) {
    setFromFiles(entry.route, "src/pages/start/[runtime].astro", "src/data/start.mjs");
  }
  for (const entry of USE_CASES) {
    setFromFiles(entry.route, "src/pages/use-cases/[slug].astro", "src/data/use-cases.mjs");
  }
  for (const entry of COMPARISONS) {
    setFromFiles(entry.route, "src/pages/compare/[slug].astro", "src/data/comparisons.mjs");
  }
  for (const entry of SAMPLES_META) {
    setFromFiles(`/examples/${entry.slug}/`, "src/pages/examples/[slug].astro", "src/data/samples.mjs", `src/data/samples/${entry.file}`);
  }

  // Blog posts.
  const blogRoot = join(ROOT, "src/content/blog");
  if (existsSync(blogRoot)) {
    for (const entry of readdirSync(blogRoot)) {
      if (!entry.endsWith(".md")) continue;
      const slug = entry.slice(0, -".md".length);
      setFromFiles(`/blog/${slug}/`, `src/content/blog/${entry}`, "src/pages/blog/[slug].astro");
    }
  }

  pageDatesCache = dates;
  return dates;
}

/** The last-updated date of a route, from git history, else the build date. */
export function lastUpdatedForPath(pathname) {
  const route = normalizeRoute(pathname);
  return pageDates()[route] || BUILD_DATE;
}

/** The last-updated date for an absolute URL on this site. */
export function lastUpdatedForUrl(url) {
  try {
    return lastUpdatedForPath(new URL(url).pathname);
  } catch {
    return BUILD_DATE;
  }
}

/** The Markdown twin path for a route: `/about/` -> `/about/index.md`. */
export function markdownTwinPath(pathname) {
  return `${normalizeRoute(pathname)}index.md`;
}

/** The absolute Markdown twin URL for a route. */
export function markdownTwinUrl(pathname) {
  return `${SITE}${markdownTwinPath(pathname)}`;
}

/** The absolute canonical URL for a route. */
export function canonicalUrl(pathname) {
  return `${SITE}${normalizeRoute(pathname)}`;
}

/** Normalise a route path (exported for the post-build script). */
export function normalizeRoutePath(pathname) {
  return normalizeRoute(pathname);
}

/** Route derived from a built dist HTML file, or null for 404/redirects. */
export function routeForDistHtml(relativeFile) {
  const rel = relativeFile.replace(/\\/g, "/");
  if (rel === "404.html" || rel.endsWith("/404.html")) return null;
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return `/${rel.slice(0, -"index.html".length)}`;
  if (rel.endsWith(".html")) return `/${rel.slice(0, -".html".length)}/`;
  return null;
}

/** Route derived from a Markdown twin file, or null. */
export function routeForMarkdownTwin(relativeFile) {
  const rel = relativeFile.replace(/\\/g, "/");
  if (rel === "index.md") return "/";
  if (rel.endsWith("/index.md")) return `/${rel.slice(0, -"index.md".length)}`;
  return null;
}

import { defineConfig } from "astro/config";
import vue from "@astrojs/vue";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { lastUpdatedForUrl } from "./src/lib/site-meta.mjs";

export default defineConfig({
  // Collapse whitespace to a single space (pre-7 behavior) instead of
  // JSX-style removal, which glued text to adjacent inline elements.
  compressHTML: true,
  integrations: [
    vue(),
    sitemap({
      // Every entry carries the same git-derived last-updated date the page
      // footer and the Markdown twins show.
      serialize(item) {
        return { ...item, lastmod: lastUpdatedForUrl(item.loc) };
      },
    }),
  ],
  vite: { plugins: [tailwindcss()] },
  site: "https://www.selagraph.org",
  redirects: {
    "/modes": "/model-graph/",
    "/modes/": "/model-graph/",
    // Per-version release notes folded into the 0.0.7-0.0.15 digest
    // (2026-12-30). A published URL is forever: each resolves to the
    // digest section that carries its material.
    "/blog/2026-12-29-selagraph-0-0-7":
      "/blog/2026-12-30-selagraph-0-0-7-to-0-0-15/#007-the-engine-and-the-runtime-packages",
    "/blog/2026-12-30-selagraph-0-0-10":
      "/blog/2026-12-30-selagraph-0-0-7-to-0-0-15/#0010-registry-diff-and-merge-pdf-and-svg-and-static-checking",
    "/blog/2026-12-30-selagraph-0-0-13":
      "/blog/2026-12-30-selagraph-0-0-7-to-0-0-15/#0013-source-maps-localization-interop-and-the-model-library",
    "/blog/2026-12-30-selagraph-0-0-14":
      "/blog/2026-12-30-selagraph-0-0-7-to-0-0-15/#0014-incremental-and-streaming-evaluation-conformance-classes-and-the-change-verbs",
    "/blog/2026-12-30-selagraph-0-0-15":
      "/blog/2026-12-30-selagraph-0-0-7-to-0-0-15/#0015-the-security-pipeline-and-the-selagraph-model-files",
  },
});

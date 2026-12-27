import { defineConfig } from "astro/config";
import vue from "@astrojs/vue";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Collapse whitespace to a single space (pre-7 behavior) instead of
  // JSX-style removal, which glued text to adjacent inline elements.
  compressHTML: true,
  integrations: [vue(), sitemap()],
  vite: { plugins: [tailwindcss()] },
  site: "https://www.selagraph.org",
  redirects: {
    "/modes": "/model-graph/",
    "/modes/": "/model-graph/",
  },
});

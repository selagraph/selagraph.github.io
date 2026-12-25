import { defineConfig } from "astro/config";
import vue from "@astrojs/vue";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  integrations: [vue(), sitemap()],
  vite: { plugins: [tailwindcss()] },
  site: "https://www.selagraph.org",
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { AA_NORMAL, contrastReport, parseThemeTokens } from "../src/lib/a11y.mjs";

const CSS = readFileSync("src/styles/global.css", "utf8");

test("every text token meets WCAG 2.2 AA contrast in both themes", () => {
  const rows = contrastReport(CSS);
  const failed = rows.filter((row) => !row.pass);
  assert.equal(
    failed.length,
    0,
    failed.map((row) => `${row.theme}:${row.text}/${row.background}=${row.ratio.toFixed(2)}`).join(", ")
  );
  for (const row of rows) {
    assert.ok(row.ratio >= AA_NORMAL, `${row.theme} ${row.text}/${row.background} is ${row.ratio.toFixed(2)}`);
  }
});

test("--color-faint is at least 4.5:1 in both themes", () => {
  const tokens = parseThemeTokens(CSS);
  assert.notEqual(tokens.dark.faint, "#636c7b", "dark faint is the old failing value");
  assert.notEqual(tokens.light.faint, "#6f7683", "light faint is the old failing value");
  for (const row of contrastReport(CSS).filter((entry) => entry.text === "faint")) {
    assert.ok(row.ratio >= 4.5, `${row.theme} faint/${row.background} is ${row.ratio.toFixed(2)}`);
  }
});

test("reduced motion and visible focus styles are present", () => {
  assert.match(CSS, /prefers-reduced-motion/);
  assert.match(CSS, /a:focus-visible/);
  assert.match(CSS, /button:focus-visible/);
});

test("the TOC is available on mobile and uses aria-current=location", () => {
  const page = readFileSync("src/layouts/Page.astro", "utf8");
  assert.doesNotMatch(page, /class="hidden pt-8 lg:block"/);
  assert.match(page, /<TOC items=\{toc\}/);
  assert.match(page, /order-first/);
  const toc = readFileSync("src/components/TOC.astro", "utf8");
  assert.match(toc, /aria-current", "location"/);
  assert.doesNotMatch(toc, /aria-current", "true"/);
});

test("the mobile nav is inert while closed and manages focus", () => {
  const base = readFileSync("src/layouts/Base.astro", "utf8");
  assert.match(base, /id="mobile-nav-menu"[\s\S]{0,200}\binert\b/);
  assert.match(base, /removeAttribute\("inert"\)/);
  assert.match(base, /setAttribute\("inert"/);
  assert.match(base, /links\[0\]\.focus\(\)/);
  assert.match(base, /e\.key === "Tab"/);
  assert.match(base, /e\.key === "Escape"/);
  assert.match(base, /skip to content|Skip to content/i);
  assert.match(base, /id="main-content"/);
});

test("the playground has a visible editor label and live-region diagnostics", () => {
  const playground = readFileSync("src/components/Playground.vue", "utf8");
  assert.match(playground, /<label\b[^>]*\bfor="playground-editor"/);
  assert.match(playground, /id="playground-editor"/);
  assert.match(playground, /role="status"/);
  assert.match(playground, /aria-live="polite"/);
  assert.match(playground, /aria-atomic="true"/);
  assert.doesNotMatch(playground, /aria-label="Selagraph document"/);
  assert.match(playground, /id="playground-preset"/);
  assert.match(playground, /for="playground-preset"/);
});

test("locale configuration and hreflang scaffolding cover en, ja and fr", async () => {
  const { LOCALES, TRANSLATIONS, hreflangAlternates } = await import("../src/data/i18n.mjs");
  assert.deepEqual(LOCALES.map((locale) => locale.id), ["en", "ja", "fr"]);
  for (const locale of LOCALES) {
    assert.ok(TRANSLATIONS[locale.id], `no translation for ${locale.id}`);
    assert.equal(TRANSLATIONS[locale.id].htmlLang, locale.htmlLang);
    assert.ok(TRANSLATIONS[locale.id].title.length > 10);
  }
  const home = hreflangAlternates("/");
  assert.deepEqual(home.map((entry) => entry.hreflang), ["en", "ja", "fr", "x-default"]);
  assert.equal(home.find((entry) => entry.hreflang === "ja").href, "https://www.selagraph.org/ja/");
  const about = hreflangAlternates("/about/");
  assert.deepEqual(about.map((entry) => entry.hreflang), ["en", "x-default"]);
  const base = readFileSync("src/layouts/Base.astro", "utf8");
  assert.match(base, /hreflang=\{alternate\.hreflang\}/);
  assert.match(base, /type="text\/markdown"/);
  assert.match(base, /summary_large_image/);
});

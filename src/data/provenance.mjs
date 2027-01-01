// The provenance of the corpus and grammar excerpts quoted on this site.
//
// The syntax excerpts in src/data/excerpts.mjs are quoted verbatim from the
// edition-4 `rice.sel`. The edition-5 rewrite replaced that file on main on
// 2026-12-29, so a link to `main/rice.sel` would no longer show the lines the
// gutters cite. The link is pinned to the last edition-4 revision before the
// rewrite — verified as the parent of the rewrite commit e81cee2 in
// selagraph/selagraph.

export const RICE_EDITION4 = {
  repository: "https://github.com/selagraph/selagraph",
  commit: "9b3db83f2e41ab5b566e8b18ff1740677caa150e",
  short: "9b3db83",
  date: "2026-12-26",
  edition: "edition 4",
  lines: 827,
  href: "https://github.com/selagraph/selagraph/blob/9b3db83f2e41ab5b566e8b18ff1740677caa150e/rice.sel",
  label: "edition-4 rice.sel at 9b3db83",
  caption:
    "Every Selagraph syntax excerpt on this site is quoted verbatim from the edition-4 rice.sel at commit 9b3db83 (2026-12-26) — the last revision before the edition-5 model-fill-in rewrite. Line numbers in each listing's gutter refer to that revision.",
};

export const EDITION5_REWRITE = {
  commit: "e81cee252227e509f092e1aa2b95ee74f773d969",
  short: "e81cee2",
  date: "2026-12-29",
  href: "https://github.com/selagraph/selagraph/blob/e81cee252227e509f092e1aa2b95ee74f773d969/rice.sel",
  label: "edition-5 model fill-in rewrite",
};

/** The grammar source quoted by the grammar excerpts. */
export const GRAMMAR_SOURCE = {
  repository: "https://github.com/selagraph/selagraph-rs",
  tag: "selagraph-v0.0.22",
  path: "selagraph/grammar/selagraph.parg",
  href: "https://github.com/selagraph/selagraph-rs/blob/selagraph-v0.0.22/selagraph/grammar/selagraph.parg",
  artifactHref:
    "https://github.com/selagraph/selagraph-rs/blob/selagraph-v0.0.22/selagraph/grammar/selagraph.artifact.json",
  label: "selagraph.parg at selagraph-v0.0.22",
};

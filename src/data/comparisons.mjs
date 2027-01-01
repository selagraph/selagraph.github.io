// The comparison and migration content: how Selagraph relates to the incumbent
// document formats and toolchains, and the guide from them.
//
// /compare/ and /compare/<slug>/ render from COMPARISONS; /migrate/ renders
// from MIGRATION. Both are held to scripts/site-conformance-check.mjs and
// tests/comparisons.test.mjs. The claims about Selagraph are limited to what
// src/data/status.mjs records for the current engine release, and the claims about a
// missing importer link the open issue that tracks it.

import { capabilities, engine } from "./status.mjs";
import { document, DOCS } from "./specifications.mjs";

const capability = (id) => capabilities.find((entry) => entry.id === id);

/**
 * The dimensions every comparison table has, in order. Each comparison supplies
 * one cell per dimension for the incumbent; Selagraph's own cell is
 * SELAGRAPH_POSITION, shared by every page so the comparison is consistent.
 */
export const DIMENSIONS = [
  { id: "semantics", label: "Semantics" },
  { id: "vocabulary", label: "Vocabulary authoring" },
  { id: "validation", label: "Validation and assertions" },
  { id: "projections", label: "Projections" },
  { id: "diff-merge", label: "Diff and merge" },
  { id: "model-data", label: "Model as data" },
  { id: "license", label: "Licenses" },
  { id: "maturity", label: "Maturity" },
];

/** Selagraph's position, for engine 0.0.22. */
export const SELAGRAPH_POSITION = {
  semantics:
    "Types are values declared by imported models: a section, note or requirement states its type; the parser knows no domain keyword.",
  vocabulary:
    "A vocabulary is written in LML or a Selagraph model file (.lml / .selm) and imported with `use`; the model registry and lockfile pin versions and sha3-256 checksums.",
  validation:
    "`assert` and rules evaluate over the document's own graph; `selagraph check` reports stable diagnostic codes with source spans; static checking runs before evaluation.",
  projections:
    "One graph projects deterministically to json, yaml, xml, csv, text, jsonld, html, pdf, svg, json-schema, rdf, skos and more; views are the default projection; lossy targets report loss.",
  "diff-merge":
    "Semantic diff by node identity and slot, three-way merge with conflict reports, atomic change sets and review annotations (Extension 10).",
  "model-data":
    "The document is a typed model graph; the vocabulary is data; introspection (types.available, model.describe) and machine-readable model descriptions are built in.",
  license: "MIT for the engine, CLI and runtime packages; specifications and site prose CC BY 4.0.",
  maturity:
    `Engine ${engine.version} released on crates.io (pre-1.0); 686 of 686 conformance cases across 16 documents on main and in the released ${engine.version} engine (23 canonical LML interchange cases); 36 specification documents of Edition 1.0 (revision 2027-01-01); 27 models in the R5 model library catalogue; runtime packages on PyPI, RubyGems and npm.`,
};

export const COMPARISONS = [
  {
    id: "asciidoc",
    slug: "asciidoc",
    route: "/compare/asciidoc/",
    name: "AsciiDoc and Antora",
    shortName: "AsciiDoc",
    brief: false,
    summary:
      "AsciiDoc is a mature prose markup language with a strong processor ecosystem (Asciidoctor, Antora). Selagraph shares the prose shorthand but makes the document's semantics data and gives the graph assertions and deterministic projections.",
    incumbent: {
      semantics:
        "Markup conventions and roles (`[NOTE]`, `[role]`, attributes); the processor's AST is not a typed vocabulary shared with the source.",
      vocabulary:
        "Asciidoctor extensions (Ruby/JS) and Antora configuration; behaviour is code, not a declarative model imported by the document.",
      validation:
        "No in-document assertion language; lint and link checks are external (e.g. Vale, CI).",
      projections:
        "Asciidoctor converters to HTML, DocBook and PDF (Asciidoctor PDF); Antora publishes a site; output shapes are processor choices, not model mappings.",
      "diff-merge": "Line-based text diff; no semantic diff or merge by node identity.",
      "model-data":
        "Processor AST in memory; no model-as-data vocabulary or introspection in the document.",
      license: "Asciidoctor MIT; Antora MPL-2.0.",
      maturity: "Mature and widely used, with a large ecosystem and tooling.",
    },
    whenToChoose: {
      selagraph: [
        "The document's semantics must be data: typed clauses, typed metadata and a vocabulary you control.",
        "You want assertions, semantic diff and several deterministic outputs from one source graph.",
        "You need to fill a domain model (ISO, Relaton, Glossarist, Pubid, UnitsML) from the same text.",
      ],
      incumbent: [
        "You need a mature, broad prose syntax today with an established site toolchain (Antora).",
        "Your workflow is plain technical documentation with no custom semantic layer.",
        "You want the widest existing corpus, themes and extensions without authoring a model.",
      ],
    },
    migration:
      "`selagraph convert --from asciidoc` reads headings, paragraphs, lists, tables and code blocks losslessly; inline formatting roles with no graph equivalent are reported as losses. Selagraph projects back to AsciiDoc with `--from sel --to asciidoc --round-trip`.",
    missing: {
      text: "DocBook, DITA, RST and LaTeX are not direct surfaces of selagraph convert; the AsciiDoc surface is released in 0.0.20, and the NISO STS, JATS, DITA, S1000D, iiRDS, AAS, LinkML, SHACL, OWL and XLIFF 2.2 adapters are released in 0.0.20.",
      ref: "selagraph/selagraph-rs#149",
      href: "https://github.com/selagraph/selagraph-rs/issues/149",
    },
    links: [
      { label: "G1: Coming from AsciiDoc, Markdown and RST", href: document("g1") },
      { label: "R2: Rosetta — AsciiDoc, Markdown, RST and Selagraph", href: document("r2") },
      { label: "Migrate", href: "/migrate/" },
    ],
  },
  {
    id: "markdown",
    slug: "markdown",
    route: "/compare/markdown/",
    name: "Markdown docs-as-code",
    shortName: "Markdown",
    brief: false,
    summary:
      "Markdown is the most widely read text format, with a large static-site toolchain. Selagraph keeps the shared prose shorthand and replaces flavors and plugins with one typed graph, model import and assertions.",
    incumbent: {
      semantics:
        "Minimal shared syntax; semantics come from flavor extensions (GFM, MDX, MyST) and raw HTML, interpreted by each tool.",
      vocabulary:
        "Plugins (remark/rehype, MkDocs plugins, Docusaurus plugins); no document-level declarative vocabulary.",
      validation:
        "Link checkers and linters; no in-document assertions or model validation.",
      projections:
        "Static site generators render HTML; PDF needs separate tooling; output differs by implementation.",
      "diff-merge": "Excellent line-based text diff; no semantic merge by node identity.",
      "model-data": "ASTs differ by implementation; no standard typed document model.",
      license: "CommonMark specification CC BY-SA 4.0; implementations have their own licenses.",
      maturity: "The most widely supported text format; very mature.",
    },
    whenToChoose: {
      selagraph: [
        "The content has structure that tools must agree on: typed clauses, metadata, terms or requirements.",
        "You want the document to check itself and project to several targets deterministically.",
        "You are filling a model (concepts, citations, identifiers, units) rather than only writing prose.",
      ],
      incumbent: [
        "You want maximum ubiquity and the simplest possible authoring surface.",
        "A static-site generator already fits your publishing workflow.",
        "The content is prose with little or no semantic structure.",
      ],
    },
    migration:
      "`selagraph convert --from markdown` reads headings of depth one to six, paragraphs, lists and code losslessly; a heading deeper than six is reported as a loss, and raw HTML is kept as a raw block (normalized). A Selagraph document round-trips to Markdown with `--from sel --to markdown --round-trip`.",
    missing: {
      text: "The Markdown surface is released in 0.0.20. The LinkML, SHACL and OWL adapters are released in 0.0.20; further interpretation of other schema ecosystems is tracked in the open issue.",
      ref: "selagraph/selagraph-rs#149",
      href: "https://github.com/selagraph/selagraph-rs/issues/149",
    },
    links: [
      { label: "G1: Coming from AsciiDoc, Markdown and RST", href: document("g1") },
      { label: "R2: Rosetta — AsciiDoc, Markdown, RST and Selagraph", href: document("r2") },
      { label: "Migrate", href: "/migrate/" },
    ],
  },
  {
    id: "docbook-dita",
    slug: "docbook-dita",
    route: "/compare/docbook-dita/",
    name: "DocBook and DITA",
    shortName: "DocBook / DITA",
    brief: false,
    summary:
      "DocBook and DITA are schema-defined XML vocabularies with mature publishing toolchains. Selagraph shares the idea of a typed document model but writes it in readable text, makes the vocabulary a model imported by the document, and evaluates over the graph.",
    incumbent: {
      semantics:
        "Strong, schema-defined element vocabularies (DocBook 5, DITA topics and maps); structure is in the XML schema.",
      vocabulary:
        "DocBook customization layers and DITA specializations authored as XML schemas/XSLT; requires XML tooling.",
      validation:
        "XSD/RNG/DTD schema validation and Schematron; structural validation is mature; no in-document computation.",
      projections:
        "XSLT (DocBook XSL) and DITA-OT publish HTML, PDF, EPUB and more; output is XSLT/toolkit configuration.",
      "diff-merge":
        "XML-aware diff tools exist; not a semantic diff by node identity; merge conflicts are resolved at tree/text level.",
      "model-data":
        "The XML tree is validated by a schema; the schema is separate from the document, and there is no pure evaluation over the graph.",
      license: "OASIS standards; schemas and DTDs under OASIS terms; tooling licenses vary.",
      maturity:
        "Long-established: DocBook 5.0/5.1 and DITA 1.3 are OASIS Standards, with mature toolchains.",
    },
    whenToChoose: {
      selagraph: [
        "You want a readable text surface and a typed graph without authoring XML schemas and XSLT.",
        "You want assertions and deterministic projections from one source, plus diff/merge by node identity.",
        "Your vocabulary is a model that can be imported, versioned and locked.",
      ],
      incumbent: [
        "You have an existing DocBook or DITA toolchain and a CMS built around DITA-OT or XML pipelines.",
        "Your organisation already depends on DITA specialization or DocBook customization layers.",
        "You need the established XML ecosystem and its publishing vendors.",
      ],
    },
    migration:
      "There is no direct DocBook or DITA surface in selagraph convert yet. DocBook can be read through Pandoc JSON (`pandoc book.xml -f docbook -t json`, then `selagraph convert --from pandoc-json`); DITA has no importer and is tracked in the open issue.",
    missing: {
      text: "Direct DocBook and DITA importers are not built yet; interoperability adapters for NISO STS, JATS, DITA, S1000D, iiRDS/H and AAS are tracked in the open issue. DocBook can go through Pandoc JSON today.",
      ref: "selagraph/selagraph-rs#149",
      href: "https://github.com/selagraph/selagraph-rs/issues/149",
    },
    links: [
      { label: "Pandoc JSON surface in Migrate", href: "/migrate/#pandoc-json" },
      { label: "R2: Rosetta", href: document("r2") },
      { label: "Extension 2: Surfaces and data", href: document("ext-surfaces") },
    ],
  },
  {
    id: "rst-latex",
    slug: "rst-latex",
    route: "/compare/rst-latex/",
    name: "reStructuredText and LaTeX",
    shortName: "RST / LaTeX",
    brief: true,
    summary:
      "A brief context comparison: reStructuredText is a directive-based markup used mainly through Sphinx, and LaTeX is a macro typesetting language. Neither carries a typed document model in the source; both reach Selagraph through Pandoc JSON.",
    incumbent: {
      semantics:
        "RST uses directives and roles interpreted by the processor (docutils/Sphinx); LaTeX uses macros and classes; semantics live in macros and processor code.",
      vocabulary:
        "Sphinx directives and extensions in Python; LaTeX packages and macros; no model-as-data vocabulary.",
      validation:
        "Sphinx builds and LaTeX errors; linting is external; no in-document assertions.",
      projections:
        "Sphinx builds HTML, PDF and EPUB; LaTeX typesets PDF/DVI; separate chains with separate sources of truth.",
      "diff-merge": "Line-based text diff; no semantic merge.",
      "model-data": "No typed document model in the format; macro expansion happens at compile time.",
      license: "docutils and Sphinx BSD-style; LaTeX LPPL; packages vary.",
      maturity: "Sphinx and LaTeX are mature; RST mainly lives through Sphinx.",
    },
    whenToChoose: {
      selagraph: [
        "You want typed semantics, assertions and several projections from one readable source.",
        "You are modelling a document family rather than typesetting pages.",
      ],
      incumbent: [
        "You already maintain a Sphinx documentation site or a LaTeX typesetting pipeline.",
        "You need LaTeX's mathematical typesetting or a Sphinx extension you depend on.",
      ],
    },
    migration:
      "RST and LaTeX have no direct surface in selagraph convert; both can be read through Pandoc JSON (`pandoc guide.rst -t json`, `pandoc guide.tex -t json`, then `selagraph convert --from pandoc-json`). The interop roadmap is tracked in the open issue.",
    missing: {
      text: "Direct RST and LaTeX surfaces are not built yet; convert reads the Pandoc JSON that pandoc produces from either. Wider adapters are tracked in the open issue.",
      ref: "selagraph/selagraph-rs#149",
      href: "https://github.com/selagraph/selagraph-rs/issues/149",
    },
    links: [
      { label: "Pandoc JSON surface in Migrate", href: "/migrate/#pandoc-json" },
      { label: "G1: Coming from AsciiDoc, Markdown and RST", href: document("g1") },
      { label: "R2: Rosetta", href: document("r2") },
    ],
  },
];

export const comparisonBySlug = (slug) => COMPARISONS.find((entry) => entry.slug === slug);

/** The surfaces selagraph convert reads and writes (engine 0.0.22). */
export const CONVERT_SURFACES = [
  {
    id: "asciidoc",
    name: "AsciiDoc",
    aliases: ["asciidoc", "adoc"],
    direction: "import and export",
    example: "selagraph convert guide.adoc --from asciidoc --to sel --out guide.sel",
    roundTrip: "selagraph convert guide.sel --from sel --to asciidoc --round-trip",
  },
  {
    id: "markdown",
    name: "Markdown",
    aliases: ["markdown", "md"],
    direction: "import and export",
    example: "selagraph convert README.md --from markdown --to sel --out README.sel",
    roundTrip: "selagraph convert README.sel --from sel --to markdown --round-trip",
  },
  {
    id: "pandoc-json",
    name: "Pandoc JSON",
    aliases: ["pandoc-json", "pandoc"],
    direction: "import",
    example: "pandoc guide.rst -t json -o guide.pandoc.json\nselagraph convert guide.pandoc.json --from pandoc-json --to sel --out guide.sel",
    roundTrip: null,
  },
];

/** The round-trip classes the engine declares (Extension 2). */
export const ROUND_TRIP_CLASSES = [
  {
    surface: "AsciiDoc",
    construct: "headings, paragraphs, lists, tables and code blocks",
    className: "lossless",
    loss: "—",
  },
  {
    surface: "AsciiDoc",
    construct: "inline formatting roles with no graph equivalent",
    className: "lossy",
    loss: "the role and the text it formatted",
  },
  {
    surface: "Markdown",
    construct: "headings of depth one to six, paragraphs, lists and code",
    className: "lossless",
    loss: "—",
  },
  {
    surface: "Markdown",
    construct: "a heading of depth beyond six",
    className: "lossy",
    loss: "the heading and its excess depth",
  },
  {
    surface: "Markdown",
    construct: "raw HTML",
    className: "normalized",
    loss: "the raw block is kept as a raw block",
  },
];

export const MIGRATION = {
  lede: "Lift a document from AsciiDoc, Markdown, reStructuredText or LaTeX into a Selagraph model fill-in — without losing what the converter cannot carry, because the engine reports every loss by path.",
  steps: [
    {
      id: "inventory",
      title: "Inventory the constructs you use",
      body: "Read G1 for what Selagraph keeps from AsciiDoc, Markdown and RST, and R2 (Rosetta) for the one-row-per-construct mapping. Headings become sections with a type value; paragraphs, lists, fenced code and the shared inline shorthand keep their spelling; everything else becomes a typed construct.",
    },
    {
      id: "convert",
      title: "Convert the source with selagraph convert",
      body: "Run selagraph convert with the surface as --from. It reads the file into the model graph and writes Selagraph with --to sel. The converter is released in the engine from 0.0.20 for AsciiDoc, Markdown and Pandoc JSON.",
    },
    {
      id: "loss",
      title: "Read the loss report",
      body: "Every construct a surface cannot carry is printed to standard error as `loss: <path>: <reason>`; a round trip also prints `difference: <path>` and the round-trip class (`class: lossless`, `lossy` or `normalized`). Nothing is dropped silently.",
    },
    {
      id: "check",
      title: "Check the result",
      body: "Run `selagraph check` and `selagraph fmt` on the converted document. Diagnostics carry a stable code, a path, a slot, a value and a source span; `--format json` and `--format sarif` feed CI.",
    },
    {
      id: "round-trip",
      title: "Round-trip to measure what changed",
      body: "With a Selagraph source, `--round-trip` projects the graph back to AsciiDoc or Markdown, reads it into a graph again, and prints every difference between the two graphs with the class of the round trip.",
    },
    {
      id: "model",
      title: "Replace conventions with model types",
      body: "Convert the prose first, then type the constructs: import the model a section belongs to and give it a type value; add the typed metadata and the terms the model defines. A terms section fills the Glossarist concept model; the document identifier fills the pubid model.",
    },
    {
      id: "assert",
      title: "Add assertions and project",
      body: "State the properties the document must have with `assert`, then render to html, pdf, svg, json, yaml, xml or jsonld. The same graph produces every projection.",
    },
  ],
  checklist: [
    "The source converted without an unexpected loss report.",
    "`selagraph check` reports no diagnostics.",
    "`selagraph fmt --check` says the document is canonical.",
    "`selagraph round-trip` reports `lossless` where the target surface supports the constructs.",
    "Constructs are typed by imported models, not left as untyped blocks.",
    "Metadata and terms fill their model classes.",
    "At least one `assert` states a property of the document.",
    "The document renders to every target you publish.",
  ],
  commands: [
    "selagraph convert guide.adoc --from asciidoc --to sel --out guide.sel",
    "selagraph convert README.md --from markdown --to sel --out README.sel",
    "pandoc guide.rst -t json -o guide.pandoc.json",
    "selagraph convert guide.pandoc.json --from pandoc-json --to sel --out guide.sel",
    "selagraph convert guide.sel --from sel --to markdown --round-trip",
    "selagraph check guide.sel",
    "selagraph fmt --check guide.sel",
  ],
  links: [
    { label: "G1: Coming from AsciiDoc, Markdown and RST", href: document("g1") },
    { label: "R2: Rosetta — AsciiDoc, Markdown, RST and Selagraph", href: document("r2") },
    { label: "G5: The toolchain", href: document("g5") },
    { label: "Extension 2: Surfaces and data", href: document("ext-surfaces") },
    { label: "The specification series", href: DOCS },
    { label: "LML interchange", href: "/lml-interchange/" },
  ],
  interchange: {
    heading: "Canonical LML interchange",
    body:
      "Document conversion is one direction of interoperability; model exchange is the other. Canonical LML (RS 3001 and RS 3010) is the interchange interface between Selagraph, Primmel and other LML tools. The Selagraph side is released in 0.0.20 (selagraph/selagraph-rs#166–#167, selagraph/testsuite#18, selagraph/selagraph-models#6): the 686-case conformance suite on main and in the 0.0.22 release carries 23 interchange cases and the selm and primmel profile models are published. The remaining open items are listed below.",
    points: [
      "A profile is a canonical LML model package plus a manifest in a reserved namespace: primmel (urn:primmel:vocab:) and selm (https://www.selagraph.org/ns/selm#). No new LML keywords are added.",
      "From 0.0.20 a .selm model compiles to canonical LML and round-trips losslessly through the Selagraph profile; the canonical LML export is selagraph export (project --target lml keeps its legacy-compatible instance-text form).",
      "Selagraph embeds Primmel models as canonical LML external model libraries through the normal model import and registry, preserves Primmel-only constructs (SG-Profile-004), and delegates Primmel executable semantics through the external evaluator adapter (degraded SG-Evaluator-001 when unavailable) without reimplementing them.",
    ],
    issues: [
      {
        ref: "selagraph/selagraph#38",
        href: "https://github.com/selagraph/selagraph/issues/38",
        text: "Canonical LML interchange: Selagraph and Primmel — Selagraph side released in 0.0.20, umbrella closed.",
      },
      {
        ref: "selagraph/selagraph-rs#161",
        href: "https://github.com/selagraph/selagraph-rs/issues/161",
        text: "Full canonical LML 1.0 support in the engine: parse, import, materialize and canonical export — merged in selagraph/selagraph-rs#166.",
      },
      {
        ref: "lutaml/docs#27",
        href: "https://github.com/lutaml/docs/issues/27",
        text: "The canonical LML profile and interchange contract — open.",
      },
      {
        ref: "primmel/spec#108",
        href: "https://github.com/primmel/spec/issues/108",
        text: "Canonical LML interchange: Primmel and Selagraph — open on the Primmel side.",
      },
    ],
  },
  missing: {
    title: "Missing importers and adapters",
    text: "The interop adapters (NISO STS, JATS, DITA, S1000D, iiRDS, AAS, LinkML, SHACL, OWL and XLIFF 2.2) are released in 0.0.20; direct DocBook, RST and LaTeX authoring surfaces are not separate targets (RST, LaTeX and DocBook reach Selagraph through Pandoc JSON). The further adapters are tracked in the open issue; the converter's own release is tracked by the engine reference issue.",
    issues: [
      {
        ref: "selagraph/selagraph-rs#149",
        href: "https://github.com/selagraph/selagraph-rs/issues/149",
        text: "Interoperability adapters for NISO STS, JATS, DITA, S1000D, iiRDS/H, AAS, LinkML/SHACL/OWL and XLIFF 2.2 — released in 0.0.20.",
      },
      {
        ref: capability("converter").ref,
        href: capability("converter").href,
        text: "The converter (AsciiDoc, Markdown and Pandoc JSON surfaces) — released in the engine from 0.0.20.",
      },
    ],
  },
};

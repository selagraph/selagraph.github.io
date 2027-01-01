// The Selagraph specification series, in one place.
//
// The Core and its Extension documents, with the references and guides, are
// published by selagraph/docs as a Metanorma collection at /docs/. The website
// owns this catalogue at /specifications/ and the guided path at /learn/; it
// does not serve a /docs/ route, because that URL belongs to the deployed
// Metanorma collection. Every link below resolves to a document of that site;
// the sources are in the docs repository.
//
// All 27 documents are published as WORKING DRAFTS. They are the edition-5
// specification series, not approved standards; the copy on the site says so.

import { SAMPLES_META, playgroundUrlForSample } from "./samples.mjs";

export const DOCS = "https://www.selagraph.org/docs/";
export const SOURCES = "https://github.com/selagraph/docs";
export const SAMPLES = `${SOURCES}/tree/main/samples`;

/** The status every document of the edition-5 series carries today. */
export const SERIES_STATUS = "working draft";
export const SERIES_STATUS_LABEL = "Working draft";

/** The four published formats of every document of the series. */
export const DOCUMENT_FORMATS = [
  { id: "html", label: "HTML", ext: "html" },
  { id: "pdf", label: "PDF", ext: "pdf" },
  { id: "xml", label: "XML", ext: "xml" },
  { id: "rxl", label: "RXL", ext: "rxl" },
];

/** The published form of one document of the series. */
export const document = (id) => `${DOCS}documents/${id}/document.html`;

/** The published form of one document in one of the four formats. */
export const documentFormat = (id, format) =>
  `${DOCS}documents/${id}/document.${format}`;

/** Every published format link of a document. */
export const formats = (id) =>
  DOCUMENT_FORMATS.map((format) => ({
    ...format,
    href: documentFormat(id, format.id),
  }));

/** The source of one document of the series. */
export const source = (id) => `${SOURCES}/blob/main/sources/${id}/document.adoc`;

/** Replace the documented record with the format links and status. */
const withDocumentMeta = (entry) => ({
  ...entry,
  status: SERIES_STATUS,
  statusLabel: SERIES_STATUS_LABEL,
  sourceHref: source(entry.id),
  href: document(entry.id),
  formats: formats(entry.id),
});

/** The document a new reader starts with: G2, A document in ten minutes. */
export const START_HERE = {
  id: "g2",
  label: "G2",
  title: "A document in ten minutes",
  summary:
    "A walk through a small document, one construct at a time — the recommended first read of the series.",
  href: document("g2"),
  formats: formats("g2"),
  sourceHref: source("g2"),
};

export const groups = [
  {
    id: "core",
    label: "Core",
    range: "0–II",
    blurb:
      "The model graph and the language in full: the graph and its projection and flattening (0); the syntax, declarations and values, typed and inline constructs, references, inclusion and the expression language (I); the model layer, evaluation, templates and views, validation and diagnostics (II).",
  },
  {
    id: "extensions",
    label: "Extensions",
    range: "1–11",
    blurb:
      "The points at which the language is extended by models: vocabulary, surfaces, projections, templates and views, rules and validation, types and values, security, annotation profiles, domain models, change and review, and collections.",
  },
];

const specificationEntries = [
  {
    id: "core-0",
    number: "Core 0",
    title: "The model graph",
    group: "core",
    summary:
      "Selagraph as a model graph authoring language: the text model, LML models and imported models in one programmable graph, with projection and flattening into configurable formats — model-to-text programming.",
  },
  {
    id: "core-1",
    number: "Core I",
    title: "The language",
    group: "core",
    summary:
      "The syntax of the model graph: the lexical model; the preamble, headings and title delegation, nesting styles, blocks and declarations; values; typed constructs and slot-first components; inline constructs; anchors, include and the expression language.",
  },
  {
    id: "core-2",
    number: "Core II",
    title: "Models and evaluation",
    group: "core",
    summary:
      "The model layer and the document profile; evaluation, contexts, bindings, iteration, rules, assertions and introspection; templates and views; validation, diagnostics and limits.",
  },
  {
    id: "ext-model",
    number: "Extension 1",
    title: "Model import and vocabulary",
    group: "extensions",
    summary:
      "How a model declares classes, slots, constraints, regions, functions and shorthands, and how a document imports and resolves it.",
  },
  {
    id: "ext-surfaces",
    number: "Extension 2",
    title: "Surfaces and data",
    group: "extensions",
    summary:
      "The surface contract; document surfaces; ASCII surfaces; data blocks and formats; wire mappings; inclusion and embedding.",
  },
  {
    id: "ext-projections",
    number: "Extension 3",
    title: "Projections and output",
    group: "extensions",
    summary:
      "Projections as pure functions; materialization; the projection matrix; escaping; output directives, fonts, page flow and styling hooks; views.",
  },
  {
    id: "ext-templates",
    number: "Extension 4",
    title: "Templates and views",
    group: "extensions",
    summary:
      "Typed model constructors: parameters, block parameters, named slots, calls, type checking, recursion and the view as default projection.",
  },
  {
    id: "ext-rules",
    number: "Extension 5",
    title: "Rules, derivation and validation",
    group: "extensions",
    summary:
      "Rules and derivation, assertions, validation constraints, diagnostics, normalizations and round-trip.",
  },
  {
    id: "ext-types",
    number: "Extension 6",
    title: "Types and values",
    group: "extensions",
    summary:
      "The value algebra; quantities, units and uncertainty; dates, intervals and eras; formulas; versions; type checking and strictness.",
  },
  {
    id: "ext-security",
    number: "Extension 7",
    title: "Security, provenance and trust",
    group: "extensions",
    summary:
      "Classification scoping, protected content, chain anchors, capabilities, policy, algorithms and materialization views.",
  },
  {
    id: "ext-annotation",
    number: "Extension 8",
    title: "Annotation profiles",
    group: "extensions",
    summary:
      "The base annotation model, its CHAM profile for Classical Han texts, and how a domain declares its own annotation profile.",
  },
  {
    id: "ext-domains",
    number: "Extension 9",
    title: "Domain models",
    group: "extensions",
    summary:
      "The document, knowledge, quantitative, visual and governance semantics, and how a domain model is declared and tested.",
  },
  {
    id: "ext-change",
    number: "Extension 10",
    title: "Change, diff and review",
    group: "extensions",
    summary:
      "The semantic diff of two model graphs and its canonical form, the three-way merge and its conflicts, the change set, and the review annotation with its resolution.",
  },
  {
    id: "ext-collection",
    number: "Extension 11",
    title: "Collections and multi-document composition",
    group: "extensions",
    summary:
      "The collection manifest with its member documents, roles and order, the cross-document reference, and the publication projection.",
  },
];

const referenceEntries = [
  {
    id: "r1",
    label: "R1",
    title: "Syntax reference card",
    summary: "The sigils, the keywords, the grammar of a type value and the shorthand set, on one page.",
  },
  {
    id: "r2",
    label: "R2",
    title: "Rosetta — AsciiDoc, Markdown, RST and Selagraph",
    summary: "One row per construct: the form you know, the Selagraph form, and why.",
  },
  {
    id: "r3",
    label: "R3",
    title: "Diagnostics catalogue",
    summary: "Every diagnostic code, what it means, and the fix that resolves it.",
  },
  {
    id: "r4",
    label: "R4",
    title: "Projection matrix",
    summary: "Which projection exists for which type and target.",
  },
  {
    id: "r5",
    label: "R5",
    title: "Model library catalogue",
    summary: "The domain models of the series, their root classes, and the document that specifies each.",
  },
  {
    id: "r6",
    label: "R6",
    title: "Glossary",
    summary: "The terms of the series, with the document that defines each.",
  },
  {
    id: "r7",
    label: "R7",
    title: "Grammar reference",
    summary: "The formal grammar of the native syntax, and the error recovery a conforming reader follows.",
  },
  {
    id: "r8",
    label: "R8",
    title: "Conformance suite",
    summary: "The executable specification: test cases, their identifiers and clauses, the suite layout, the runner and the conformance classes.",
  },
];

const guideEntries = [
  {
    id: "g1",
    label: "G1",
    title: "Coming from AsciiDoc, Markdown, and RST",
    summary: "What Selagraph keeps of the syntax you know, what it changes, and a migration walkthrough.",
  },
  {
    id: "g2",
    label: "G2",
    title: "A document in ten minutes",
    summary: "A walk through a small document, one construct at a time.",
  },
  {
    id: "g3",
    label: "G3",
    title: "Authoring a model in LML",
    summary: "Declaring a model, adding the document profile, importing it, and checking a document against it.",
  },
  {
    id: "g4",
    label: "G4",
    title: "Sample corpus",
    summary: "One sample per feature, and rice.sel as the reference document.",
  },
  {
    id: "g5",
    label: "G5",
    title: "The toolchain",
    summary: "The parser artifact, the formatter, the validator, the language server, the playground and the file conventions.",
  },
];

/** The specification documents, each with its status and format links. */
export const specifications = specificationEntries.map(withDocumentMeta);

/** The references R1–R8, each with its status and format links. */
export const references = referenceEntries.map(withDocumentMeta);

/** The guides G1–G5, each with its status and format links. */
export const guides = guideEntries.map(withDocumentMeta);

/** Every document of the series, in catalogue order. */
export const allDocuments = [...specifications, ...references, ...guides];

/** The sample corpus, one sample per feature (mirrored in src/data/samples/). */
export const samples = SAMPLES_META;

/** The reading order of the series, for a reader who is starting. */
export const readingOrder = [
  { id: "g2", kind: "guide" },
  { id: "core-0", kind: "specification" },
  { id: "core-1", kind: "specification" },
  { id: "core-2", kind: "specification" },
  { id: "ext-model", kind: "specification" },
  { id: "ext-types", kind: "specification" },
  { id: "ext-projections", kind: "specification" },
  { id: "g4", kind: "guide" },
];

/**
 * The guided path at /learn/: ordered lessons, each ending in something to
 * read in the documents, run in the playground, or open in the examples.
 */
export const learnLessons = [
  {
    id: "what",
    number: "01",
    title: "What Selagraph is",
    summary:
      "The model graph authoring language in one page: a document is a typed graph, its vocabulary is imported as data, and every output is a projection of the same graph.",
    links: [
      { label: "The model graph", href: "/model-graph/" },
      { label: "Why declared semantics", href: "/why/" },
      { label: "Selagraph Core 0: The model graph", href: document("core-0"), kind: "doc" },
    ],
  },
  {
    id: "g2",
    number: "02",
    title: "A document in ten minutes (G2)",
    summary:
      "The recommended first read of the series: build a small document one construct at a time, then change it and see the engine answer.",
    links: [
      { label: "G2: A document in ten minutes", href: document("g2"), kind: "doc" },
      { label: "Open the playground", href: "/playground/", kind: "playground" },
      { label: "Try hello.sel in the quickstart", href: "/start/", kind: "playground" },
    ],
  },
  {
    id: "syntax",
    number: "03",
    title: "The syntax, construct by construct",
    summary:
      "The preamble and module import, the sigil ladder, typed sections, metadata, terms, references and review annotations — with excerpts from the reference corpus.",
    links: [
      { label: "Syntax", href: "/syntax/" },
      { label: "Selagraph Core I: The language", href: document("core-1"), kind: "doc" },
      { label: "R1: Syntax reference card", href: document("r1"), kind: "doc" },
    ],
  },
  {
    id: "examples",
    number: "04",
    title: "Learn by running the samples",
    summary:
      "The samples exercise one feature each, from nesting styles and data blocks to security and CHAM annotations. Run any of them in the playground or read its source and rendered output.",
    links: [
      { label: "Examples gallery", href: "/examples/", kind: "examples" },
      { label: "rice.sel in the playground", href: playgroundUrlForSample("rice"), kind: "playground" },
      { label: "G4: Sample corpus", href: document("g4"), kind: "doc" },
    ],
  },
  {
    id: "models",
    number: "05",
    title: "Author and import a model",
    summary:
      "A vocabulary is written in the language: classes become types, attributes become slots. Import an LML or .selm model and fill it in a document.",
    links: [
      { label: "Authoring a model", href: "/model-authoring/" },
      { label: "LML interchange", href: "/lml-interchange/" },
      { label: "G3: Authoring a model in LML", href: document("g3"), kind: "doc" },
      { label: "Extension 1: Model import and vocabulary", href: document("ext-model"), kind: "doc" },
      { label: "Sample: fill-in.sel", href: playgroundUrlForSample("fill-in"), kind: "playground" },
    ],
  },
  {
    id: "evaluation",
    number: "06",
    title: "Evaluate, check and assert",
    summary:
      "Expressions over the model graph, let and assert, rules and derivation, templates and views, static checking and the diagnostic catalogue.",
    links: [
      { label: "Evaluation", href: "/interpretive/" },
      { label: "Selagraph Core II: Models and evaluation", href: document("core-2"), kind: "doc" },
      { label: "R3: Diagnostics catalogue", href: document("r3"), kind: "doc" },
      { label: "Sample: notebook.sel", href: playgroundUrlForSample("notebook"), kind: "playground" },
    ],
  },
  {
    id: "projections",
    number: "07",
    title: "Project the graph to every output",
    summary:
      "Projections and flattening: HTML, PDF, SVG, JSON, JSON-LD, YAML, XML, CSV and text from one graph; views as the default projection; loss reports for lossy targets.",
    links: [
      { label: "Extension 3: Projections and output", href: document("ext-projections"), kind: "doc" },
      { label: "R4: Projection matrix", href: document("r4"), kind: "doc" },
      { label: "Tools: CLI and runtimes", href: "/tools/" },
    ],
  },
  {
    id: "migrate",
    number: "08",
    title: "Bring an existing document across",
    summary:
      "Convert AsciiDoc, Markdown or Pandoc JSON to the model graph, read the loss report, and compare the approach with the incumbent formats.",
    links: [
      { label: "Migrate", href: "/migrate/" },
      { label: "Compare", href: "/compare/" },
      { label: "G1: Coming from AsciiDoc, Markdown, and RST", href: document("g1"), kind: "doc" },
      { label: "R2: Rosetta", href: document("r2"), kind: "doc" },
    ],
  },
  {
    id: "conformance",
    number: "09",
    title: "Read the conformance record",
    summary:
      "The one conformance suite every runtime runs (R8): 527 cases across the 16 documents of the manifest on main (23 canonical LML interchange cases; 508 cases in released 0.0.20), the clause/SHALL traceability lock and coverage report, the per-runtime conformance matrix, the five cumulative conformance classes, and how to run them.",
    links: [
      { label: "Conformance", href: "/conformance/" },
      { label: "R8: Conformance suite", href: document("r8"), kind: "doc" },
      { label: "Status", href: "/status/" },
    ],
  },
  {
    id: "reference",
    number: "10",
    title: "Keep the references at hand",
    summary:
      "The syntax card, Rosetta, diagnostics, projection matrix, model library, glossary, grammar reference and the toolchain guide.",
    links: [
      { label: "Specifications catalogue", href: "/specifications/" },
      { label: "R7: Grammar reference", href: document("r7"), kind: "doc" },
      { label: "G5: The toolchain", href: document("g5"), kind: "doc" },
      { label: "Search the site", href: "/search/" },
    ],
  },
];

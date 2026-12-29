// The Selagraph specification series, in one place.
//
// The Core and its Extension documents, with the references and guides, are
// published by selagraph/docs as a Metanorma site. Every link below resolves to
// a document of that site; the sources are in the docs repository.

export const DOCS = "https://www.selagraph.org/docs/";
export const SOURCES = "https://github.com/selagraph/docs";
export const SAMPLES = `${SOURCES}/tree/main/samples`;

/** The published form of one document of the series. */
export const document = (id) => `${DOCS}documents/${id}/document.html`;

/** The source of one document of the series. */
export const source = (id) => `${SOURCES}/blob/main/sources/${id}/document.adoc`;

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

export const specifications = [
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

export const references = [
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

export const guides = [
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

/** The sample corpus, one sample per feature. */
export const samples = [
  { file: "rice.sel", feature: "the reference document, rewritten as an edition-5 model fill-in" },
  { file: "nesting.sel", feature: "nesting styles: delimiters and indentation, configured per context" },
  { file: "fill-in.sel", feature: "filling an imported model schema" },
  { file: "repeats.sel", feature: "procedural repeats and loop objects" },
  { file: "introspection.sel", feature: "introspection over the document and its vocabulary" },
  { file: "templating.sel", feature: "a template, a view, and the concepts it is called with" },
  { file: "data-structures.sel", feature: "data blocks in JSON, YAML and the table format" },
  { file: "transforms.sel", feature: "a model transform and a materialization" },
  { file: "relations.sel", feature: "relations, links, anchors, aliases and citations" },
  { file: "quantities.sel", feature: "numbers, units, dates, intervals and ranges" },
  { file: "notebook.sel", feature: "prose, declarations, code and derived output in one document" },
  { file: "pseudocode.sel", feature: "code, pseudocode, verbatim and raw blocks" },
  { file: "formula.sel", feature: "formulas and quantities, with an explicit conversion" },
  { file: "diagram.sel", feature: "a diagram in the Mermaid surface" },
  { file: "translation.sel", feature: "localized values, ruby and transliteration" },
  { file: "template.sel", feature: "a template as a typed model constructor" },
  { file: "data.sel", feature: "typed tables and data from a file" },
  { file: "index.sel", feature: "index terms, ranges and the index section" },
  { file: "security.sel", feature: "classification, protected content and chain anchors" },
  { file: "governance.sel", feature: "a decision and its voting" },
  { file: "annotation.sel", feature: "CHAM markers and annotation entries" },
  { file: "collection.sel", feature: "a collection manifest with member documents" },
];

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

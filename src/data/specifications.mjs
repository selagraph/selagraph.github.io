// The Selagraph specification series, in one place.
//
// The series is published by selagraph/docs as a Metanorma site. Every link
// below resolves to a document of that site; the sources are in the docs
// repository. The page that renders this data is /specifications/.

export const DOCS = "https://www.selagraph.org/docs/";
export const SOURCES = "https://github.com/selagraph/docs";
export const SAMPLES = `${SOURCES}/tree/main/samples`;

/** The published form of one document of the series. */
export const document = (id) => `${DOCS}documents/${id}/document.html`;

/** The source of one document of the series. */
export const source = (id) => `${SOURCES}/blob/main/sources/${id}/document.adoc`;

export const groups = [
  {
    id: "foundations",
    label: "Foundations",
    range: "1–8",
    blurb:
      "What a Selagraph document is, the syntax it is written in, and the model, value, expression and evaluation layers that read it.",
  },
  {
    id: "documents",
    label: "Documents, data and output",
    range: "9–17",
    blurb:
      "How text and data become model instances, how a document is projected to every output, and how it is checked.",
  },
  {
    id: "domains",
    label: "Domain semantics",
    range: "18–24",
    blurb:
      "The document, knowledge, quantitative, visual, governance and annotation models, and the tooling that reads them.",
  },
];

export const specifications = [
  {
    id: "001",
    number: "1",
    title: "Concepts and design",
    group: "foundations",
    summary:
      "The model-text-graph, the model-first design, surfaces and projections, the design axioms and the conformance classes.",
  },
  {
    id: "002",
    number: "2",
    title: "Selagraph syntax",
    group: "foundations",
    summary:
      "The native syntax: the lexical model, headings, brace blocks, declarations, values, typed constructs, inline constructs and references.",
  },
  {
    id: "003",
    number: "3",
    title: "Grammar reference",
    group: "foundations",
    summary:
      "The PARG grammar source, its two entry points, the rule layer, the sealed artifact, and how a grammar change is made.",
  },
  {
    id: "004",
    number: "4",
    title: "The model layer",
    group: "foundations",
    summary:
      "LML as the model language, the document profile — role, content model, region, fn, surface, projection, config, meta, shorthand — and model resolution.",
  },
  {
    id: "005",
    number: "5",
    title: "Values and types",
    group: "foundations",
    summary:
      "The value algebra and its literals: numbers, quantities and units, dates and intervals, ranges, records, references, and the strictness of type checking.",
  },
  {
    id: "006",
    number: "6",
    title: "Expressions, paths, and filters",
    group: "foundations",
    summary:
      "The expression language: operators and precedence, the axes of the graph, predicates, filters and pipelines, calls and lambdas.",
  },
  {
    id: "007",
    number: "7",
    title: "Evaluation and control",
    group: "foundations",
    summary:
      "Modes, the evaluator as a pure function, the context stack, let and fn, loops, rules and derivation, assertions, introspection and budgets.",
  },
  {
    id: "008",
    number: "8",
    title: "Templates and views",
    group: "foundations",
    summary:
      "A template as a typed model constructor, template calls and their typed results, and the view that binds a type to its default projection.",
  },
  {
    id: "009",
    number: "9",
    title: "Surfaces, data, and inclusion",
    group: "documents",
    summary:
      "Surfaces and their parse/render pairs, the ASCII surfaces, data blocks and formats, wire mappings, and inclusion and embedding.",
  },
  {
    id: "010",
    number: "10",
    title: "Code, pseudocode, and verbatim",
    group: "documents",
    summary:
      "Blocks whose content is not markup: source code, pseudocode, verbatim and raw passthrough, and inline constructs inside verbatim content.",
  },
  {
    id: "011",
    number: "11",
    title: "Projections and output",
    group: "documents",
    summary:
      "Projections as pure functions, materialization, the projection matrix, escaping, output directives, fonts, page flow and styling hooks.",
  },
  {
    id: "012",
    number: "12",
    title: "Resources and attachments",
    group: "documents",
    summary:
      "Attachments, images and media, their anchors and relationships, and how a projection carries them into an output.",
  },
  {
    id: "013",
    number: "13",
    title: "Namespaces, IRIs, and the semantic graph",
    group: "documents",
    summary:
      "Namespaces and prefixes, IRI assignment, alignment, the projection to JSON-LD and RDF, and canonicalization.",
  },
  {
    id: "014",
    number: "14",
    title: "Collections and multi-document composition",
    group: "documents",
    summary:
      "The collection manifest, collection outputs, cross-document references, and embedded documents with metadata inheritance.",
  },
  {
    id: "015",
    number: "15",
    title: "Language, script, and transliteration",
    group: "documents",
    summary:
      "ISO 639, ISO 15924 and ISO 24229 codes, localized values and variants, title delegation, transliteration, ruby and locale formatting.",
  },
  {
    id: "016",
    number: "16",
    title: "Security, provenance, and trust",
    group: "documents",
    summary:
      "Classification scoping, protected and immutable content, signed chain anchors, capabilities, policy, algorithms and materialization views.",
  },
  {
    id: "017",
    number: "17",
    title: "Validation, diagnostics, and limits",
    group: "documents",
    summary:
      "The constraints a model checks, the fields and stable codes of a diagnostic, normalizations, implementation limits and round-trip.",
  },
  {
    id: "018",
    number: "18",
    title: "Document semantics",
    group: "domains",
    summary:
      "The document model: structure, requirements and conformance tests, change and review, index, tables of contents, footnotes, tables, figures, citations.",
  },
  {
    id: "019",
    number: "19",
    title: "Knowledge semantics",
    group: "domains",
    summary:
      "Terminology, bibliography, identifiers and code lists: the concept model, Relaton, pubid and genericode.",
  },
  {
    id: "020",
    number: "20",
    title: "Quantitative, temporal, and version semantics",
    group: "domains",
    summary:
      "Mathematics and its surfaces, units and quantities, chemistry, dates and calendars, version schemes, and date and number profiles.",
  },
  {
    id: "021",
    number: "21",
    title: "Visual semantics",
    group: "domains",
    summary:
      "Diagrams, vector and raster graphics, matrix symbols, the visual hub, fonts as output directives, and geospatial features.",
  },
  {
    id: "022",
    number: "22",
    title: "Governance semantics",
    group: "domains",
    summary:
      "Meetings, agendas, minutes, motions and voting, and the decision — the resolution — with its kinds, dates and relations.",
  },
  {
    id: "023",
    number: "23",
    title: "Annotation semantics",
    group: "domains",
    summary:
      "The base annotation model and CHAM, the Classical Han profile: markers, entries, kinds, layers, registries and cross-references.",
  },
  {
    id: "024",
    number: "24",
    title: "Tooling",
    group: "domains",
    summary:
      "The engine and its runtimes, the command line, the language server, the canonical formatter, conversion and migration.",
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
];

/** The sample corpus, one sample per feature. */
export const samples = [
  { file: "rice.sel", feature: "the reference document, in the syntax of edition 4" },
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
  { id: "002", kind: "specification" },
  { id: "004", kind: "specification" },
  { id: "005", kind: "specification" },
  { id: "006", kind: "specification" },
  { id: "007", kind: "specification" },
  { id: "017", kind: "specification" },
  { id: "g4", kind: "guide" },
];

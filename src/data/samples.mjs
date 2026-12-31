// The sample corpus of Selagraph G4 — the 21 syntax-v2 samples and the
// reference document rice.sel — mirrored as data for /examples/ and for the
// playground's presets.
//
// The files under src/data/samples/ are copies of selagraph/docs samples/.
// They are the source the examples gallery renders and the playground loads;
// changing a sample is a change in selagraph/docs (and selagraph/testsuite),
// then mirrored here.

export const SAMPLE_CATEGORIES = [
  "Reference",
  "Structure",
  "Models",
  "Data",
  "Evaluation",
  "Security",
  "Annotations",
];

export const SAMPLES_META = [
  {
    slug: "rice",
    file: "rice.sel",
    title: "rice.sel — the reference document",
    feature: "the complete international standard for rice, written as an edition-5 model fill-in",
    category: "Reference",
    tags: ["reference", "standard", "model fill-in", "rice"],
  },
  {
    slug: "nesting",
    file: "nesting.sel",
    title: "Nesting styles",
    feature: "nesting styles: delimiters and indentation, configured per context",
    category: "Structure",
    tags: ["nesting", "indentation", "delimiters"],
  },
  {
    slug: "fill-in",
    file: "fill-in.sel",
    title: "Filling an imported model",
    feature: "filling an imported model schema",
    category: "Models",
    tags: ["model", "import", "slots", "fill-in"],
  },
  {
    slug: "repeats",
    file: "repeats.sel",
    title: "Repeated clauses",
    feature: "procedural repeats and loop objects",
    category: "Structure",
    tags: ["repeat", "loop", "for"],
  },
  {
    slug: "introspection",
    file: "introspection.sel",
    title: "Introspection",
    feature: "introspection over the document and its vocabulary",
    category: "Evaluation",
    tags: ["introspection", "types", "modules"],
  },
  {
    slug: "templating",
    file: "templating.sel",
    title: "Templating and views",
    feature: "a template, a view, and the concepts it is called with",
    category: "Models",
    tags: ["template", "view", "concept"],
  },
  {
    slug: "data-structures",
    file: "data-structures.sel",
    title: "Data structures",
    feature: "data blocks in JSON, YAML and the table format",
    category: "Data",
    tags: ["data", "json", "yaml", "table"],
  },
  {
    slug: "transforms",
    file: "transforms.sel",
    title: "Transforms",
    feature: "a model transform and a materialization",
    category: "Models",
    tags: ["transform", "materialize", "model"],
  },
  {
    slug: "relations",
    file: "relations.sel",
    title: "Relations",
    feature: "relations, links, anchors, aliases and citations",
    category: "Evaluation",
    tags: ["relations", "links", "anchors", "citations"],
  },
  {
    slug: "quantities",
    file: "quantities.sel",
    title: "Quantities and dates",
    feature: "numbers, units, dates, intervals and ranges",
    category: "Evaluation",
    tags: ["quantities", "units", "dates", "intervals"],
  },
  {
    slug: "notebook",
    file: "notebook.sel",
    title: "Notebook",
    feature: "prose, declarations, code and derived output in one document",
    category: "Evaluation",
    tags: ["notebook", "expressions", "assert"],
  },
  {
    slug: "pseudocode",
    file: "pseudocode.sel",
    title: "Code and pseudocode",
    feature: "code, pseudocode, verbatim and raw blocks",
    category: "Structure",
    tags: ["code", "pseudocode", "verbatim"],
  },
  {
    slug: "formula",
    file: "formula.sel",
    title: "Formulas",
    feature: "formulas and quantities, with an explicit conversion",
    category: "Evaluation",
    tags: ["formula", "math", "quantity"],
  },
  {
    slug: "diagram",
    file: "diagram.sel",
    title: "Diagram",
    feature: "a diagram in the Mermaid surface",
    category: "Structure",
    tags: ["diagram", "mermaid", "surface"],
  },
  {
    slug: "translation",
    file: "translation.sel",
    title: "Translation and localization",
    feature: "localized values, ruby and transliteration",
    category: "Evaluation",
    tags: ["locale", "localization", "ruby", "transliteration"],
  },
  {
    slug: "template",
    file: "template.sel",
    title: "A typed template",
    feature: "a template as a typed model constructor",
    category: "Models",
    tags: ["template", "constructor", "types"],
  },
  {
    slug: "data",
    file: "data.sel",
    title: "Data files",
    feature: "typed tables and data from a file",
    category: "Data",
    tags: ["data", "table", "file"],
  },
  {
    slug: "index",
    file: "index.sel",
    title: "Index entries",
    feature: "index terms, ranges and the index section",
    category: "Structure",
    tags: ["index", "terms"],
  },
  {
    slug: "security",
    file: "security.sel",
    title: "Security and protection",
    feature: "classification, protected content and chain anchors",
    category: "Security",
    tags: ["security", "classification", "chain"],
  },
  {
    slug: "governance",
    file: "governance.sel",
    title: "Governance and decisions",
    feature: "a decision and its voting",
    category: "Evaluation",
    tags: ["governance", "decision", "voting"],
  },
  {
    slug: "annotation",
    file: "annotation.sel",
    title: "Annotations and CHAM",
    feature: "CHAM markers and annotation entries",
    category: "Annotations",
    tags: ["annotation", "cham", "markers"],
  },
  {
    slug: "collection",
    file: "collection.sel",
    title: "Collection manifest",
    feature: "a collection manifest with member documents",
    category: "Data",
    tags: ["collection", "manifest", "documents"],
  },
];

export const SAMPLES = SAMPLES_META;

export const SAMPLES_BY_SLUG = Object.fromEntries(
  SAMPLES_META.map((entry) => [entry.slug, entry])
);

/** The sample whose source is the given filename, or undefined. */
export function sampleForFile(file) {
  return SAMPLES_META.find((entry) => entry.file === file);
}

/** The playground URL that opens a sample by slug. */
export function playgroundUrlForSample(slug) {
  return `/playground/?doc=${encodeURIComponent(slug)}`;
}

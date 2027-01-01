// The model library catalogue, in one place: Selagraph R5 and the registry
// that publishes it.
//
// R5 names 27 models and the document of the series that specifies each; the
// standard model library (selagraph/selagraph-models) publishes every row as
// one or more registry modules — 31 module entries, three of them family
// aliases — plus the two canonical LML interchange profile models, selm and
// primmel (33 registry entries in all). The rows below mirror
// registry/catalogue.yaml of selagraph/selagraph-models and the R5 table:
// root classes as R5 names them, the root classes the published model
// declares, and the alias or note where the two differ.
//
// src/pages/models.astro renders this module; scripts/site-conformance-check.mjs
// and tests/catalogue.test.mjs hold the built page and the data to it.

import { document } from "./specifications.mjs";

export const MODEL_LIBRARY = {
  title: "Model library",
  r5Href: document("r5"),
  repositoryHref: "https://github.com/selagraph/selagraph-models",
  registryHref: "https://github.com/selagraph/selagraph-models/tree/main/registry",
  indexHref: "https://github.com/selagraph/selagraph-models/blob/main/registry/index.yaml",
  catalogueHref: "https://github.com/selagraph/selagraph-models/blob/main/registry/catalogue.yaml",
  provenanceHref: "https://github.com/selagraph/selagraph-models/blob/main/registry/PROVENANCE.md",
  rows: 27,
  moduleEntries: 31,
  registryEntries: 33,
  aliasModules: ["modspec", "plurimath", "unitsml"],
};

/** The registry directory of one module, at the tag the registry serves. */
export const registryModuleHref = (module) =>
  `https://github.com/selagraph/selagraph-models/tree/main/registry/${module}`;

/** The registry directory of a profile model package (registry/<name>/<version>/). */
export const profileModelHref = (name, version) =>
  `https://github.com/selagraph/selagraph-models/tree/main/registry/${name}/${version}`;

/** The 27 models of Selagraph R5, in the five groups of the catalogue. */
export const MODEL_GROUPS = [
  {
    id: "document-knowledge",
    label: "Document and knowledge models",
    blurb: "The document model and the knowledge models it imports: documents, requirements, terminology, bibliography, identifiers and code lists.",
    rows: [
      {
        id: "document",
        models: "document, basicdoc, standoc, iso-standard",
        rootClasses: ["Document", "Section", "Clause", "Annex", "Foreword", "Introduction", "Bibliography", "Terms"],
        publishedRootClasses: ["Document", "Section", "Term", "Requirement", "Verification", "Admonition", "Media", "Section.Foreword", "Section.Introduction", "Section.Scope", "Section.Normref", "Section.Terms", "Section.Clause", "Section.Annex"],
        scope: "the document model",
        spec: { id: "ext-domains", label: "Extension 9, Document semantics" },
        modules: ["iso-standard"],
        aliases: {"Clause": "Section.Clause", "Annex": "Section.Annex", "Foreword": "Section.Foreword", "Introduction": "Section.Introduction", "Terms": "Term"},
        notes: [
          { className: "Bibliography", note: "the bibliography of a document is carried by the relaton bibliography items and the document bibliography projection; iso-standard declares no separate Bibliography class." },
          { className: "Terms", note: "the terms section class is Section.Terms; the Term class carries each term." },
        ],
      },
      {
        id: "requirement",
        models: "requirement, modspec",
        rootClasses: ["Requirement", "Verification", "ConformanceTest"],
        publishedRootClasses: ["Requirement", "Verification", "ConformanceTest"],
        scope: "requirements and conformance tests",
        spec: { id: "ext-domains", label: "Extension 9, Document semantics" },
        modules: ["requirement", "modspec"],
      },
      {
        id: "glossarist",
        models: "glossarist",
        rootClasses: ["Concept", "Designation", "DetailedDefinition", "ConceptSource", "LocalizedConcept", "RelatedConcept", "ConceptSystem"],
        publishedRootClasses: ["Concept", "Designation", "DetailedDefinition", "ConceptSource", "LocalizedConcept", "RelatedConcept", "ConceptSystem", "ExpressionDesignation"],
        scope: "terminology",
        spec: { id: "ext-domains", label: "Extension 9, Knowledge semantics" },
        modules: ["glossarist"],
      },
      {
        id: "relaton",
        models: "relaton",
        rootClasses: ["BibliographicItem", "Citation", "DocumentIdentifier", "Contributor"],
        publishedRootClasses: ["BibliographicItem", "Citation", "DocumentIdentifier", "Contributor"],
        scope: "bibliography",
        spec: { id: "ext-domains", label: "Extension 9, Knowledge semantics" },
        modules: ["relaton"],
      },
      {
        id: "pubid",
        models: "pubid",
        rootClasses: ["Pubid", "Isbn", "Iso", "Identifier"],
        publishedRootClasses: ["Pubid", "Isbn", "Iso", "Identifier"],
        scope: "identifiers",
        spec: { id: "ext-domains", label: "Extension 9, Knowledge semantics" },
        modules: ["pubid"],
      },
      {
        id: "genericode",
        models: "genericode",
        rootClasses: ["CodeList", "Entry"],
        publishedRootClasses: ["CodeList", "Entry", "Column"],
        scope: "code lists",
        spec: { id: "ext-domains", label: "Extension 9, Knowledge semantics" },
        modules: ["genericode"],
      },
    ],
  },
  {
    id: "quantitative-temporal",
    label: "Quantitative and temporal models",
    blurb: "Mathematics, quantities, chemistry, dates and calendars, and versions.",
    rows: [
      {
        id: "math-plurimath",
        models: "math (plurimath)",
        rootClasses: ["Formula"],
        publishedRootClasses: ["Formula", "FormulaTree", "Variable"],
        scope: "mathematics",
        spec: { id: "ext-domains", label: "Extension 9, Quantitative, temporal and version semantics" },
        modules: ["math", "plurimath"],
      },
      {
        id: "units",
        models: "units (unitsml, unitsdb)",
        rootClasses: ["Quantity", "Unit"],
        publishedRootClasses: ["Quantity", "Unit", "Dimension", "Prefix", "UnitSystem", "QuantityKind"],
        scope: "units and quantities",
        spec: { id: "ext-domains", label: "Extension 9, Quantitative, temporal and version semantics" },
        modules: ["units", "unitsml"],
      },
      {
        id: "chem",
        models: "chem (asciichem, chemicalml, chemomer)",
        rootClasses: ["Substance", "Formula", "Reaction"],
        publishedRootClasses: ["Substance", "Formula", "Reaction"],
        scope: "chemistry",
        spec: { id: "ext-domains", label: "Extension 9, Quantitative, temporal and version semantics" },
        modules: ["chem"],
      },
      {
        id: "date-era-han",
        models: "date, era, han",
        rootClasses: ["Date", "Era", "HanDate"],
        publishedRootClasses: ["Date", "Era", "HanDate", "Han", "HanEra"],
        scope: "dates and calendars",
        spec: { id: "ext-domains", label: "Extension 9, Quantitative, temporal and version semantics" },
        modules: ["date", "era", "han"],
      },
      {
        id: "version",
        models: "version (versionian)",
        rootClasses: ["Version", "VersionScheme"],
        publishedRootClasses: ["Version", "VersionScheme"],
        scope: "versions",
        spec: { id: "ext-domains", label: "Extension 9, Quantitative, temporal and version semantics" },
        modules: ["version"],
      },
    ],
  },
  {
    id: "visual",
    label: "Visual models",
    blurb: "Diagrams, vector and raster graphics, matrix symbols, the visual hub, fonts and geospatial features.",
    rows: [
      {
        id: "diagram",
        models: "diagram (etassia)",
        rootClasses: ["Diagram", "Node", "Edge"],
        publishedRootClasses: ["Diagram", "Node", "Edge"],
        scope: "diagrams",
        spec: { id: "ext-domains", label: "Extension 9, Visual semantics" },
        modules: ["diagram"],
      },
      {
        id: "vector",
        models: "vector (eikogram)",
        rootClasses: ["Graphic", "Shape", "Path"],
        publishedRootClasses: ["Graphic", "Shape", "Path"],
        scope: "vector graphics",
        spec: { id: "ext-domains", label: "Extension 9, Visual semantics" },
        modules: ["vector"],
      },
      {
        id: "raster",
        models: "raster (eikopixel)",
        rootClasses: ["Image"],
        publishedRootClasses: ["Image"],
        scope: "raster images",
        spec: { id: "ext-domains", label: "Extension 9, Visual semantics" },
        modules: ["raster"],
      },
      {
        id: "matrix",
        models: "matrix (eikomatrix)",
        rootClasses: ["Symbol"],
        publishedRootClasses: ["Symbol"],
        scope: "matrix symbols, QR",
        spec: { id: "ext-domains", label: "Extension 9, Visual semantics" },
        modules: ["matrix"],
      },
      {
        id: "claricle",
        models: "claricle",
        rootClasses: ["Visual", "Lens"],
        publishedRootClasses: ["Visual", "Lens"],
        scope: "the visual hub",
        spec: { id: "ext-domains", label: "Extension 9, Visual semantics" },
        modules: ["claricle"],
      },
      {
        id: "font",
        models: "font (fontist, fontisan)",
        rootClasses: ["Font", "FontFormula", "Metrics"],
        publishedRootClasses: ["Font", "FontFormula", "Metrics"],
        scope: "fonts as output directives",
        spec: { id: "ext-domains", label: "Extension 9, Visual semantics" },
        modules: ["font"],
      },
      {
        id: "gml",
        models: "gml (ogc-gml)",
        rootClasses: ["Feature", "Geometry"],
        publishedRootClasses: ["Feature", "Geometry"],
        scope: "geospatial",
        spec: { id: "ext-domains", label: "Extension 9, Visual semantics" },
        modules: ["gml"],
      },
    ],
  },
  {
    id: "governance-annotation-security",
    label: "Governance, annotation and security models",
    blurb: "Meetings and resolutions, the annotation base model and CHAM, security and provenance, and collections.",
    rows: [
      {
        id: "edoxen",
        models: "edoxen",
        rootClasses: ["Meeting", "Agenda", "Minutes", "Motion", "Voting", "Decision"],
        publishedRootClasses: ["Meeting", "Agenda", "Minutes", "Motion", "Voting", "Decision", "AgendaItem", "VoteCounts", "VoteRecord", "Action"],
        scope: "meetings and resolutions",
        spec: { id: "ext-domains", label: "Extension 9, Governance semantics" },
        modules: ["edoxen"],
      },
      {
        id: "annotation",
        models: "annotation",
        rootClasses: ["Annotation", "Text", "Marker", "Entry", "Registry"],
        publishedRootClasses: ["Annotation", "Text", "Marker", "Entry", "Registry"],
        scope: "the annotation base model",
        spec: { id: "ext-annotation", label: "Extension 8, Annotation profiles" },
        modules: ["annotation"],
      },
      {
        id: "cham",
        models: "cham",
        rootClasses: ["Book", "Piece", "Part", "Annotation", "Registry"],
        publishedRootClasses: ["Book", "Piece", "Part", "Annotation", "Registry", "Frontmatter", "AnnotationSection", "Reference", "Marker", "TextBlock"],
        scope: "Classical Han with annotations",
        spec: { id: "ext-annotation", label: "Extension 8, Annotation profiles" },
        modules: ["cham"],
      },
      {
        id: "security",
        models: "security (enprot)",
        rootClasses: ["Classification", "Protected", "Stored", "ChainAnchor", "Policy", "Escrow"],
        publishedRootClasses: ["Classification", "Protected", "Stored", "ChainAnchor", "Policy", "Escrow"],
        scope: "security and provenance",
        spec: { id: "ext-security", label: "Extension 7, Security, provenance and trust" },
        modules: ["security"],
      },
      {
        id: "collection",
        models: "collection",
        rootClasses: ["Collection", "Member"],
        publishedRootClasses: ["Collection", "Member", "Reference"],
        scope: "multi-document collections",
        spec: { id: "ext-collection", label: "Extension 11, Collections and multi-document composition" },
        modules: ["collection"],
      },
    ],
  },
  {
    id: "core",
    label: "Core models",
    blurb: "Language and script, namespaces, surfaces and the formula value.",
    rows: [
      {
        id: "language",
        models: "language",
        rootClasses: ["LanguageCode", "ScriptCode", "ConversionSystem", "LocalizedString"],
        publishedRootClasses: ["LanguageCode", "ScriptCode", "ConversionSystem", "LocalizedString"],
        scope: "language and script",
        spec: { id: "ext-types", label: "Extension 6, Types and values; Core I, locale and localized values" },
        modules: ["language"],
      },
      {
        id: "namespace",
        models: "namespace",
        rootClasses: ["Namespace", "Prefix", "Term"],
        publishedRootClasses: ["Namespace", "Prefix", "Term"],
        scope: "namespaces and IRIs",
        spec: { id: "ext-model", label: "Extension 1, Model import and vocabulary; Core I, namespace declaration" },
        modules: ["namespace"],
      },
      {
        id: "surface",
        models: "surface",
        rootClasses: ["Surface", "DataBlock"],
        publishedRootClasses: ["Surface", "DataBlock"],
        scope: "surfaces and data",
        spec: { id: "ext-surfaces", label: "Extension 2, Surfaces and data" },
        modules: ["surface"],
      },
      {
        id: "math",
        models: "math",
        rootClasses: ["Formula"],
        publishedRootClasses: ["Formula", "FormulaTree", "Variable"],
        scope: "the formula value",
        spec: { id: "ext-types", label: "Extension 6, Types and values" },
        modules: ["math"],
      },
    ],
  },
];

/** The two canonical LML interchange profile models (Extension 12). */
export const PROFILE_MODELS = [
  {
    id: "selm",
    name: "selm",
    title: "Selagraph profile",
    namespace: "https://www.selagraph.org/ns/selm#",
    rootClasses: [
      "Profile", "ProfileBlock", "Class", "ContentModel", "Param", "Function", "Config",
      "ConfigOption", "Meta", "MetaSlot", "Shorthand", "SurfaceMember", "Node", "Slot",
      "Region", "Template", "View", "Rule", "Assertion", "Surface", "Projection", "Data",
      "Security", "Evaluation", "Annotation",
    ],
    spec: { id: "ext-interchange", label: "Extension 12, Canonical LML profiles and interchange" },
    library: profileModelHref("selm", "1.0"),
  },
  {
    id: "primmel",
    name: "primmel",
    title: "Primmel profile (external)",
    namespace: "urn:primmel:vocab:",
    rootClasses: [
      "subjects", "requirements and limits", "conformance tests", "verdicts", "evidence",
      "processes and state machines", "forms", "passports",
    ],
    spec: { id: "ext-interchange", label: "Extension 12, the Primmel profile as an external model library" },
    externalSpec: { label: "Primmel specification", href: "https://github.com/primmel/spec" },
    library: profileModelHref("primmel", "1.0"),
  },
];

/** Every model row, flat, with its spec link and registry module links. */
export const MODEL_ROWS = MODEL_GROUPS.flatMap((group) =>
  group.rows.map((row) => ({
    ...row,
    group: group.id,
    href: document(row.spec.id),
    moduleLinks: row.modules.map((module) => ({
      module,
      href: registryModuleHref(module),
      alias: MODEL_LIBRARY.aliasModules.includes(module),
    })),
  }))
);

/** The root classes of a row that the published model declares beyond R5's list. */
export const extraRootClasses = (row) =>
  row.publishedRootClasses.filter((name) => !row.rootClasses.includes(name));

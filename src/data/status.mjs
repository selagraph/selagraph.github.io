// What exists, in one place.
//
// Every status claim this site makes is rendered from this file — the status
// section of /about/, the inventory on /status/, the footer under every design
// figure — and scripts/site-conformance-check.mjs derives its status checks
// from it. So a release is recorded here, once: the copy follows, and the
// checks follow the copy, which is what makes a stale claim impossible to ship.
//
// Two states, and the copy is held to the one the data has:
//
//   released     in a package on crates.io, PyPI, RubyGems or npm. The copy may
//                say so, and must not call it in progress.
//   in progress  specified and being built. The copy must say so, and must link
//                the issue that tracks it.
//
// `mention` is a regex source: a page whose own text matches it is talking
// about that capability, and so inherits its checks. A capability with no
// `mention` (the corpus, which every page quotes without discussing its state)
// is checked on the status pages only.

export const RELEASED = "released";
export const IN_PROGRESS = "in progress";
export const STATES = [RELEASED, IN_PROGRESS];

/** The reference engine: the `selagraph` crate and its command line. */
export const engine = {
  name: "selagraph",
  version: "0.0.7",
  cliName: "selagraph-cli",
  cliVersion: "0.0.7",
  ref: "selagraph/selagraph#15",
  referenceHref: "https://github.com/selagraph/selagraph/issues/15",
  repositoryHref: "https://github.com/selagraph/selagraph-rs",
  crateHref: "https://crates.io/crates/selagraph",
  cliCrateHref: "https://crates.io/crates/selagraph-cli",
  releaseHref: "https://github.com/selagraph/selagraph-rs/releases/tag/selagraph-v0.0.7",
  cliReleaseHref: "https://github.com/selagraph/selagraph-rs/releases/tag/selagraph-cli-v0.0.7",
  wasmHref:
    "https://github.com/selagraph/selagraph-rs/releases/download/selagraph-v0.0.7/selagraph.wasm",
  /** The pinned wasm build served by this site, and its sha256. */
  wasmPath: "/wasm/selagraph.wasm",
  wasmSha256: "c2bbaf6b3f755d49d74b728040150a40de69c057e2fc41c0f9adca664523ee42",
};

/** The engine crates, released on crates.io. */
export const crates = [
  {
    id: "engine",
    name: engine.name,
    version: engine.version,
    kind: "the engine",
    install: "cargo add selagraph",
    href: engine.crateHref,
  },
  {
    id: "cli",
    name: engine.cliName,
    version: engine.cliVersion,
    kind: "the command line",
    install: "cargo install selagraph-cli",
    href: engine.cliCrateHref,
  },
];

/**
 * The runtime packages, one per language, bound to the same engine.
 *
 * `currentVersion` is what the registry serves today; `pendingVersion` is the
 * patch release being published and is reported as in progress until it is
 * visible on the registry.
 */
export const packages = [
  {
    id: "python",
    language: "Python",
    name: "selagraph",
    registry: "PyPI",
    currentVersion: "0.0.7",
    pendingVersion: engine.version,
    install: "pip install selagraph",
    href: "https://pypi.org/project/selagraph/",
    binds:
      "the C ABI (<code>libselagraph</code>) through ctypes; the platform wheel bundles the engine library",
  },
  {
    id: "ruby",
    language: "Ruby",
    name: "selagraph",
    registry: "RubyGems",
    currentVersion: "0.0.7",
    pendingVersion: engine.version,
    install: "gem install selagraph",
    href: "https://rubygems.org/gems/selagraph",
    binds: "the C ABI through fiddle; the platform gem bundles the engine",
  },
  {
    id: "typescript",
    language: "TypeScript",
    name: "selagraph",
    registry: "npm",
    currentVersion: "0.0.7",
    pendingVersion: engine.version,
    install: "npm install selagraph",
    href: "https://www.npmjs.com/package/selagraph",
    binds: "the wasm build of the engine (<code>selagraph.wasm</code>)",
  },
];

export const capabilities = [
  {
    id: "engine",
    name: "the reference engine",
    state: RELEASED,
    ref: engine.ref,
    href: engine.referenceHref,
    mention: "(?:reference implementation|reference engine)",
    where: `released on crates.io as selagraph ${engine.version} and selagraph-cli ${engine.cliVersion}`,
    what: [
      "the sealed parser artifact — all 21 syntax-v2 samples parse",
      "LML model import through lutaml-rs — <code>.lml</code> and <code>.selm</code> model files, superclass chains, <code>use &lt;module&gt; from \"&lt;path&gt;\"</code>",
      "materialization through the schema's own mappings — <code>json</code>, <code>yaml</code>, <code>xml</code>, <code>toml</code>",
      "projections and flattening to <code>json</code>, <code>yaml</code>, <code>xml</code>, <code>csv</code>, <code>text</code>, <code>jsonld</code> and <code>html</code> — views as the default projection, an output directive overrides, loss reports for lossy targets",
      "the R4 projection matrix generated from the model's <code>profile</code>/<code>projection</code> declarations (<code>selagraph matrix</code>)",
      "the Core II round-trip loss report (<code>selagraph round-trip</code>, <code>core::graph_differences</code>)",
      "the evaluator — expressions, <code>let</code>/<code>assert</code>, templates and views with block parameters, rules, lambdas and introspection",
      "the C ABI (<code>selagraph-ffi</code>) and the CLI verbs <code>check</code>, <code>fmt</code>, <code>evaluate</code>, <code>materialize</code>, <code>render</code>, <code>matrix</code>, <code>round-trip</code>, <code>test --conformance</code> and <code>lsp</code>",
    ],
  },
  {
    id: "lml-import",
    name: "LML model import",
    state: RELEASED,
    ref: "selagraph/selagraph#17",
    href: "https://github.com/selagraph/selagraph/issues/17",
    mention: "\\bLML\\b",
    where: "released in the engine from 0.0.7",
    what: [
      "importing a model schema written in LML — the LutaML Model Language — with <code>use &lt;module&gt; from \"&lt;path&gt;.lml\"</code>",
      "Selagraph model files (<code>.selm</code>) loading the same way through lutaml-rs",
      "classes becoming types, attributes becoming slots, and superclass chains resolved",
      "materialization through the schema's own mappings — <code>json</code>, <code>yaml</code>, <code>xml</code>, <code>toml</code>",
    ],
  },
  {
    id: "interpretive",
    name: "the evaluation layer",
    state: RELEASED,
    ref: "selagraph/selagraph#18",
    href: "https://github.com/selagraph/selagraph/issues/18",
    mention: "(?:evaluation layer|evaluator)",
    where: "released in the engine from 0.0.7",
    what: [
      "expressions — paths, predicates, indexes, <code>match</code>, pipelines, <code>if</code> and <code>??</code>",
      "<code>let</code> and <code>assert</code> — executable conformance",
      "templates and views with block parameters",
      "rules and derivation",
      "lambdas — <code>filter</code>, <code>map</code>, <code>sort</code>",
      "introspection — <code>types.available</code>, <code>modules.loaded</code>, <code>model.describe</code>",
    ],
  },
  {
    id: "projections",
    name: "the projection layer",
    state: RELEASED,
    ref: "selagraph/selagraph#20",
    href: "https://github.com/selagraph/selagraph/issues/20",
    mention: "(?:projection layer|projections and flattening)",
    where: "released in the engine from 0.0.7",
    what: [
      "projections and flattening to <code>json</code>, <code>yaml</code>, <code>xml</code>, <code>csv</code>, <code>text</code>, <code>jsonld</code> and <code>html</code>",
      "views as the default projection, with an output directive to override it",
      "loss reports for lossy targets",
      "the R4 projection matrix generated from the model's <code>profile</code>/<code>projection</code> declarations (<code>selagraph matrix</code>)",
      "the Core II round-trip loss report (<code>selagraph round-trip</code>, <code>core::graph_differences</code>)",
    ],
  },
  {
    id: "cli",
    name: "the command line",
    state: RELEASED,
    ref: "selagraph/selagraph-rs#41",
    href: "https://github.com/selagraph/selagraph-rs/issues/41",
    mention: "(?:command line|selagraph-cli|CLI verbs)",
    where: `released on crates.io as selagraph-cli ${engine.cliVersion}, with binary archives on each GitHub release`,
    what: [
      "the document verbs — <code>check</code>, <code>fmt</code>, <code>evaluate</code>, <code>materialize</code>, <code>render</code>",
      "the model verbs — <code>matrix</code> and <code>round-trip</code>",
      "the conformance runner — <code>selagraph test --conformance testsuite/</code>",
      "the language server — <code>selagraph lsp</code>, with diagnostics on change, hover, definition, completion, document symbols, formatting, range formatting, rename and code actions",
      "CLI binary archives for Linux, macOS and Windows, and the <code>selagraph.wasm</code> engine build for the TypeScript runtime",
    ],
  },
  {
    id: "ffi",
    name: "the C ABI",
    state: RELEASED,
    ref: "selagraph/selagraph-rs#5",
    href: "https://github.com/selagraph/selagraph-rs/issues/5",
    mention: "(?:C ABI|selagraph-ffi)",
    where: "released in selagraph-ffi 0.0.7",
    what: [
      "the engine verbs as JSON — <code>selagraph_version</code>, <code>selagraph_parse</code>, <code>selagraph_parse_json</code>, <code>selagraph_check</code>, <code>selagraph_evaluate</code>, <code>selagraph_project</code>, <code>selagraph_fmt</code>, <code>selagraph_test</code> and <code>selagraph_test_files</code>",
      "bound by the Python runtime (ctypes), the Ruby runtime (fiddle) and the TypeScript runtime (wasm)",
    ],
  },
  {
    id: "conformance",
    name: "the conformance suite",
    state: RELEASED,
    ref: "selagraph/selagraph#21",
    href: "https://github.com/selagraph/selagraph/issues/21",
    mention: "(?:conformance suite|conformance)",
    where:
      "passing — 23 of 23 cases across the edition-5 documents, with 21 syntax-v2 samples and samples/models/rice.selm",
    what: [
      "the one suite every runtime runs (R8), in <a href=\"https://github.com/selagraph/testsuite\">selagraph/testsuite</a>",
      "23 cases covering Core I, Core II, R7, Extension 2 and Extension 11",
      "the 21 syntax-v2 samples and the rice model the fill-in and nesting samples import",
      "the validator gate <code>tools/validate.py</code> and the runner <code>selagraph test --conformance</code>",
    ],
  },
  {
    id: "corpus",
    name: "the reference corpus",
    state: RELEASED,
    ref: "selagraph/selagraph#22",
    href: "https://github.com/selagraph/selagraph/issues/22",
    mention: null,
    where: "rewritten as an edition-5 model fill-in — 1,444 lines of a complete international standard for rice",
    what: [
      "<code>rice.sel</code> is the edition-5 model fill-in of a complete international standard for rice",
      "its terms, metadata and bibliography fill the terminology, document and bibliographic models",
      "the edition-4 corpus remains the source of the syntax excerpts quoted on this site",
    ],
  },
  {
    id: "playground",
    name: "the browser playground",
    state: RELEASED,
    ref: "selagraph/docs#23",
    href: "https://github.com/selagraph/docs/issues/23",
    mention: "(?:browser playground|playground)",
    where: `released on this site at /playground/, running the selagraph ${engine.version} WebAssembly build of the engine`,
    what: [
      "a document editor and a Run action showing the engine's diagnostics, the evaluated model graph and a projection panel",
      "targets <code>json</code>, <code>yaml</code>, <code>xml</code>, <code>csv</code>, <code>text</code>, <code>jsonld</code> and <code>html</code>, with a sandboxed HTML preview",
      "the release's <code>selagraph.wasm</code> (sha256 <code>c2bbaf6b…</code>), pinned to 0.0.7 and served from this site",
      "the engine runs by its C ABI in the browser — no rule of the language is re-implemented",
    ],
  },
  {
    id: "pdf-svg",
    name: "PDF and SVG output",
    state: IN_PROGRESS,
    ref: "selagraph/selagraph#26",
    href: "https://github.com/selagraph/selagraph/issues/26",
    mention: null,
    where: "specified in Extension 3 and tracked in selagraph/selagraph#26",
    notYet: "not built yet",
    notYetClause: "no PDF or SVG target yet",
    what: [
      "the PDF and SVG render targets of Extension 3 — the HTML target, escaping, output directives, loss reports, the R4 matrix and the round-trip report are released",
      "deterministic PDF and SVG output",
    ],
  },
  {
    id: "registry",
    name: "the model registry and lockfile",
    state: IN_PROGRESS,
    ref: "selagraph/docs#17",
    href: "https://github.com/selagraph/docs/issues/17",
    mention: "(?:model registry|lockfile)",
    where: "specified in Extension 1 and tracked in selagraph/docs#17",
    notYet: "not built yet",
    notYetClause: "no model registry or lockfile yet",
    what: [
      "resolving <code>use &lt;module&gt;</code> imports without a path through a versioned model registry and a lockfile",
    ],
  },
  {
    id: "typecheck",
    name: "static type checking",
    state: IN_PROGRESS,
    ref: "selagraph/docs#18",
    href: "https://github.com/selagraph/docs/issues/18",
    mention: "static type",
    where: "specified in Extension 6 and tracked in selagraph/docs#18",
    notYet: "not built yet",
    notYetClause: "no static type checker yet",
    what: ["static checking of expressions and templates against the loaded models"],
  },
  {
    id: "streaming",
    name: "incremental and streaming evaluation",
    state: IN_PROGRESS,
    ref: "selagraph/docs#16",
    href: "https://github.com/selagraph/docs/issues/16",
    mention: "(?:streaming evaluation|incremental evaluation)",
    where: "specified in Core II and tracked in selagraph/docs#16",
    notYet: "not built yet",
    notYetClause: "no incremental or streaming evaluation yet",
    what: ["incremental and streaming evaluation of the model graph (Core II)"],
  },
  {
    id: "diff-merge",
    name: "the diff and merge layer",
    state: IN_PROGRESS,
    ref: "selagraph/docs#15",
    href: "https://github.com/selagraph/docs/issues/15",
    mention: "(?:semantic diff|semantic merge)",
    where: "specified in Extension 10 and tracked in selagraph/docs#15",
    notYet: "not built yet",
    notYetClause: "no semantic diff or merge yet",
    what: ["semantic diff, three-way merge and their conflict reports (Extension 10)"],
  },
  {
    id: "json-schema",
    name: "the JSON Schema projection",
    state: IN_PROGRESS,
    ref: "selagraph/docs#20",
    href: "https://github.com/selagraph/docs/issues/20",
    mention: "(?:JSON Schema|json-schema)",
    where: "specified in Core II and tracked in selagraph/docs#20",
    notYet: "not built yet",
    notYetClause: "no json-schema projection target yet",
    what: ["the <code>json-schema</code> projection target and machine-readable model descriptions"],
  },
  {
    id: "message-format",
    name: "message formatting",
    state: IN_PROGRESS,
    ref: "selagraph/docs#21",
    href: "https://github.com/selagraph/docs/issues/21",
    mention: null,
    where: "specified in Extension 6 and tracked in selagraph/docs#21",
    notYet: "not built yet",
    notYetClause: "no plural or select message formatting yet",
    what: ["message formatting — <code>plural</code> and <code>select</code> — and accessible projections"],
  },
  {
    id: "tree-sitter",
    name: "the tree-sitter grammar",
    state: IN_PROGRESS,
    ref: "selagraph/docs#23",
    href: "https://github.com/selagraph/docs/issues/23",
    mention: "tree-sitter",
    where: "tracked in selagraph/docs#23",
    notYet: "not built yet",
    notYetClause: "no tree-sitter grammar yet",
    what: ["a tree-sitter grammar for editor highlighting"],
  },
];

/** The capabilities that are landing, in the order the site lists them. */
export const landing = capabilities.filter((capability) => capability.state === IN_PROGRESS);

/** The capabilities that are in a release. */
export const shipped = capabilities.filter((capability) => capability.state === RELEASED);

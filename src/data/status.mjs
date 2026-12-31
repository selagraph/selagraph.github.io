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
  version: "0.0.19",
  cliName: "selagraph-cli",
  cliVersion: "0.0.19",
  ref: "selagraph/selagraph#15",
  referenceHref: "https://github.com/selagraph/selagraph/issues/15",
  repositoryHref: "https://github.com/selagraph/selagraph-rs",
  crateHref: "https://crates.io/crates/selagraph",
  cliCrateHref: "https://crates.io/crates/selagraph-cli",
  releaseHref: "https://github.com/selagraph/selagraph-rs/releases/tag/selagraph-v0.0.19",
  cliReleaseHref: "https://github.com/selagraph/selagraph-rs/releases/tag/selagraph-cli-v0.0.19",
  wasmHref:
    "https://github.com/selagraph/selagraph-rs/releases/download/selagraph-v0.0.19/selagraph.wasm",
  /** The pinned wasm build served by this site, and its sha256. */
  wasmPath: "/wasm/selagraph.wasm",
  wasmSha256: "c480a2338acf0256794f032b040b6b0ced8c528ba1651f16da8d1be69a45b0d6",
  license: "MIT",
  licenseHref: "https://github.com/selagraph/selagraph-rs/blob/main/LICENSE",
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
    pendingVersion: "0.0.7",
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
    currentVersion: "0.0.8",
    pendingVersion: "0.0.8",
    install: "gem install selagraph",
    href: "https://rubygems.org/gems/selagraph",
    binds:
      "the engine crate through magnus, a native Ruby extension; the platform gem bundles the engine",
  },
  {
    id: "typescript",
    language: "TypeScript",
    name: "selagraph",
    registry: "npm",
    currentVersion: "0.0.7",
    pendingVersion: "0.0.7",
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
      "LML model import through lutaml-rs — <code>.lml</code> model files and Selagraph model files (<code>.selm</code>) with the typed model extension, superclass chains, <code>use &lt;module&gt; from \"&lt;path&gt;\"</code>, and the model registry and lockfile (<code>use &lt;module&gt;@&lt;version&gt;</code>, <code>selagraph.lock</code>)",
      "materialization through the schema's own mappings — <code>json</code>, <code>yaml</code>, <code>xml</code>, <code>toml</code>",
      "projections and flattening to <code>json</code>, <code>yaml</code>, <code>xml</code>, <code>csv</code>, <code>text</code>, <code>jsonld</code>, <code>html</code>, <code>pdf</code> and <code>svg</code> — views as the default projection, an output directive overrides, loss reports for lossy targets",
      "the <code>json-schema</code> projection, canonical graph serialization, and semantic diff, three-way merge and change sets",
      "the Extension 7 protection pipeline — classification scoping, protected content, muted content, capabilities, signed chain anchors, protected merge and materialization views — delegating cryptography to enprot",
      "the R4 projection matrix generated from the model's <code>profile</code>/<code>projection</code> declarations (<code>selagraph matrix</code>)",
      "the Core II round-trip loss report (<code>selagraph round-trip</code>, <code>core::graph_differences</code>)",
      "the evaluator — expressions, <code>let</code>/<code>assert</code>, templates and views with block parameters, rules, lambdas, introspection and <code>plural</code>/<code>select</code> message formatting; incremental and streaming evaluation over the model graph",
      "the document profile applied in the engine — roles and content models (<code>SG-Type-006</code>, <code>007</code>, <code>008</code>), profile functions with typed parameters, defaults, pure evaluation and quantity conversion, model templates and views, profile assertions, surfaces (<code>SG-Unresolved-008</code>), module configuration (<code>SG-Unresolved-012</code>), typed metadata and inline shorthand expansion",
      "the value and data model — range values, deprecation diagnostics (<code>SG-Type-013</code>), significant figures and dimension-aware quantity arithmetic, collection duplicate-id and anchor checks (<code>SG-Collection-002</code>, <code>004</code>), and table data blocks with wire-mapping diagnostics (<code>SG-Surface-002</code>, <code>003</code>, <code>SG-Eval-006</code>)",
      "Extension 2 surfaces — <code>include</code> resolution with cycle and type-fit diagnostics, <code>data ... from</code> files in JSON, YAML, XML, TOML, LML and table formats, resource and attachment path validation, identity checks, reStructuredText and CHAM document surfaces, and base-relative paths for included documents",
      "Extension 6 value algebra — temporal values, intervals and date literals, versions and model-declared schemes, formulas across UnicodeMath, ASCIIMath, LaTeX, MathML, OMML and OpenMath, ISO 24229 transliteration systems, dimension-aware units and significant figures",
      "Extension 1 model mechanisms — derived slots, named instances, transforms and migrations, and schema import from XSD (including include/import, groups, substitution groups, unions and lists) and JSON Schema (composition, conditionals, tuples, constants and bounds)",
      "Extension 8 annotations and CHAM — annotation profiles including profile-only class synthesis, CHAM hierarchy, frontmatter, markers, kinds, natures, layers, registries, collation witnesses and annotation diagnostics",
      "extended projections and materialization — <code>toml</code>, <code>lml</code>, <code>urn</code>, <code>rdf</code>, <code>rxl</code>, <code>cml</code>, <code>skos</code>, <code>mathml</code>, <code>omml</code>, <code>openmath</code> and <code>latex</code> targets, <code>key_value</code> mapping, projection chaining, and the PDF font model with validated script and locale selectors",
      "Extension 7 protection on WebAssembly — pure-Rust authenticated encryption, capability and view materialization, signed chain anchors and protected merge in the wasm build, with no cryptographic SG-Security-010 stubs",
      "the expanded C ABI and browser bundle — <code>diff</code>, <code>merge</code>, <code>review</code>, <code>convert</code>, <code>render</code>, <code>protect</code>, <code>verify-chain</code> and <code>lock</code>, and evaluation limits and inputs options",
      "R3 diagnostics coverage — 82 of 83 catalogue codes emitted (SG-Ref-002 documented as unemitted because no model construct declares a forbidden cycle), with <code>constraint</code> and <code>suggestion</code> fields in the engine, CLI JSON and FFI JSON, localized from the <code>en</code>, <code>ja</code> and <code>fr</code> catalogs",
      "static checking of expressions and template calls against the resolved vocabulary (<code>selagraph check</code>)",
      "diagnostics with exact source spans, localized from the <code>en</code>, <code>ja</code> and <code>fr</code> catalogs; HTML projections carry <code>lang</code>, <code>dir</code> and accessible structure",
      "numbering, cross-reference labels and a table of contents; HTML themes and syntax highlighting; rich PDF layout with page flow, running heads, page numbers, outline and fonts; source maps from output positions to source spans",
      "the converter (<code>selagraph convert</code>) for AsciiDoc, Markdown and Pandoc JSON, and the interactive and agent tools (<code>repl</code>, <code>explain</code>, <code>mcp</code>)",
      "the C ABI (<code>selagraph-ffi</code>) and the CLI verbs <code>parse</code>, <code>check</code>, <code>fmt</code>, <code>evaluate</code>, <code>materialize</code>, <code>project</code>, <code>render</code>, <code>convert</code>, <code>diff</code>, <code>merge</code>, <code>review</code>, <code>protect</code>, <code>verify-chain</code>, <code>matrix</code>, <code>round-trip</code>, <code>lock</code>, <code>test --conformance</code>, <code>lsp</code>, <code>mcp</code>, <code>repl</code>, <code>explain</code>, <code>new</code> and <code>completions</code>",
    ],
  },
  {
    id: "lml-import",
    name: "LML model import",
    state: RELEASED,
    ref: "selagraph/selagraph#17",
    href: "https://github.com/selagraph/selagraph/issues/17",
    mention: "\\bLML\\b",
    where: "released in the engine from 0.0.19",
    what: [
      "importing a model schema written in LML — the LutaML Model Language — with <code>use &lt;module&gt; from \"&lt;path&gt;.lml\"</code>",
      "Selagraph model files (<code>.selm</code>) loading the same way through lutaml-rs, with the model extension — <code>profile</code> blocks (<code>projection</code>, <code>role</code>, content models, <code>fn</code>, <code>template</code>, <code>view</code>, <code>assert</code>, <code>surface</code>, <code>config</code>, <code>meta</code>, <code>shorthand</code>), <code>region</code> blocks, <code>///</code> documentation comments and <code>@since</code>/<code>@deprecated</code> annotations — parsed with source spans and applied in the engine",
      "diagnostics <code>SG-Model-004</code> (malformed extension, or extension in a plain <code>.lml</code> file), <code>SG-Model-005</code> (unknown profile member), and the profile-application diagnostics for roles, content models, surfaces, configuration and metadata",
      "classes becoming types, attributes becoming slots, superclass chains resolved, and namespaces taken from the compiled LML model",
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
    where: "released in the engine from 0.0.19",
    what: [
      "expressions — paths, predicates, indexes, <code>match</code>, pipelines, <code>if</code> and <code>??</code>",
      "<code>let</code> and <code>assert</code> — executable conformance",
      "templates and views with block parameters",
      "rules and derivation",
      "lambdas — <code>filter</code>, <code>map</code>, <code>sort</code>",
      "introspection — <code>types.available</code>, <code>modules.loaded</code>, <code>model.describe</code>",
      "message formatting — <code>plural</code> (CLDR plural categories) and <code>select</code>, resolved by locale",
    ],
  },
  {
    id: "projections",
    name: "the projection layer",
    state: RELEASED,
    ref: "selagraph/selagraph#20",
    href: "https://github.com/selagraph/selagraph/issues/20",
    mention: "(?:projection layer|projections and flattening)",
    where: "released in the engine from 0.0.19",
    what: [
      "projections and flattening to <code>json</code>, <code>yaml</code>, <code>xml</code>, <code>csv</code>, <code>text</code>, <code>jsonld</code>, <code>html</code>, <code>pdf</code> and <code>svg</code>",
      "views as the default projection, with an output directive to override it",
      "loss reports for lossy targets",
      "numbering, cross-reference labels and a table of contents; HTML themes and code-block highlighting; rich PDF layout (page flow, running heads, page numbers, outline, fonts)",
      "source maps from rendered output back to the source spans of the nodes",
      "the <code>json-schema</code> target and canonical serialization of the graph",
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
      "the document verbs — <code>parse</code>, <code>check</code>, <code>fmt</code>, <code>evaluate</code>, <code>materialize</code>, <code>project</code>, <code>render</code> and <code>convert</code>",
      "the change verbs — <code>diff</code>, <code>merge</code> and <code>review</code>",
      "the security verbs — <code>protect</code> and <code>verify-chain</code> — and the materialization view options <code>--view &lt;full|protected|sanitized&gt;</code>, <code>--holder</code>, <code>--capability</code>, <code>--key</code> and <code>--now</code>",
      "the model verbs — <code>matrix</code>, <code>round-trip</code> and <code>lock</code>",
      "the conformance runner — <code>selagraph test --conformance testsuite/</code>, with <code>--class &lt;reader|evaluator|validator|projector|engine&gt;</code>",
      "the language server — <code>selagraph lsp</code>, with diagnostics on change, exact ranges, hover (with model docs), definition, completion, document symbols, formatting, range formatting, rename and code actions",
      "the interactive and agent tools — <code>repl</code>, <code>explain</code>, <code>mcp</code>; scaffolding with <code>new</code>; shell <code>completions</code>",
      "diagnostics in text, JSON and SARIF (<code>check --format</code>), <code>--locale</code> catalogs, <code>--watch</code>, HTML <code>--theme</code>/<code>--highlight</code>, <code>--source-map</code> and streaming <code>render --stream</code>",
      "CLI binary archives for Linux, macOS and Windows, the <code>selagraph.wasm</code> browser build and the <code>selagraph-cli.wasm</code> WASI build",
    ],
  },
  {
    id: "ffi",
    name: "the C ABI",
    state: RELEASED,
    ref: "selagraph/selagraph-rs#5",
    href: "https://github.com/selagraph/selagraph-rs/issues/5",
    mention: "(?:C ABI|selagraph-ffi)",
    where: "released in selagraph-ffi 0.0.19",
    what: [
      "the engine verbs as JSON — <code>selagraph_version</code>, <code>selagraph_parse</code>, <code>selagraph_parse_json</code>, <code>selagraph_check</code>, <code>selagraph_diagnostics</code>, <code>selagraph_evaluate</code>, <code>selagraph_project</code>, <code>selagraph_materialize</code>, <code>selagraph_matrix</code>, <code>selagraph_round_trip</code>, <code>selagraph_describe</code>, <code>selagraph_types</code>, <code>selagraph_fmt</code>, <code>selagraph_test</code>, <code>selagraph_test_files</code> and <code>selagraph_install_files</code>",
      "bound by the Python runtime (ctypes), the Ruby runtime (magnus native extension) and the TypeScript runtime (wasm)",
      "the browser bundle <code>selagraph-wasm</code> (<code>browser.mjs</code> and its TypeScript declarations) over the raw wasm C ABI",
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
      "passing — 485 of 485 cases across all 15 edition-5 documents, with the 21 syntax-v2 samples and the profile and standard model libraries",
    what: [
      "the one suite every runtime runs (R8), in <a href=\"https://github.com/selagraph/testsuite\">selagraph/testsuite</a>",
      "485 cases covering Core 0, Core I and Core II, R7 and Extensions 1–11 (the document profile, schema import, includes and data files, projections, templates, rules, value algebra, security, annotations, domains, change and collections) and the domain model library (iso-standard, relaton, glossarist, pubid, unitsml, edoxen, CHAM)",
      "the 21 syntax-v2 samples, the rice model the fill-in and nesting samples import, and the mirrored library models",
      "the five conformance classes — <code>reader</code>, <code>evaluator</code>, <code>validator</code>, <code>projector</code> and <code>engine</code> — cumulative, selectable with <code>selagraph test --conformance --class</code>",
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
      "a document editor with Run and Format actions: Run shows the engine's diagnostics, the evaluated model graph, a projection panel and the model description of a type (model.describe); Format rewrites the document in place in canonical form (<code>selagraph_fmt</code>)",
      "targets <code>json</code>, <code>yaml</code>, <code>xml</code>, <code>csv</code>, <code>text</code>, <code>jsonld</code> and <code>html</code>, with a sandboxed HTML preview",
      "the release's <code>selagraph.wasm</code> (sha256 <code>c480a233…</code>), pinned to 0.0.19 and served from this site",
      "the engine runs by its C ABI in the browser — no rule of the language is re-implemented",
      "the browser build reads no model files or registry; documents are checked against the engine's built-in vocabulary",
    ],
  },
  {
    id: "pdf-svg",
    name: "PDF and SVG output",
    state: RELEASED,
    ref: "selagraph/selagraph#26",
    href: "https://github.com/selagraph/selagraph/issues/26",
    mention: null,
    where: "released in the engine from 0.0.19",
    what: [
      "the <code>pdf</code> and <code>svg</code> render targets of Extension 3, on the C ABI, <code>selagraph render</code> and the <code>project</code> builtin",
      "deterministic output — fixed creation dates and no random IDs",
      "rich PDF layout — page flow, orientation, running heads, page numbers, a section outline and fonts (<code>SG-IO-004</code> for an unresolved font)",
    ],
  },
  {
    id: "registry",
    name: "the model registry and lockfile",
    state: RELEASED,
    ref: "selagraph/docs#17",
    href: "https://github.com/selagraph/docs/issues/17",
    mention: "(?:model registry|lockfile)",
    where: "released in the engine from 0.0.19",
    what: [
      "resolving <code>use &lt;module&gt;@&lt;version&gt;</code> imports without a path through a versioned model registry (<code>SELAGRAPH_REGISTRY</code>)",
      "the <code>selagraph.lock</code> lockfile recording version, location and <code>sha3-256</code> checksum; <code>selagraph lock</code> writes it and every load verifies it",
    ],
  },
  {
    id: "typecheck",
    name: "static type checking",
    state: RELEASED,
    ref: "selagraph/docs#18",
    href: "https://github.com/selagraph/docs/issues/18",
    mention: "static type",
    where: "released in the engine from 0.0.19",
    what: [
      "static checking of expressions and template calls against the resolved vocabulary — unknown slots, operand and argument types, non-boolean conditions, non-exhaustive <code>match</code>",
      "reported by <code>selagraph check</code> and the language server without evaluating the document",
    ],
  },
  {
    id: "diff-merge",
    name: "the diff and merge layer",
    state: RELEASED,
    ref: "selagraph/docs#15",
    href: "https://github.com/selagraph/docs/issues/15",
    mention: "(?:semantic diff|semantic merge)",
    where: "released in the engine from 0.0.19",
    what: [
      "semantic diff by node identity and slot name, canonical diff, three-way merge with conflict reports, atomic change sets and review annotations (Extension 10; <code>selagraph::change</code>)",
      "the <code>selagraph diff</code>, <code>merge</code> and <code>review</code> verbs — text and JSON reports, <code>--canonical</code>, and merge policies <code>ours</code>, <code>theirs</code> and <code>both</code>",
    ],
  },
  {
    id: "security",
    name: "the security pipeline",
    state: RELEASED,
    ref: "selagraph/docs#22",
    href: "https://github.com/selagraph/docs/issues/22",
    mention: "(?:security pipeline|protection pipeline|Extension 7|protected content)",
    where: "released in the engine from 0.0.19",
    what: [
      "Extension 7 in <code>selagraph::security</code> — classification scoping and lowered-level diagnostics (<code>SG-Type-009</code>), protected content, deterministic encryption, muted content held by address, capabilities and stored addresses, signed and verified chain anchors, and protected merge with both conflict sides (<code>SG-Security-001</code>–<code>007</code>, <code>009</code>–<code>011</code>)",
      "materialization views — <code>full</code>, <code>protected</code> and <code>sanitized</code> — with holder, capability and key options",
      "the CLI verbs <code>selagraph protect</code> and <code>selagraph verify-chain</code>",
      "cryptography and the content-addressed store delegated to the native <code>enprot</code> crate (Botan 3 and librnp) in the native build; the WebAssembly build carries pure-Rust authenticated encryption, capability and view materialization, signed chain anchors and protected merge, with no cryptographic <code>SG-Security-010</code> stubs",
    ],
  },
  {
    id: "json-schema",
    name: "the JSON Schema projection",
    state: RELEASED,
    ref: "selagraph/docs#20",
    href: "https://github.com/selagraph/docs/issues/20",
    mention: "(?:JSON Schema|json-schema)",
    where: "released in the engine from 0.0.19",
    what: [
      "the <code>json-schema</code> projection target (draft 2020-12) and machine-readable model descriptions (<code>model.describe</code>)",
    ],
  },
  {
    id: "message-format",
    name: "message formatting",
    state: RELEASED,
    ref: "selagraph/docs#21",
    href: "https://github.com/selagraph/docs/issues/21",
    mention: null,
    where: "released in the engine from 0.0.19",
    what: [
      "message formatting — <code>plural</code> (CLDR plural categories) and <code>select</code> selected by locale, with nesting",
      "required alternative text as a content-model constraint: a media node without <code>alt</code> is <code>SG-IO-005</code>",
    ],
  },
  {
    id: "streaming",
    name: "incremental and streaming evaluation",
    state: RELEASED,
    ref: "selagraph/docs#16",
    href: "https://github.com/selagraph/docs/issues/16",
    mention: "(?:streaming evaluation|incremental evaluation)",
    where: "released in the engine from 0.0.19",
    what: [
      "incremental evaluation over the model graph — unaffected nodes are reused across edits, with reuse statistics",
      "streaming projections in graph order, and a live preview with <code>selagraph render --stream</code>",
    ],
  },
  {
    id: "converter",
    name: "the converter",
    state: RELEASED,
    ref: "selagraph/selagraph#29",
    href: "https://github.com/selagraph/selagraph/issues/29",
    mention: null,
    where: "released in the engine from 0.0.19",
    what: [
      "<code>selagraph convert</code> imports AsciiDoc, Markdown and Pandoc JSON as surfaces and projects Selagraph to AsciiDoc and Markdown",
      "round-trip classes and loss reports for every difference (Extension 2)",
    ],
  },
  {
    id: "interactive-tools",
    name: "the interactive and agent tools",
    state: RELEASED,
    ref: "selagraph/selagraph-rs#68",
    href: "https://github.com/selagraph/selagraph-rs/issues/68",
    mention: null,
    where: "released in the engine from 0.0.19",
    what: [
      "<code>selagraph repl</code> evaluates expressions interactively; <code>selagraph explain</code> prints the steps of an evaluation",
      "<code>selagraph mcp</code> — the Model Context Protocol server exposing parse, check, evaluate, project, describe, matrix, round-trip and the suite over stdio",
    ],
  },
  {
    id: "source-maps",
    name: "projection source maps",
    state: RELEASED,
    ref: "selagraph/selagraph-rs#67",
    href: "https://github.com/selagraph/selagraph-rs/issues/67",
    mention: null,
    where: "released in the engine from 0.0.19",
    what: [
      "<code>selagraph render --source-map</code> writes <code>&lt;stem&gt;.&lt;ext&gt;.map.json</code> mapping output positions back to the source spans of the nodes",
      "<code>projections::project_with_map</code> for html, text, pdf, svg and json, deterministic",
    ],
  },
  {
    id: "localization-a11y",
    name: "localization and accessibility",
    state: RELEASED,
    ref: "selagraph/selagraph#30",
    href: "https://github.com/selagraph/selagraph/issues/30",
    mention: null,
    where: "released in the engine from 0.0.19",
    what: [
      "diagnostic message catalogs in <code>en</code>, <code>ja</code> and <code>fr</code>, selected by the document locale, <code>check --locale</code> or the LSP locale; code, path, slot and value stay locale-neutral",
      "HTML projections with <code>lang</code> on text-bearing elements, <code>dir=\"rtl\"</code> for RTL locales, localized titles and alt text, table header scope and accessible landmarks",
    ],
  },
  {
    id: "model-library",
    name: "the standard model library",
    state: RELEASED,
    ref: "selagraph/selagraph#28",
    href: "https://github.com/selagraph/selagraph/issues/28",
    mention: null,
    where: "released in selagraph/selagraph-models",
    what: [
      "seven model families — iso-standard, relaton, glossarist, pubid, unitsml, edoxen, CHAM — with namespaces, classes, attributes, mappings, regions and profiles",
      "the registry layout <code>registry/&lt;module&gt;/&lt;version&gt;/model.selm</code>, an index with checksums, and the 485-case conformance suite",
    ],
  },
  {
    id: "editor-support",
    name: "editor support",
    state: IN_PROGRESS,
    ref: "selagraph/selagraph#31",
    href: "https://github.com/selagraph/selagraph/issues/31",
    mention: null,
    where: "source-available in selagraph/tree-sitter-selagraph and selagraph/vscode-selagraph",
    notYet: "not yet published as a package or in the VS Code Marketplace",
    notYetClause:
      "the tree-sitter grammar and the VS Code extension are source-available in their repositories, but not yet published as packages",
    what: [
      "the tree-sitter grammar for syntax v2 with highlight queries and corpus tests, source-available at <a href=\"https://github.com/selagraph/tree-sitter-selagraph\">selagraph/tree-sitter-selagraph</a>",
      "the source of the VS Code extension with the language client for <code>selagraph lsp</code> and a TextMate grammar, at <a href=\"https://github.com/selagraph/vscode-selagraph\">selagraph/vscode-selagraph</a>",
      "the <code>application/selagraph</code> media type and suffix registration dossier in <code>iana/</code>",
      "both repositories are source-available; neither has a tagged release, a published package or a VS Code Marketplace listing",
    ],
  },
];

/** The capabilities that are landing, in the order the site lists them. */
export const landing = capabilities.filter((capability) => capability.state === IN_PROGRESS);

/** The capabilities that are in a release. */
export const shipped = capabilities.filter((capability) => capability.state === RELEASED);

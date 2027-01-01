// The engine's tool surface, in one place: the CLI verbs, the runtime SDKs,
// the C ABI and the wasm builds, the editor and language-server surface, and
// the Model Context Protocol server.
//
// /tools/ renders from this module and scripts/site-conformance-check.mjs
// holds the built page to it. The versions and install commands come from
// src/data/status.mjs, never restated here.

import { capabilities, crates, engine, packages } from "./status.mjs";

const cratesById = Object.fromEntries(crates.map((entry) => [entry.id, entry]));
const packagesById = Object.fromEntries(packages.map((entry) => [entry.id, entry]));

/** The 31 CLI verbs of selagraph-cli 0.0.22, grouped as the help prints them. */
export const CLI_VERBS = [
  { group: "Document", verb: "parse", usage: "parse [--locale <tag>] <file>", what: "Print the parsed model graph as JSON." },
  { group: "Document", verb: "check", usage: "check [--format text|json|sarif] [--locale <tag>] [--watch] <file...>", what: "Validate documents against their loaded models; static checking runs before evaluation." },
  { group: "Document", verb: "fmt", usage: "fmt [--check] [--diff] <file...>", what: "Write a document in its canonical form." },
  { group: "Document", verb: "evaluate", usage: "evaluate [--locale <tag>] <file>", what: "Evaluate a document and print its graph as JSON." },
  { group: "Document", verb: "materialize", usage: "materialize [--locale <tag>] <file> --to <target>", what: "Project a document through a model's mappings; accepts the view options --view, --holder, --capability, --key and --now." },
  { group: "Document", verb: "project", usage: "project [--locale <tag>] <file> --target <target>", what: "Evaluate and print a projection to standard output; accepts the view options." },
  { group: "Document", verb: "render", usage: "render [--locale <tag>] <file> --target <target> [--out <dir>] [--watch] [--theme <t>] [--highlight] [--source-map] [--stream]", what: "Render a document to a target, with HTML themes, source maps and streaming." },
  { group: "Document", verb: "convert", usage: "convert <file> [--from <surface>] [--to <surface>] [--out <file>] [--round-trip]", what: "Convert between surfaces (sel, asciidoc, markdown, rst, cham, pandoc-json, niso-sts, jats, dita, s1000d, iirds, aas-json, linkml, shacl, owl, xliff) and report losses; the surface is inferred from the file extension or content when --from is omitted." },
  { group: "Change", verb: "diff", usage: "diff <left> <right> [--format text|json] [--canonical]", what: "Semantic diff of two documents by node identity and slot (Extension 10)." },
  { group: "Change", verb: "merge", usage: "merge <base> <ours> <theirs> [--out <file>] [--format text|json] [--policy ours|theirs|both]", what: "Three-way merge with conflict reports." },
  { group: "Change", verb: "review", usage: "review <file> [--format text|json]", what: "List a document's review annotations and validate their resolution states." },
  { group: "Security", verb: "protect", usage: "protect [--locale <tag>] <file> [--target <target>] [--out <file>] [--holder <name>] [--capability <role=holder>] [--key <name=material>] [--now <instant>]", what: "Run the Extension 7 protection pipeline: classify, encrypt protected content, mute muted content and sign chain anchors." },
  { group: "Security", verb: "verify-chain", usage: "verify-chain [--locale <tag>] <file> [--key <name=material>]", what: "Verify the chain anchors of a document: parents, signer, payload hash, signature and timestamps." },
  { group: "Model", verb: "matrix", usage: "matrix <file>", what: "Print the projection matrix declared by the loaded models." },
  { group: "Model", verb: "round-trip", usage: "round-trip <file>", what: "Format, reparse and report every difference between the two graphs." },
  { group: "Model", verb: "lock", usage: "lock <file>", what: "Resolve model imports and write selagraph.lock with version, location and checksum." },
  { group: "Model", verb: "registry", usage: "registry <resolve|verify|cache|info> [args]", what: "Resolve one model through the lockfile pin, the local and remote registry and the content-addressed cache; verify the registry index, transparency record and model checksum; inspect the cache." },
  { group: "Suite and interop", verb: "test", usage: "test --conformance <dir> [--class <reader|evaluator|validator|projector|engine>]", what: "Run the conformance suite (R8), optionally one conformance class." },
  { group: "Suite and interop", verb: "lsp", usage: "lsp", what: "Run the language server over stdin and stdout." },
  { group: "Agent and interactive", verb: "mcp", usage: "mcp", what: "Run the Model Context Protocol server over stdio." },
  { group: "Agent and interactive", verb: "repl", usage: "repl [file]", what: "Evaluate expressions interactively." },
  { group: "Agent and interactive", verb: "explain", usage: "explain <file> [--expr <expr> | --slot <path>]", what: "Print the evaluation steps of an expression, slot or the whole document." },
  { group: "Agent and interactive", verb: "new", usage: "new <dir> [--model]", what: "Scaffold a project: document.sel, selagraph.lock, and with --model a sample LML model." },
  { group: "Agent and interactive", verb: "completions", usage: "completions <bash|zsh|fish>", what: "Print a shell completion script." },
  { group: "LML interchange and profiles", verb: "import", usage: "import [--json] <file>", what: "Parse a canonical LML model or instance document and print its deterministic canonical form; --json adds the interchange report (coverage, requirements, namespaces, diagnostics, fixed point)." },
  { group: "LML interchange and profiles", verb: "export", usage: "export [--json] <file>", what: "Export a Selagraph document, model file or canonical LML file to canonical LML text; --json adds the fixed-point report." },
  { group: "LML interchange and profiles", verb: "profile", usage: "profile <list|info|validate|model|manifest> [name|file] [--json]", what: "Inspect and validate canonical LML profiles (the selm and primmel profiles)." },
  { group: "LML interchange and profiles", verb: "evaluator", usage: "evaluator <check|coverage|verdict|evaluate> [--provider <provider>] [--root <dir>]... <file>", what: "Delegate check, coverage, verdict or evaluation to the external Primmel evaluator; degraded SG-Evaluator-001 with no fabricated verdict when unavailable." },
  { group: "Accessibility, localization and provenance", verb: "a11y", usage: "a11y [--locale <tag>] <file> [--target <html|svg|pdf|epub|all>] [--format text|json|acr]", what: "Run the accessibility conformance checks of a document's projections (WCAG 2.2 AA, PDF/UA-2, EPUB 3) and print the ACR report." },
  { group: "Accessibility, localization and provenance", verb: "l10n", usage: "l10n <xliff <file> | import <file> <xliff> [--out <file>] | mf2 <file> --locale <tag> | guide>", what: "Export or import XLIFF 2.2, print MessageFormat 2 bundles and the localization guide." },
  { group: "Accessibility, localization and provenance", verb: "provenance", usage: "provenance create <file> --target <t> [--out <projection>] [--manifest <file>] [--sign-key <file>] [--ai-used] [--ai-model <name>] [--ai-purpose <text>] [--human-reviewed] | verify <manifest.json> [--projection <file>] [--document <file>] [--public-key <file>]", what: "Create and verify signed content provenance manifests aligned with NISO TRACE and C2PA: source PID and hash, component IDs, projection hash, signature and optional AI-use disclosure." },
];

export const CLI_GROUPS = [...new Set(CLI_VERBS.map((entry) => entry.group))];

/** The runtime SDKs, with install commands and versions from status.mjs. */
export const RUNTIME_SDKS = [  {
    id: "python",
    language: "Python",
    registry: packagesById.python.registry,
    version: packagesById.python.currentVersion,
    install: packagesById.python.install,
    href: packagesById.python.href,
    binds: packagesById.python.binds,
    quickstart: "/start/python/",
    note: "A platform wheel (py3-none-<platform>) bundles the engine library; the source distribution carries the loader only.",
  },
  {
    id: "ruby",
    language: "Ruby",
    registry: packagesById.ruby.registry,
    version: packagesById.ruby.currentVersion,
    install: packagesById.ruby.install,
    href: packagesById.ruby.href,
    binds: packagesById.ruby.binds,
    quickstart: "/start/ruby/",
    note: "The source gem builds the native extension with cargo at install time; a precompiled platform gem (x86_64-linux) needs no Rust toolchain.",
  },
  {
    id: "typescript",
    language: "TypeScript",
    registry: packagesById.typescript.registry,
    version: packagesById.typescript.currentVersion,
    install: packagesById.typescript.install,
    href: packagesById.typescript.href,
    binds: packagesById.typescript.binds,
    quickstart: "/start/typescript/",
    note: "Binds the WebAssembly build of the engine (selagraph.wasm) through the package's load() entry point.",
  },
];

/** The C ABI exports of selagraph-ffi 0.0.22. */
export const FFI_EXPORTS = [
  { name: "selagraph_version", what: "the engine version" },
  { name: "selagraph_abi_version", what: "the C ABI major version the library implements (SELAGRAPH_ABI_VERSION, 1 for Edition 1.0)" },
  { name: "selagraph_parse", what: "parse a document; {\"ok\":true} or diagnostics" },
  { name: "selagraph_parse_json", what: "parse to the model graph as JSON" },
  { name: "selagraph_check", what: "parse, statically check and evaluate assertions" },
  { name: "selagraph_diagnostics", what: "the diagnostics of a source" },
  { name: "selagraph_evaluate", what: "evaluate a document to its graph" },
  { name: "selagraph_project", what: "project to a target" },
  { name: "selagraph_materialize", what: "materialize through a model's mappings" },
  { name: "selagraph_matrix", what: "the projection matrix" },
  { name: "selagraph_round_trip", what: "the canonical round-trip report" },
  { name: "selagraph_describe", what: "model.describe(<type>) and the class JSON Schema" },
  { name: "selagraph_types", what: "the available type values" },
  { name: "selagraph_fmt", what: "the canonical form of a document" },
  { name: "selagraph_test", what: "run a conformance suite from a directory" },
  { name: "selagraph_test_files", what: "run a conformance suite from an in-memory file map" },
  { name: "selagraph_install_files", what: "install a suite's files" },
  { name: "selagraph_import_lml", what: "the canonical LML form, construct coverage, profile requirements and diagnostics of canonical LML 1.0 text" },
  { name: "selagraph_export_lml", what: "the canonical LML export of a Selagraph document (load → dump fixed point)" },
  { name: "selagraph_lml_round_trip", what: "the canonical LML round-trip report of a document" },
  { name: "selagraph_profile_info", what: "the manifest, model and capabilities of a built-in canonical LML profile" },
  { name: "selagraph_profile_validate", what: "validation of a profile manifest, a profile-aware canonical LML document or a .selm model" },
  { name: "selagraph_evaluator_check", what: "delegation of check, coverage, verdict or evaluation to the external Primmel evaluator" },
  { name: "selagraph_lock_options", what: "the resolved lockfile text and entries with registry options (registry, registry_url, cache_dir, offline)" },
  { name: "selagraph_registry_resolve", what: "resolve one model through the lockfile pin, the local and remote registry and the content-addressed cache" },
  { name: "selagraph_registry_verify", what: "verify the registry index, its transparency record and (where named) the model checksum" },
  { name: "selagraph_registry_cache", what: "list the content-addressed cache entries and registry indexes and report corrupt entries" },
];

export const FFI_EXPANDED = [
  "diff",
  "merge",
  "review",
  "convert",
  "render",
  "protect",
  "verify-chain",
  "lock",
];

/** The 25 tools of the merged selagraph mcp server (selagraph/selagraph-rs#160, #166, #190), as tools/list returns them. */
export const MCP_TOOLS = [
  { name: "selagraph_parse", what: "the model graph JSON and the parse diagnostics" },
  { name: "selagraph_check", what: "the diagnostics of parsing, static checking and evaluation" },
  { name: "selagraph_fmt", what: "the canonical form, whether it changed, and optionally the unified diff" },
  { name: "selagraph_diff", what: "the semantic diff of two documents by node identity and slot (Extension 10)" },
  { name: "selagraph_merge", what: "the three-way merge: the merged text and graph, or the conflicts (SG-Diff-002)" },
  { name: "selagraph_review", what: "the review annotations and their resolution states, with an optional baseline diff" },
  { name: "selagraph_evaluate", what: "the evaluated graph JSON" },
  { name: "selagraph_materialize", what: "the instances written through the model's wire mapping (json, yaml, xml, toml, key_value)" },
  { name: "selagraph_project", what: "the projected output of a target (json by default)" },
  { name: "selagraph_render", what: "a projection with the render options: theme, highlighting, source map, streaming chunks and the materialization view" },
  { name: "selagraph_convert", what: "conversion between Selagraph, AsciiDoc, Markdown, reStructuredText, CHAM and Pandoc JSON, with the loss report" },
  { name: "selagraph_matrix", what: "the projection matrix rows of the loaded models" },
  { name: "selagraph_round_trip", what: "the loss report of the canonical round trip" },
  { name: "selagraph_lock", what: "the resolved lockfile text and entries (verified against selagraph.lock)" },
  { name: "selagraph_registry", what: "model registry lookup, cache and verification: resolve a model, verify the registry index, transparency record and model checksum, inspect the content-addressed cache" },
  { name: "selagraph_test", what: "the conformance suite report from a directory or an in-memory file map, optionally one class" },
  { name: "selagraph_protect", what: "the Extension 7 protection pipeline result, projected to a target" },
  { name: "selagraph_verify_chain", what: "the chain anchor verification: parents, signer, payload hash, signature, timestamps" },
  { name: "selagraph_describe", what: "model.describe(<type>) and the class's JSON Schema" },
  { name: "selagraph_types", what: "the available type values (from a document or the built-in modules)" },
  { name: "selagraph_import_lml", what: "the deterministic canonical LML form, construct coverage, profile requirements and diagnostics of canonical LML 1.0 text" },
  { name: "selagraph_export_lml", what: "the canonical LML export of a Selagraph document (load → dump fixed point)" },
  { name: "selagraph_profile_info", what: "the manifest, model and capabilities of a built-in canonical LML profile (selm, primmel)" },
  { name: "selagraph_profile_validate", what: "validation of a profile manifest, a profile-aware canonical LML document or a .selm model" },
  { name: "selagraph_evaluator_check", what: "delegation of check, coverage, verdict or evaluation to the external Primmel evaluator; degraded SG-Evaluator-001 when unavailable, no verdict fabricated" },
];

/** The resources served by tools/list's companion resources endpoints. */
export const MCP_RESOURCES = [
  "selagraph://docs/index and selagraph://docs/{id} — the specification series index and each document as Markdown",
  "selagraph://models, selagraph://models/{name} and selagraph://types — the built-in models, their classes, enums and title regions, and every built-in type value",
  "selagraph://profiles, selagraph://profiles/{profile} and selagraph://profiles/{profile}/model — the built-in selm and primmel profiles: manifest, capability declaration and published model",
  "selagraph://diagnostics and selagraph://diagnostics/{code} — the diagnostic catalogue of the en, ja and fr catalogues",
];

/** The prompts of prompts/list. */
export const MCP_PROMPTS = ["validate", "fix", "project", "convert", "protect", "review"];

/** What the released 0.0.22 server carries (25 tools, adding the registry tool), against the 0.0.19 baseline. */
export const MCP_RELEASED = {
  version: "0.0.22",
  tools: 25,
  protocolVersion: "2025-11-25",
  previous: {
    version: "0.0.19",
    tools: 8,
    protocolVersion: "2024-11-05",
  },
};

/** A client configuration example for MCP. */
export const MCP_CONFIG = {
  mcpServers: {
    selagraph: {
      command: "selagraph",
      args: ["mcp"],
    },
  },
};

export const MCP_PROTOCOL = {
  transport: "stdio",
  messages: "newline-delimited JSON-RPC 2.0",
  protocolVersion: "2025-11-25",
  versions: ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"],
  methods: [
    "initialize",
    "notifications/initialized",
    "ping",
    "tools/list",
    "tools/call",
    "resources/list",
    "resources/templates/list",
    "resources/read",
    "prompts/list",
    "prompts/get",
    "shutdown",
    "exit",
  ],
};

export const MCP_NOTES = [
  "The server is a local stdio process: it opens no network listener, has no authentication layer, and runs with the permissions of the user who starts it.",
  "The server is stateless: requests need no session. It negotiates the protocol version in initialize and answers an unknown version with the latest version it speaks (2025-11-25).",
  "Each document tool takes `file` (a path) or `text` (the document text) and an optional `base` directory for model imports; selagraph_test takes a suite directory or an in-memory file map; when the server is started with `--root`, file and import paths are confined to those directories.",
  "Every tool result is a structured JSON object in `structuredContent` and the same JSON in a text content block; diagnostics carry the same {file, code, path, slot, value, constraint, message, suggestion, span} shape as `selagraph check --format json`.",
  "Key material, capabilities and the evaluation instant are not read from the environment or a key store; security options are options of the CLI verbs and the protect/render tools.",
  "Treat documents and model files from untrusted sources as untrusted input; the threat model and hardening work is tracked in selagraph/selagraph-rs#152.",
];

/** The LML and profile surface: released in selagraph-cli 0.0.20. */
export const LML_PROFILE_SURFACE = {
  status: "released",
  heading: "LML interchange and profile negotiation",
  lead:
    "The canonical LML interchange is released in selagraph-cli 0.0.20 (selagraph/selagraph-rs#166, #167; selagraph/testsuite#18). The LML foundation released in 0.0.19 is listed first, then the interchange surface released in 0.0.20.",
  shipped: [
    "the lml projection target and LML data files",
    "LML model import from a .lml model file and .selm model files",
    "the model registry and selagraph.lock",
    "selagraph fmt and selagraph round-trip",
  ],
  released: [
    "canonical LML 1.0 import, validation and export — selagraph import and selagraph export, the LML interchange API and the selagraph_import_lml / selagraph_export_lml C ABI and wasm entry points; project --target lml keeps its legacy-compatible instance-text form",
    "the selm and primmel profiles — selagraph profile list|info|validate|model|manifest, canonical LML Profile manifests, require and namespace declarations, capability negotiation, lossless foreign-profile preservation (SG-Profile-001..004) and the published profile model libraries in selagraph/selagraph-models",
    "Primmel embedding and the evaluator adapter — selagraph evaluator check|coverage|verdict|evaluate over the selagraph-evaluator/1 protocol, with degraded SG-Evaluator-001 and no fabricated verdict when the evaluator is unavailable",
    "the conformance proof — 23 canonical LML interchange cases in 7 clause files of the 686-case suite across 16 documents on main and in the 0.0.22 release, all passing",
    "the 24-tool MCP server (selagraph/selagraph-rs#160, #166) — 19 engine tools plus 5 canonical LML, profile and evaluator tools, with resources and prompts and protocol versions 2024-11-05 to 2025-11-25",
  ],
  rows: [
    {
      surface: "CLI verbs",
      today:
        "0.0.22: 31 verbs including import, export, profile list|info|validate|model|manifest, evaluator check|coverage|verdict|evaluate and registry resolve|verify|cache|info alongside project --target lml, fmt, round-trip, lock and check",
      planned: "released in 0.0.20",
      ref: "selagraph/selagraph-rs#165",
      href: "https://github.com/selagraph/selagraph-rs/issues/165",
    },
    {
      surface: "C ABI and wasm",
      today:
        "0.0.20: selagraph_import_lml, selagraph_export_lml, selagraph_lml_round_trip, selagraph_profile_info, selagraph_profile_validate, selagraph_evaluator_check, with wasm parity",
      planned: "released in 0.0.20",
      ref: "selagraph/selagraph-rs#165",
      href: "https://github.com/selagraph/selagraph-rs/issues/165",
    },
    {
      surface: "MCP server",
      today:
        "0.0.22: 25 tools (19 engine tools plus 5 canonical LML, profile and evaluator tools plus the registry tool), specification/model/type/diagnostic/profile resources, 6 prompts and protocol versions 2024-11-05 to 2025-11-25",
      planned: "released in 0.0.20",
      ref: "selagraph/selagraph-rs#165",
      href: "https://github.com/selagraph/selagraph-rs/issues/165",
    },
    {
      surface: "Runtime SDKs",
      today: "Python, Ruby and TypeScript bind the C ABI and the wasm build",
      planned:
        "the new interchange surface bound and tested across all three runtimes, with parity checks in CI",
      ref: "selagraph/selagraph-rs#165",
      href: "https://github.com/selagraph/selagraph-rs/issues/165",
    },
    {
      surface: "Evaluator adapter and capability negotiation",
      today:
        "0.0.20: the external evaluator adapter, capability negotiation, SG-Evaluator-001..003 and SG-Profile-001..004",
      planned: "released in 0.0.20",
      ref: "selagraph/selagraph-rs#164",
      href: "https://github.com/selagraph/selagraph-rs/issues/164",
    },
    {
      surface: "Profile manifests",
      today:
        "0.0.20: canonical LML Profile manifests, the selm and primmel profile models published in selagraph/selagraph-models, and profile validation",
      planned: "released in 0.0.20",
      ref: "selagraph/docs#63",
      href: "https://github.com/selagraph/docs/issues/63",
    },
  ],
  negotiation: [
    "A profile manifest declares the profile name, version, namespace, URI, construct list and an optional evaluator identifier.",
    "A processor publishes a machine-readable capability record: the profile versions it owns and the evaluator identifiers it implements or can delegate to. Absence of a declaration is not a claim of support.",
    "Execution is delegated only when explicitly enabled; an unavailable evaluator is explicitly degraded (SG-Evaluator-001) with no verdict fabricated, and a foreign profile is preserved losslessly with its semantics refused (SG-Profile-003).",
    "A foreign profile is still parsed, preserved and canonicalized; the refusal applies to execution only.",
    "Selagraph never reimplements Primmel semantics and never fabricates a verdict: when the evaluator is unavailable it preserves the data and reports the gap.",
  ],
  links: [
    { label: "LML interchange", href: "/lml-interchange/" },
    { label: "selagraph/selagraph#38", href: "https://github.com/selagraph/selagraph/issues/38" },
    { label: "selagraph/selagraph-rs#165", href: "https://github.com/selagraph/selagraph-rs/issues/165" },
    { label: "selagraph/selagraph-rs#164", href: "https://github.com/selagraph/selagraph-rs/issues/164" },
  ],
};

/** The editor and language-server surface. */
export const EDITOR_SUPPORT = [
  {
    id: "lsp",
    name: "selagraph lsp",
    status: "released",
    detail:
      "The language server in the CLI: diagnostics on change with exact ranges, hover with model docs, definition, completion, document symbols, formatting, range formatting, rename and code actions.",
    href: "https://github.com/selagraph/selagraph-rs/issues/41",
  },
  {
    id: "tree-sitter",
    name: "tree-sitter grammar",
    status: "in progress",
    detail:
      "The tree-sitter grammar for syntax v2 with highlight queries and corpus tests — source-available at selagraph/tree-sitter-selagraph; not yet published as a package.",
    href: "https://github.com/selagraph/tree-sitter-selagraph",
  },
  {
    id: "vscode",
    name: "VS Code extension",
    status: "in progress",
    detail:
      "The source of the VS Code extension with the language client for selagraph lsp and a TextMate grammar — source-available at selagraph/vscode-selagraph; no tagged release or Marketplace listing yet.",
    href: "https://github.com/selagraph/vscode-selagraph",
  },
];

/** The browser and wasm builds. */
export const WASM_BUILDS = [
  {
    name: "selagraph.wasm",
    what: "the browser build of the engine's C ABI, pinned to this release and served from this site",
    href: engine.wasmHref,
    path: engine.wasmPath,
  },
  {
    name: "selagraph-wasm",
    what: "the ESM browser bundle (browser.mjs with TypeScript declarations) over the raw selagraph.wasm C ABI",
    href: engine.releaseHref,
  },
  {
    name: "selagraph-cli.wasm",
    what: "the WASI command line, built for wasm32-wasip1, attached to each release",
    href: engine.releaseHref,
  },
];

/** Machine-readable discovery documents served from public/. */
export const DISCOVERY = [
  {
    label: "well-known/selagraph.json",
    href: "/well-known/selagraph.json",
    what: "site and engine descriptor: version, conformance, packages, CLI, MCP tools and wasm checksum.",
  },
  {
    label: "server.json",
    href: "/server.json",
    what: "MCP server descriptor: command, transport, tools and package.",
  },
  {
    label: "llms.txt",
    href: "/llms.txt",
    what: "The agent-facing index of the site: Markdown twins, docs, status and feeds.",
  },
  {
    label: "llms-full.txt",
    href: "/llms-full.txt",
    what: "The full text of every site page for agents, generated from the same source as the HTML.",
  },
  {
    label: "sitemap.md",
    href: "/sitemap.md",
    what: "The site's pages and documents as a Markdown sitemap with last-updated dates.",
  },
  {
    label: "status.json",
    href: "/status.json",
    what: "Machine-readable status: version, release, conformance counts, capabilities and links.",
  },
  {
    label: "search-index.json",
    href: "/search-index.json",
    what: "The static search index behind /search/: pages, docs links and news.",
  },
  {
    label: "feed.json",
    href: "/feed.json",
    what: "JSON Feed 1.1 of the news posts, alongside RSS and NewsML-G2.",
  },
];

/** The engine and toolchain links shared across the tools page. */
export const TOOL_LINKS = {
  repository: engine.repositoryHref,
  crates: [
    { label: cratesById.engine.name, href: cratesById.engine.href, version: cratesById.engine.version },
    { label: cratesById.cli.name, href: cratesById.cli.href, version: cratesById.cli.version },
  ],
  release: engine.releaseHref,
  header:
    "https://github.com/selagraph/selagraph-rs/blob/main/selagraph-ffi/include/selagraph.h",
  editorSupport: capabilities.find((entry) => entry.id === "editor-support"),
  cliCapability: capabilities.find((entry) => entry.id === "cli"),
  ffiCapability: capabilities.find((entry) => entry.id === "ffi"),
  interactiveCapability: capabilities.find((entry) => entry.id === "interactive-tools"),
};

// The getting-started content: the paths on /start/, the install tabs, the
// five-minute hello-world document and the per-runtime quickstarts.
//
// Install commands and versions are read from src/data/status.mjs so a release
// changes them in one place. The hello-world document is exercised against the
// pinned wasm engine in tests/start.test.mjs — the commands shown are the
// commands the engine answers.

import { crates, engine, packages } from "./status.mjs";

const crate = (id) => crates.find((entry) => entry.id === id);
const pkg = (id) => packages.find((entry) => entry.id === id);

/** The choice cards on /start/. */
export const START_PATHS = [
  {
    id: "write",
    title: "Write a document",
    href: "/start/cli/",
    body: "Install the CLI, write a typed document and run check, evaluate and project on it.",
    cta: "Quickstart: CLI",
  },
  {
    id: "model",
    title: "Author a model",
    href: "/model-authoring/",
    body: "Declare a vocabulary — types, metadata fields and function signatures — in the language itself.",
    cta: "Authoring a model",
  },
  {
    id: "migrate",
    title: "Migrate from AsciiDoc, Markdown or DITA",
    href: "/migrate/",
    body: "Convert the source, read the loss report, and type the constructs by importing a model.",
    cta: "Migrate",
  },
  {
    id: "tool",
    title: "Build a tool",
    href: "/tools/",
    body: "Bind the engine through the C ABI, the wasm build, a runtime SDK, the language server or MCP.",
    cta: "Tools",
  },
];

/** The install tabs on /start/: cargo, pip, gem, npm — from status.mjs. */
export const INSTALL_TABS = [
  {
    id: "cargo",
    label: "cargo",
    registry: "crates.io",
    commands: [
      { command: crate("cli").install, note: "the command line (selagraph-cli)" },
      { command: crate("engine").install, note: "the engine library (selagraph)" },
    ],
    version: crate("cli").version,
    href: crate("cli").href,
    quickstart: "/start/cli/",
  },
  {
    id: "pip",
    label: "pip",
    registry: pkg("python").registry,
    commands: [{ command: pkg("python").install, note: "the Python runtime; the platform wheel bundles the engine library" }],
    version: pkg("python").currentVersion,
    href: pkg("python").href,
    quickstart: "/start/python/",
  },
  {
    id: "gem",
    label: "gem",
    registry: pkg("ruby").registry,
    commands: [{ command: pkg("ruby").install, note: "the Ruby runtime; the source gem builds the native extension" }],
    version: pkg("ruby").currentVersion,
    href: pkg("ruby").href,
    quickstart: "/start/ruby/",
  },
  {
    id: "npm",
    label: "npm",
    registry: pkg("typescript").registry,
    commands: [{ command: pkg("typescript").install, note: "the TypeScript runtime over the wasm build of the engine" }],
    version: pkg("typescript").currentVersion,
    href: pkg("typescript").href,
    quickstart: "/start/typescript/",
  },
];

/**
 * The five-minute hello world. The document uses the engine's built-in
 * vocabulary so it runs in the playground and through every runtime without a
 * model file. It is checked, evaluated and projected in tests/start.test.mjs.
 */
export const HELLO_WORLD = {
  filename: "hello.sel",
  document: `~~ A notebook-style document
type: iso-standard.section.clause

Prose, declarations and derived output live in one document.

let moisture = 15 %

The limit is { moisture }.

{
type: note

The moisture limit is { moisture }.
}

assert count(sections[? type ~= "*.clause"]) >= 1
`,
  commands: [
    { command: "selagraph check hello.sel", note: "no output, exit 0 — no diagnostics" },
    { command: "selagraph evaluate hello.sel", note: "print the evaluated model graph as JSON" },
    { command: "selagraph project hello.sel --target html > hello.html", note: "project the same graph to HTML" },
    { command: "selagraph render hello.sel --target html --out out/", note: "write the HTML projection to out/" },
  ],
  expectedCheck: "no output — exit 0 (no diagnostics)",
  expectedEvaluate: `{
  "type": "document",
  "slots": {},
  "content": [
    {
      "type": "iso-standard.section.clause",
      "slots": { "depth": 2.0, "title": "A notebook-style document" },
      "content": [
        "Prose, declarations and derived output live in one document.",
        { "type": "let", "slots": { "name": "moisture" }, "content": ["15 %"] },
        "The limit is 15 %.",
        { "type": "note", "slots": {}, "content": ["The moisture limit is 15 %."] },
        {
          "type": "assert",
          "slots": {},
          "content": ["count(sections[? type ~= \\"*.clause\\"]) >= 1"]
        }
      ]
    }
  ]
}`,
  expectedHtml: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>A notebook-style document</title>
</head>
<body>
<main aria-label="A notebook-style document" lang="en">
  <article data-type="document" lang="en">
    <section data-type="iso-standard.section.clause" lang="en">
      <h1 lang="en">A notebook-style document</h1>
      <p lang="en">Prose, declarations and derived output live in one document.</p>
      …`,
  expectedNote:
    "The interpolations are resolved by the engine — both `{ moisture }` expressions read 15 % — and the note sits inside the clause as a typed node. The evaluated graph and HTML are excerpts of the real output; the check result is exact.",
};

/** The per-runtime quickstarts: /start/<slug>/. */
export const QUICKSTARTS = [
  {
    id: "cli",
    slug: "cli",
    route: "/start/cli/",
    title: "Quickstart: CLI",
    kicker: "Quickstart · command line",
    lede: `Install the selagraph command line from crates.io (${crate("cli").name} ${crate("cli").version}) and run the engine on your first document.`,
    install: [crate("cli").install],
    version: crate("cli").version,
    registry: "crates.io",
    href: crate("cli").href,
    binds:
      "The command line is the engine's document, change, security, model and agent verbs: 31 verbs, including parse, check, fmt, evaluate, materialize, project, render, convert, diff, merge, review, protect, verify-chain, matrix, round-trip, lock, registry, test --conformance, lsp, mcp, repl, explain, new and completions.",
    snippet: `# install the CLI
cargo install selagraph-cli

# scaffold a project (document.sel + selagraph.lock)
selagraph new hello

# validate and evaluate
selagraph check hello/document.sel
selagraph evaluate hello/document.sel

# project and render
selagraph project hello/document.sel --target json
selagraph render hello/document.sel --target html --out out/`,
    snippetLabel: "shell",
    steps: [
      {
        title: "Install",
        body: `\`cargo install selagraph-cli\` installs the ${crate("cli").version} command line from crates.io. Binary archives for Linux, macOS and Windows are attached to the selagraph-cli ${crate("cli").version} release; a WASI build (selagraph-cli.wasm) is attached to the same release.`,
      },
      {
        title: "Scaffold and check",
        body: "`selagraph new hello` writes hello/document.sel and hello/selagraph.lock; `selagraph check hello/document.sel` validates the document against its loaded models and reports diagnostics with source spans.",
      },
      {
        title: "Evaluate and project",
        body: "`selagraph evaluate` prints the evaluated model graph; `selagraph project --target html` and `selagraph render --out out/` project the same graph. Targets include json, yaml, xml, csv, text, jsonld, html, pdf and svg.",
      },
    ],
    links: [
      { label: "The full CLI verb reference", href: "/tools/#cli" },
      { label: "G5: The toolchain", href: "https://www.selagraph.org/docs/documents/g5/document.html" },
    ],
  },
  {
    id: "python",
    slug: "python",
    route: "/start/python/",
    title: "Quickstart: Python",
    kicker: "Quickstart · Python",
    lede: `Install the Python runtime from PyPI (${pkg("python").install}, ${pkg("python").currentVersion}) and call the engine through its C ABI binding.`,
    install: [pkg("python").install],
    version: pkg("python").currentVersion,
    registry: pkg("python").registry,
    href: pkg("python").href,
    binds:
      "Binds the C ABI (libselagraph) through ctypes; a platform wheel (py3-none-<platform>) bundles the engine 0.0.21 library, so no separate engine install is needed.",
    snippet: `import selagraph

DOC = """~~ A notebook-style document
type: iso-standard.section.clause

The moisture limit is 15 %.
"""

print(selagraph.version())
print(selagraph.check(DOC))
graph = selagraph.evaluate(DOC)
print(graph["graph"]["type"])
print(selagraph.project(DOC, "json")["output"])`,
    snippetLabel: "python",
    steps: [
      {
        title: "Install",
        body: "`pip install selagraph` installs the released package (0.0.9) from PyPI. The platform wheel bundles the engine library; `SELAGRAPH_LIB` can point at another engine library when developing.",
      },
      {
        title: "Call the engine",
        body: "`selagraph.version()` returns the engine version, `selagraph.check(source)` parses, statically checks and evaluates assertions, `selagraph.evaluate(source)` returns the evaluated graph, and `selagraph.project(source, target)` projects it. The runtime also binds parse, parse_json, fmt and test.",
      },
      {
        title: "Run the hello world",
        body: "The document above uses the engine's built-in vocabulary, so it runs without a model file. Paste it into `selagraph.project(DOC, \"html\")` or the browser playground.",
      },
    ],
    links: [
      { label: "Python SDK on PyPI", href: pkg("python").href },
      { label: "Runtime SDKs in Tools", href: "/tools/#runtimes" },
    ],
  },
  {
    id: "ruby",
    slug: "ruby",
    route: "/start/ruby/",
    title: "Quickstart: Ruby",
    kicker: "Quickstart · Ruby",
    lede: `Install the Ruby runtime from RubyGems (${pkg("ruby").install}, ${pkg("ruby").currentVersion}) and call the engine through its magnus native extension.`,
    install: [pkg("ruby").install],
    version: pkg("ruby").currentVersion,
    registry: pkg("ruby").registry,
    href: pkg("ruby").href,
    binds:
      "Binds the engine 0.0.21 crate through magnus, a native Ruby extension; the platform gem (x86_64-linux) ships the precompiled extension and the source gem builds it with cargo at install time.",
    snippet: `require "selagraph"

doc = <<~SEL
  ~~ A notebook-style document
  type: iso-standard.section.clause

  The moisture limit is 15 %.
SEL

puts Selagraph.version
p Selagraph.check(doc)
p Selagraph.evaluate(doc)["graph"]["type"]
p Selagraph.project(doc, "json")["output"]`,
    snippetLabel: "ruby",
    steps: [
      {
        title: "Install",
        body: "`gem install selagraph` installs the released gem (0.0.10). The source gem needs a Rust toolchain and builds the extension with cargo at install time; `gem install selagraph --platform x86_64-linux` installs the precompiled platform gem.",
      },
      {
        title: "Call the engine",
        body: "`Selagraph.version` returns the engine version; `Selagraph.check(source)`, `Selagraph.evaluate(source)`, `Selagraph.project(source, target)`, `Selagraph.parse(source)`, `Selagraph.parse_json(source)`, `Selagraph.fmt(source)` and `Selagraph.test(suite_dir)` return hashes with string keys.",
      },
      {
        title: "Run the hello world",
        body: "The document uses the engine's built-in vocabulary, so it runs without a model file. The same result is what the playground shows for that document.",
      },
    ],
    links: [
      { label: "Ruby gem on RubyGems", href: pkg("ruby").href },
      { label: "Runtime SDKs in Tools", href: "/tools/#runtimes" },
    ],
  },
  {
    id: "typescript",
    slug: "typescript",
    route: "/start/typescript/",
    title: "Quickstart: TypeScript",
    kicker: "Quickstart · TypeScript",
    lede: `Install the TypeScript runtime from npm (${pkg("typescript").install}, ${pkg("typescript").currentVersion}) and load the engine's WebAssembly build.`,
    install: [pkg("typescript").install],
    version: pkg("typescript").currentVersion,
    registry: pkg("typescript").registry,
    href: pkg("typescript").href,
    binds:
      "Binds the wasm build of engine 0.0.21 (selagraph.wasm) — no native library and no re-implemented rule of the language.",
    snippet: `import { load } from "selagraph";

const engine = await load();
const doc = \`~~ A notebook-style document
type: iso-standard.section.clause

The moisture limit is 15 %.\`;

console.log(engine.version());
console.log(engine.check(doc));
console.log(engine.project(doc, "json").output);`,
    snippetLabel: "typescript",
    steps: [
      {
        title: "Install",
        body: "`npm install selagraph` installs the released package (0.0.9) from npm. The package ships the wasm build and its TypeScript declarations.",
      },
      {
        title: "Load the engine",
        body: "`await load()` loads the bundled wasm (or `load({ wasm: \"/path/to/selagraph.wasm\" })` to choose a file). `engine.version()`, `engine.parse(source)`, `engine.parseJson(source)`, `engine.check(source)`, `engine.evaluate(source)`, `engine.project(source, target)`, `engine.fmt(source)` and `engine.test(suiteDir)` call the engine directly.",
      },
      {
        title: "Run the hello world",
        body: "The document uses the engine's built-in vocabulary, so it runs without a model file. In the browser, the site's playground runs the same selagraph.wasm build.",
      },
    ],
    links: [
      { label: "selagraph on npm", href: pkg("typescript").href },
      { label: "Playground", href: "/playground/" },
      { label: "Runtime SDKs in Tools", href: "/tools/#runtimes" },
    ],
  },
  {
    id: "c-abi-wasm",
    slug: "c-abi-wasm",
    route: "/start/c-abi-wasm/",
    title: "Quickstart: C ABI and wasm",
    kicker: "Quickstart · C ABI and WebAssembly",
    lede:
      "Bind the engine from any language through selagraph-ffi 0.0.22, or run the same engine in a browser or WASI sandbox with the wasm build pinned to selagraph 0.0.22.",
    install: ["cargo build -p selagraph-ffi --release"],
    version: engine.version,
    registry: "source release",
    href: engine.repositoryHref,
    binds:
      "selagraph-ffi is the C ABI cdylib and header (include/selagraph.h) every runtime binds through; selagraph.wasm is the same C ABI compiled for wasm32-unknown-unknown; selagraph-cli.wasm is the WASI command line.",
    snippet: `# build the C ABI from the workspace
git clone https://github.com/selagraph/selagraph-rs
cd selagraph-rs
cargo build -p selagraph-ffi --release
# the cdylib is in target/release; the header is
# selagraph-ffi/include/selagraph.h

# or fetch the pinned wasm build
curl -LO ${engine.wasmHref}`,
    snippetLabel: "shell",
    cSnippet: `#include "selagraph.h"

char *result = selagraph_parse("~~ Scope\\ntype: iso-standard.section.scope\\n");
/* {"ok":true} — or {"ok":false,"diagnostics":[...]} */
selagraph_string_free(result);`,
    steps: [
      {
        title: "The C ABI",
        body: "selagraph-ffi 0.0.22 exposes the engine verbs as JSON: selagraph_version, selagraph_abi_version, selagraph_parse, selagraph_parse_json, selagraph_check, selagraph_diagnostics, selagraph_evaluate, selagraph_project, selagraph_materialize, selagraph_matrix, selagraph_round_trip, selagraph_describe, selagraph_types, selagraph_fmt, selagraph_test, selagraph_test_files, selagraph_install_files, selagraph_lock_options, selagraph_registry_resolve, selagraph_registry_verify and selagraph_registry_cache, with the expanded verbs diff, merge, review, convert, render, protect, verify-chain and lock, and the canonical LML exports selagraph_import_lml, selagraph_export_lml, selagraph_lml_round_trip, selagraph_profile_info, selagraph_profile_validate and selagraph_evaluator_check. Every string returned is freed with selagraph_string_free.",
      },
      {
        title: "The wasm build",
        body: `selagraph.wasm is the release's wasm32-unknown-unknown build (sha256 ${engine.wasmSha256.slice(0, 8)}…) attached to ${engine.releaseHref}; this site serves the pinned copy at ${engine.wasmPath}. The ESM browser bundle selagraph-wasm (browser.mjs with TypeScript declarations) wraps it, and selagraph-cli.wasm is the WASI command line.`,
      },
      {
        title: "The runtime packages",
        body: "The Python runtime binds the C ABI through ctypes and bundles the engine library in its platform wheel; the Ruby runtime binds the engine crate through magnus; the TypeScript runtime loads the wasm build. No runtime re-implements a rule of the language.",
      },
    ],
    links: [
      { label: "C ABI and wasm in Tools", href: "/tools/#abi" },
      { label: "Engine release", href: engine.releaseHref },
      { label: "selagraph/selagraph-rs", href: engine.repositoryHref },
    ],
  },
];

export const quickstartBySlug = (slug) => QUICKSTARTS.find((entry) => entry.slug === slug);

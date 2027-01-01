---
title: "Selagraph in 2026: edition 5, engine 0.0.19 and the 2027 programme"
description: "The Selagraph team wishes you a happy New Year and reviews 2026: edition 5, engine 0.0.19, 485 conformance cases and the 2027 programme."
pubDate: 2027-01-01
author: Selagraph
tags:
  - announcement
  - selagraph
---

As 2026 closes and 2027 begins, the Selagraph team thanks everyone who read the specification drafts, ran the engine and its runtimes, reported issues and contributed changes during the year, and wishes you a happy New Year. The year introduced Selagraph as a model-authoring language with two modes, published the edition-5 specification series as 27 working drafts, and took the reference implementation from its first release to `selagraph` and `selagraph-cli` 0.0.19, with the standard model library, the Extension 7 protection pipeline, the document profile, the diagnostics, the value algebra and a conformance suite of 485 cases that the engine passes 485 of 485.

## The year 2026 introduced Selagraph and published the edition-5 specifications

On 2026-12-25 the project published [Introducing Selagraph: a model-authoring language with two modes](/blog/2026-12-25-introducing-selagraph/). The introduction states the design argument: the semantics of a document should be stated in the document, in a vocabulary the document names, and the document should be the one representation that is pressed into its outputs. The two modes are chosen by the document itself: `mode: markup` is the default and inert, in which the sigils, braces and parentheses are literal text and nothing evaluates; `mode: interpretive` reads the same constructs as live, so the document is also a program over its own model. The introduction records the edition-4 launch state, in which the syntax arrived inside the `ceradoc` gem; the site marks that post superseded, and Selagraph is now its own project with its own engine and packages.

On 2026-12-27 the project announced [the edition-5 specifications](/blog/2026-12-27-the-edition-5-specifications/). The series was reorganized the same day, and the published series is a Core of three documents — Core 0, *The model graph*; Core I, *The language*; and Core II, *Models and evaluation* — eleven extensions (Extension 1, model import and vocabulary, through Extension 11, collections and multi-document composition), eight references (R1 to R8, including R7, the grammar reference, and R8, the conformance suite) and five guides (G1 to G5). That is 27 working drafts, each published in HTML, PDF, XML and RXL, with the sources in [selagraph/docs](https://github.com/selagraph/docs) and the catalogue at [selagraph.org/specifications/](/specifications/).

## The 0.0.7–0.0.19 release line built the engine, its runtimes and the model library

The reference implementation, [selagraph/selagraph-rs](https://github.com/selagraph/selagraph-rs), was released on crates.io as `selagraph` and `selagraph-cli` in the 0.0.7 to 0.0.19 line, with the latest release on 2026-12-31. The releases ship the `selagraph.wasm` browser build, the `selagraph-cli.wasm` WASI build and the CLI binary archives for Linux (glibc and static musl), macOS and Windows. The runtime packages bind the same engine from outside Rust: Python 0.0.7 on [PyPI](https://pypi.org/project/selagraph/) through the C ABI `libselagraph` and ctypes, Ruby 0.0.8 on [RubyGems](https://rubygems.org/gems/selagraph) through `magnus` as a native extension, and TypeScript 0.0.7 on [npm](https://www.npmjs.com/package/selagraph) through the wasm build.

The release digests record the line in three parts. The first, [Selagraph 0.0.7–0.0.15](/blog/2026-12-30-selagraph-0-0-7-to-0-0-15/), delivered the edition-5 engine and its C ABI, the parser artifact, LML model import through lutaml-rs, materialization and projection, the evaluator, the model registry and `selagraph.lock` lockfile with `sha3-256` checksums, semantic diff, merge and review, PDF and SVG targets, the `json-schema` projection, static checking, source spans and source maps, localization in `en`, `ja` and `fr` with accessible HTML projections, the converter for AsciiDoc, Markdown and Pandoc JSON, the interactive and agent tools (`repl`, `explain`, `mcp`), the standard model library, the tree-sitter grammar and the VS Code extension, incremental and streaming evaluation, the five R8 conformance classes and the Extension 7 protection pipeline. The [0.0.16 release](/blog/2026-12-31-selagraph-0-0-16/) applied the `.selm` document profile in the engine: roles and content models, profile functions with typed parameters and pure evaluation, model templates and views, profile assertions, surfaces, module configuration, typed metadata and inline shorthands, each with its own diagnostic code and with tests in `selagraph/tests/model_profile.rs`.

The [0.0.17–0.0.19 digest](/blog/2026-12-31-selagraph-0-0-17-to-0-0-19/) records the completion work. Release 0.0.17 added ranges, deprecation and collection diagnostics, table data blocks and wire mappings, quantities with significant figures, and the conformance runner's inputs, validation pipeline and semantic diff. Release 0.0.18 carried the Extension 6 value algebra, Extension 8 annotation profiles and CHAM, the Extension 2 include, data and identity surfaces, Extension 1 model mechanisms and schema import, the remaining Extension 3 projection targets, the expanded C ABI (`diff`, `merge`, `review`, `convert`, `render`, `protect`, `verify_chain` and `lock`), the remaining R3 diagnostic codes and their `en`, `ja` and `fr` templates. Release 0.0.19 completed Extensions 1, 2, 6 and 8, wired the R4 domain projection targets (`rxl`, `cml`, `omml`, `openmath` and `skos`) through `TARGETS`, added the `constraint` and `suggestion` fields to `Diagnostic`, and moved the Extension 7 protection pipeline on WebAssembly onto pure-Rust cryptography: AES-256-GCM, AES-256-SIV, AES-256-GCM-SIV and their deterministic modes, Argon2id, scrypt and PBKDF2 key derivation, SHA3 content addressing, ML-DSA and composite Ed25519 + ML-DSA signatures, with single-line key envelopes (`selagraph-secret-v1` and `selagraph-public-v1`) where the native build uses PEM. The native build continues to delegate cryptography and the content-addressed store to the [enprot](https://github.com/engyon/enprot) crate.

The model library, [selagraph/selagraph-models](https://github.com/selagraph/selagraph-models), publishes seven model families — `iso-standard`, `relaton`, `glossarist`, `pubid`, `unitsml`, `edoxen` and `CHAM` — in the registry layout `registry/<module>/<version>/model.selm`, with an index and checksums. The reference corpus, `rice.sel`, was rewritten as an edition-5 model fill-in of a complete international standard for rice, in 1,444 lines.

The year closes with verification recorded as data. The conformance suite, [selagraph/testsuite](https://github.com/selagraph/testsuite), holds 485 cases across all 15 edition-5 documents with the 21 syntax-v2 samples and the profile and standard model libraries; the engine passes 485 of 485, and the five cumulative R8 conformance classes stand at reader 18, evaluator 38, validator 101, projector 137 and engine 485. The [Conformance](/conformance/) page records the counts and how to run the suite; the [Status](/status/) page keeps the package inventory; the [playground](/playground/) runs the 0.0.19 WebAssembly build (sha256 `c480a233…`) pinned and served from this site, with all 22 samples as presets.

## The 2027 programme is published in the open

The 2027 work is recorded on the project's [Roadmap](/roadmap/) page, where each capability that is not yet in a release is listed with the issue that tracks it. Two capabilities are in progress at the start of the year.

**Canonical LML interchange.** This is an open programme across the selagraph, primmel and lutaml repositories, with the umbrella issues [selagraph/selagraph#38](https://github.com/selagraph/selagraph/issues/38) and [primmel/spec#108](https://github.com/primmel/spec/issues/108), engine work in `selagraph/selagraph-rs#161–#165`, the specification in [selagraph/docs#63](https://github.com/selagraph/docs/issues/63) and the conformance fixtures in [selagraph/testsuite#17](https://github.com/selagraph/testsuite/issues/17). The programme makes canonical LML (RS 3001 and RS 3010) the interchange interface with no new LML keywords and with profile models in the reserved `primmel` (`urn:primmel:vocab:`) and `selm` (`https://www.selagraph.org/ns/selm#`) namespaces. It covers profile manifests and capability negotiation, lossless preservation of foreign-profile data, and a deterministic canonical form with a fixed-point round trip; Selagraph embeds Primmel models as canonical LML external model libraries and delegates Primmel executable semantics through an evaluator adapter without reimplementing them. The capability is not yet part of a release.

**Editor support.** The tree-sitter grammar for syntax v2, with highlight queries and corpus tests, is source-available at [selagraph/tree-sitter-selagraph](https://github.com/selagraph/tree-sitter-selagraph), and the source of the VS Code extension, with the language client for `selagraph lsp` and a TextMate grammar, is at [selagraph/vscode-selagraph](https://github.com/selagraph/vscode-selagraph). The `application/selagraph` media type and suffix registration dossier is in `iana/`. Both repositories are source-available; neither has a tagged release, a published package or a VS Code Marketplace listing, and editor support is tracked by [selagraph/selagraph#31](https://github.com/selagraph/selagraph/issues/31).

The specification series itself remains a set of working drafts, and there is no approved standard yet. Specification work is tracked in [selagraph/docs issues](https://github.com/selagraph/docs/issues) and the site's own work in [selagraph/selagraph.github.io issues](https://github.com/selagraph/selagraph.github.io/issues).

## Limitations of the current releases

The project states the limits of the current releases in the same place as the accomplishments. The R3 diagnostic catalogue has **82 of 83 codes emitted**; `SG-Ref-002` is documented as catalogued but unemitted, because no model construct forbids a reference cycle. The runtime packages remain at their released versions — Python 0.0.7, Ruby 0.0.8, TypeScript 0.0.7 — and each binds the engine through the C ABI or its WebAssembly build. If you check documents against your own models, use the CLI: the browser playground reads no model files or registry, so documents there are checked against the engine's built-in vocabulary. The canonical LML interchange and editor support are not yet in a release, the editor repositories are not yet published as packages, and the edition-5 series is a set of working drafts rather than an approved standard. The edition-4 corpus remains the source of the syntax excerpts quoted on this site; `rice.sel` is the edition-5 model fill-in.

## The Selagraph team thanks the community and wishes a happy New Year

The Selagraph team is grateful to the readers who reviewed specification drafts, the users who ran the engine and the bindings on their own documents, and the contributors who filed issues and pull requests at the end of the year. The team wishes the community a happy New Year and a productive 2027. The project enters the year with the same rule that guided its first release: measured evidence and complete sentences about limits come before claims.

## Where to start

Want to try the released engine on your own documents? Start here:

- Website, specifications and status: [selagraph.org](https://www.selagraph.org), [Specifications](/specifications/), [Status](/status/), [Conformance](/conformance/), [Roadmap](/roadmap/) and [the machine-readable status](/status.json).
- Install the engine and try the runtime packages:

```sh
cargo install selagraph-cli
selagraph --version
pip install selagraph
gem install selagraph
npm install selagraph
```

- Run the conformance suite: `selagraph test --conformance testsuite/`.
- Source: the engine and command line at [selagraph/selagraph-rs](https://github.com/selagraph/selagraph-rs), the suite at [selagraph/testsuite](https://github.com/selagraph/testsuite), the specifications at [selagraph/docs](https://github.com/selagraph/docs), the model library at [selagraph/selagraph-models](https://github.com/selagraph/selagraph-models), and the runtime packages at [selagraph/selagraph-py](https://github.com/selagraph/selagraph-py), [selagraph/selagraph-ruby](https://github.com/selagraph/selagraph-ruby) and [selagraph/selagraph-ts](https://github.com/selagraph/selagraph-ts).
- Try the language in the [browser playground](/playground/) and the [examples gallery](/examples/).

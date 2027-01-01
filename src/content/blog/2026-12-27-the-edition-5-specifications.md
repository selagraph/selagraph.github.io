---
title: "The Selagraph specifications, edition 5"
description: "The Selagraph edition-5 specifications: Core 0 to Core II, eleven extensions, eight references and five guides, published as 27 working drafts."
pubDate: 2026-12-27
author: Selagraph
tags:
  - announcement
  - specifications
---

> **Superseded, 2026-12-31.** The series was reorganized later on the day
> this post was published (correction, 2026-12-28), so the counts below are
> the ones it had when it was drafted. It is now a Core of three documents —
> Core 0, Core I and Core II — and eleven extension documents, with eight
> references (R1 to R8) and five guides (G1 to G5), not twenty-four numbered
> documents with six references and four guides. The grouping under "How the
> series is organized" is the earlier one; [the series as published](#the-series-as-published)
> is recorded further down, and it is the one the site indexes. The published
> series is at [Specifications](/specifications/) and the implementation
> state is on [Status](/status/).

The Selagraph specifications are published as a series of 24 documents, one concern each. You can read every document at [selagraph.org/docs](https://www.selagraph.org/docs/), browse the series at [selagraph.org/specifications/](/specifications/), and follow the sources in [selagraph/docs](https://github.com/selagraph/docs).

The series is the edition-5 specification of the language. A Selagraph document is a typed model-text-graph; the vocabulary that types it is data, written in LML; and every output is a projection of the same graph. The documents state that design once, then take each layer of it in turn.

## How the series is organized

The documents fall into three groups.

**Foundations (1–8).** Selagraph 1 states the concepts, the model-first design and the axioms the rest of the series is bound by. Selagraph 2 specifies the native syntax; Selagraph 3 is the grammar reference. Selagraph 4 is the model layer — LML as the model language and the document profile Selagraph adds to it. Selagraphs 5 to 8 take values and types, the expression language, evaluation and control, and templates and views.

**Documents, data and output (9–17).** These are the documents a document author lives in: surfaces and inclusion (9), code and pseudocode (10), projections and output (11), resources and attachments (12), namespaces and the semantic graph (13), collections (14), language, script and transliteration (15), security and provenance (16), and validation, diagnostics and limits (17).

**Domain semantics (18–24).** The document model (18), the knowledge models — terminology, bibliography, identifiers and code lists (19), the quantitative domains — mathematics, units, chemistry, dates and versions (20), the visual domains (21), governance (22), annotation and CHAM (23), and the tooling (24).

## The series as published

The published series is a Core and its extension points. Where two documents
differ, Selagraph Core 0 governs. Each document is published in HTML, PDF,
XML and RXL, and the whole collection is written with Metanorma, so one set
of sources produces every form a reader or a tool wants.

**Core 0, the model graph**, is the governing document and the shortest
statement of what a Selagraph document is: the text model, the LML models
and the imported models in one programmable graph, with projection and
flattening into configurable formats — model-to-text programming, as the
series names it.

**Core I, the language**, specifies the syntax of that graph: the lexical
model; the preamble, headings and title delegation; nesting styles, blocks
and declarations; values; typed constructs and slot-first components; inline
constructs; anchors, include and the expression language.

**Core II, models and evaluation**, takes the model layer and the document
profile, then evaluation — contexts, bindings, iteration, rules, assertions
and introspection — then templates and views, and finally validation,
diagnostics and limits.

The eleven extensions are the points at which models extend the language,
one concern each. Extension 1 is model import and vocabulary: how a model
declares classes, slots, constraints, regions, functions and shorthands, and
how a document imports and resolves it. Extension 2 is surfaces and data:
the surface contract, document and ASCII surfaces, data blocks and formats,
wire mappings, inclusion and embedding. Extension 3 is projections and
output: projections as pure functions, materialization, the projection
matrix, escaping, output directives, fonts, page flow and styling hooks.
Extension 4 is templates and views — typed model constructors with
parameters, block parameters, named slots, calls, type checking and
recursion, and the view as the default projection. Extension 5 is rules,
derivation and validation; Extension 6 is types and values, from the value
algebra through quantities, units and uncertainty, dates, intervals and
eras, formulas and versions, to type checking and strictness; Extension 7 is
security, provenance and trust — classification scoping, protected content,
chain anchors, capabilities, policy, algorithms and materialization views;
Extension 8 is annotation profiles, the base annotation model and its CHAM
profile for Classical Han texts; Extension 9 is domain models; Extension 10
is change, diff and review, which specifies the semantic diff of two model
graphs and its canonical form, the three-way merge and its conflicts, the
change set, and the review annotation with its resolution; and Extension 11
is collections and multi-document composition — the collection manifest with
its member documents, roles and order, the cross-document reference, and the
publication projection.

The shape is the argument. A language whose vocabulary is data has to say
where the built-in vocabulary stops and an imported model begins, and the
Core/extension split draws exactly that line: the Core is what every
Selagraph document can rely on, and each extension is one place where a
model can extend it.

A document in the language declares its modules, names the type of each block, and reads its own values:

```
use iso-standard
use glossarist

~~ Introspection
type: iso-standard.section.clause

This clause is at { this.path } and is of type { this.type }.
```

## References and guides

Six references stand beside the normative documents: a syntax reference card (R1), a Rosetta from AsciiDoc, Markdown and RST (R2), a diagnostics catalogue (R3), a projection matrix (R4), a model library catalogue (R5) and a glossary (R6).

Four guides are where a reader starts: coming from AsciiDoc, Markdown or RST (G1), a document in ten minutes (G2), authoring a model in LML (G3), and the sample corpus (G4).

## Two references the draft did not have

The reference set grew from six to eight, and both additions are about
making the specification checkable rather than merely readable. R7 is the
grammar reference: the formal grammar of the native syntax, and the error
recovery a conforming reader follows. R8 is the conformance suite — the
executable specification, with its test cases, their identifiers and
clauses, the suite layout, the runner and the conformance classes. An
implementation that claims conformance to R8 can be made to demonstrate it,
which is a different relationship between a document and a program than a
prose specification allows.

The guides grew from four to five. G5 is the toolchain: the parser artifact,
the formatter, the validator, the language server, the playground and the
file conventions.

## Reading order

Where should you start? The series states an order for you, and it is not
the numeric one: G2, a document in ten minutes, first; then Core 0, Core I and
Core II in sequence; then Extension 1 for model import and vocabulary,
Extension 6 for types and values, and Extension 3 for projections and
output; and then G4, the sample corpus. Three Core documents, three
extensions and two guides carry you from a first document to the model
layer and out the other side; the rest is reference, arranged to be reached
for rather than read through.

## The sample corpus

A specification is tested by its samples. The corpus holds one sample per feature — filling an imported model, procedural repeats, introspection, templating, data structures, transforms, relations, quantities, the notebook form, code and pseudocode, formulas, diagrams, translation, indexes, security, governance, annotation and collections. The reference document `rice.sel` is preserved as it was received; its migration to the edition-5 syntax is the next pass. The samples are in [selagraph/docs](https://github.com/selagraph/docs/tree/main/samples).

The list is worth reading as a map of the language, because each sample names
the construct it exists to test. `nesting.sel` is nesting styles — delimiters
and indentation, configured per context. `fill-in.sel` is filling an imported
model schema; `repeats.sel` is procedural repeats and loop objects;
`introspection.sel` is introspection over the document and its vocabulary;
`templating.sel` is a template, a view, and the concepts it is called with.
`data-structures.sel` carries data blocks in JSON, YAML and the table format;
`transforms.sel` is a model transform and a materialization; `relations.sel`
is relations, links, anchors, aliases and citations; `quantities.sel` is
numbers, units, dates, intervals and ranges. The rest walk the document forms
and the domains: the notebook, pseudocode and verbatim blocks, a formula with
an explicit conversion, a diagram in the Mermaid surface, localized values
with ruby and transliteration, a template as a typed model constructor, typed
tables and data read from a file, index terms and ranges, classification with
protected content and chain anchors, a decision and its voting, CHAM markers
and annotation entries, and a collection manifest with its member documents.

One sample per feature is also a discipline on the specification itself: a
feature that cannot be shown in a file of its own is a feature the series has
not finished describing.

## Limitations and implementation status

The specification is published as working drafts. The implementation status is unchanged: the markup layer is released inside the `ceradoc` gem, and the interpretive layer and LML schema import are in progress. The [Status](/status/) page keeps the inventory.

The site keeps the detail in one place, and it is worth repeating here
because a specification and an implementation are different artifacts. The
declarative layer is released inside the `ceradoc` gem — 3.0.25 is the first
release that reads Selagraph documents, and 3.0.26 is the release on
rubygems.org today. There is no `selagraph` package to install; the gem the
implementation ships inside is `ceradoc`.

The rest is stated as landing rather than landed, each with the reference
that tracks it. The evaluation layer is in progress: module declaration,
evaluation, contexts, introspection, rules and derivation, and `assert` are
implemented and about to ship, but not in a release yet. LML schema import is
in progress on the engine — importing a model schema written in LML, filling
that schema in so a document becomes an instance of an imported model, and
one resolved vocabulary feeding both modes, so there is one answer to what
types exist. And the reference corpus is in progress: `rice.sel` is 827 lines
of a complete international standard for rice, rewritten in the syntax of
edition 4, its untyped headings now carrying declared section types, and its
rewrite as a model fill-in is the next pass. The [Status](/status/) page
keeps the inventory, and every status claim on this site is rendered from the
same data — which is what keeps a page from promising something the releases
do not hold.

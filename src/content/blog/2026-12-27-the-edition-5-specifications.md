---
title: "The Selagraph specifications, edition 5"
description: "Selagraph is now specified in a series of 24 documents, one concern each, with six references and four guides. The series is published at selagraph.org/docs and indexed at selagraph.org/specifications/."
pubDate: 2026-12-27
author: Selagraph
tags:
  - announcement
  - specifications
---

The Selagraph specifications are published as a series of 24 documents, one concern each. Every document is readable at [selagraph.org/docs](https://www.selagraph.org/docs/), and the series is indexed at [selagraph.org/specifications/](/specifications/). The sources are in [selagraph/docs](https://github.com/selagraph/docs).

The series is the edition-5 specification of the language. A Selagraph document is a typed model-text-graph; the vocabulary that types it is data, written in LML; and every output is a projection of the same graph. The documents state that design once, then take each layer of it in turn.

## How the series is organized

The documents fall into three groups.

**Foundations (1–8).** Selagraph 1 states the concepts, the model-first design and the axioms the rest of the series is bound by. Selagraph 2 specifies the native syntax; Selagraph 3 is the grammar reference. Selagraph 4 is the model layer — LML as the model language and the document profile Selagraph adds to it. Selagraphs 5 to 8 take values and types, the expression language, evaluation and control, and templates and views.

**Documents, data and output (9–17).** These are the documents a document author lives in: surfaces and inclusion (9), code and pseudocode (10), projections and output (11), resources and attachments (12), namespaces and the semantic graph (13), collections (14), language, script and transliteration (15), security and provenance (16), and validation, diagnostics and limits (17).

**Domain semantics (18–24).** The document model (18), the knowledge models — terminology, bibliography, identifiers and code lists (19), the quantitative domains — mathematics, units, chemistry, dates and versions (20), the visual domains (21), governance (22), annotation and CHAM (23), and the tooling (24).

## References and guides

Six references stand beside the normative documents: a syntax reference card (R1), a Rosetta from AsciiDoc, Markdown and RST (R2), a diagnostics catalogue (R3), a projection matrix (R4), a model library catalogue (R5) and a glossary (R6).

Four guides are where a reader starts: coming from AsciiDoc, Markdown or RST (G1), a document in ten minutes (G2), authoring a model in LML (G3), and the sample corpus (G4).

## The sample corpus

A specification is tested by its samples. The corpus holds one sample per feature — filling an imported model, procedural repeats, introspection, templating, data structures, transforms, relations, quantities, the notebook form, code and pseudocode, formulas, diagrams, translation, indexes, security, governance, annotation and collections. The reference document `rice.sel` is preserved as it was received; its migration to the edition-5 syntax is the next pass. The samples are in [selagraph/docs](https://github.com/selagraph/docs/tree/main/samples).

## What this does not change

The specification is published as working drafts. The implementation status is unchanged: the markup layer is released inside the `ceradoc` gem, and the interpretive layer and LML schema import are in progress. The [Status](/status/) page keeps the inventory.

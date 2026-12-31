---
title: "Introducing Selagraph: a model-authoring language with two modes"
description: "Selagraph is a model-authoring language for textual documents: a document declares the semantic vocabularies it uses, types its blocks, and — in interpretive mode — becomes a program over its own model. This introduction covers the syntax, the two modes, Ceradoc, and what exists today."
pubDate: 2026-12-25
author: Selagraph
tags:
  - announcement
  - selagraph
---

> **Superseded, 2026-12-31.** This post records the edition-4 launch state:
> the syntax arrived inside the `ceradoc` gem and there was no separate
> Selagraph package. Selagraph is now its own project — the edition-5 engine
> is released on crates.io as `selagraph` 0.0.17 and `selagraph-cli` 0.0.17,
> with runtime packages on PyPI, RubyGems and npm, and there is no `ceradoc`
> install path for the language. The published series is a Core of three
> documents, eleven extensions, eight references (R1–R8) and five guides
> (G1–G5), indexed at [Specifications](/specifications/); the current
> inventory is on [Status](/status/). Read this post for its design argument,
> not for the install commands or the corpus line count.

## The problem

Every document format can be extended by convention. A scope clause is encoded as a block attribute standing for a semantic role, a title matched against a pattern, a position in a fixed sequence. All of these work, and all of them put the processor in charge of meaning rather than the document.

The costs compound. The convention is invisible: a reader of the source sees a paragraph with a role string, and only the processor knows that the string is load-bearing. The convention is not extensible: a new document family means a new convention the processor has to be taught, which means a new version of the processor. And the mistakes surface late: when meaning is inferred, a wrong inference is caught only when the document is rendered — which is to say, at publish time, by a human.

There is a second, quieter cost. Most formats give one syntax the role of the document and flatten everything else into it, so a document written for one publisher has to be rewritten for the next. A standard written in a word processor's template, a journal article formatted with a house style, a dictionary stored as markup for one site: each is a separate representation of the same content, and none of them is the source of the others.

Selagraph's position is that the semantics of a document should be stated in the document, in a vocabulary the document names, and that the document should be the one representation that is pressed into its outputs — rather than the output being the record of what a processor once inferred.

## What Selagraph is

Selagraph is a model-authoring language for textual documents with declared semantics, with two modes. It is the syntax of the Ceradoc family: Ceradoc is the document model those documents map onto, and Selagraph is the form an author writes.

The two modes are chosen by the document itself, in a preamble directive:

- **`mode: markup`** is the default. It is inert: the sigils, the braces and the parentheses are literal text, and nothing evaluates. A document written in markup mode is a human-readable document — the text you write is the text you ship.
- **`mode: interpretive`** reads the same constructs as live. The document is also a program over its own model: `{ … }` is an expression that reads the document's own tree, its types and its modules; rules derive content from the model; asserts check properties of the document.

The mode is a property of the document, stated by the document — not a flag on the processor, a build option, or a convention. Two readers of the same file can tell from its first lines whether it computes anything.

That default is also a guarantee. Because markup is the default, every document written before the interpretive layer existed stays valid and its text means what it looks like. Nothing computes unless a document says it does. The tilde ladder, the metadata blocks and the typed names are the same in both modes; the swap changes what the braces mean, not how a document is written.

## A document that declares its semantics

The reference corpus is `rice.sel`, a complete international standard for rice written in the syntax — 827 lines that exercise every construct this introduction describes. It is the document the grammar was derived from.

A Selagraph document opens with its dependencies. `use` lines name the semantic vocabularies the rest of the document may draw on:

```
use iso-standard
use stem
```

After the preamble come metadata blocks — the ones a module defines, then the document's own — and then the module's configuration. The metadata is structured and namespaced. An identifier block is not a sentence in a header; it is a typed value nested inside the vocabulary:

```
identifier {
  docnumber : 17301
  tc-docnumber : 3321
  ref-docnumber : ISO 17301-1:2016(E)
  partnumber : 1
  edition : 2
}
```

Prose reads that metadata back by typed path: `{ iso-standard.meta.identifier.docnumber }` appears in the text of the document where the document number is needed, so the number is stated once, in the model, and cannot drift.

Structure is written with a sigil ladder. `~~` opens a section, `~~~` a subdivision (also a term entry), `~~~~` a further subdivision, and so on. The ladder is structural only — the block's *type* is declared separately, by an attribute under the sigil:

```
~~ Scope
type: iso-standard.section.scope

This document specifies minimum requirements and test methods for rice
(Oryza sativa L.).
```

The title is only what a reader sees. Which section is a scope clause, which is a normative reference clause, which is a bibliography, is not guessed from the title. It is declared, either as an attribute under the sigil or as a typed reference in braces.

The mechanisms that carry declared semantics are: **module import** (`use` names a vocabulary), **module configuration** (the document configures that vocabulary in the same file), **typed sections** (`type:` qualifies a block against a declared type), **metadata blocks** (namespaced structured values), **interpolation** (typed paths read the document's own values), and **review annotations** (a comment carries a party, a date and a target range, and applies to the document without becoming part of it). Terms, cross-references and tables are constructs of the same vocabulary.

A document therefore has two models behind it: a Selagraph document model, one node per construct, and the Ceradoc core document model it maps onto. The mapping is what gives a declared type somewhere to land. Every element in the document is an object the author can address — `{ this.iso-standard.meta.shortref.skip(:edition) }` calls a method on a document object, and a named group of references can render itself as a list.

## The two modes, more closely

In **markup mode**, the document is a plain text file in the letter of its design: no evaluation, no computed content, no surprises. It is readable in the plainest text editor, it diffs as text, it round-trips, and its output is deterministic. This is the mode the released implementation reads today.

In **interpretive mode**, the same constructs evaluate against the document's own model. The design gives evaluation a precise shape:

- **Expressions** — `{ … }` evaluates to a node, a list or a scalar; an unresolved path yields a diagnostic, never silent loss.
- **Paths and axes** — `a.b.c` path steps; axes `this`, `parent`, `root`, `doc`, `modules`, `types`; predicates such as `sections[type ~= "*.clause"]`; a result algebra of node, list and scalar.
- **Contexts** — evaluation happens in an explicit, immutable context stack: document → module → section → block → annotation. `this` is the current node, and name resolution is lexical — innermost module scope outward — never dynamic.
- **Introspection** — built-in typed queries over the document's own model: `types.available`, `modules.loaded`, `this.path`, `this.type`, `model.describe(<type>)`. A document can generate its own index, check its own structure, or emit its own schema.
- **Rules and derivation** — a rule declares a match over the document and a product; the product is spliced as if authored, so a derived document round-trips to the same model. Recursion is permitted with an explicit depth bound.
- **Executable conformance** — `assert count(sections[type ~= "*.clause"]) > 0` states a property of the document, and the implementation checks it. A specification that verifies its own conformance is one of the distinctive capabilities of the language.
- **Purity** — evaluation is a pure function of `(document, modules, options)` to a model: no I/O, no clock, no randomness. That is what makes it cacheable and safe to run in parallel.

This is the sense in which the document is the program: as XSLT is a program over its input, except that the program and the input are one document.

## Authoring the model

The other direction is model authoring. Today a document consumes a vocabulary — `use iso-standard` imports one, and a module block configures it. Authoring a model is declaring the vocabulary itself, in the same language. Three declarations do the work:

- **`type`** declares a semantic type with slots, permitted content and inheritance — `type clause extends section { requires: title, allows: [paragraph, list] }`. A block that carries `type: iso-standard.clause` is then checkable against its declared type: a clause without a title is something the implementation can name.
- **`meta`** declares a metadata vocabulary — `meta identifier { docnumber: string, edition: integer }` says the identifier group carries a docnumber string and an edition integer.
- **`fn`** declares a function signature — `fn boilerplate(only: below|above) -> block` declares that the vocabulary exposes `boilerplate`, takes a keyword argument with two values, and returns a block.

Authoring semantics in the language matters for three reasons. The vocabulary is a document you can read in a diff; a change to a type, a metadata field or a signature is a text diff. One parser reads both the vocabulary and the document — there is no second grammar for schemas and no schema file outside the language. And a declared module is also a schema the document can be validated against: a type's `requires` and `allows` say what a block must and may contain.

## The model behind it: Ceradoc

Selagraph maps onto Ceradoc — the canonical document model. Ceradoc receives every syntax at the same shape (AsciiDoc, Markdown, CHAM, LaTeX and others), holds a declared semantic type as data rather than as a parser branch, and transforms, validates and serializes from one representation.

Ceradoc is where the second half of the promise lives. A Selagraph document's semantics are not flattened into another format when it is converted; they are carried as typed data in the core model and pressed into whatever output a publisher needs — HTML, DOCX, PDF, or another syntax. The superset principle it rests on says every document family is expressible in the model without the model knowing that family in advance.

## What Selagraph is not

- It is **not a text format**. It does not grow a builtin for every document family; AsciiDoc and Markdown already do that job.
- It is **not a templating language**. It references typed values in the document model; it does not fill in a page template.
- It is **not a rendering language**. Pagination, layout and output formats belong to the model's transformers, not to the source.
- It is **not a DSL**. A document family is a module anybody can write, not a dialect of the syntax.

The boundary is deliberate: a syntax that tries to be all four becomes a processor that knows better than the source.

## What exists today

Selagraph is specified, its markup layer is released, and its interpretive layer is specified and in progress. The site's Status page keeps the inventory; the short form:

- **The corpus.** `rice.sel` — 827 lines, a full standard for rice, exercising modules, typed sections, metadata, interpolation, terms, references and a review annotation. It is the reference the grammar was derived from.
- **The specification.** The Selagraph series, edition 5 — 24 documents, one concern each, with the references R1–R6 and the guides G1–G4 — is published at selagraph.org/docs. Its first home was Ceradoc specification CD 7, which remains the specification of the hub-and-spoke principle it builds on.
- **The reference implementation.** A structural grammar of about 300 lines and 49 typed document classes, with transforms into and out of the core model, landed in ceradoc-ruby#614 and ships in the `ceradoc` gem from 3.0.25 (current release 3.0.26).
- **The released mode.** Markup: modules imported and configured, typed sections, metadata blocks, interpolation carried as text, method calls carried as nodes, review annotations, terms, cross-references and tables — and nothing evaluates.
- **The interpretive layer.** Specified and in progress in ceradoc-ruby#630: the mode directive, module declaration (`type`, `meta`, `fn`), evaluation, contexts, introspection, rules and derivation, and `assert`.

Honest status matters here: the interpretive layer is a design contract today, not a shipped feature. The pages for modes, model authoring and the interpretive layer are the contract; the Status page records what has landed in the gem and where to follow the rest.

## Getting started

There is no separate `selagraph` package: the syntax is a Ceradoc format, so it arrives with Ceradoc.

```sh
gem install ceradoc
```

From there, a Selagraph document is parsed and converted like any other Ceradoc syntax. The Ceradoc documentation covers the API, the command line and the runtimes it publishes; the Selagraph syntax reference on this site covers the language itself.

To see the language at its most complete, read `rice.sel` in the selagraph/selagraph repository. Every Selagraph excerpt on this site is quoted verbatim from it, with the line numbers of the file in the gutter, so the site and the corpus stay one text.

## The shape of the project

Selagraph is an open-source project of Ribose Inc. The work is split across two organisations: the selagraph organisation carries the syntax, its corpus and this site; the ceradoc organisation carries the document model, the reference implementation and the specifications.

The pages to read next:

- [Syntax reference](/syntax/) — the shape of a document, the sigil ladder, every construct the corpus exercises.
- [Two modes](/modes/) — markup and interpretive, and why the default is inert.
- [Model authoring](/model-authoring/) — declaring vocabularies in the language.
- [The interpretive layer](/interpretive/) — evaluation, contexts, introspection, rules and executable conformance.
- [The semantic model](/model/) — how Selagraph maps onto Ceradoc's core model.
- [Status](/status/) — what exists, what is in progress, and where to follow it.
- [Source](https://github.com/selagraph/selagraph) and [Ceradoc](https://www.ceradoc.org).

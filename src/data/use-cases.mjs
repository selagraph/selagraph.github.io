// The audience and use-case pages: who Selagraph is for, the problem each
// audience has, an example in the language, what the engine provides today
// (held to src/data/status.mjs), the proof the project can show, and the next
// step.
//
// Every page under /use-cases/ is rendered from this module by
// src/pages/use-cases/[slug].astro, and scripts/site-conformance-check.mjs
// holds the built pages to it: the headings, the metrics and the way each
// capability is described.

import { capabilities, engine } from "./status.mjs";
import { document, DOCS } from "./specifications.mjs";
import { EDITION5_REWRITE } from "./provenance.mjs";

const capability = (id) => capabilities.find((entry) => entry.id === id);

export const USE_CASES = [
  {
    id: "standards",
    slug: "standards-as-code",
    route: "/use-cases/standards-as-code/",
    cardTitle: "Standards as code",
    title: "Standards as code",
    kicker: "Use case · standards",
    audience: "Standards editors, technical committees and national bodies",
    lede: "Write a standard as a typed model graph — clauses, terms, identifiers and boilerplate carry their meaning in the source — and project the same document to HTML, PDF, XML and machine-readable JSON.",
    summary:
      "One source for a standard's text, metadata and vocabulary; check clauses by assertion and project the same graph to every publication form.",
    problem:
      "A standard is a structured object: numbered clauses with roles and content models, typed metadata, cross-references, terms with definitions and sources, and boilerplate that changes by language. In a text-only format those structures are conventions reconstructed by a processor, and the machine-readable form is produced by a separate pipeline that drifts from the published text.",
    problemPoints: [
      "Clause roles, obligations and metadata live in markup conventions and processor code, not in the document.",
      "The published text and the machine-readable standard are authored and maintained twice.",
      "Cross-references, boilerplate and numbering are recomputed at render time, so the source is not what the reader sees.",
      "A term's definition, designations and source are paragraphs rather than typed data other deliverables can query.",
    ],
    example: {
      title: "A typed clause, in the language",
      caption: "A typed section — quoted from the reference corpus",
      code: `~~ Scope
type: iso-standard.section.scope

This document specifies minimum requirements and test methods for rice
(_Oryza sativa L._).`,
      note: "The type value names a class of the imported iso-standard model; the heading fills the section's title slot. The same graph carries the document identifier, the terms and the bibliography as data.",
    },
    today: {
      lead: "The engine provides the model-driven primitives a standards pipeline needs, released in selagraph 0.0.20:",
      points: [
        "typed sections and blocks from imported models — the iso-standard, relaton, pubid, glossarist, unitsml, edoxen and CHAM model families ship in selagraph/selagraph-models",
        "LML model import through lutaml-rs: classes become types, attributes become slots, superclass chains resolve, and a model registry with a sha3-256 lockfile pins versions",
        "the document profile applied in the engine — roles and content models, profile functions, templates and views, assertions, surfaces, configuration and typed metadata",
        "materialization through the schema's own mappings, and projections to json, yaml, xml, csv, text, jsonld, html, pdf and svg, with HTML themes, rich PDF layout and source maps",
        "validation with stable diagnostic codes and source spans, localized in en, ja and fr; static checking before evaluation; semantic diff, three-way merge and change sets",
        "a converter for AsciiDoc, Markdown and Pandoc JSON surfaces, with round-trip classes and loss reports",
      ],
      boundary:
        "The interoperability adapters ship in 0.0.20 — NISO STS, JATS, DITA, S1000D, iiRDS, AAS, LinkML, SHACL, OWL and XLIFF 2.2. Selagraph A1, Standards alignment and roadmap, is the published Edition 1.0 alignment statement; the showcase artifacts (standards-alignment.md, rice-case-study.md, measurement-protocol.md) are proposals and measurement plans in selagraph/selagraph/showcase, and no case study or partner is published yet (selagraph/selagraph#42).",
    },
    embedding: {
      title: "Embedding Primmel models",
      body:
        "Primmel is the executable smart-standards platform: it owns executable standard semantics — subjects, requirements and limits (OCL), conformance tests, verdicts, evidence, processes and state machines, forms and passports. The canonical LML interchange makes Primmel a versioned canonical LML profile in the reserved namespace urn:primmel:vocab: and Selagraph a full canonical LML participant, with no new LML keywords and no lossy common denominator. The Selagraph side is released in selagraph 0.0.20 (selagraph/selagraph-rs#166–#167, selagraph/testsuite#18, selagraph/selagraph-models#6).",
      points: [
        "Released in 0.0.20: Selagraph embeds Primmel models as canonical LML external model libraries, imported like the Relaton, Glossarist and UnitsML models: profile classes appear in types.available and model.describe, and documents can fill and reference Primmel typed nodes.",
        "Released in 0.0.20: Primmel-only constructs are preserved as typed graph data with their source provenance — never silently dropped, flattened or reinterpreted — and the registry and lockfile pin the Primmel package version and checksum; the selm and primmel profile model libraries are published in selagraph/selagraph-models.",
        "Selagraph does not reimplement Primmel semantics. An optional evaluator adapter delegates Primmel checks and evaluation; when the evaluator is absent or not enabled, Selagraph preserves the data, reports the explicit degraded diagnostic SG-Evaluator-001 and returns no verdict — it never fabricates one.",
        "The Selagraph side of the programme is released in 0.0.20: tracked in selagraph/selagraph#38 with engine work in selagraph/selagraph-rs#166 and the interchange cases in selagraph/testsuite#18; the remaining open work is on the Primmel and shared-contract side (primmel/spec#108).",
      ],
      links: [
        { label: "LML interchange", href: "/lml-interchange/" },
        { label: "selagraph/selagraph#38", href: "https://github.com/selagraph/selagraph/issues/38" },
        { label: "primmel/spec#108", href: "https://github.com/primmel/spec/issues/108" },
        { label: "selagraph/selagraph-rs#163", href: "https://github.com/selagraph/selagraph-rs/issues/163" },
        { label: "selagraph/selagraph-rs#164", href: "https://github.com/selagraph/selagraph-rs/issues/164" },
      ],
    },
    metrics: [
      {
        value: "686 / 686",
        label: "conformance cases pass on main across 16 documents, 23 of them canonical LML interchange (686 / 686 in released 0.0.22)",
        href: capability("conformance").href,
      },
      {
        value: "1,444",
        label: "lines of rice.sel — a complete ISO standard as an edition-5 model fill-in",
        href: EDITION5_REWRITE.href,
      },
      {
        value: "27",
        label: "models in the R5 model library catalogue (33 registry entries in selagraph/selagraph-models)",
        href: "/models/",
      },
      {
        value: engine.version,
        label: "engine and CLI released on crates.io",
        href: engine.releaseHref,
      },
    ],
    next: [
      {
        label: "Start with the CLI",
        href: "/start/cli/",
        text: "Install selagraph-cli and run check, evaluate and render on your first document.",
      },
      {
        label: "Try the playground",
        href: "/playground/",
        text: "Run the selagraph 0.0.22 engine in the browser — no install.",
      },
      {
        label: "Read the specification series",
        href: "/specifications/",
        text: "Core 0, Core I and Core II, Extensions 1–12, references R1–R8, guides G1–G11, policy P1 and alignment A1 — 36 documents of Edition 1.0 (revision 2027-01-01).",
      },
      {
        label: "LML interchange and Primmel embedding",
        href: "/lml-interchange/",
        text: "The canonical LML profile contract, the selm profile and Primmel interoperability — released in selagraph 0.0.20.",
      },
      {
        label: "The model library (R5)",
        href: "/models/",
        text: "The 27 published models, their root classes and registry modules.",
      },
      {
        label: "Standards showcase",
        href: "/showcase/",
        text: "The standards-alignment analysis, the rice.sel case-study plan and the partner programme proposals.",
      },
    ],
    issues: [
      {
        ref: "selagraph/selagraph#34",
        href: "https://github.com/selagraph/selagraph/issues/34",
        text: "Standards-as-code showcase: the ISO SMART / NISO STS alignment and the rice.sel case study — artifacts merged in selagraph/selagraph#40; no published case study yet.",
      },
      {
        ref: "selagraph/selagraph#42",
        href: "https://github.com/selagraph/selagraph/issues/42",
        text: "Execute compliance-kit design partners, case studies and owner-approved engagement — open.",
      },
      {
        ref: "selagraph/selagraph-rs#149",
        href: "https://github.com/selagraph/selagraph-rs/issues/149",
        text: "Interoperability adapters for NISO STS, JATS, DITA, S1000D, iiRDS/H, AAS and LinkML/SHACL/OWL — released in 0.0.20.",
      },
      {
        ref: "selagraph/selagraph#38",
        href: "https://github.com/selagraph/selagraph/issues/38",
        text: "Canonical LML interchange: Selagraph and Primmel — Selagraph side released in 0.0.20, umbrella closed.",
      },
      {
        ref: "primmel/spec#108",
        href: "https://github.com/primmel/spec/issues/108",
        text: "Canonical LML interchange: Primmel and Selagraph — open on the Primmel side.",
      },
    ],
  },
  {
    id: "regulated",
    slug: "regulated-publishing",
    route: "/use-cases/regulated-publishing/",
    cardTitle: "Regulated documentation",
    title: "Regulated publishing and compliance",
    kicker: "Use case · regulated publishing",
    audience: "Regulated manufacturers, compliance teams and technical publishers",
    lede: "Model obligations and evidence as typed nodes, assert the checks a regulator expects, and publish the same graph as human-readable instructions and machine-readable compliance data.",
    summary:
      "Typed requirements, assertions over the document's own graph, and deterministic projections — the primitives for regulated instructions, passports and technical documentation.",
    problem:
      "Regulated publishing asks for one body of content to satisfy several audiences and formats at once: human-readable instructions, machine-readable declarations and an auditable trail of what changed. Standards and regulations arrive as prose, are interpreted into requirements in spreadsheets and Word files, and are then re-authored for each output. Traceability is reconstructed after the fact, and nothing in the source states which clause satisfies which obligation.",
    problemPoints: [
      "Obligations, evidence and verification live in prose and spreadsheets, not in the document's structure.",
      "The same content is re-authored for HTML, PDF and machine-readable handover formats.",
      "A change to one clause has no semantic diff or change set to show what else it touched.",
      "Sensitive sections need classification and redaction that survives every projection.",
    ],
    example: {
      title: "A requirement with its obligation, identifier and verification",
      caption: "A typed requirement and its conformance test — from Extension 5 and Extension 9",
      code: `{
type: requirement
obligation: normative
id: req-moisture

The mass fraction of moisture shall not exceed 15 %.

{
type: requirement.verification

Determine the mass fraction of moisture in accordance with ISO 712.
}
}

{
type: conformance-test
verifies: #req-moisture

Determine the mass fraction of moisture in accordance with ISO 712.
}`,
      note: "Obligation, identifier, verification and the typed reference to it are nodes of one graph. An assertion can count or check them, and a projection renders them without a second source.",
    },
    today: {
      lead: "The engine provides the model, validation and projection layer — released in selagraph 0.0.20; the regulation-specific models and kits are work of their own, tracked openly:",
      points: [
        "requirements, verification and conformance tests as typed nodes with typed references (the iso-standard model family)",
        "rules, derivation and assertions over the document's own graph; a false assertion is a diagnostic naming the assertion",
        "validation with exact source spans, 82 of 83 R3 diagnostic codes emitted, and JSON, SARIF and text diagnostic formats",
        "semantic diff, three-way merge with conflict reports, atomic change sets and review annotations",
        "Extension 7 protection — classification scoping, protected content, capabilities, signed chain anchors and the full, protected and sanitized materialization views",
        "deterministic projections to html, pdf, svg, json, yaml, xml and jsonld, plus the json-schema target and canonical graph serialization",
      ],
      boundary:
        "The 2027 compliance kits — EU Machinery, Battery passport / DPP and CRA — exist as proposal artifacts in selagraph/selagraph/compliance-kits: models, assertions, checklists, projections and 29 proposed conformance cases, not yet registry models or suite cases (selagraph/selagraph#42, selagraph-models#11, testsuite#22). The engine gives you the model layer and the iiRDS, AAS and standards-XML adapters released in 0.0.20.",
    },
    metrics: [
      {
        value: "82 / 83",
        label: "R3 diagnostic catalogue codes emitted by the engine",
        href: engine.releaseHref,
      },
      {
        value: "3",
        label: "materialization views — full, protected and sanitized",
        href: capability("security").href,
      },
      {
        value: "686 / 686",
        label: "conformance cases pass on main across 16 documents (686 / 686 in released 0.0.22)",
        href: capability("conformance").href,
      },
      {
        value: engine.version,
        label: "engine and CLI released on crates.io",
        href: engine.releaseHref,
      },
    ],
    next: [
      {
        label: "Start with the CLI",
        href: "/start/cli/",
        text: "Install selagraph-cli and validate, diff and project a document.",
      },
      {
        label: "Read Extension 5: Rules, derivation and validation",
        href: document("ext-rules"),
        text: "How assertions, rules and validation diagnostics are specified.",
      },
      {
        label: "Read Extension 7: Security, provenance and trust",
        href: document("ext-security"),
        text: "Classification, protected content, chain anchors and materialization views.",
      },
      {
        label: "Compliance kits",
        href: "/compliance/",
        text: "The EU Machinery, Battery passport / DPP and CRA proposal kits: models, assertions, checklists and proposed cases.",
      },
    ],
    issues: [
      {
        ref: "selagraph/selagraph#33",
        href: "https://github.com/selagraph/selagraph/issues/33",
        text: "Build 2027 compliance kits: EU Machinery, Digital Product Passport / Battery and the Cyber Resilience Act — artifacts merged in selagraph/selagraph#40; proposals for owner review.",
      },
      {
        ref: "selagraph/selagraph#42",
        href: "https://github.com/selagraph/selagraph/issues/42",
        text: "Execute compliance-kit design partners, case studies and owner-approved engagement — open.",
      },
      {
        ref: "selagraph/selagraph-rs#149",
        href: "https://github.com/selagraph/selagraph-rs/issues/149",
        text: "Interoperability adapters including iiRDS/H, AAS, NISO STS and DITA — released in 0.0.20.",
      },
    ],
  },
  {
    id: "domain-models",
    slug: "domain-models",
    route: "/use-cases/domain-models/",
    cardTitle: "Domain models & knowledge graphs",
    title: "Domain models and knowledge graphs",
    kicker: "Use case · domain models",
    audience: "Knowledge engineers, data modellers and schema owners",
    lede: "Import vocabularies written in LML — Relaton, Glossarist, Pubid, UnitsML and your own models — and let the same graph hold documents, concepts, citations, identifiers and quantities as typed nodes.",
    summary:
      "One graph for the text and the vocabulary: classes become types, attributes become slots, and the same model drives validation, materialization and JSON-LD.",
    problem:
      "A knowledge graph needs a schema, an instance, a query surface and a published document — usually four artefacts in four languages. The document is generated from the model but cannot contribute to it; the vocabulary drifts from the prose; a term's definition lives in a glossary that no citation can join to the clause that uses it. Schema languages (JSON Schema, XSD, LinkML, SHACL) describe classes well but do not hold the prose that uses them.",
    problemPoints: [
      "The vocabulary and the document are maintained separately and drift.",
      "Concepts, citations, identifiers and units are islands in different files and formats.",
      "A schema change does not propagate to the text that fills it.",
      "Publishing a graph and publishing a readable document are separate pipelines.",
    ],
    example: {
      title: "A document that mixes the text model, Relaton and Glossarist in one graph",
      caption: "One graph, three models — from Core 0, The model graph",
      code: `use iso-standard
use relaton
use glossarist

~~ Scope
type: iso-standard.section.scope

{
type: relaton.bibliographic-item
id: iso712
title: Cereals and cereal products — Determination of moisture content
}

{
type: glossarist.concept
id: paddy
designation { text: paddy, locale: "en", status: preferred }
}`,
      note: "Each model keeps its classes and constraints; the graph holds instances of each, and an edge may join a node of one model to a node of another.",
    },
    today: {
      lead: "The model layer is released in the engine from 0.0.20:",
      points: [
        "LML model import through lutaml-rs — `use <module> from \"<path>.lml\"` — and Selagraph model files (.selm) with profile blocks, regions, documentation comments and @since / @deprecated annotations",
        "the 27-model R5 catalogue published as 33 registry entries in selagraph/selagraph-models: iso-standard, requirement/modspec, relaton, glossarist, pubid, genericode, math/plurimath, units/unitsml, chem, date, era, han, version, diagram, vector, raster, matrix, claricle, font, gml, edoxen, annotation, cham, security, collection, language, namespace and surface, with the selm and primmel profile packages",
        "the model registry and selagraph.lock lockfile: use <module>@<version> resolves through SELAGRAPH_REGISTRY, and every load verifies the sha3-256 checksum",
        "schema import from XSD (including include/import, groups, substitution groups, unions and lists) and JSON Schema (composition, conditionals, tuples, constants and bounds)",
        "materialization through the schema's own mappings to json, yaml, xml and toml; projections to json-schema (draft 2020-12), jsonld, rdf, skos, lml, urn and the value-algebra targets; model.describe and types.available introspection",
        "Extension 6 value algebra — quantities with dimension-aware units and significant figures, temporal values, intervals, versions and formulas",
      ],
      boundary:
        "JSON Schema and XSD import ship today, and 0.0.20 adds the LinkML, SHACL and OWL adapters; further interoperability with those schema ecosystems is tracked in the open issue below.",
    },
    metrics: [
      {
        value: "27",
        label: "models in the R5 catalogue, published as 33 registry entries in selagraph/selagraph-models",
        href: "/models/",
      },
      {
        value: "sha3-256",
        label: "checksum recorded and verified in selagraph.lock for every resolved model",
        href: capability("registry").href,
      },
      {
        value: "2020-12",
        label: "draft of the json-schema projection target",
        href: capability("json-schema").href,
      },
      {
        value: "686 / 686",
        label: "conformance cases pass on main across 16 documents (686 / 686 in released 0.0.22)",
        href: capability("conformance").href,
      },
    ],
    next: [
      {
        label: "Author a model",
        href: "/model-authoring/",
        text: "Declare a semantic type, a metadata vocabulary and a function signature in the language itself.",
      },
      {
        label: "Read the model graph",
        href: "/model-graph/",
        text: "How the text model, LML models and imported models are one graph.",
      },
      {
        label: "Read Core 0: The model graph",
        href: document("core-0"),
        text: "The normative account of the one graph and its projections.",
      },
      {
        label: "The model library (R5)",
        href: "/models/",
        text: "The 27 published models with their root classes, specification links and registry modules.",
      },
      {
        label: "Get started",
        href: "/start/",
        text: "Install the CLI or a runtime and write your first document.",
      },
    ],
    issues: [
      {
        ref: "selagraph/selagraph-rs#149",
        href: "https://github.com/selagraph/selagraph-rs/issues/149",
        text: "Interoperability adapters for LinkML/SHACL/OWL and other exchange ecosystems — released in 0.0.20.",
      },
      {
        ref: "selagraph/selagraph#28",
        href: "https://github.com/selagraph/selagraph/issues/28",
        text: "The standard model library and registry fixtures — released.",
      },
    ],
  },
  {
    id: "security",
    slug: "security",
    route: "/use-cases/security/",
    cardTitle: "Security & provenance",
    title: "Security and provenance",
    kicker: "Use case · security",
    audience: "Security, compliance and records teams",
    lede: "Classify content in the source, protect and mute what must not be shared, sign chain anchors and project a protected, sanitized or full view of the same document — without a second redacted copy.",
    summary:
      "Extension 7 in the engine: classification scoping, protected and muted content, capabilities, signed chain anchors and three materialization views.",
    problem:
      "A shared document carries content at different classification levels, some of it for named recipients only. The usual answer is a second, redacted copy: it forks the source, drifts from it, and leaks through the differences. Provenance is bolted on afterwards as an unsigned note, and nothing in the document says who was allowed to read what.",
    problemPoints: [
      "Redacted copies fork the source and drift from the authoritative document.",
      "Classification is metadata outside the document and cannot be checked by a processor.",
      "There is no verifiable record of who signed what, or of the chain the signature belongs to.",
      "Sanitized and full views are produced by separate tools that can disagree.",
    ],
    example: {
      title: "A classification scope and a confidential clause",
      caption: "A scope and a classified node — from Extension 7, Security, provenance and trust",
      code: `security {
  classification: internal
  levels: [public, internal, confidential, secret]
}

{
type: clause
classification: confidential

The clause is confidential.
}`,
      note: "The effective classification is the highest of the node's own level, its ancestors and the scope default. A child that tries to lower its parent's classification is reported as a diagnostic.",
    },
    today: {
      lead: "Extension 7 is released in the engine from 0.0.20, including the WebAssembly build:",
      points: [
        "classification scoping, effective classification and lowered-level diagnostics (SG-Type-009)",
        "protected content, deterministic encryption and muted content held by address; capabilities and stored addresses",
        "signed and verified chain anchors, and protected merge with both conflict sides (SG-Security-001–007, 009–011)",
        "materialization views — full, protected and sanitized — with holder, capability and key options on selagraph project, materialize and render",
        "the CLI verbs selagraph protect and selagraph verify-chain, with --view, --holder, --capability, --key and --now",
        "Extension 7 protection on WebAssembly — pure-Rust authenticated encryption, capability and view materialization, signed chain anchors and protected merge, with no cryptographic SG-Security-010 stubs",
        "the native build delegates cryptography and the content-addressed store to the native enprot crate (Botan 3 and librnp)",
        "signed content provenance manifests — selagraph provenance create and verify, selagraph project --provenance: source PID and SHA3-256 hash, component and clause hashes, projection hash, generation timestamp, engine version, optional AI-use disclosure, an ML-DSA signature and the NISO TRACE / C2PA compatibility mapping (selagraph/selagraph-rs#151; docs/trust.md)",
      ],
      boundary:
        "The signed provenance manifests aligned with the NISO TRACE Minimum Provenance Payload and C2PA-style credentials are released in the engine from 0.0.20 (selagraph provenance create and verify); a chain anchor is not a C2PA credential and not an eIDAS qualified electronic signature, and manifest timestamps are self-reported. Keys are options, never read from a file, device or network during evaluation.",
    },
    metrics: [
      {
        value: "3",
        label: "materialization views — full, protected and sanitized",
        href: capability("security").href,
      },
      {
        value: "0",
        label: "SG-Security-010 stubs in the WebAssembly build — pure-Rust Extension 7 crypto",
        href: capability("security").href,
      },
      {
        value: "SHA3-256",
        label: "content provenance manifests — source, component and projection hashes, ML-DSA signature, NISO TRACE and C2PA mapping",
        href: "/trust/",
      },
      {
        value: "686 / 686",
        label: "conformance cases pass on main across 16 documents (686 / 686 in released 0.0.22)",
        href: capability("conformance").href,
      },
      {
        value: engine.version,
        label: "engine and CLI released on crates.io",
        href: engine.releaseHref,
      },
    ],
    next: [
      {
        label: "Read Extension 7: Security, provenance and trust",
        href: document("ext-security"),
        text: "Classification, protected content, chain anchors, capabilities, policy and the materialization views.",
      },
      {
        label: "See the security verbs in Tools",
        href: "/tools/#cli",
        text: "selagraph protect and selagraph verify-chain in the CLI inventory.",
      },
      {
        label: "Start with the CLI",
        href: "/start/cli/",
        text: "Install selagraph-cli and protect a document.",
      },
      {
        label: "Trust and provenance",
        href: "/trust/",
        text: "The provenance manifest, its NISO TRACE and C2PA mapping, its limits and the release supply chain.",
      },
    ],
    issues: [
      {
        ref: "selagraph/docs#22",
        href: capability("security").href,
        text: "The security pipeline — released in the engine from 0.0.20.",
      },
      {
        ref: "selagraph/selagraph-rs#151",
        href: "https://github.com/selagraph/selagraph-rs/issues/151",
        text: "Content provenance: signed manifests aligned with NISO TRACE and C2PA-style credentials — closed; released in the engine from 0.0.20.",
      },
    ],
  },
  {
    id: "agents",
    slug: "agents",
    route: "/use-cases/agents/",
    cardTitle: "Agent-ready docs",
    title: "AI agents and governed context",
    kicker: "Use case · AI agents",
    audience: "AI/agent builders, platform teams and documentation owners",
    lede: "Give an agent a typed graph instead of a pile of prose: the MCP server exposes parse, check, evaluate, project and describe over the same engine, so the context it reads is validated and answerable.",
    summary:
      "MCP tools, typed graph exports and assertions over the source — governed context an agent can query and check without guessing.",
    problem:
      "An agent given a Markdown file gets text with no types, no validation and no way to ask what a clause means or whether it is consistent. It invents fields, misses constraints and cannot tell a stale statement from a tested one. The more documents an agent reads, the more the context needs a model, a checker and a stable description of the vocabulary.",
    problemPoints: [
      "Prose context has no schema, so an agent cannot tell a real field from a plausible guess.",
      "The agent cannot validate its own edit or run the document's assertions.",
      "There is no machine-readable description of the vocabulary an agent can fetch.",
      "Untrusted content and credentials are mixed with the context the agent reads.",
    ],
    example: {
      title: "A document an agent can check and query",
      caption: "A typed clause with an assertion — the same engine the MCP server runs",
      code: `~~ Moisture limit
type: iso-standard.section.clause

The mass fraction of moisture shall not exceed 15 %.

assert count(sections[? type ~= "*.clause"]) >= 1`,
      note: "The MCP tool selagraph_check runs parse, static check and evaluation over this text; selagraph_describe returns the class description and JSON Schema an agent needs to edit it.",
    },
    today: {
      lead: "The interactive and agent tools are released in the engine from 0.0.20:",
      points: [
        "selagraph mcp — the Model Context Protocol server over stdio: 0.0.22 ships 25 tools (parse, check, fmt, diff, merge, review, evaluate, materialize, project, render, convert, matrix, round-trip, lock, registry, test, protect, verify-chain, describe, types, import_lml, export_lml, profile_info, profile_validate and evaluator_check), with specification/model/type/diagnostic/profile resources and 6 prompts (24 tools shipped in 0.0.20 and 8 in 0.0.19)",
        "every document tool takes file or text and an optional base directory; results are structured JSON in structuredContent and a text content block, and diagnostics carry the same {file, code, path, slot, value, constraint, message, suggestion, span} shape as the CLI",
        "selagraph repl and selagraph explain for interactive inspection of an expression or slot",
        "typed graph exports: json, jsonld, yaml, xml, json-schema (draft 2020-12) and canonical graph serialization; model.describe and types.available introspection",
        "pure evaluation — the same graph and options give the same output; assertions and static checking run without evaluating the document",
        "the C ABI (selagraph-ffi 0.0.22), the browser wasm build and the runtime packages on PyPI, RubyGems and npm (bound to engine 0.0.21)",
      ],
      boundary:
        "The MCP server is a local stdio process with no network listener and no authentication; it runs with the invoking user's permissions. The MCP server (selagraph/selagraph-rs#160), the canonical LML tools (#166) and the registry tool (#190) ship in 0.0.22. The threat model and hardening are in selagraph/selagraph-rs#152. There is no hosted MCP service.",
    },
    metrics: [
      {
        value: "25",
        label: "MCP tools over stdio in 0.0.22 (24 since 0.0.20; 8 shipped in 0.0.19)",
        href: "/tools/#mcp",
      },
      {
        value: "686 / 686",
        label: "conformance cases the engine passes on main, shared by every runtime (686 / 686 in released 0.0.22)",
        href: capability("conformance").href,
      },
      {
        value: "2020-12",
        label: "JSON Schema draft produced by the json-schema projection",
        href: capability("json-schema").href,
      },
      {
        value: engine.version,
        label: "engine and CLI released on crates.io",
        href: engine.releaseHref,
      },
    ],
    next: [
      {
        label: "MCP setup",
        href: "/tools/#mcp",
        text: "Server command, the tools list, a client configuration example and security notes.",
      },
      {
        label: "Try the playground",
        href: "/playground/",
        text: "Run the engine on a document in the browser and see the graph it produces.",
      },
      {
        label: "Start with the CLI",
        href: "/start/cli/",
        text: "Install selagraph-cli; selagraph mcp starts the same server.",
      },
    ],
    issues: [
      {
        ref: "selagraph/selagraph-rs#148",
        href: "https://github.com/selagraph/selagraph-rs/issues/148",
        text: "Upgrade the MCP server to current enterprise MCP standards with full engine coverage — released in 0.0.20.",
      },
      {
        ref: "selagraph/selagraph-rs#152",
        href: "https://github.com/selagraph/selagraph-rs/issues/152",
        text: "Threat model and hardening for untrusted documents, imports, MCP and LSP — released in 0.0.20.",
      },
    ],
  },
];

export const USE_CASE_MAP = Object.fromEntries(USE_CASES.map((entry) => [entry.id, entry]));

export const useCaseBySlug = (slug) => USE_CASES.find((entry) => entry.slug === slug);

/** The documents and guides every use-case page may link. */
export const USE_CASE_RESOURCES = [
  { label: "The specification series", href: "/specifications/", text: "36 Edition 1.0 documents (revision 2027-01-01): Core 0–II, Extensions 1–12, references R1–R8, guides G1–G11, policy P1 and alignment A1." },
  { label: "The published documents", href: DOCS, text: "The edition-5 series as published at selagraph.org/docs." },
  { label: "The reference corpus", href: EDITION5_REWRITE.href, text: "rice.sel, the 1,444-line edition-5 model fill-in of an ISO standard." },
  { label: "The model library (R5)", href: "/models/", text: "The 27 published models, their root classes and the 33 registry entries of selagraph/selagraph-models." },
  { label: "Compliance kits", href: "/compliance/", text: "The EU Machinery, Battery passport / DPP and CRA proposal kits and their status." },
  { label: "Standards showcase", href: "/showcase/", text: "The standards-alignment analysis, the rice.sel case-study plan and the partner and community proposals." },
  { label: "Benchmarks", href: "/benchmarks/", text: "The reproducible benchmark harness and report pipeline of selagraph-rs." },
  { label: "Trust and provenance", href: "/trust/", text: "Signed content provenance manifests, Extension 7 security and the release supply chain." },
];

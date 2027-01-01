// Canonical LML interchange and Primmel interoperability.
//
// Canonical LML (RS 3001 and RS 3010) is the interchange interface between
// Selagraph, Primmel and other LML tools. The Selagraph side was released in
// 0.0.20 and is in the released 0.0.22 engine (selagraph/selagraph-rs#166,
// #167; selagraph/testsuite#18; selagraph/selagraph-models#6;
// selagraph/docs#64): 23 canonical LML interchange cases in the 686-case
// conformance suite on main and in the 0.0.22 release, 16 documents. This
// module states the architecture, the proof and the open items.
//
// src/pages/lml-interchange.astro renders it; the home page, the standards use
// case, Tools, Compare, Migrate and Learn link to it. The capability is
// recorded as `lml-interchange` in src/data/status.mjs, and
// scripts/site-conformance-check.mjs holds the built page to this data.

import { CONFORMANCE } from "./conformance.mjs";
import { engine } from "./status.mjs";
import { document } from "./specifications.mjs";

export const INTEROP = {
  route: "/lml-interchange/",
  title: "LML interchange",
  kicker: "Interoperability · canonical LML",
  lede: `Canonical LML (RS 3001 and RS 3010) is the interchange interface between Selagraph, Primmel and other LML tools. The Selagraph side is released in ${engine.name} ${engine.version} (PRs selagraph/selagraph-rs#166–#167, selagraph/testsuite#18, selagraph/selagraph-models#6). This page states the architecture, the proof (${CONFORMANCE.passed} of ${CONFORMANCE.cases} conformance cases on main, ${CONFORMANCE.interchangeCases} interchange cases; ${CONFORMANCE.released.passed} of ${CONFORMANCE.released.cases} in the ${CONFORMANCE.released.version} release) and what the issues still track.`,
  description:
    "Canonical LML interchange: the RS 3001 and RS 3010 profile contract, the selm and primmel profile namespaces, how .lml, .selm and Primmel packages exchange, the proof in the 686-case conformance suite on main and in released 0.0.22 (23 interchange cases), and the remaining open items.",

  /** The merged pull requests that landed the Selagraph side of the interchange. */
  merged: [
    {
      ref: "selagraph/selagraph-rs#166",
      href: "https://github.com/selagraph/selagraph-rs/pull/166",
      title: "canonical LML 1.0, profiles, Primmel embedding, evaluator adapter and API surface",
    },
    {
      ref: "selagraph/selagraph-rs#167",
      href: "https://github.com/selagraph/selagraph-rs/pull/167",
      title: "run the canonical LML interchange cases: testsuite submodule bumped to testsuite#18 (508 cases)",
    },
    {
      ref: "selagraph/testsuite#18",
      href: "https://github.com/selagraph/testsuite/pull/18",
      title: "interchange document: 23 canonical LML and profile cases in 7 clause files",
    },
    {
      ref: "selagraph/selagraph-models#6",
      href: "https://github.com/selagraph/selagraph-models/pull/6",
      title: "publish the selm and primmel canonical LML profile model libraries",
    },
    {
      ref: "selagraph/docs#64",
      href: "https://github.com/selagraph/docs/pull/64",
      title: "specify Extension 12 and G6: canonical LML profiles, selm profile and Primmel embedding",
    },
    {
      ref: "selagraph/selagraph-rs#160",
      href: "https://github.com/selagraph/selagraph-rs/pull/160",
      title: "upgrade the MCP server to the current standards with full engine coverage (19 engine tools)",
    },
  ],

  contract: {
    heading: "The interchange contract",
    intro:
      "The contract is a working draft of the LutaML profile specification, tracked in lutaml/docs#27. It builds on the canonical LML core — RS 3001 (LutaML Language) and RS 3010 (LutaML LML declarations) — and its terms are the ones the open program defines:",
    rules: [
      {
        title: "Grammar invariance — no new LML keywords",
        body: "No language-specific keyword, token or production is added to LML. A language profile is a canonical LML model package plus a profile manifest, not a dialect: adding a profile is adding a model, never a parser change.",
      },
      {
        title: "Versioned profiles in reserved namespaces",
        body: "Language-specific constructs are canonical LML classes in a versioned profile under a reserved namespace: primmel in urn:primmel:vocab: and selm in https://www.selagraph.org/ns/selm#. LML-native data constructs remain core LML.",
      },
      {
        title: "Profile manifests and capability declarations",
        body: "A profile package declares a manifest — name, version, namespace, URI, constructs and an optional evaluator identifier. A processor reports in machine-readable form which profile versions it owns and which evaluator identifiers it implements or can delegate to; absence of a declaration is not a claim of support.",
      },
      {
        title: "Lossless foreign-profile preservation",
        body: "A processor that does not own a profile parses, preserves and re-emits all of its data without dropping, renaming, reordering or reinterpreting it — declarations, manifests, instances, attribute states (absent, null and present-empty), references and namespace bindings.",
      },
      {
        title: "Deterministic canonical form and fixed-point round trip",
        body: "Canonical rendering is deterministic and idempotent: C(C(d)) = C(d). Loading the canonical form preserves the document semantics, load(C(d)) ≡ load(d), for every profile, known or unknown; foreign profile data is canonicalized by the core LML rules only.",
      },
      {
        title: "Delegation or refusal, never implicit execution",
        body: "Semantics belong to the evaluator named in the profile manifest. A processor either delegates execution when explicitly enabled, or refuses it with a structured diagnostic naming the profile, version, namespace, URI and evaluator; parsing, preservation and canonicalization continue to work.",
      },
    ],
  },

  profiles: {
    heading: "Profiles and namespaces",
    intro:
      "Core canonical LML needs no profile: classes, enums, data types, attributes, instances, collections, namespaces, mappings, string formats, require and include are RS 3001 and RS 3010 constructs. A language profile adds only the constructs its language owns, in a reserved namespace fixed by the contract:",
    reserved: [
      {
        profile: "Primmel",
        prefix: "primmel",
        namespace: "urn:primmel:vocab:",
        carries:
          "Executable smart-standards constructs: subjects, requirements and limits (OCL), conformance tests, verdicts, evidence, processes and state machines, forms and passports.",
      },
      {
        profile: "Selagraph",
        prefix: "selm",
        namespace: "https://www.selagraph.org/ns/selm#",
        carries:
          "Selagraph document and model-graph constructs: typed nodes and slots, regions, profiles, types, templates and views, rules and assertions, surfaces, projections, security and evaluation metadata.",
      },
    ],
    note: "A reserved prefix is bound to its reserved URI and to no other; a profile that is not listed uses a namespace it owns. The profile model libraries are published in selagraph/selagraph-models (registry/selm/1.0/ and registry/primmel/1.0/), and the reserved namespaces are implemented in the engine from 0.0.20.",
  },

  exchange: {
    heading: "How the packages exchange",
    intro:
      "Three carriers meet at canonical LML. Each ecosystem keeps its own authoring surface if it has one; what crosses the boundary is canonical LML.",
    carriers: [
      {
        name: ".lml",
        what: "Canonical LML documents: core model or profile model packages and documents that use only RS 3001 and RS 3010 constructs, with a profile requirement and a namespace binding when they use a profile.",
      },
      {
        name: ".selm",
        what: "The Selagraph authoring surface: LML plus Selagraph extension declarations (profile blocks, regions, documentation and annotations), parsed by the engine since 0.0.19. From 0.0.20 the Selagraph profile compiles a .selm model to canonical LML and round-trips it without semantic loss (selagraph/selagraph-rs#166).",
      },
      {
        name: "Primmel package",
        what: "A canonical LML package in the primmel profile: the profile model package with its manifest, published in selagraph/selagraph-models (registry/primmel/1.0/) and consumed like any other LML model library; Selagraph embeds it from 0.0.20.",
      },
    ],
    steps: [
      {
        title: "Publish the profile package",
        body: "Each profile owner publishes a canonical LML profile model package and its manifest: name, version, namespace, URI, the construct list and, where execution exists, the evaluator identifier.",
      },
      {
        title: "Declare the requirement and namespace",
        body: "A profile document states the profile name and version it requires and binds the reserved prefix to the reserved URI, using only core LML declarations.",
      },
      {
        title: "Import like any other model",
        body: "Selagraph loads the Primmel package through the normal LML model import and the model registry and lockfile. Profile classes appear in types.available and model.describe, and documents can fill and reference Primmel typed nodes — no bespoke parser.",
      },
      {
        title: "Preserve Primmel-only constructs",
        body: "Constructs Selagraph does not execute are kept as typed graph data with their source provenance: declarations, instances, attribute states, references and namespace bindings survive a parse and re-emit unchanged.",
      },
      {
        title: "Delegate execution explicitly",
        body: "Where a document asks for Primmel checks or evaluation, Selagraph delegates to the external Primmel evaluator over the versioned selagraph-evaluator/1 protocol (selagraph evaluator check|coverage|verdict|evaluate), released in 0.0.20. Where the evaluator is absent or unavailable, Selagraph preserves the data, reports the explicit degraded diagnostic SG-Evaluator-001 and returns no verdict.",
      },
      {
        title: "Export canonically",
        body: "Export writes the document's graph as deterministic canonical LML. Load, dump and load again is a fixed point for core LML and for every profile, including profiles the processor does not own.",
      },
    ],
    sketch: {
      label:
        "The profile-document shape — released in 0.0.20 (selagraph/selagraph-rs#166)",
      language: "lml",
      code: `require "primmel/1.0"

namespace PrimmelNamespace {
  uri "urn:primmel:vocab:"
  prefix "primmel"
}

// The profile model package, its manifest and instances of the primmel
// profile's classes follow, using only core LML constructs.`,
    },
  },

  today: {
    heading: "What Selagraph provides today",
    lead: `In ${engine.name} ${engine.version}, released, the canonical LML interchange is part of the engine: canonical LML 1.0 import and export, the selm and primmel profiles, Primmel embedding and the evaluator adapter (selagraph/selagraph-rs#166–#167, selagraph/testsuite#18).`,
    points: [
      "Canonical LML 1.0 import, validation, construct coverage and export through lutaml-rs — selagraph import and selagraph export, the LML interchange API and the selagraph_import_lml / selagraph_export_lml C ABI and wasm entry points — with the deterministic canonical form and fixed-point verification; project --target lml keeps its legacy-compatible instance-text form.",
      "The Selagraph profile selm (https://www.selagraph.org/ns/selm#) and the Primmel profile primmel (urn:primmel:vocab:) — canonical LML Profile manifests, require \"<profile>/<version>\" and namespace declarations, capability negotiation, lossless foreign-profile preservation and the lossless .selm round trip.",
      "The Primmel profile model embedded as an external canonical LML model library (use primmel, vocabulary, model.describe); Primmel constructs are preserved and delegated (SG-Profile-004) through the external evaluator adapter (selagraph evaluator check|coverage|verdict|evaluate, the selagraph-evaluator/1 protocol, degraded SG-Evaluator-001, no fabricated verdict), never reimplemented.",
      "Published: the selm and primmel profile model packages and canonical LML manifests in selagraph/selagraph-models (registry/selm/1.0/, registry/primmel/1.0/, selagraph-models#6).",
      "Proven: 23 canonical LML interchange cases in 7 clause files of the 686-case conformance suite on main and in the 0.0.22 release across 16 documents (selagraph/testsuite#18) — core LML, the canonical form and fixed point, the selm and primmel profiles, the mixed-profile capabilities, unknown-profile refusal and the profile manifest diagnostics SG-Profile-001, SG-Profile-002 and SG-Profile-003.",
      "In 0.0.19: LML model import through lutaml-rs, Selagraph model files (.selm) with the typed model extension (profile blocks, region blocks, documentation comments, annotations), the lml projection target, the model registry and selagraph.lock, selagraph fmt and selagraph round-trip, and the introspection surface (types.available, modules.loaded, model.describe).",
    ],
    boundary:
      "What remains open is on the Primmel side and in the shared contract evidence: the Primmel-side migration to canonical LML, the cross-language round-trip fixtures and the contract's executable evidence across implementations, tracked in the open issues below. The Selagraph side of the interchange ships in 0.0.20 and in the 0.0.22 release, which pins the 686-case suite.",
  },

  execution: {
    heading: "Native execution and delegated semantics",
    intro:
      "The split is a capability boundary, not a fork: each side owns what it already does well, and the profile contract is what lets the other side carry it.",
    sides: [
      {
        id: "selagraph",
        label: "Selagraph owns natively",
        points: [
          "document and model-graph authoring, prose and the text model",
          "localization, templates and views",
          "evaluation, rules and assertions over the document's own graph",
          "projections and flattening to every output form",
          "the agent, CLI, C ABI, wasm and runtime surfaces",
        ],
      },
      {
        id: "primmel",
        label: "Primmel owns; Selagraph delegates",
        points: [
          "executable standard semantics: subjects, requirements and limits (OCL), conformance tests, verdicts, evidence, processes and state machines, forms and passports",
          "Primmel checks and evaluation through the optional evaluator adapter — a CLI and/or MCP/FFI adapter returning structured diagnostics and results with provenance",
        ],
      },
    ],
    rules: [
      "Selagraph embeds Primmel models as canonical LML external model libraries and never reimplements Primmel semantics; on main a preserved Primmel construct is reported as delegated (SG-Profile-004).",
      "When the declared evaluator is absent, unavailable or not enabled, Selagraph preserves the Primmel data, reports the explicit degraded diagnostic SG-Evaluator-001 and returns no verdict — it never fabricates one.",
      "Delegation is explicit: no hidden semantic duplication and no implicit execution of a foreign profile; a foreign profile requirement is preserved losslessly and its semantics refused (SG-Profile-003).",
    ],
  },

  conformance: {
    heading: "Conformance proof",
    proved: {
      label: "Proved on main and in the 0.0.22 release",
      body: "The R8 conformance suite passes 686 of 686 cases across the 16 documents of the manifest on main, in the five cumulative classes (reader 25, evaluator 54, validator 131, projector 197 and engine 686), with the 21 syntax-v2 samples, the clause/SHALL traceability lock and coverage report, and the per-runtime conformance matrix. It includes the 23 canonical LML interchange cases in 7 clause files — core LML, the canonical form and fixed point, the selm and primmel profiles, the mixed-profile capabilities, unknown-profile refusal and the profile manifests (SG-Profile-001, SG-Profile-002, SG-Profile-003). The released 0.0.22 engine passes the same 686-case suite it pins (16 documents, in the classes reader 25, evaluator 54, validator 131, projector 197 and engine 686).",
    },
    planned: {
      label: "Remaining open items",
      points: [
        "cross-language round-trip fixtures shared with Primmel, pinned to the same canonical form (primmel/primmel-ts#327)",
        "the Primmel-side migration to canonical LML: the specification, the PARG grammar and parser, the primmel profile package publication, the expression structures, and the corpus and documentation (primmel/spec#107, primmel/primmel-ts#324–#326, primmel/primmel-smart-docs#19, primmel/editor#97)",
        "the contract's own executable evidence across implementations: parser, serializer, unknown-profile preservation and profile validation (lutaml/lutaml#2111, lutaml/lutaml-rs#205)",
      ],
    },
    gaps:
      "The Selagraph-side interchange ships in 0.0.20 and in the 0.0.22 release: 23 interchange cases in the 686-case suite on main and in the 0.0.22 release, and the selm and primmel profile model libraries published in selagraph/selagraph-models. What remains open is the Primmel-side migration and the cross-implementation contract evidence (primmel/primmel-ts#327, lutaml/lutaml#2111, lutaml/lutaml-rs#205).",
  },

  program: {
    heading: "The interchange program",
    lead:
      "The Selagraph side of the canonical LML interchange programme is released in 0.0.20 (see the merged pull requests above); the remaining open items are listed here, each with the issue that tracks it. The umbrellas are selagraph/selagraph#38 for Selagraph and primmel/spec#108 for Primmel.",
    groups: [
      {
        id: "selagraph",
        label: "Selagraph",
        summary:
          "The engine, specification, conformance suite and model registry work for full canonical LML support and the Selagraph profile — released in 0.0.20 (PRs selagraph/selagraph-rs#166–#167, testsuite#18, selagraph-models#6, docs#64).",
        umbrella: {
          ref: "selagraph/selagraph#38",
          href: "https://github.com/selagraph/selagraph/issues/38",
          title: "Canonical LML interchange program: Selagraph and Primmel (umbrella, closed)",
        },
        items: [
          {
            ref: "selagraph/selagraph-rs#161",
            href: "https://github.com/selagraph/selagraph-rs/issues/161",
            title: "Merged in #166 — full canonical LML 1.0 support in the engine: parse, import, materialize and canonical export",
          },
          {
            ref: "selagraph/selagraph-rs#162",
            href: "https://github.com/selagraph/selagraph-rs/issues/162",
            title: "Merged in #166 — the Selagraph canonical LML profile (.selm lossless LML round trip)",
          },
          {
            ref: "selagraph/selagraph-rs#163",
            href: "https://github.com/selagraph/selagraph-rs/issues/163",
            title: "Merged in #166 — Primmel models as canonical LML external model libraries (profile import, registry and preservation)",
          },
          {
            ref: "selagraph/selagraph-rs#164",
            href: "https://github.com/selagraph/selagraph-rs/issues/164",
            title: "Merged in #166 — Primmel semantic evaluator adapter and capability negotiation without reimplementing Primmel semantics",
          },
          {
            ref: "selagraph/selagraph-rs#165",
            href: "https://github.com/selagraph/selagraph-rs/issues/165",
            title: "Merged in #166 — canonical LML/profile interchange through CLI, C ABI, wasm and MCP; runtime parity",
          },
          {
            ref: "selagraph/docs#63",
            href: "https://github.com/selagraph/docs/issues/63",
            title: "Merged in docs#64 — Extended specification: canonical LML support, the Selagraph profile and Primmel model embedding",
          },
          {
            ref: "selagraph/testsuite#17",
            href: "https://github.com/selagraph/testsuite/issues/17",
            title: "Merged in testsuite#18 — canonical LML conformance and cross-profile interchange test suite (23 cases in 7 clause files)",
          },
          {
            ref: "selagraph/selagraph-models#5",
            href: "https://github.com/selagraph/selagraph-models/issues/5",
            title: "Merged in selagraph-models#6 — publish the selm and primmel LML profile model libraries in the canonical LML registry",
          },
        ],
      },
      {
        id: "primmel",
        label: "Primmel",
        summary:
          "Primmel becomes a canonical LML profile and keeps ownership of executable smart-standards semantics — open on the Primmel side (the canonical LML profile model is published in selagraph/selagraph-models and embedded by Selagraph from 0.0.20).",
        umbrella: {
          ref: "primmel/spec#108",
          href: "https://github.com/primmel/spec/issues/108",
          title: "Canonical LML interchange program: Primmel and Selagraph (umbrella)",
        },
        items: [
          {
            ref: "primmel/spec#107",
            href: "https://github.com/primmel/spec/issues/107",
            title: "Primmel as a canonical LML profile: rewrite the language specification and PARG contract around canonical LML interchange",
          },
          {
            ref: "primmel/primmel-ts#324",
            href: "https://github.com/primmel/primmel-ts/issues/324",
            title: "Update the Primmel PARG grammar, parser and serializer to canonical LML interchange",
          },
          {
            ref: "primmel/primmel-ts#325",
            href: "https://github.com/primmel/primmel-ts/issues/325",
            title: "Publish the canonical LML primmel profile model package and capability manifest",
          },
          {
            ref: "primmel/primmel-ts#326",
            href: "https://github.com/primmel/primmel-ts/issues/326",
            title: "Represent Primmel expressions, limits, checks, calculations and quantities as canonical LML profile structures",
          },
          {
            ref: "primmel/primmel-ts#327",
            href: "https://github.com/primmel/primmel-ts/issues/327",
            title: "Migrate the Primmel corpus, conformance fixtures and tooling to canonical LML; add foreign-profile round-trip fixtures",
          },
          {
            ref: "primmel/primmel-smart-docs#19",
            href: "https://github.com/primmel/primmel-smart-docs/issues/19",
            title: "Update Primmel documentation volumes, migration guide and Selagraph interop guide for canonical LML",
          },
          {
            ref: "primmel/editor#97",
            href: "https://github.com/primmel/editor/issues/97",
            title: "Update Primmel Studio/editor, LSP and formatter for canonical LML and profile constructs",
          },
        ],
      },
      {
        id: "lutaml",
        label: "LutaML contract and libraries",
        summary:
          "The contract and the LML implementations both ecosystems depend on — open (the Selagraph engine consumes lutaml-rs through the merged interchange implementation).",
        umbrella: {
          ref: "lutaml/docs#27",
          href: "https://github.com/lutaml/docs/issues/27",
          title: "Specify the canonical LML profile and interchange contract for language profiles",
        },
        items: [
          {
            ref: "lutaml/lutaml#2111",
            href: "https://github.com/lutaml/lutaml/issues/2111",
            title: "Implement and certify LML profile interchange: conformance fixtures, unknown-profile preservation and profile validation",
          },
          {
            ref: "lutaml/lutaml-rs#205",
            href: "https://github.com/lutaml/lutaml-rs/issues/205",
            title: "Full canonical LML 1.0 Rust parity with lossless profile interchange and canonical serializer",
          },
        ],
      },
    ],
  },

  references: [
    {
      label: "The LutaML language works",
      href: "https://www.lutaml.org/docs/",
      text: "RS 3001 LutaML Language and RS 3010 LutaML LML declarations, the canonical LML core.",
    },
    {
      label: "Extension 12: Canonical LML profiles and interchange",
      href: document("ext-interchange"),
      text: "The normative specification of the canonical LML profile model, the selm profile and the Primmel external model library.",
    },
    {
      label: "G6: Canonical LML interchange and Primmel interoperability",
      href: document("g6"),
      text: "The worked path through Extension 12: profiles, preservation, export and the .selm round trip.",
    },
    {
      label: "Extension 1: Model import and vocabulary",
      href: document("ext-model"),
      text: "How a Selagraph document imports an LML or .selm model and fills it.",
    },
    {
      label: "G3: Authoring a model in LML",
      href: document("g3"),
      text: "Declaring a model, adding the document profile and checking a document against it.",
    },
    {
      label: "Authoring a model",
      href: "/model-authoring/",
      text: "The site page on declaring a vocabulary in the language.",
    },
    {
      label: "Tools",
      href: "/tools/",
      text: "The tool surface: what 0.0.22 ships, including the interchange surface.",
    },
    {
      label: "Status",
      href: "/status/",
      text: "The full inventory of what is released and what is in progress.",
    },
  ],
};

/** Every tracked issue on the page, flat, for the conformance check. */
export const INTEROP_ISSUES = INTEROP.program.groups.flatMap((group) => [
  ...(group.umbrella ? [group.umbrella] : []),
  ...group.items,
]);

/** The merged pull requests that landed the Selagraph side, flat. */
export const INTEROP_MERGED = INTEROP.merged;

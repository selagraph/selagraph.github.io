// Canonical LML interchange and Primmel interoperability.
//
// Canonical LML (RS 3001 and RS 3010) is the interchange interface between
// Selagraph, Primmel and other LML tools. The contract, the reserved profile
// namespaces and the exchange of .lml, .selm and Primmel packages are an open
// program, in progress; this module states the architecture and separates what
// engine 0.0.19 ships from what the issues still track.
//
// src/pages/lml-interchange.astro renders it; the home page, the standards use
// case, Tools, Compare, Migrate and Learn link to it. The capability is
// recorded as `lml-interchange` in src/data/status.mjs, and
// scripts/site-conformance-check.mjs holds the built page to this data.

import { engine } from "./status.mjs";
import { document } from "./specifications.mjs";

export const INTEROP = {
  route: "/lml-interchange/",
  title: "LML interchange",
  kicker: "Interoperability · canonical LML",
  lede: `Canonical LML (RS 3001 and RS 3010) is the interchange interface between Selagraph, Primmel and other LML tools. The profile contract, the reserved namespaces and the exchange of .lml, .selm and Primmel packages are an open program (in progress): this page states the architecture and separates what ${engine.name} ${engine.version} ships today from what the issues still track.`,
  description:
    "Canonical LML interchange: the RS 3001 and RS 3010 profile contract, the selm and primmel profile namespaces, how .lml, .selm and Primmel packages exchange, what selagraph 0.0.19 ships, and the open interchange program.",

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
    note: "A reserved prefix is bound to its reserved URI and to no other; a profile that is not listed uses a namespace it owns. The table is fixed by the contract draft (lutaml/docs#27) and is not yet part of a release.",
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
        what: "The Selagraph authoring surface today: LML plus Selagraph extension declarations (profile blocks, regions, documentation and annotations), parsed by the engine from 0.0.19. The program defines the Selagraph profile as canonical LML so a .selm model compiles to canonical LML and round-trips without semantic loss.",
      },
      {
        name: "Primmel package",
        what: "A canonical LML package in the primmel profile: a profile model package with its manifest, published as a versioned artifact and consumed like any other LML model library.",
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
        body: "Where a document asks for Primmel checks or evaluation, Selagraph calls the Primmel evaluator through the evaluator adapter when delegation is configured. When the evaluator is absent or not enabled, Selagraph preserves the data, reports a structured diagnostic and returns no verdict.",
      },
      {
        title: "Export canonically",
        body: "Export writes the document's graph as deterministic canonical LML. Load, dump and load again is a fixed point for core LML and for every profile, including profiles the processor does not own.",
      },
    ],
    sketch: {
      label:
        "Program sketch — the profile-document shape under the contract draft (in progress, not part of 0.0.19)",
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
    lead: `In ${engine.name} ${engine.version}, shipped today, the LML foundation is in place; the canonical interchange profile itself is in progress.`,
    points: [
      "LML model import through lutaml-rs: a use declaration naming a .lml file loads an LML model schema; classes become types, attributes become slots, superclass chains resolve and namespaces come from the compiled model.",
      "Selagraph model files (.selm) parse the model extension — profile blocks (projection, role, content models, fn, template, view, assert, surface, config, meta, shorthand), region blocks, documentation comments and @since/@deprecated annotations — with source spans and the extension diagnostics SG-Model-004 and SG-Model-005.",
      "The lml projection target serializes a document's graph as LML, and LML is a data-file format for typed data blocks; materialization uses the model's own mappings (json, yaml, xml, toml).",
      "The model registry and selagraph.lock pin model imports by version and sha3-256 checksum; selagraph fmt and selagraph round-trip give the canonical form and the loss report for Selagraph documents.",
      "Introspection reports the vocabulary: types.available, modules.loaded and model.describe for a type, with the json-schema projection and machine-readable model descriptions.",
    ],
    boundary:
      "What does not ship in selagraph 0.0.19: complete canonical LML 1.0 import and export, a lossless Selagraph (selm) profile round trip, profile manifests and capability negotiation, Primmel model embedding, the evaluator adapter and interchange conformance fixtures. These are the open program below.",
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
      "Selagraph embeds Primmel models as canonical LML external model libraries and never reimplements Primmel semantics.",
      "When the declared evaluator is absent, unavailable or not enabled, Selagraph preserves the Primmel data, reports a structured diagnostic and returns no verdict — it never fabricates one.",
      "Delegation is explicit: no hidden semantic duplication and no implicit execution of a foreign profile.",
    ],
  },

  conformance: {
    heading: "Conformance proof",
    proved: {
      label: "Proved today",
      body: "The R8 conformance suite passes 485 of 485 cases across the 15 edition-5 documents and the 21 syntax-v2 samples, in the five cumulative classes (reader, evaluator, validator, projector and engine). Those cases cover the Selagraph language and the shipped LML model import; they do not include canonical LML interchange or profile fixtures.",
    },
    planned: {
      label: "Added by the program (in progress)",
      points: [
        "canonical LML fixtures from the LML conformance corpus: core LML constructs, selm/selagraph profile documents, primmel profile documents, mixed-profile documents, unknown-profile preservation, malformed or mismatched manifests, and the canonical-form fixed point (selagraph/testsuite#17)",
        "cross-language round-trip fixtures shared with Primmel, pinned to the same canonical form, and a conformance class the runtimes and CI run (selagraph/testsuite#17)",
        "the contract's own executable evidence: parser, serializer, unknown-profile preservation and profile validation across implementations (lutaml/lutaml#2111, lutaml/lutaml-rs#205)",
      ],
    },
    gaps:
      "No canonical LML interchange fixture is in the 485-case suite yet, and no Selagraph or Primmel profile conformance claim is recorded. The conformance work is tracked open in selagraph/testsuite#17, primmel/primmel-ts#327 and lutaml/lutaml#2111.",
  },

  program: {
    heading: "The interchange program (in progress)",
    lead:
      "The canonical LML interchange program is open. Nothing in this section is part of selagraph 0.0.19; each item links the issue that tracks it. The umbrellas are selagraph/selagraph#38 for Selagraph and primmel/spec#108 for Primmel.",
    groups: [
      {
        id: "selagraph",
        label: "Selagraph",
        summary:
          "The engine, specification, conformance suite and model registry work for full canonical LML support and the Selagraph profile.",
        umbrella: {
          ref: "selagraph/selagraph#38",
          href: "https://github.com/selagraph/selagraph/issues/38",
          title: "Canonical LML interchange program: Selagraph and Primmel (umbrella)",
        },
        items: [
          {
            ref: "selagraph/selagraph-rs#161",
            href: "https://github.com/selagraph/selagraph-rs/issues/161",
            title: "Full canonical LML 1.0 support in the engine: parse, import, materialize and canonical export",
          },
          {
            ref: "selagraph/selagraph-rs#162",
            href: "https://github.com/selagraph/selagraph-rs/issues/162",
            title: "Define and implement the Selagraph canonical LML profile (.selm lossless LML round trip)",
          },
          {
            ref: "selagraph/selagraph-rs#163",
            href: "https://github.com/selagraph/selagraph-rs/issues/163",
            title: "Embed Primmel models as canonical LML external model libraries (Primmel profile import, registry and preservation)",
          },
          {
            ref: "selagraph/selagraph-rs#164",
            href: "https://github.com/selagraph/selagraph-rs/issues/164",
            title: "Primmel semantic evaluator adapter and capability negotiation without reimplementing Primmel semantics",
          },
          {
            ref: "selagraph/selagraph-rs#165",
            href: "https://github.com/selagraph/selagraph-rs/issues/165",
            title: "Expose canonical LML/profile interchange through CLI, C ABI, wasm and MCP; runtime parity",
          },
          {
            ref: "selagraph/docs#63",
            href: "https://github.com/selagraph/docs/issues/63",
            title: "Specify full canonical LML support, the Selagraph profile and Primmel model embedding in the Selagraph specification",
          },
          {
            ref: "selagraph/testsuite#17",
            href: "https://github.com/selagraph/testsuite/issues/17",
            title: "Canonical LML conformance and cross-profile interchange test suite",
          },
          {
            ref: "selagraph/selagraph-models#5",
            href: "https://github.com/selagraph/selagraph-models/issues/5",
            title: "Publish Selagraph and Primmel LML profile model libraries in the canonical LML registry",
          },
        ],
      },
      {
        id: "primmel",
        label: "Primmel",
        summary:
          "Primmel becomes a canonical LML profile and keeps ownership of executable smart-standards semantics.",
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
          "The contract and the LML implementations both ecosystems depend on.",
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
      text: "The shipped tool surface and the LML and profile surface in progress.",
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

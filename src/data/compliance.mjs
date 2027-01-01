// The 2027 compliance kits: proposal artifacts in selagraph/selagraph that map
// three EU obligations onto Selagraph models, assertions and projections.
//
// They are proposals and runnable artifacts for owner review (selagraph/selagraph
// PR #40, issue #33) — not legal advice, not registry models and not part of
// the 527-case conformance suite. This module states what each kit contains,
// what runs today and what is proposed; src/pages/compliance.astro renders it.

export const COMPLIANCE = {
  route: "/compliance/",
  title: "Compliance kits",
  kicker: "2027 programme · compliance kits",
  description:
    "The 2027 compliance kits: EU Machinery Regulation 2023/1230 digital instructions, the Battery passport / Digital Product Passport (Regulation 2023/1542 Annex XIII) and CRA Annex II user information mapped onto Selagraph models, assertions and projections — proposal artifacts and their honest status.",
  lede:
    "Three EU obligations with 2027 deadlines, mapped onto Selagraph models, assertions, projections and proposed conformance cases: EU Machinery digital instructions, the Battery passport / Digital Product Passport, and Cyber Resilience Act user information. They are proposal artifacts for owner review — not legal advice, not registry models and not yet part of the conformance suite.",

  repository: "https://github.com/selagraph/selagraph",
  baseHref: "https://github.com/selagraph/selagraph/tree/main/compliance-kits",
  readmeHref: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/README.md",
  roadmapHref: "https://github.com/selagraph/selagraph/blob/main/ROADMAP-2027.md",

  kits: [
    {
      id: "machinery",
      name: "EU Machinery — digital instructions",
      instrument: "Regulation (EU) 2023/1230",
      clause: "Art. 10(7)–(8), Annex III point 1.7.4, Annex IV Part A",
      deadline: "20 January 2027",
      module: "machinery",
      namespace: "https://www.selagraph.org/ns/machinery#",
      rootClasses: ["InstructionSet", "InstructionItem", "TechnicalDocumentation"],
      summary:
        "A digital instruction set: the 20 Annex III 1.7.4.2 content items behind an ItemCode enum, the Art. 10(7)–(8) fields, a technical-documentation block and assertions. The model declares html, pdf, json and jsonld projections.",
      proposedCases: 12,
      dirHref:
        "https://github.com/selagraph/selagraph/tree/main/compliance-kits/machinery-2023-1230",
      links: [
        {
          label: "machinery-2023-1230/README.md",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/machinery-2023-1230/README.md",
        },
        {
          label: "model.selm",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/machinery-2023-1230/model.selm",
        },
        {
          label: "example.sel",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/machinery-2023-1230/example.sel",
        },
        {
          label: "assertions.md",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/machinery-2023-1230/assertions.md",
        },
        {
          label: "checklist.md",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/machinery-2023-1230/checklist.md",
        },
        {
          label: "cases.proposed.yaml",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/machinery-2023-1230/cases.proposed.yaml",
        },
      ],
    },
    {
      id: "battery",
      name: "Battery passport / DPP",
      instrument: "Regulation (EU) 2023/1542",
      clause: "Annex XIII; Art. 13, 14, 77, 78; Annex VI",
      deadline: "18 February 2027 (first mandatory DPP)",
      module: "dpp",
      namespace: "https://www.selagraph.org/ns/dpp#",
      rootClasses: ["BatteryPassport", "BatteryModelData", "DismantlingInformation", "IndividualBatteryData"],
      summary:
        "A battery passport: Annex XIII point 1 data slots, point 2 dismantling information and point 4 individual data, with BatteryCategory, AccessLevel and BatteryStatus enums, access tiers and assertions. The deepest of the three models and the first mandatory DPP.",
      proposedCases: 9,
      dirHref:
        "https://github.com/selagraph/selagraph/tree/main/compliance-kits/battery-passport-2023-1542",
      links: [
        {
          label: "battery-passport-2023-1542/README.md",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/battery-passport-2023-1542/README.md",
        },
        {
          label: "model.selm",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/battery-passport-2023-1542/model.selm",
        },
        {
          label: "example.sel",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/battery-passport-2023-1542/example.sel",
        },
        {
          label: "assertions.md",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/battery-passport-2023-1542/assertions.md",
        },
        {
          label: "checklist.md",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/battery-passport-2023-1542/checklist.md",
        },
        {
          label: "cases.proposed.yaml",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/battery-passport-2023-1542/cases.proposed.yaml",
        },
      ],
    },
    {
      id: "cra",
      name: "CRA — user information",
      instrument: "Regulation (EU) 2024/2847",
      clause: "Annex II; Art. 13",
      deadline: "11 December 2027 (vulnerability reporting from 11 September 2026)",
      module: "cra",
      namespace: "https://www.selagraph.org/ns/cra#",
      rootClasses: ["UserInformation", "Instruction", "InstructionTopic"],
      summary:
        "Annex II user information: the six instruction topics behind an InstructionTopic enum, the Art. 13 fields and assertions. The kit covers Annex II user information only — not Annex I essential requirements, Annex VII technical documentation or the vulnerability-reporting duties.",
      proposedCases: 8,
      dirHref:
        "https://github.com/selagraph/selagraph/tree/main/compliance-kits/cra-2024-2847",
      links: [
        {
          label: "cra-2024-2847/README.md",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/cra-2024-2847/README.md",
        },
        {
          label: "model.selm",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/cra-2024-2847/model.selm",
        },
        {
          label: "example.sel",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/cra-2024-2847/example.sel",
        },
        {
          label: "assertions.md",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/cra-2024-2847/assertions.md",
        },
        {
          label: "checklist.md",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/cra-2024-2847/checklist.md",
        },
        {
          label: "cases.proposed.yaml",
          href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/cra-2024-2847/cases.proposed.yaml",
        },
      ],
    },
  ],

  /** The proposed R8 conformance cases of the three kits, none in the suite yet. */
  proposedCases: 29,

  /** The files every kit carries. */
  anatomy: [
    { file: "model.selm", what: "The kit's canonical LML model: namespace, classes, slots, cardinalities, enums and a profile block declaring the html, pdf, json and jsonld projections." },
    { file: "example.sel", what: "A working fill-in of the model with document assertions, importing the model by path (use <kit> from \"model.selm\")." },
    { file: "obligations.sel", what: "The executable obligations as primmel.* profile instances (requirement, limit, conformance-test): preserved and delegated (SG-Profile-004), never reimplemented." },
    { file: "assertions.md", what: "The assertion catalogue: model constraints and document assertions, each mapped to a regulatory requirement, expected diagnostic and proposed case." },
    { file: "checklist.md", what: "Requirement → regulation clause → model element or assertion → projection target → proposed case → status." },
    { file: "projections.md", what: "Projection templates and the per-target status; the templates/ directory holds mapping templates marked template-only." },
    { file: "cases.proposed.yaml", what: "Proposed R8 conformance cases in the suite's case format — not yet in selagraph/testsuite." },
    { file: "README.md", what: "The kit overview, status boundaries, owner decisions and the cross-repo changes needed." },
  ],

  shared: [
    {
      label: "shared/architecture.md",
      href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/shared/architecture.md",
      what: "Kit anatomy, the model / assertion / Primmel / projection split and the merged-capability ledger.",
    },
    {
      label: "shared/provenance.md",
      href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/shared/provenance.md",
      what: "The Extension 7 security and provenance overlay: classification, protected content and chain anchors.",
    },
    {
      label: "shared/validation-plan.md",
      href: "https://github.com/selagraph/selagraph/blob/main/compliance-kits/shared/validation-plan.md",
      what: "The conformance and validation case plan: the proposed compliance suite document, clause naming and gate checks.",
    },
  ],

  /** What holds today and what is still a proposal or a pending cross-repo change. */
  status: [
    {
      label: "Kit models in the registry",
      state: "proposed",
      detail: "machinery, dpp and cra are not in the standard model registry; the kits import model.selm by path. Tracked in selagraph/selagraph-models#11.",
    },
    {
      label: "Proposed conformance cases",
      state: "proposed",
      detail: `The ${29} proposed cases (12 Machinery, 9 Battery passport, 8 CRA) are cases.proposed.yaml files, not part of the 527-case suite. Tracked in selagraph/testsuite#22.`,
    },
    {
      label: "Model fill-in validation and HTML/PDF/JSON-LD/JSON projections",
      state: "runs today",
      detail: "The kit examples check clean and project through the model's own projections on the released engine; the artifacts were exercised on engine 0.0.19 and have not been re-run in CI on 0.0.21.",
    },
    {
      label: "Primmel obligations",
      state: "profile-preserved",
      detail: "obligations.sel fills primmel.* classes; Selagraph preserves the data and delegates the semantics (SG-Profile-004). Without an evaluator adapter the outcome is degraded (SG-Evaluator-001) and no verdict is fabricated.",
    },
    {
      label: "iiRDS/H, AAS, DPP payload and standards-XML projections",
      state: "template only",
      detail: "The kit mapping templates (templates/) are not yet wired. The engine ships interoperability adapters for iiRDS 1.3/H, AAS JSON, NISO STS, JATS, DITA, S1000D, LinkML, SHACL, OWL and XLIFF 2.2 since 0.0.20 (selagraph/selagraph-rs#149); the DPP payload remains a proposal.",
    },
    {
      label: "Signed provenance manifests",
      state: "released",
      detail: "The kits predate the provenance feature. Since 0.0.20 the engine emits and verifies signed content provenance manifests (selagraph provenance create|verify, selagraph/selagraph-rs#151); Extension 7 chain anchors also work today. The kit checklists were written against 0.0.19 and still mark provenance as not implemented.",
    },
    {
      label: "Design partners and case studies",
      state: "not started",
      detail: "No partner has been identified or contacted and no case study exists; execution is tracked in selagraph/selagraph#42 and the engagement plan in selagraph/selagraph#36.",
    },
  ],

  /** The honest boundary of what the kits are. */
  boundaries: [
    "A technical mapping aid, not legal advice and not a conformity assessment: the regulation text in force governs, and every clause reference must be verified against the text before reliance.",
    "No external filing, liaison, public claim or external action; any external use is owner-approved (selagraph/selagraph#42).",
    "The kits are proposal artifacts in selagraph/selagraph/compliance-kits; they are not published packages, registry models or part of the conformance suite.",
  ],

  issues: [
    {
      ref: "selagraph/selagraph#33",
      href: "https://github.com/selagraph/selagraph/issues/33",
      text: "Build 2027 compliance kits: the artifact side merged in selagraph/selagraph#40; proposals for owner review.",
    },
    {
      ref: "selagraph/selagraph#42",
      href: "https://github.com/selagraph/selagraph/issues/42",
      text: "Execute compliance-kit design partners, case studies and owner-approved engagement — open.",
    },
    {
      ref: "selagraph/selagraph-models#11",
      href: "https://github.com/selagraph/selagraph-models/issues/11",
      text: "Publish compliance-kit models in the registry — open.",
    },
    {
      ref: "selagraph/testsuite#22",
      href: "https://github.com/selagraph/testsuite/issues/22",
      text: "Add conformance cases for 0.0.20–0.0.21 features and compliance kits — open.",
    },
    {
      ref: "selagraph/selagraph-rs#151",
      href: "https://github.com/selagraph/selagraph-rs/issues/151",
      text: "Content provenance: signed provenance manifests aligned with NISO TRACE and C2PA-style credentials — closed; released in the engine from 0.0.20.",
    },
  ],

  links: [
    { label: "Regulated publishing and compliance", href: "/use-cases/regulated-publishing/" },
    { label: "Trust and provenance", href: "/trust/" },
    { label: "Standards showcase", href: "/showcase/" },
    { label: "The model library (R5)", href: "/models/" },
    { label: "G7: Learning paths", href: "https://www.selagraph.org/docs/documents/g7/document.html" },
  ],
};

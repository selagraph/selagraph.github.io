// The standards-as-code showcase and the partner and community programme:
// proposal artifacts in selagraph/selagraph (showcase/ and programs/).
//
// The showcase records the standards-alignment analysis and the rice.sel case
// study plan; the programmes record the design-partner, governance, seal and
// engagement proposals. Neither claims a published case study, a partner or an
// external action. src/pages/showcase.astro renders this module.

import { document } from "./specifications.mjs";

const SHOWCASE_BASE = "https://github.com/selagraph/selagraph/blob/main/showcase";
const PROGRAMS_BASE = "https://github.com/selagraph/selagraph/blob/main/programs";

export const SHOWCASE = {
  route: "/showcase/",
  title: "Standards showcase",
  kicker: "2027 programme · showcase",
  description:
    "The standards-as-code showcase: the ISO SMART and NISO STS alignment, the flagship rice.sel case study and measurement protocol, the shipped interoperability adapters, and the design-partner and community programme — proposals and measurement plans with their honest status.",
  lede:
    "Selagraph is positioned as the model layer above the publishing XML — typed model graph, assertions and deterministic multi-projection over NISO STS and ISO OSD — with rice.sel as the flagship case study. The showcase artifacts and the partner and community programme are proposals and measurement plans for owner review; no case study, partner or external engagement is claimed.",

  baseHref: "https://github.com/selagraph/selagraph/tree/main/showcase",
  readmeHref: `${SHOWCASE_BASE}/README.md`,
  roadmapHref: "https://github.com/selagraph/selagraph/blob/main/ROADMAP-2027.md",

  artifacts: [
    {
      id: "alignment",
      title: "Standards alignment: ISO SMART, NISO STS and Selagraph",
      href: `${SHOWCASE_BASE}/standards-alignment.md`,
      what:
        "The position (Selagraph is the model layer above NISO STS and ISO OSD, not a rival), the ISO/IEC SMART maturity frame (levels 0–4, targeting 3–4), and the construct-to-element mapping tables for the required adapters.",
      status: "analysis and mapping tables",
    },
    {
      id: "rice-case-study",
      title: "Flagship case study: rice.sel → validation → projections",
      href: `${SHOWCASE_BASE}/rice-case-study.md`,
      what:
        "The case-study narrative and measurement plan for rice.sel: its provenance, the constructs it exercises, the workflow (check, matrix, evaluate, project, render), the loss and equivalence notes, and a smoke run recorded on engine 0.0.19.",
      status: "narrative and measurement plan; not yet a published case study",
    },
    {
      id: "measurement-protocol",
      title: "Measurement protocol",
      href: `${SHOWCASE_BASE}/measurement-protocol.md`,
      what:
        "The reproducible protocol: record the environment and input hashes, warm up, run five times, record wall clock, peak RSS, output bytes and hashes, and fail the determinism check on any byte difference.",
      status: "method",
    },
  ],

  alignment: {
    heading: "Standards alignment",
    body:
      "The alignment analysis names the ecosystems Selagraph aligns with — ISO SMART and NISO STS, JATS, DITA, S1000D, iiRDS/H, LinkML/SHACL/OWL, XLIFF 2.2 and MF2, WCAG 2.2 AA and PDF/UA, and the model library ecosystems — and states what alignment means for each: a model, a surface, a projection or a shared canonical model layer. Selagraph A1, Standards alignment and roadmap, is the published Edition 1.0 statement; the showcase file is the working analysis behind it.",
    links: [
      { label: "A1: Standards alignment and roadmap", href: document("alignment") },
      { label: "G8: Coming from DITA and S1000D", href: document("g8") },
      { label: "G6: Canonical LML interchange and Primmel interoperability", href: document("g6") },
      { label: "LML interchange", href: "/lml-interchange/" },
      { label: "Interoperability adapters (selagraph-rs docs/interop.md)", href: "https://github.com/selagraph/selagraph-rs/blob/main/docs/interop.md" },
    ],
    note:
      "The showcase alignment analysis was written before the interoperability adapters shipped; it marks NISO STS / JATS export as pending selagraph/selagraph-rs#149. Since 0.0.20 the engine's convert verb and projection targets carry NISO STS, JATS 1.4, DITA 1.3/2.0 preview, S1000D Issue 6/7, iiRDS 1.3/H, AAS JSON, LinkML, SHACL 1.2, OWL/Turtle and XLIFF 2.2 imports and exports, each with a loss report.",
  },

  flagship: {
    heading: "The flagship rice.sel",
    body:
      "rice.sel is the reference document of the language (Selagraph G4): a complete international standard for rice — 1,444 lines filling the document, terminology and bibliographic models — with typed sections and delegated titles, terms as glossarist concepts, a Relaton bibliography, formulas, quantities, references and assertions. The canonical copy is selagraph/docs samples/rice.sel; the showcase case study states its workflow and measurement plan rather than a published result.",
    commands: [
      "selagraph check samples/rice.sel",
      "selagraph matrix samples/rice.sel",
      "selagraph evaluate samples/rice.sel",
      "selagraph project samples/rice.sel --target jsonld",
      "selagraph render samples/rice.sel --target html --out out/",
    ],
    links: [
      { label: "G4: Sample corpus", href: document("g4") },
      { label: "rice.sel in selagraph/docs", href: "https://github.com/selagraph/docs/blob/main/samples/rice.sel" },
      { label: "Benchmarks", href: "/benchmarks/" },
    ],
  },

  partners: {
    heading: "Design partners, governance and community",
    body:
      "The partner and community programme is a set of proposals requiring owner approval: design-partner criteria and a twelve-week onboarding kit, a governance and RFC process, a conformance seal proposal, and an engagement plan. No partner has been identified or contacted, no case study or measurement is claimed, and no external post, talk, briefing or liaison has occurred — every external action needs the owner's prior approval, with the draft text shown first.",
    baseHref: "https://github.com/selagraph/selagraph/tree/main/programs",
    documents: [
      {
        label: "programs/README.md",
        href: `${PROGRAMS_BASE}/README.md`,
        what: "The programme overview: design partners, proof, governance and engagement, and the hard rules (no fabricated partners or results; owner approval before any external action).",
      },
      {
        label: "design-partners.md",
        href: `${PROGRAMS_BASE}/design-partners.md`,
        what: "Partner criteria, the three partner profiles (standards body, regulated manufacturer, knowledge/agent platform team), the metric definitions and the public proof plan.",
      },
      {
        label: "onboarding-kit.md",
        href: `${PROGRAMS_BASE}/onboarding-kit.md`,
        what: "The twelve-week partner onboarding path, the baseline worksheet, the data-collection format and the feedback loop.",
      },
      {
        label: "governance-and-rfc.md",
        href: `${PROGRAMS_BASE}/governance-and-rfc.md`,
        what: "A governance model, an RFC and decision-record process, a good-first-issue pipeline and contributor onboarding — not in force yet.",
      },
      {
        label: "conformance-seal.md",
        href: `${PROGRAMS_BASE}/conformance-seal.md`,
        what: "A conformance seal proposal built on the R8 conformance classes, the suite and the runner: levels, evidence requirements and process. No seal exists.",
      },
      {
        label: "engagement-plan.md",
        href: `${PROGRAMS_BASE}/engagement-plan.md`,
        what: "Audience messages, target venues, the owner-approval workflow and the engagement calendar. No outreach has been made.",
      },
    ],
    issues: [
      {
        ref: "selagraph/selagraph#35",
        href: "https://github.com/selagraph/selagraph/issues/35",
        text: "Design partner, case-study and measurable-proof programme — proposals merged in selagraph/selagraph#40.",
      },
      {
        ref: "selagraph/selagraph#36",
        href: "https://github.com/selagraph/selagraph/issues/36",
        text: "Community, partner, analyst and standards-engagement plan — proposals merged in selagraph/selagraph#40.",
      },
      {
        ref: "selagraph/selagraph#42",
        href: "https://github.com/selagraph/selagraph/issues/42",
        text: "Execute compliance-kit design partners, case studies and owner-approved engagement plan — open.",
      },
      {
        ref: "selagraph/selagraph#43",
        href: "https://github.com/selagraph/selagraph/issues/43",
        text: "SOTA 2027 follow-up program — the umbrella for the remaining hardening and alignment work.",
      },
    ],
  },

  status: [
    {
      label: "Showcase artifacts",
      state: "proposal",
      detail: "showcase/standards-alignment.md, showcase/rice-case-study.md and showcase/measurement-protocol.md are proposals and measurement plans for owner review (selagraph/selagraph#34, artifact side merged in selagraph/selagraph#40).",
    },
    {
      label: "rice.sel in the sample and conformance corpus",
      state: "merged",
      detail: "The canonical copy is selagraph/docs samples/rice.sel, mirrored in the conformance corpus and parsed by every release; the case study narrative is a plan, not a published result.",
    },
    {
      label: "Interoperability adapters",
      state: "released",
      detail: "NISO STS, JATS 1.4, DITA 1.3/2.0 preview, S1000D, iiRDS/H, AAS JSON, LinkML, SHACL, OWL and XLIFF 2.2 imports and exports ship since 0.0.20 (selagraph/selagraph-rs#149).",
    },
    {
      label: "Benchmark comparison and measurements",
      state: "harness published",
      detail: "The reproducible benchmark harness and report pipeline ship in selagraph/selagraph-rs (benchmarks/README.md, the Benchmarks workflow); publishing the report history and the Metanorma comparison in CI is tracked in selagraph/selagraph-rs#184. See Benchmarks.",
    },
  ],

  boundaries: [
    "No published case study, partner, talk or liaison is claimed; every external use requires the owner's prior approval.",
    "A1 is the published standards alignment statement; the showcase mapping tables are the working analysis behind it and must be verified against each standard's published tag library before implementation.",
    "The compliance kits, showcase and programmes are proposal artifacts in selagraph/selagraph; the site pages report their status, not a result.",
  ],

  links: [
    { label: "Standards as code", href: "/use-cases/standards-as-code/" },
    { label: "Compliance kits", href: "/compliance/" },
    { label: "Benchmarks", href: "/benchmarks/" },
    { label: "Trust and provenance", href: "/trust/" },
    { label: "The model library (R5)", href: "/models/" },
    { label: "G7: Learning paths", href: document("g7") },
  ],
};

/** The row of one showcase artifact by id. */
export const showcaseArtifact = (id) =>
  SHOWCASE.artifacts.find((entry) => entry.id === id);

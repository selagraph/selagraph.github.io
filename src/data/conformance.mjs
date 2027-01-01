// The conformance record of selagraph, in one place.
//
// The suite is selagraph/testsuite (Selagraph R8): on the engine's main branch
// (selagraph/selagraph-rs, testsuite#21) it holds 527 cases across the 16
// edition-5 documents, including the 23 canonical LML interchange cases in 7
// clause files, the clause/SHALL traceability lock and coverage report
// (traceability/) and the per-runtime conformance matrix (matrix/). The
// released 0.0.20 engine pins the previous suite: 508 cases across the same 16
// documents. The class counts are computed from the suite's cases with the R8
// cumulative class rules (reader ⊂ evaluator ⊂ validator ⊂ projector ⊂
// engine): reader 25, evaluator 49, validator 114, projector 151, engine 527
// on main (18, 38, 101, 137 and 508 on the released suite). The Status,
// Conformance and Roadmap pages and /status.json all render from this module
// and src/data/status.mjs.

import { engine, packages } from "./status.mjs";
import { document } from "./specifications.mjs";

export const SUITE_REPO = "https://github.com/selagraph/testsuite";
export const SUITE_REF = "https://github.com/selagraph/testsuite/tree/main";

export const CONFORMANCE = {
  suite: "selagraph-conformance",
  edition: 5,
  cases: 527,
  passed: 527,
  documents: 16,
  interchangeCases: 23,
  interchangeFiles: 7,
  samples: 21,
  updated: "2027-01-01",
  /** The suite the released 0.0.20 engine pins. */
  released: {
    version: "0.0.20",
    cases: 508,
    passed: 508,
    documents: 16,
    classes: {
      reader: 18,
      evaluator: 38,
      validator: 101,
      projector: 137,
      engine: 508,
    },
  },
  suiteRepo: SUITE_REPO,
  suiteHref: SUITE_REF,
  r8Href: document("r8"),
  engineRepo: engine.repositoryHref,
  ciHref: "https://github.com/selagraph/selagraph-rs/actions/workflows/ci.yml",
  ciWorkflowHref:
    "https://github.com/selagraph/selagraph-rs/blob/main/.github/workflows/ci.yml",
  classes: [
    {
      id: "reader",
      name: "reader",
      cases: 25,
      added: 25,
      scope:
        "reads documents; passes every read and diagnose case of Core I and R7",
    },
    {
      id: "evaluator",
      name: "evaluator",
      cases: 49,
      added: 24,
      scope:
        "reads and evaluates; adds the evaluate cases of Core I and Core II",
    },
    {
      id: "validator",
      name: "validator",
      cases: 114,
      added: 65,
      scope:
        "evaluates and validates; adds the validation cases (diagnose cases) of Core II and Extension 5",
    },
    {
      id: "projector",
      name: "projector",
      cases: 151,
      added: 37,
      scope: "projects the graph; adds the project cases of Extension 3",
    },
    {
      id: "engine",
      name: "engine",
      cases: 527,
      added: 376,
      scope:
        "the four classes together; runs every case of the suite, including the extension documents outside the individual class scopes and the 23 canonical LML interchange cases of the interchange document",
    },
  ],
  commands: [
    {
      label: "Validate the suite's cases",
      command: "python3 testsuite/tools/validate.py",
      note: "The gate every runtime runs before running the suite: the cases, the clause/SHALL traceability crosswalk, the fixtures and the models; needs PyYAML and jsonschema.",
    },
    {
      label: "Check clause and SHALL coverage",
      command: "python3 testsuite/tools/coverage.py --check",
      note: "Enforces the per-document clause and SHALL coverage targets of the traceability lock.",
    },
    {
      label: "Validate the conformance matrix",
      command: "python3 testsuite/tools/matrix.py check",
      note: "Checks the per-runtime conformance matrix against the suite digest and class sizes.",
    },
    {
      label: "Run the full suite",
      command: "selagraph test --conformance testsuite/",
      note: "The engine class: all 527 cases across the 16 documents of the suite on main (23 of them canonical LML interchange cases); the released 0.0.20 engine pins the 508-case suite.",
    },
    {
      label: "Run one conformance class",
      command: "selagraph test --conformance testsuite/ --class projector",
      note: "Classes are cumulative: reader, evaluator, validator, projector, engine.",
    },
  ],
  /** The runtimes that bind the one engine and run the one suite. */
  runtimes: [
    {
      id: "rust",
      name: "Rust engine and CLI",
      package: `${engine.name} ${engine.version}`,
      binding: "the engine crate and selagraph-cli, released on crates.io",
      runs: "selagraph test --conformance testsuite/",
      href: engine.releaseHref,
      quickstart: "/start/cli/",
    },
    {
      id: "python",
      name: "Python",
      package: `selagraph ${packages.find((entry) => entry.id === "python").currentVersion}`,
      binding: "the C ABI (libselagraph) through ctypes; the platform wheel bundles the engine",
      runs: "selagraph test --conformance testsuite/ via the bundled engine",
      href: packages.find((entry) => entry.id === "python").href,
      quickstart: "/start/python/",
    },
    {
      id: "ruby",
      name: "Ruby",
      package: `selagraph ${packages.find((entry) => entry.id === "ruby").currentVersion}`,
      binding: "the engine crate through magnus, a native Ruby extension",
      runs: "selagraph test --conformance testsuite/ via the bundled engine",
      href: packages.find((entry) => entry.id === "ruby").href,
      quickstart: "/start/ruby/",
    },
    {
      id: "typescript",
      name: "TypeScript",
      package: `selagraph ${packages.find((entry) => entry.id === "typescript").currentVersion}`,
      binding: "the WebAssembly build of the engine (selagraph.wasm)",
      runs: "the conformance suite in memory in Node and the browser wasm build",
      href: packages.find((entry) => entry.id === "typescript").href,
      quickstart: "/start/typescript/",
    },
  ],
};

// The conformance record of selagraph 0.0.19, in one place.
//
// The suite is selagraph/testsuite (Selagraph R8): 485 cases across the 15
// edition-5 documents. The class counts are computed from the suite's cases
// with the R8 cumulative class rules (reader ⊂ evaluator ⊂ validator ⊂
// projector ⊂ engine): reader 18, evaluator 38, validator 101, projector 137,
// engine 485. The Status, Conformance and Roadmap pages and /status.json all
// render from this module and src/data/status.mjs.

import { engine, packages } from "./status.mjs";
import { document } from "./specifications.mjs";

export const SUITE_REPO = "https://github.com/selagraph/testsuite";
export const SUITE_REF = "https://github.com/selagraph/testsuite/tree/main";

export const CONFORMANCE = {
  suite: "selagraph-conformance",
  edition: 5,
  cases: 485,
  passed: 485,
  documents: 15,
  samples: 21,
  updated: "2026-12-31",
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
      cases: 18,
      added: 18,
      scope:
        "reads documents; passes every read and diagnose case of Core I and R7",
    },
    {
      id: "evaluator",
      name: "evaluator",
      cases: 38,
      added: 20,
      scope:
        "reads and evaluates; adds the evaluate cases of Core I and Core II",
    },
    {
      id: "validator",
      name: "validator",
      cases: 101,
      added: 63,
      scope:
        "evaluates and validates; adds the validation cases (diagnose cases) of Core II and Extension 5",
    },
    {
      id: "projector",
      name: "projector",
      cases: 137,
      added: 36,
      scope: "projects the graph; adds the project cases of Extension 3",
    },
    {
      id: "engine",
      name: "engine",
      cases: 485,
      added: 348,
      scope:
        "the four classes together; runs every case of the suite, including the extension documents outside the individual class scopes",
    },
  ],
  commands: [
    {
      label: "Validate the suite's cases",
      command: "python3 testsuite/tools/validate.py",
      note: "The gate every runtime runs before running the suite; needs PyYAML and jsonschema.",
    },
    {
      label: "Run the full suite",
      command: "selagraph test --conformance testsuite/",
      note: "The engine class: all 485 cases across the 15 edition-5 documents.",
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

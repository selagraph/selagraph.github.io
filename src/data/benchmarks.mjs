// The reproducible performance report of selagraph-rs (benchmarks/README.md,
// the Benchmarks workflow and the benchmark scripts).
//
// The harness, the kernel and the report driver are in the repository; the
// report.md, report.json, history.json and incumbent.json files are produced
// by the Benchmarks workflow and uploaded as its benchmark-report artifact.
// This module states what is measured, how, and what is still open;
// src/pages/benchmarks.astro renders it.

export const BENCHMARKS = {
  route: "/benchmarks/",
  title: "Benchmarks",
  kicker: "Performance evidence",
  description:
    "Selagraph benchmarks: what is measured (parse, evaluate, project, LSP, LSP JSON-RPC and memory), the reproducible methodology on a pinned runner and toolchain, the regression threshold, the incumbent-toolchain comparison, and where the report artifacts live.",
  lede:
    "The reproducible performance report of selagraph-rs: parse, evaluate, project, language-server and memory measurements over the 21 syntax-v2 samples and rice.sel, run on a pinned runner and toolchain, with a regression threshold, a history and an incumbent-toolchain comparison. The harness and the report pipeline are in the repository; the report files are CI artifacts.",

  repositoryHref: "https://github.com/selagraph/selagraph-rs",
  readmeHref: "https://github.com/selagraph/selagraph-rs/blob/main/benchmarks/README.md",
  workflowHref:
    "https://github.com/selagraph/selagraph-rs/blob/main/.github/workflows/benchmark.yml",
  workflowRunsHref:
    "https://github.com/selagraph/selagraph-rs/actions/workflows/benchmark.yml",
  kernelHref:
    "https://github.com/selagraph/selagraph-rs/blob/main/selagraph/examples/bench_report.rs",
  driverHref:
    "https://github.com/selagraph/selagraph-rs/blob/main/scripts/bench-report.py",
  incumbentHref:
    "https://github.com/selagraph/selagraph-rs/blob/main/scripts/bench-incumbent.py",
  protocolHref:
    "https://github.com/selagraph/selagraph/blob/main/showcase/measurement-protocol.md",

  measured: [
    {
      id: "parse",
      title: "parse",
      what: "parse_with_base over the 21 syntax-v2 samples and the reference document rice.sel — 22 documents (testsuite/samples).",
    },
    {
      id: "evaluate",
      title: "evaluate",
      what: "selagraph::eval::evaluate over every sample that parses.",
    },
    {
      id: "project",
      title: "project",
      what: "selagraph::projections::project for every target of selagraph::projections::TARGETS (20 targets) over the evaluated templating sample and, when it evaluates, rice.sel.",
    },
    {
      id: "lsp",
      title: "lsp",
      what: "The language server's library paths per sample: fmt::format_with_base (format) and parse_recovering plus check::check (diagnose).",
    },
    {
      id: "lsp-rpc",
      title: "lsp-rpc",
      what: "The real selagraph lsp process over framed JSON-RPC with templating.sel open: hover, definition, completion, documentSymbol, semanticTokens/full, inlayHint, documentLink, references and workspace/symbol.",
    },
    {
      id: "memory",
      title: "memory",
      what: "Peak resident set size (ru_maxrss, recorded with os.wait4) of each mode process and of the language-server process.",
    },
  ],

  method: {
    heading: "Methodology",
    points: [
      "Each operation warms up once, then runs iterations until at least --min-ms (default 25 ms) of samples are collected or --max-iterations (default 50) is reached; the report records mean, median and minimum nanoseconds of a single operation, the iteration count and the document size in bytes.",
      "Empty or failed operations are recorded with an error field instead of being dropped.",
      "The kernel is built in release mode (cargo build --release -p selagraph --example bench_report); the hardware (CPU model, logical cores, memory, OS, runner), the commit and the toolchain (rustc, cargo, selagraph --version) are recorded alongside the numbers.",
      "The pinned runner is ubuntu-22.04 with Rust 1.89.0 (the workspace MSRV); numbers from a laptop are not comparable with numbers from the pinned runner, and the history records the machine of each row.",
    ],
    threshold:
      "The regression gate compares every measurement key present in both reports against the previous main-branch run: a baseline mean below --min-time-ms (default 0.01 ms) is ignored; current / baseline above --threshold (default 1.5x) is REGRESSED and --enforce exits 1; below 1 / threshold is faster; anything else is ok. The Criterion guard scripts/bench-compare.py (default 2.0x) stays available for local A/B runs.",
  },

  artifacts: [
    { file: "benchmarks/report.md", what: "The site-ready Markdown report: commit, hardware and toolchain, methodology, memory, parse/evaluate/project/LSP tables, LSP request round-trips, the incumbent comparison and the history table." },
    { file: "benchmarks/report.json", what: "The machine-readable report and the baseline the next run compares against (--baseline)." },
    { file: "benchmarks/history.json", what: "One summary row per run (generated at, commit, CPU, total parse/project/LSP means, peak RSS); the report embeds it and --update-history appends to it (the last 30 runs are kept)." },
    { file: "benchmarks/incumbent.json", what: "The end-to-end comparison against Asciidoctor (and Metanorma when available) on the equivalent AsciiDoc of rice.sel." },
  ],

  workflow: {
    heading: "The benchmark workflow",
    points: [
      "The Benchmarks workflow (.github/workflows/benchmark.yml) runs on a pinned runner (ubuntu-22.04) with a pinned toolchain (1.89.0, the workspace MSRV), weekly on schedule, on demand and on pull requests touching the engine, the CLI or the benchmark scripts.",
      "Every run downloads the previous successful main run's benchmark-report artifact as its baseline and history, runs the comparison with --enforce, posts report.md to the job summary and uploads the four artifacts as benchmark-report. A regression past the threshold fails the job.",
    ],
  },

  incumbent: {
    heading: "Incumbent-toolchain comparison",
    body:
      "scripts/bench-incumbent.py compares Selagraph with at least one incumbent renderer on the same ISO-style document — testsuite/samples/rice.sel, the 40 kB reference document. The equivalent AsciiDoc is produced with the engine's own selagraph convert --to asciidoc unless an existing file is named; Selagraph runs its release CLI (parse, evaluate, project --target html), Asciidoctor runs asciidoctor -b html5 -o /dev/null, and Metanorma runs metanorma compile -t iso -x html when it is on PATH. Every command is measured end-to-end (spawn to exit, wall-clock time and peak RSS), so startup is included for both sides.",
    note:
      "The CI benchmark job installs Asciidoctor and runs the comparison with --skip-metanorma, merging the result into report.md under Incumbent toolchain comparison. A toolchain that is missing or fails is recorded as unavailable rather than failing the run.",
  },

  status: [
    {
      label: "The reproducible benchmark harness",
      state: "released",
      detail: "The measurement kernel, the report driver, the incumbent comparison and the Benchmarks workflow are in selagraph/selagraph-rs since 0.0.20 (selagraph/selagraph-rs#153).",
    },
    {
      label: "The report artifacts",
      state: "CI artifacts",
      detail: "Each Benchmarks workflow run produces report.md, report.json, history.json and incumbent.json and uploads them as the benchmark-report artifact. The repository on main carries benchmarks/README.md and the scripts; no report.md, report.json or history.json is committed to main, and no static report page is published yet.",
    },
    {
      label: "Publishing the report history and the Metanorma comparison",
      state: "proposed",
      detail: "Committing or publishing the report artifacts and history and adding the Metanorma comparison to CI is tracked in selagraph/selagraph-rs#184 — open.",
    },
  ],

  boundaries: [
    "Numbers from a laptop are not comparable with numbers from the pinned CI runner: the report records the hardware and the history shows the machine each row came from; baseline comparison is meaningful between runs on the same hardware class.",
    "The committed benchmark report, its history and the Metanorma comparison in CI are not published yet; selagraph/selagraph-rs#184 tracks them.",
  ],

  issues: [
    {
      ref: "selagraph/selagraph-rs#153",
      href: "https://github.com/selagraph/selagraph-rs/issues/153",
      text: "Publish reproducible benchmarks and a performance report — closed; the harness, the report pipeline and the incumbent comparison are in the repository.",
    },
    {
      ref: "selagraph/selagraph-rs#184",
      href: "https://github.com/selagraph/selagraph-rs/issues/184",
      text: "Publish benchmark artifacts/history and include Metanorma comparison in CI — open.",
    },
    {
      ref: "selagraph/selagraph-rs#74",
      href: "https://github.com/selagraph/selagraph-rs/issues/74",
      text: "Benchmarks, fuzzing and property tests with a CI performance guard — closed.",
    },
  ],

  links: [
    { label: "benchmarks/README.md", href: "https://github.com/selagraph/selagraph-rs/blob/main/benchmarks/README.md" },
    { label: "The Benchmarks workflow", href: "https://github.com/selagraph/selagraph-rs/actions/workflows/benchmark.yml" },
    { label: "The measurement protocol", href: "https://github.com/selagraph/selagraph/blob/main/showcase/measurement-protocol.md" },
    { label: "Standards showcase", href: "/showcase/" },
    { label: "Trust and provenance", href: "/trust/" },
    { label: "Tools", href: "/tools/" },
  ],
};

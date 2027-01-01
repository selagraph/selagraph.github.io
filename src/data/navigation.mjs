// The site's information architecture, in one place.
//
// The primary navigation, the primary call to action and the grouped footer
// are rendered from this data by src/layouts/Base.astro, and the site
// conformance check reads the same data to verify that every built page
// carries the navigation and that nav labels match the target page titles.
// Changing the site's navigation is a change to this file, not to the layout.

/**
 * Primary navigation.
 *
 * `title` is the expected page title (the `<h1>` of the target page) for an
 * internal route, so a label can never drift away from the page it names.
 * External destinations carry `external: true` and no title check.
 */
export const PRIMARY_NAV = [
  {
    href: "https://www.selagraph.org/docs/",
    label: "Docs",
    external: true,
    hint: "The specification series and guides",
  },
  {
    href: "/use-cases/",
    label: "Use cases",
    title: "Use cases",
    hint: "Who Selagraph is for and what it fixes",
  },
  {
    href: "/playground/",
    label: "Playground",
    title: "Playground",
    hint: "Run the engine in the browser",
  },
  {
    href: "/tools/",
    label: "Tools",
    title: "Tools",
    hint: "CLI, runtimes, C ABI, wasm, LSP and MCP",
  },
  {
    href: "/compare/",
    label: "Compare",
    title: "Compare",
    hint: "How Selagraph relates to AsciiDoc, Markdown, DocBook and DITA",
  },
  {
    href: "/status/",
    label: "Status",
    title: "Status",
    hint: "What exists today and what is in progress",
  },
  {
    href: "https://github.com/selagraph",
    label: "Community",
    external: true,
    hint: "Source, issues and the selagraph organisation on GitHub",
  },
  {
    href: "/blog/",
    label: "News",
    title: "News",
    hint: "Announcements and release notes",
  },
];

/** The primary call to action, beside the navigation on every page. */
export const GET_STARTED = {
  href: "/start/",
  label: "Get started",
  title: "Get started",
};

/**
 * The footer's grouped columns.
 *
 * Every link here is the page's own title (or a named anchor inside it), so
 * the footer and the pages read the same way. Each group is a column.
 */
export const FOOTER_GROUPS = [
  {
    id: "learn",
    label: "Start and learn",
    links: [
      { href: "/start/", label: "Get started" },
      { href: "/learn/", label: "Learn" },
      { href: "/examples/", label: "Examples" },
      { href: "/specifications/", label: "Specifications" },
      { href: "/start/cli/", label: "Quickstart: CLI" },
      { href: "/start/python/", label: "Quickstart: Python" },
      { href: "/start/ruby/", label: "Quickstart: Ruby" },
      { href: "/start/typescript/", label: "Quickstart: TypeScript" },
      { href: "/start/c-abi-wasm/", label: "Quickstart: C ABI and wasm" },
      { href: "/playground/", label: "Playground" },
      { href: "https://www.selagraph.org/docs/", label: "Docs" },
    ],
  },
  {
    id: "use-cases",
    label: "Use cases",
    links: [
      { href: "/use-cases/", label: "Use cases" },
      { href: "/use-cases/standards-as-code/", label: "Standards as code" },
      { href: "/use-cases/regulated-publishing/", label: "Regulated documentation" },
      { href: "/use-cases/domain-models/", label: "Domain models and knowledge graphs" },
      { href: "/use-cases/security/", label: "Security and provenance" },
      { href: "/use-cases/agents/", label: "Agent-ready docs" },
      { href: "/compliance/", label: "Compliance kits" },
    ],
  },
  {
    id: "reference",
    label: "Reference",
    links: [
      { href: "/syntax/", label: "Syntax" },
      { href: "/grammar/", label: "Grammar" },
      { href: "/specifications/", label: "Specifications" },
      { href: "/models/", label: "Model library" },
      { href: "/model-graph/", label: "The model graph" },
      { href: "/model-authoring/", label: "Authoring a model" },
      { href: "/lml-interchange/", label: "LML interchange" },
      { href: "/interpretive/", label: "Evaluation" },
      { href: "/model/", label: "Semantic model" },
      { href: "/why/", label: "Declared semantics" },
    ],
  },
  {
    id: "tools",
    label: "Tools and migration",
    links: [
      { href: "/tools/", label: "Tools" },
      { href: "/tools/#cli", label: "Command line" },
      { href: "/tools/#runtimes", label: "Runtime SDKs" },
      { href: "/tools/#abi", label: "C ABI and wasm" },
      { href: "/tools/#editors", label: "Editors and LSP" },
      { href: "/tools/#mcp", label: "MCP server" },
      { href: "/compare/", label: "Compare" },
      { href: "/migrate/", label: "Migrate" },
    ],
  },
  {
    id: "project",
    label: "Project",
    links: [
      { href: "/status/", label: "Status" },
      { href: "/conformance/", label: "Conformance" },
      { href: "/roadmap/", label: "Roadmap" },
      { href: "/showcase/", label: "Standards showcase" },
      { href: "/benchmarks/", label: "Benchmarks" },
      { href: "/trust/", label: "Trust and provenance" },
      { href: "/search/", label: "Search" },
      { href: "/about/", label: "About Selagraph" },
      { href: "/blog/", label: "News" },
      { href: "https://github.com/selagraph", label: "Community (GitHub)" },
      { href: "https://www.ceradoc.org", label: "Ceradoc" },
      { href: "/privacy/", label: "Privacy policy" },
      { href: "/terms/", label: "Terms of use" },
    ],
  },
];

/** Every internal destination the navigation promise is held to. */
export const INTERNAL_NAV_LINKS = [
  ...PRIMARY_NAV.filter((entry) => !entry.external),
  GET_STARTED,
  ...FOOTER_GROUPS.flatMap((group) => group.links),
].filter((entry) => entry.href.startsWith("/"));

// What exists, in one place.
//
// Every status claim this site makes is rendered from this file — the status
// section of /about/, the inventory on /status/, the footer under every design
// figure — and scripts/site-conformance-check.mjs derives its status checks
// from it. So a release is recorded here, once: the copy follows, and the
// checks follow the copy, which is what makes a stale claim impossible to ship.
//
// Two states, and the copy is held to the one the data has:
//
//   released     in a gem on rubygems.org. The copy may say so, and must not
//                call it in progress.
//   in progress  specified and being built. The copy must say so, and must link
//                the issue that tracks it.
//
// `mention` is a regex source: a page whose own text matches it is talking
// about that capability, and so inherits its checks. A capability with no
// `mention` (the corpus, which every page quotes without discussing its state)
// is checked on the status pages only.

export const RELEASED = "released";
export const IN_PROGRESS = "in progress";
export const STATES = [RELEASED, IN_PROGRESS];

/** The gem the implementation ships inside. There is no `selagraph` package. */
export const gem = {
  name: "ceradoc",
  href: "https://rubygems.org/gems/ceradoc",
  /** The first release that reads Selagraph documents. */
  fromVersion: "3.0.25",
  /** The release on rubygems.org today. */
  currentVersion: "3.0.26",
  ref: "ceradoc-ruby#614",
  referenceHref: "https://github.com/ceradoc/ceradoc-ruby/pull/614",
};

export const capabilities = [
  {
    id: "markup",
    name: "the markup layer",
    state: RELEASED,
    ref: gem.ref,
    href: gem.referenceHref,
    mention: "markup (?:mode|layer)",
    /** Where it stands, as one clause a page can repeat. */
    where: "released inside the ceradoc gem",
    what: [
      "module import (<code>use</code>) and module configuration",
      "typed sections, declared by attribute and by reference",
      "metadata blocks",
      "interpolation, carried as text",
      "method calls, review annotations, terms, cross-references and tables",
    ],
  },
  {
    id: "interpretive",
    name: "the interpretive layer",
    state: IN_PROGRESS,
    ref: "ceradoc-ruby#630",
    href: "https://github.com/ceradoc/ceradoc-ruby/issues/630",
    mention: "interpretive (?:mode|layer)",
    where: "implemented, and about to ship",
    /** The clause that keeps `where` honest: built, but not in a gem yet. */
    notYet: "not in a release yet",
    /** How the "what does not exist yet" list opens while it is landing. */
    notYetClause: "no interpretive mode in a release yet",
    what: [
      "the <code>mode</code> preamble directive",
      "module declaration — <code>type</code>, <code>meta</code>, <code>fn</code>",
      "evaluation — path steps, axes, predicates and the result algebra",
      "contexts",
      "introspection",
      "rules and derivation",
      "<code>assert</code> — executable conformance",
    ],
  },
  {
    id: "lml-import",
    name: "LML schema import",
    state: IN_PROGRESS,
    ref: "ceradoc-rs#33",
    href: "https://github.com/ceradoc/ceradoc-rs/issues/33",
    mention: "\\bLML\\b",
    where: "specified in Selagraph 4, The model layer, and in progress on the engine",
    notYetClause: "no LML schema import yet",
    what: [
      "importing a model schema written in LML — the LutaML Model Language",
      "filling that schema in, so a document becomes an instance of an imported model",
      "one resolved vocabulary feeding both modes, so there is one answer to what types exist",
    ],
    /** Where the rest of the work is tracked: the Ruby lane, and the corpus. */
    also: { ref: "ceradoc-ruby#635", href: "https://github.com/ceradoc/ceradoc-ruby/issues/635" },
  },
  {
    id: "corpus",
    name: "the reference corpus",
    state: IN_PROGRESS,
    ref: "selagraph/selagraph#14",
    href: "https://github.com/selagraph/selagraph/pull/14",
    mention: null,
    where: "modernized in Selagraph 1, edition 4, with edition-4 parser coverage still in progress",
    notYet: "the parser does not carry every edition-4 markup construct yet",
    notYetClause: "no complete edition-4 markup parser yet",
    what: [
      "<code>rice.sel</code> is the modernized corpus — 827 lines of a complete international standard for rice, rewritten in the syntax of edition 4",
      "its untyped headings now carry declared section types, and its metadata, module import and configuration are written as the serializers write them",
      "every excerpt on this site is a byte-exact slice of it",
    ],
    also: { ref: "ceradoc-ruby#638", href: "https://github.com/ceradoc/ceradoc-ruby/issues/638" },
  },
];

/** The capabilities that are landing, in the order the site lists them. */
export const landing = capabilities.filter((capability) => capability.state === IN_PROGRESS);

/** The capabilities that are in a release. */
export const shipped = capabilities.filter((capability) => capability.state === RELEASED);

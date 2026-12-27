// Design contracts for Selagraph's evaluation layer.
//
// These snippets are the language's specified design — Core I, Core II and the
// Extension documents of edition 5 — and not slices of rice.sel. They are
// quoted from that design, and the `Design` component renders them with their
// own label so a reader can always tell a design contract from a corpus
// excerpt. The released implementation reads the declarative constructs; the
// evaluation layer is landing in ceradoc-ruby#630.

export const design = {
  module_decl: {
    code: [
      "profile iso-standard {",
      "  class Clause {",
      "    role: section",
      "    content: {",
      "      requires: [title, statement]",
      "      allows: [paragraph, list]",
      "    }",
      "  }",
      "  fn boilerplate(only: below | above) -> block",
      "}",
    ].join("\n"),
  },
  title_from: {
    code: "title-from: iso-standard.foreword",
  },
  predicate: {
    code: 'sections[? type ~= "*.clause"]',
  },
  pipeline: {
    code: 'sections[? type ~= "*.clause"] |> count',
  },
  rule_toc: {
    code: ['rule toc {', '  for s in sections[? type ~= "*.clause"] { entry(s.title, s.id) }', "}"].join("\n"),
  },
  assert_count: {
    code: 'assert count(sections[? type ~= "*.clause"]) > 0',
  },
};

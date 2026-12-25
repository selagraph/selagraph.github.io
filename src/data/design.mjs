// Design contracts for Selagraph's interpretive layer.
//
// These snippets are the language's specified design — the contract tracked
// at ceradoc-ruby#630 — and not slices of rice.sel. They are quoted verbatim
// from that design, and the `Design` component renders them with their own
// label so a reader can always tell a design contract from a corpus excerpt.
// The released implementation reads markup-mode documents; the constructs
// below are landing in #630.

export const design = {
  mode_markup: {
    code: "mode: markup",
  },
  mode_interpretive: {
    code: "mode: interpretive",
  },
  module_decl: {
    code: "module iso-standard {\n  type clause extends section { requires: title, allows: [paragraph, list] }\n  meta identifier { docnumber: string, edition: integer }\n  fn boilerplate(only: below|above) -> block\n}",
  },
  predicate: {
    code: 'sections[type ~= "*.clause"]',
  },
  rule_toc: {
    code: 'rule toc {\n  for s in sections where type ~= "*.clause" { entry(s.title, s.id) }\n}',
  },
  assert_count: {
    code: 'assert count(sections[type ~= "*.clause"]) > 0',
  },
};

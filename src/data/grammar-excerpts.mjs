// Verbatim excerpts from the Selagraph grammar source,
// `ceradoc/grammar/ceradoc-selagraph.parg` in the ceradoc repository. Every
// `code` value below is an exact slice of that file at the recorded line
// range — nothing is paraphrased, reindented or modernised. `lines` is the
// provenance, shown on the site alongside the source name.

export const grammarExcerpts = {

  grammar_declaration: {
    source: "ceradoc-selagraph.parg",
    lines: "29",
    code: "grammar CeradocSelagraph version \"0.1.0\" {",
  },

  grammar_header: {
    source: "ceradoc-selagraph.parg",
    lines: "18–27",
    code: "# Compile with `Ceradoc::Native.compile_artifact`; `syntax_spec` fails on a\n# stale artifact. Two entry points:\n#\n#   document — the block layer. Line oriented; every construct is its own\n#              rule with typed captures. Sections are captured with their\n#              `level` and nested into a tree by Ceradoc::Selagraph::Parser\n#              (a flat capture keeps the block layer linear in the input —\n#              depth-unrolled section rules re-parse the tail of the\n#              document once per level, ceradoc#308).\n#   inline   — the inline layer, run over the text the block layer captured.",
  },

  entry_document: {
    source: "ceradoc-selagraph.parg",
    lines: "249",
    code: "  entry document: document",
  },

  entry_inline: {
    source: "ceradoc-selagraph.parg",
    lines: "297",
    code: "  entry inline: inline_document",
  },

  terminals: {
    source: "ceradoc-selagraph.parg",
    lines: "31–50",
    code: "  # ---- terminals ----\n  any_char = %x00-10FFFF\n  line_ending_raw = (\"\\n\" / \"\\r\\n\")\n  line_ending = (line_ending_raw / !any_char)\n  line_char = (!(\"\\n\" / \"\\r\") any_char)\n  line_text = (1*line_char)\n  rest_of_line = (*line_char)\n  space = (\" \" / \"\\t\")\n  spaces = (*space)\n  indent = (1*space)\n  blank_line = ((spaces line_ending_raw) / (1*space !any_char))\n\n  # Identifier: a name segment, or a dot-separated path (`iso-standard`,\n  # `section.refsig`, `this.iso-standard.meta.author.tc`).\n  name_char = (%x41-5A / %x61-7A / %x30-39 / \"_\" / \"-\")\n  name_segment = (1*name_char)\n  dotted_name = ((name_segment *(1*(\".\" name_segment))) as name)\n  # A path that contains at least one dot — the `iso-standard.foreword`\n  # shape an insertion references.\n  qualified_name = ((name_segment 1*(\".\" name_segment)) as name)",
  },

  heading_rule: {
    source: "ceradoc-selagraph.parg",
    lines: "137–150",
    code: "  # ---- headings ----\n  # 2..6 tildes = heading, level = the number of tildes. A heading carries\n  # either a title or, when it is bare, an attribute block on the very\n  # next line — that lookahead is what tells the bare `~~` at rice.sel:175\n  # (a title-less typed section) apart from the bare `~~~~` at rice.sel:677\n  # (a delimited block), which is always followed by a blank line.\n  tilde_run = ((2*6\"~\") !\"~\")\n  heading = ((tilde_run as level) spaces (line_text as title) line_ending) as heading\n  bare_heading = ((tilde_run as level) line_ending &(attribute_line)) as heading\n  # `= Title` — the document title. Selagraph's heading marker is `~`, but\n  # the corpus (sample.sel) writes the document title the AsciiDoc way,\n  # exactly as it inherits `[cols=…]` tables and `image::` from AsciiDoc.\n  # Level 0 keeps it out of the section numbering.\n  document_title = ((\"=\" !(\"=\") spaces (line_text as title) line_ending)) as document_title",
  },

  document_rule: {
    source: "ceradoc-selagraph.parg",
    lines: "248–249",
    code: "  document = ([(shebang)] *(block) as blocks) as document\n  entry document: document",
  },

  state_fences: {
    source: "ceradoc-selagraph.parg",
    lines: "176–185",
    code: "  state fence: string\n  delimited_block = ((set fence = ((2*\"-\" / 2*\"+\" / 2*\"_\" / 2*\"=\"))) as delimiter line_ending (*(fence_line) as lines) (state fence) spaces line_ending) as delimited_block\n  fence_line = (!(((state fence) spaces line_ending)) ((line_text as text) line_ending / (spaces line_ending_raw)))\n\n  # A bare tilde run on its own line — `~~~~` — delimits a block whose\n  # body is markup, so the body is parsed as blocks (rice.sel:677-687 and\n  # 727-733 wrap titled images and a `[source,ruby]` listing).\n  state tilde_fence: string\n  tilde_block = ((set tilde_fence = (tilde_run)) as delimiter line_ending (*(tilde_block_line) as content) (state tilde_fence) spaces line_ending) as tilde_block\n  tilde_block_line = (!(((state tilde_fence) spaces line_ending)) ((block) as block))",
  },

  inline_intro: {
    source: "ceradoc-selagraph.parg",
    lines: "251–254",
    code: "  # ---- inline layer ----\n  # Run over the text the block layer captured. Order is load-bearing:\n  # the macro forms (stem/footnote) precede the emphasis forms so\n  # `stem:[t_90]` never reads as italic `_90`.",
  },

  inline_rule: {
    source: "ceradoc-selagraph.parg",
    lines: "288–297",
    code: "  inline = (cross_reference_double / cross_reference_single / insertion / interpolation / stem / footnote / footnoteref / role_span / link / entity / escape_char / bold_unconstrained / bold_constrained / italic_unconstrained / italic_constrained / monospace_unconstrained / monospace_constrained / superscript / subscript)\n  inline_chars = (\"<\" / \"{\" / \"*\" / \"_\" / \"`\" / \"[\" / \"&\" / \"\\\\\" / \"^\" / \"~\" / (\"h\" \"ttp\" / \"f\" \"tp\") / macro_kw)\n  text_formatted = (&(inline_chars) inline)\n  # A character in inline_chars only starts markup when the whole inline\n  # rule matches there — the guard re-runs `inline`, so prose containing\n  # the word \"stem\" or a stray \"[\" stays text.\n  text_unformatted = (1*(1*%x80-10FFFF / (!(&(inline_chars) inline) !(\"\\n\") %x01-7F) / (\"\\n\" !(\"\\n\"))))\n\n  inline_document = (*(text_formatted / (text_unformatted) as text)) as content\n  entry inline: inline_document",
  },

  embedded_tests: {
    source: "ceradoc-selagraph.parg",
    lines: "299–308",
    code: "  test document {\n    accept \"#!/usr/bin/env selagraph\\n\\n`preamble\\n\\nuse iso-standard\\n\"\n    accept \"~~ Scope\\n  type: iso-standard.section.scope\\n\\nText.\\n\"\n    accept \"meta {\\n  language: en\\n}\\n\"\n    accept \"iso-standard {\\n  table.caption: Table\\n}\\n\"\n    accept \"{ iso-standard.meta.identifier.docnumber }\\n\"\n    accept \"review(name: ISO) {\\nA note.\\n}\\n\"\n    accept \"~~\\ntype: iso-standard.section.normref\\ntitle: Normative References\\n\"\n  }\n}",
  },
};

// Verbatim excerpts from the Selagraph edition-5 grammar source,
// `selagraph/grammar/selagraph.parg` in selagraph/selagraph-rs — the PARG
// source parsanol compiles into `selagraph.artifact.json`, the sealed artifact
// the engine loads. Every `code` value below is an exact slice of that file at
// the recorded line range — nothing is paraphrased, reindented or modernised.
// `lines` is the provenance, shown on the site alongside the source name.

export const grammarExcerpts = {

  grammar_declaration: {
    source: "selagraph.parg",
    lines: "18",
    code: "grammar Selagraph version \"5.0.0\" {",
  },

  grammar_header: {
    source: "selagraph.parg",
    lines: "1\u201316",
    code: "# Selagraph edition-5 grammar \u2014 PARG single source of truth.\n#\n# The grammar of Selagraph Core I (syntax v2). Selagraph R7, *Grammar\n# reference*, states the same productions in EBNF; this file is the source\n# parsanol compiles into `selagraph.artifact.json`, the sealed artifact the\n# engine loads (selagraph/selagraph#16).\n#\n# The block layer (`document` entry) is line oriented: every construct is one\n# rule with typed captures, and the engine nests sections by their depth,\n# resolves declarations by their context and reads values by their form. The\n# inline layer (`inline` entry) reads inline content: inline constructs\n# beginning with `type:`, interpolations, and plain text between them.\n#\n# Syntax v1 forms are not productions of this grammar: there is no preamble\n# marker, no mode directive, no bracket declaration list, no single-bar\n# pipeline and no `when`.",
  },

  entry_document: {
    source: "selagraph.parg",
    lines: "114",
    code: "  entry document: document",
  },

  entry_inline: {
    source: "selagraph.parg",
    lines: "125",
    code: "  entry inline: inline_document",
  },

  terminals: {
    source: "selagraph.parg",
    lines: "20\u201335",
    code: "  # ---- terminals ----\n  any_char = %x00-10FFFF\n  newline = (\"\\n\" / \"\\r\\n\")\n  line_char = (!(\"\\n\" / \"\\r\") any_char)\n  line_text = (1*line_char)\n  rest_of_line = (*line_char)\n  space = (\" \" / \"\\t\")\n  spaces = (*space)\n  blank_line = ((spaces newline) / (1*space !any_char))\n\n  name_char = (%x41-5A / %x61-7A / %x30-39 / \"_\" / \"-\")\n  name_segment = (1*name_char)\n  dotted_name = (name_segment *(1*(\".\" name_segment)))\n\n  tilde_run = ((2*6\"~\") !\"~\")\n  over_deep = ((7*\"~\") !\"~\")",
  },

  heading_rule: {
    source: "selagraph.parg",
    lines: "49\u201355",
    code: "  # ---- headings ----\n  # `~~ Title` opens a section; its depth is the tilde count (two to six).\n  # A bare tilde run opens an untitled heading. Seven or more tildes is a\n  # diagnostic (SG-Lex-008), captured so the reader can report it.\n  heading = (((spaces as indent) (tilde_run as depth) 1*\" \" (rest_of_line as title) newline) as heading)\n  bare_heading = (((spaces as indent) (tilde_run as depth) spaces newline) as bare_heading)\n  bad_heading = (((spaces as indent) (over_deep as depth) spaces (rest_of_line as title) newline) as bad_heading)",
  },

  brace_forms: {
    source: "selagraph.parg",
    lines: "70\u201390",
    code: "  # ---- declarations and the brace forms ----\n  # `key: value` \u2014 the value is one of the forms of Core I: phrase, list,\n  # map, expression (`= expr`), text block (`|`), or empty (`key:` opens an\n  # indented body in the indentation style).\n  declaration = (((spaces as indent) (dotted_name as key) spaces \":\" (rest_of_line as value) newline) as declaration)\n\n  # `key: {` \u2026 `}` \u2014 a map literal in the delimiter style.\n  map_block = (((spaces as indent) (dotted_name as key) spaces \":\" spaces \"{\" spaces newline) (block_body as body) (close_brace)) as map_block\n\n  # `head {` \u2026 `}` \u2014 a group or component, or a statement block (a loop,\n  # a template or a view): the head decides which (the engine reads it).\n  group_head = (1*(!(\"{\" / \"\\n\" / \"\\r\") any_char))\n  group_block = (((spaces as indent) (group_head as head) spaces \"{\" spaces newline) (block_body as body) (close_brace)) as group_block\n\n  # One-line forms: `{ type: note | \u2026 }`, `key: { x: 1, y: 2 }`,\n  # `verification { method: inspection }`. A one-line group is keyed by a\n  # name; prose that ends in a brace span is a paragraph with an inline\n  # construct.\n  one_line_block = (((spaces as indent) \"{\" spaces (one_line_content as body) spaces \"}\" spaces newline) as one_line_block)\n  one_line_map = (((spaces as indent) (dotted_name as key) spaces \":\" spaces \"{\" spaces (one_line_content as body) spaces \"}\" spaces newline) as one_line_map)\n  one_line_group = (((spaces as indent) (dotted_name as head) spaces \"{\" spaces (one_line_content as body) spaces \"}\" spaces newline) as one_line_group)",
  },

  statement_lines: {
    source: "selagraph.parg",
    lines: "92\u201397",
    code: "  # ---- statement lines ----\n  # `use iso-standard`, `use rice from \"models/rice.selm\"`, `include \"path\"`\n  # `as name`, `data limits from \"limits.yaml\" as limit-set`, `let answer =\n  # expr`, `assert expr`. The rest of the line is captured for the engine.\n  statement_keyword = (\"use\" / \"include\" / \"data\" / \"let\" / \"assert\")\n  statement_line = (((spaces as indent) (statement_keyword as keyword) 1*\" \" (rest_of_line as text) newline) as statement_line)",
  },

  document_rule: {
    source: "selagraph.parg",
    lines: "113\u2013114",
    code: "  document = ((*(block_item)) as body)\n  entry document: document",
  },

  inline_layer: {
    source: "selagraph.parg",
    lines: "116\u2013125",
    code: "  # ---- the inline layer ----\n  # An inline construct begins with a `type:` declaration: `{ type: \u2026 |\n  # content }`. Any other brace span is an interpolation `{ expr }`.\n  inline_brace_content = (*(braced_text / !(\"}\" / \"\\n\" / \"\\r\") any_char))\n  inline_construct = (\"{\" spaces \"type\" spaces \":\" ((1*(!(\"|\" / \"}\" / \"\\n\" / \"\\r\") any_char)) as head) [( \"|\" (inline_brace_content as content))] \"}\" ) as inline_construct\n  interpolation = (\"{\" spaces ((1*(!(\"}\" / \"\\n\" / \"\\r\") any_char)) as expr) \"}\" ) as interpolation\n  text_run = ((1*(!((\"{\" / \"\\n\" / \"\\r\")) any_char)) as text)\n\n  inline_document = ((*(inline_construct / interpolation / text_run)) as pieces)\n  entry inline: inline_document",
  },
};

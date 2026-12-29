// Verbatim excerpts from `rice.sel`, the reference corpus of Selagraph. The
// syntax reference on this site quotes the edition-4 corpus (the document as
// it stood before the edition-5 rewrite), whose text is reproduced here at the
// recorded line ranges; `rice_edition5_open` is the opening of the edition-5
// model fill-in that `rice.sel` is today. Every `code` value below is an exact
// slice — nothing is paraphrased, reindented or modernised. `lines` is the
// provenance, shown on the site.

export const excerpts = {

  rice_edition5_open: {
    lines: "1–30",
    code: "use iso-standard\nuse glossarist\nuse relaton\nuse pubid\nuse math\nuse units\n\ntype: iso-standard.document\n\niso-standard {\n  section.refsig: Clause\n  table.caption: Table\n  example.caption: Figure\n  appendix {\n    caption: Annex\n    refsig: Annex\n  }\n}\n\nmeta {\n  locale: \"en\"\n  script: latn\n  revdate: 2016-05-01\n}\n\ndocument {\n  toc:\n  sectnumlevels: 7\n  xrefstyle: short\n}",
  },
  document_open: {
    lines: "1–7",
    code: "#!/usr/bin/env selagraph\n\n`preamble\nmode: interpretive\n\nuse iso-standard\nuse stem",
  },
  module_import: {
    lines: "6–7",
    code: "use iso-standard\nuse stem",
  },
  module_config: {
    lines: "51–66",
    code: "iso-standard {\n\n  contributor {\n    technical-committee: 34, Food products\n    subcommittee: 4, Cereals and pulses\n    workgroup: 3, Rice Group\n  }\n\n  appendix:\n    caption: Annex\n    refsig: Annex\n\n  section.refsig: Clause\n  table.caption: Table\n  example.caption: Figure\n}",
  },
  metadata_named: {
    lines: "9–29",
    code: "iso-standard.meta {\n  title {\n    lang.en {\n      intro: Cereals and pulses\n      main: Specifications and test methods\n      part: Rice\n    }\n    lang.fr {\n      intro: Céréales et légumineuses\n      main: Spécification et méthodes d'essai\n      part: Riz\n    }\n  }\n\n  identifier {\n    docnumber:      17301\n    tc-docnumber:   3321\n    ref-docnumber:  ISO 17301-1:2016(E)\n    partnumber:     1\n    edition:        2\n  }",
  },
  metadata_identifier: {
    lines: "23–29",
    code: "  identifier {\n    docnumber:      17301\n    tc-docnumber:   3321\n    ref-docnumber:  ISO 17301-1:2016(E)\n    partnumber:     1\n    edition:        2\n  }",
  },
  metadata_scalars: {
    lines: "31–36",
    code: "  copyright-year: 2016\n  type: international-standard\n  docstage: 30\n  docsubstage: 92\n  draft: true\n}",
  },
  metadata_generic: {
    lines: "38–42",
    code: "meta {\n  language: en\n  script:   latn\n  revdate:  2016-05-01\n}",
  },
  document_config: {
    lines: "44–48",
    code: "document {\n  toc:\n  sectnumlevels: 7\n  xrefstyle: short\n}",
  },
  typed_section: {
    lines: "172–176",
    code: "~~ Scope\ntype: iso-standard.section.scope\n\nThis document specifies minimum requirements and test methods for rice\n(_Oryza sativa L._).",
  },
  typed_section_attrs: {
    lines: "184–187",
    code: "~~ Normative References\ntype: iso-standard.section.normref\n\niso-standard.normref.boilerplate(only: below)",
  },
  typed_section_ref: {
    lines: "74–77",
    code: "~~ Foreword\ntype: iso-standard.section.foreword\n\n<iso-standard.foreword.boilerplate>",
  },
  foreword: {
    lines: "74–105",
    code: "~~ Foreword\ntype: iso-standard.section.foreword\n\n<iso-standard.foreword.boilerplate>\n\nThis document was prepared by\nTechnical Committee { this.iso-standard.meta.author.tc },\nSubcommittee SC { this.iso-standard.meta.author.sc }.\n\nThis second edition cancels and replaces the first edition\n({ this.iso-standard.meta.shortref.skip(:edition) }),\nwhich has been technically revised.\n\nThe main changes compared to the previous edition are:\n\n* updated normative references;\n* deletion of 4.3.\n\nA list of all parts in the ISO { iso-standard.meta.identifier.docnumber }\nseries can be found on the ISO website.\n\nreview(\n  name: ISO\n  date: 20170101\n  from: this.foreword\n  to: this.foreword\n) {\nA Foreword shall appear in each document. The generic text is shown here. It\ndoes not contain requirements, recommendations or permissions.\n\nFor further information on the Foreword, see *ISO/IEC Directives, Part 2, 2016, Clause 12.*\n}",
  },
  interpolation_tc: {
    lines: "79–81",
    code: "This document was prepared by\nTechnical Committee { this.iso-standard.meta.author.tc },\nSubcommittee SC { this.iso-standard.meta.author.sc }.",
  },
  interpolation_ref: {
    lines: "83–85",
    code: "This second edition cancels and replaces the first edition\n({ this.iso-standard.meta.shortref.skip(:edition) }),\nwhich has been technically revised.",
  },
  interpolation_doc: {
    lines: "92–93",
    code: "A list of all parts in the ISO { iso-standard.meta.identifier.docnumber }\nseries can be found on the ISO website.",
  },
  interpolation_list: {
    lines: "199–201",
    code: "rule normative-refs {\n  for ref in norm_refs { entry(ref) }\n}",
  },
  interpolation_bare: {
    lines: "468",
    code: ". a reference to this document (i.e. ISO {docnumber}-{partnumber});",
  },
  term_minimal: {
    lines: "242–248",
    code: "~~~ parboiled rice\n\ndef: rice whose starch has been fully gelatinized by soaking _paddy_ (<<paddy>>) rice or _husked rice_ (<<husked_rice>>) in water followed by a heat treatment and a drying process\n\n~~~ waxy rice\n\ndef: variety of rice whose kernels have a white and opaque appearance",
  },
  term_note: {
    lines: "246–250",
    code: "~~~ waxy rice\n\ndef: variety of rice whose kernels have a white and opaque appearance\n\nNOTE: The starch of waxy rice consists almost entirely of amylopectin. The kernels have a tendency to stick together after cooking.",
  },
  term_fields: {
    lines: "252–257",
    code: "~~~ extraneous matter\nalt: EM\ndomain: rice\ndef: organic and inorganic components other than whole or broken kernels\n\nexample: Foreign seeds, husks, bran, sand, dust.",
  },
  term_object: {
    lines: "211–218",
    code: "iso-standard.term (\n  term = paddy\n  alt = [paddy rice, rough rice]\n  definition = rice retaining its husk after threshing\n  source {\n    document = iso7301.section(3.1)\n  }\n}",
  },
  term_abbrev: {
    lines: "260–265",
    code: "~~~ HDK\nr: hdk\nalt: heat-damaged kernel\ndef: kernel, whole or broken, which has changed its normal colour as a result of heating\n\nNOTE: This category includes whole or broken kernels that are yellow due to alteration. Parboiled rice in a batch of non-parboiled rice is also included in this category.",
  },
  xref_annex: {
    lines: "142–148",
    code: "~~~ Patent Notice\ntype: iso-standard.section.clause\n\nThe International Organization for Standardization (ISO) draws\nattention to the fact that it is claimed that compliance with\nthis document may involve the use of a patent concerning sample\ndividers given in <<AnnexA>> and shown in <<figureA-1>>.",
  },
  xref_locality: {
    lines: "286",
    code: "source: <<iso20483,section 3.1>>",
  },
  xref_term: {
    lines: "267–268",
    code: "~~~ damaged kernel\ndef: kernel, whole or broken, showing obvious deterioration due to moisture, pests, disease or other causes, but excluding _HDK_ (<hdk>)",
  },
  xref_figure: {
    lines: "410",
    code: "Determine the gelatinization time, stem:[t_90], for rice kernels during cooking. An example of a typical curve is given in <<figureC-1>>. Three typical stages of gelatinization are shown in <<figureC-2>>.",
  },
  xref_table: {
    lines: "373",
    code: "NOTE: This table is based on <<iso7301,table 1>>.",
  },
  xref_bibliography: {
    lines: "793–797",
    code: "[bibliography]\n~~ Bibliography\ntype: iso-standard.section.bibliography\n\n* [[[iso3696,ISO 3696]]], _Water for analytical laboratory use -- Specification and test methods_",
  },
  anchor_block: {
    lines: "488–490",
    code: "[[AnnexA]]\n[appendix,obligation=normative]\n~~ Determination of defects",
  },
  review_annotation: {
    lines: "95–105",
    code: "review(\n  name: ISO\n  date: 20170101\n  from: this.foreword\n  to: this.foreword\n) {\nA Foreword shall appear in each document. The generic text is shown here. It\ndoes not contain requirements, recommendations or permissions.\n\nFor further information on the Foreword, see *ISO/IEC Directives, Part 2, 2016, Clause 12.*\n}",
  },
  sigil_ladder_top: {
    lines: "317–321",
    code: "~~ Specifications\ntype: iso-standard.section.clause\n\n~~~ General, organoleptic and health characteristics\ntype: iso-standard.section.clause",
  },
  sigil_ladder: {
    lines: "414–420",
    code: "~~~ Husked rice yield\ntype: iso-standard.section.clause\n\n~~~~ Determination\ntype: iso-standard.section.clause\n\nCAUTION: Only use paddy or parboiled rice for the determination of husked rice yield.",
  },
  sigil_ladder_deep: {
    lines: "424–430",
    code: "~~~~ Precision\ntype: iso-standard.section.clause\n\n~~~~~ Interlaboratory test\ntype: iso-standard.section.clause\n\nThe results of an interlaboratory test are given in <<AnnexD>> for information",
  },
};

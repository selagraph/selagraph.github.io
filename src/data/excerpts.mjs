// Verbatim excerpts from `rice.sel`, the sample Selagraph document in the
// selagraph/selagraph repository. Every `code` value below is an exact
// slice of that file at the recorded line range — nothing is paraphrased,
// reindented or modernised. `lines` is the provenance, shown on the site.

export const excerpts = {

  document_open: {
    lines: "1–6",
    code: "#!/usr/bin/env selagraph\n\n`preamble\n\nuse iso-standard\nuse stem",
  },
  module_import: {
    lines: "5–6",
    code: "use iso-standard\nuse stem",
  },
  module_config: {
    lines: "50–65",
    code: "iso-standard {\n\n  contributor {\n    technical-committee: 34, Food products\n    subcommittee: 4, Cereals and pulses\n    workgroup: 3, Rice Group\n  }\n\n  appendix:\n    caption: Annex\n    refsig: Annex\n\n  section.refsig: Clause\n  table.caption: Table\n  example.caption: Figure\n}",
  },
  metadata_named: {
    lines: "8–28",
    code: "iso-standard.meta {\n  title {\n    lang.en {\n      intro: Cereals and pulses\n      main: Specifications and test methods\n      part: Rice\n    }\n    lang.fr {\n      intro: Céréales et légumineuses\n      main: Spécification et méthodes d'essai\n      part: Riz\n    }\n  }\n\n  identifier {\n    docnumber:      17301\n    tc-docnumber:   3321\n    ref-docnumber:  ISO 17301-1:2016(E)\n    partnumber:     1\n    edition:        2\n  }",
  },
  metadata_identifier: {
    lines: "22–28",
    code: "  identifier {\n    docnumber:      17301\n    tc-docnumber:   3321\n    ref-docnumber:  ISO 17301-1:2016(E)\n    partnumber:     1\n    edition:        2\n  }",
  },
  metadata_scalars: {
    lines: "30–35",
    code: "  copyright-year: 2016\n  type: international-standard\n  docstage: 30\n  docsubstage: 92\n  draft: true\n}",
  },
  metadata_generic: {
    lines: "37–41",
    code: "meta {\n  language: en\n  script:   latn\n  revdate:  2016-05-01\n}",
  },
  document_config: {
    lines: "43–47",
    code: "document {\n  toc:\n  sectnumlevels: 7\n  xrefstyle: short\n}",
  },
  typed_section: {
    lines: "163–167",
    code: "~~ Scope\n  type: iso-standard.section.scope\n\nThis document specifies minimum requirements and test methods for rice\n(_Oryza sativa L._).",
  },
  typed_section_attrs: {
    lines: "175–179",
    code: "~~\ntype: iso-standard.section.normref\ntitle: Normative References\n\niso-standard.normref.boilerplate(only: below)",
  },
  typed_section_ref: {
    lines: "68–70",
    code: "~~ { iso-standard.foreword }\n\n<iso-standard.foreword.boilerplate>",
  },
  foreword: {
    lines: "68–98",
    code: "~~ { iso-standard.foreword }\n\n<iso-standard.foreword.boilerplate>\n\nThis document was prepared by\nTechnical Committee { this.iso-standard.meta.author.tc },\nSubcommittee SC { this.iso-standard.meta.author.sc }.\n\nThis second edition cancels and replaces the first edition\n({ this.iso-standard.meta.shortref.skip(:edition) }),\nwhich has been technically revised.\n\nThe main changes compared to the previous edition are:\n\n* updated normative references;\n* deletion of 4.3.\n\nA list of all parts in the ISO { iso-standard.meta.identifier.docnumber }\nseries can be found on the ISO website.\n\nreview(\n  name: ISO\n  date: 20170101\n  from: this.foreword\n  to: this.foreword\n) {\nA Foreword shall appear in each document. The generic text is shown here. It\ndoes not contain requirements, recommendations or permissions.\n\nFor further information on the Foreword, see *ISO/IEC Directives, Part 2, 2016, Clause 12.*\n}",
  },
  interpolation_tc: {
    lines: "72–74",
    code: "This document was prepared by\nTechnical Committee { this.iso-standard.meta.author.tc },\nSubcommittee SC { this.iso-standard.meta.author.sc }.",
  },
  interpolation_ref: {
    lines: "76–78",
    code: "This second edition cancels and replaces the first edition\n({ this.iso-standard.meta.shortref.skip(:edition) }),\nwhich has been technically revised.",
  },
  interpolation_doc: {
    lines: "85–86",
    code: "A list of all parts in the ISO { iso-standard.meta.identifier.docnumber }\nseries can be found on the ISO website.",
  },
  interpolation_list: {
    lines: "191",
    code: "{ norm_refs.as_list }",
  },
  interpolation_bare: {
    lines: "439",
    code: ". a reference to this document (i.e. ISO {docnumber}-{partnumber});",
  },
  term_minimal: {
    lines: "230–236",
    code: "~~~ parboiled rice\n\ndef: rice whose starch has been fully gelatinized by soaking _paddy_ (<<paddy>>) rice or _husked rice_ (<<husked_rice>>) in water followed by a heat treatment and a drying process\n\n~~~ waxy rice\n\ndef: variety of rice whose kernels have a white and opaque appearance",
  },
  term_note: {
    lines: "234–238",
    code: "~~~ waxy rice\n\ndef: variety of rice whose kernels have a white and opaque appearance\n\nNOTE: The starch of waxy rice consists almost entirely of amylopectin. The kernels have a tendency to stick together after cooking.",
  },
  term_fields: {
    lines: "240–245",
    code: "~~~ extraneous matter\nalt: EM\ndomain: rice\ndef: organic and inorganic components other than whole or broken kernels\n\nexample: Foreign seeds, husks, bran, sand, dust.",
  },
  term_object: {
    lines: "199–206",
    code: "iso-standard.term (\n  term = paddy\n  alt = [paddy rice, rough rice]\n  definition = rice retaining its husk after threshing\n  source {\n    document = iso7301.section(3.1)\n  }\n}",
  },
  term_abbrev: {
    lines: "248–253",
    code: "~~~ HDK\nr: hdk\nalt: heat-damaged kernel\ndef: kernel, whole or broken, which has changed its normal colour as a result of heating\n\nNOTE: This category includes whole or broken kernels that are yellow due to alteration. Parboiled rice in a batch of non-parboiled rice is also included in this category.",
  },
  xref_annex: {
    lines: "134–139",
    code: "~~~ Patent Notice\n\nThe International Organization for Standardization (ISO) draws\nattention to the fact that it is claimed that compliance with\nthis document may involve the use of a patent concerning sample\ndividers given in <<AnnexA>> and shown in <<figureA-1>>.",
  },
  xref_locality: {
    lines: "274",
    code: "source: <<iso20483,section 3.1>>",
  },
  xref_term: {
    lines: "255–256",
    code: "~~~ damaged kernel\ndef: kernel, whole or broken, showing obvious deterioration due to moisture, pests, disease or other causes, but excluding _HDK_ (<hdk>)",
  },
  xref_figure: {
    lines: "388",
    code: "Determine the gelatinization time, stem:[t_90], for rice kernels during cooking. An example of a typical curve is given in <<figureC-1>>. Three typical stages of gelatinization are shown in <<figureC-2>>.",
  },
  xref_table: {
    lines: "358",
    code: "NOTE: This table is based on <<iso7301,table 1>>.",
  },
  xref_bibliography: {
    lines: "737–740",
    code: "[bibliography]\n~~ Bibliography\n\n* [[[iso3696,ISO 3696]]], _Water for analytical laboratory use -- Specification and test methods_",
  },
  anchor_block: {
    lines: "457–459",
    code: "[[AnnexA]]\n[appendix,obligation=normative]\n~~ Determination of defects",
  },
  review_annotation: {
    lines: "88–98",
    code: "review(\n  name: ISO\n  date: 20170101\n  from: this.foreword\n  to: this.foreword\n) {\nA Foreword shall appear in each document. The generic text is shown here. It\ndoes not contain requirements, recommendations or permissions.\n\nFor further information on the Foreword, see *ISO/IEC Directives, Part 2, 2016, Clause 12.*\n}",
  },
  sigil_ladder_top: {
    lines: "305–307",
    code: "~~ Specifications\n\n~~~ General, organoleptic and health characteristics",
  },
  sigil_ladder: {
    lines: "392–396",
    code: "~~~ Husked rice yield\n\n~~~~ Determination\n\nCAUTION: Only use paddy or parboiled rice for the determination of husked rice yield.",
  },
  sigil_ladder_deep: {
    lines: "400–404",
    code: "~~~~ Precision\n\n~~~~~ Interlaboratory test\n\nThe results of an interlaboratory test are given in <<AnnexD>> for information",
  },
};

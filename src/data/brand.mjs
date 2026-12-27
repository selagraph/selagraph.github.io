// The identity the site speaks in: the name, the mark, the palette.
//
// This is a fact sheet, not a style guide in the abstract. The etymology is the
// site's own fact and the hero thesis of /about/. Every hex below is a token
// already declared in src/styles/global.css — the site's palette, restated here
// so the brand page can describe it — and scripts/site-conformance-check.mjs
// holds the built stylesheet to every one of them, so the About page can never
// show a colour the site does not use.

export const brand = {
  name: {
    word: "Selagraph",
    /** The two morphemes, and what each commits the language to. */
    morphemes: [
      {
        form: "sela",
        gloss: "light",
        means: [
          "Illumination: light is what lets a document see itself. In evaluation it queries its own structure, its types and its modules, and computes over its own graph.",
          "Speed: light is what is quick and unburdened. The program runs on the model the parser already built, with no second pass over the text.",
        ],
      },
      {
        form: "graph",
        gloss: "write",
        means: [
          "The graph of photography and typography, from the Greek graphein, to write. It commits the language to being written: text, in any editor, that diffs as text.",
          "The model is written too. A vocabulary is authored in LML, the LutaML Model Language, and imported by the document that uses it — one program reads the model and the document.",
        ],
      },
    ],
    /** The two together — the phrase the site's hero, footer and meta carry. */
    phrase: "writing with light",
    /** What the phrase claims, and why it is true of this language. */
    thesis:
      "programmative writing that is native and fast, because the program is the document's own model rather than a layer added over it.",
    /** The name is the two halves in one word. */
    halves: [
      { form: "graph", half: "the written graph", says: "the document you write" },
      { form: "sela", half: "the light", says: "what the document can see of itself" },
    ],
  },

  mark: {
    sigil: "~~",
    form: "the two tildes that open a section",
    why: "The syntax is a ladder of such sigils — ~~ for a section, ~~~ for a subdivision — and the mark takes the first rung as its emblem. The favicon draws the same two tildes, as two strokes.",
  },

  /**
   * The palette, from src/styles/global.css. `token` is the token's own name
   * (--color-sigil, --color-struct, …); `dark` and `light` are its two values,
   * because the site has two themes and a brand colour is both of them.
   */
  palette: [
    {
      name: "Sigil amber",
      token: "sigil",
      dark: "#e8b44a",
      light: "#8a5f00",
      means: "Structure — the tilde ladder, and the mark itself.",
    },
    {
      name: "Declared teal",
      token: "struct",
      dark: "#7fd0c0",
      light: "#0d6a5b",
      means: "A declared name — use, a key, a block, a module.",
    },
    {
      name: "Reference rose",
      token: "ref",
      dark: "#e08fae",
      light: "#a12f63",
      means: "A typed reference — { … }, < … >, << … >>.",
    },
    {
      name: "Ink",
      token: "ink",
      dark: "#e7eaef",
      light: "#1a1c21",
      means: "The text itself.",
    },
    {
      name: "Ground",
      token: "ground",
      dark: "#0e1116",
      light: "#f7f5f0",
      means: "The page the text stands on.",
    },
  ],
};

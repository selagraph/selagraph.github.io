// Shared playground state helpers: the default document and the `?doc=`
// permalink encoding.
//
// A `doc` query parameter is either a sample slug (e.g. `?doc=notebook`) or
// the encoded source of a custom document (`?doc=z:<base64url>`). Decoding is
// bounded and never evaluates anything; the source only ever fills the
// textarea.

export const DEFAULT_DOCUMENT = `~~ A notebook-style document
type: iso-standard.section.clause

Prose, declarations and derived output live in one document.

let moisture = 15 %

The limit is { moisture }.

{
type: note

The moisture limit is { moisture }.
}

assert count(sections[? type ~= "*.clause"]) >= 1
`;

const MAX_DECODED_LENGTH = 200000;

function encodeBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeBase64Url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const withPadding = padded + "=".repeat((4 - (padded.length % 4)) % 4);
  const binary = atob(withPadding);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Encode a document source as a `?doc=` value. */
export function encodeDocParam(source) {
  return `z:${encodeBase64Url(source)}`;
}

/**
 * Decode a `?doc=` query value.
 *
 * Returns `{ kind: "slug", slug }` for a slug, `{ kind: "source", source }`
 * for an encoded document, or `{ kind: "none" }` when the value is missing,
 * malformed or too large.
 */
export function decodeDocParam(value) {
  if (!value || typeof value !== "string") return { kind: "none" };
  if (value.startsWith("z:")) {
    try {
      const source = decodeBase64Url(value.slice(2));
      if (!source || source.length > MAX_DECODED_LENGTH) return { kind: "none" };
      return { kind: "source", source };
    } catch {
      return { kind: "none" };
    }
  }
  if (/^[a-z0-9-]+$/.test(value)) return { kind: "slug", slug: value };
  return { kind: "none" };
}

/**
 * Resolve a `?doc=` value against the available presets.
 *
 * `presets` is a map slug -> source. Returns `{ slug, source, found }`; an
 * unknown slug resolves to the default document with `found: false`.
 */
export function resolveDocParam(value, presets, defaultSource = DEFAULT_DOCUMENT) {
  const decoded = decodeDocParam(value);
  if (decoded.kind === "slug" && presets && Object.prototype.hasOwnProperty.call(presets, decoded.slug)) {
    return { slug: decoded.slug, source: presets[decoded.slug], found: true };
  }
  if (decoded.kind === "source") {
    return { slug: "custom", source: decoded.source, found: true };
  }
  return { slug: "default", source: defaultSource, found: decoded.kind === "none" && !value };
}

/** The `?doc=` value for a source: the preset slug when it matches, else encoded. */
export function docParamFor(source, presets, selectedSlug) {
  if (
    selectedSlug &&
    selectedSlug !== "custom" &&
    selectedSlug !== "default" &&
    presets &&
    presets[selectedSlug] === source
  ) {
    return selectedSlug;
  }
  if (presets) {
    for (const [slug, presetSource] of Object.entries(presets)) {
      if (presetSource === source) return slug;
    }
  }
  if (source === DEFAULT_DOCUMENT) return "default";
  return encodeDocParam(source);
}

/** The full permalink URL for a document source. */
export function permalinkFor(baseHref, source, presets, selectedSlug) {
  const url = new URL(baseHref);
  url.search = `?doc=${docParamFor(source, presets, selectedSlug)}`;
  url.hash = "";
  return url.href;
}

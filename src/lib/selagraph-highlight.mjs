// A small line-oriented highlighter for Selagraph excerpts.
//
// It is deliberately not a parser. It recognises only the surface forms that
// appear in the sample document, and it exists for one reason: the sigils —
// the tilde ladder, the brace of an interpolation, the angle of a reference —
// have to be visually separable from prose at a glance.
//
// Each line becomes a list of { text, cls } segments; `cls` is null for plain
// text. Nothing here interprets the document, so an unrecognised construct
// degrades to plain text rather than to a wrong colour.

const PLAIN = null;

// Token matchers tried, in order, at the current position of a scan.
const MATCHERS = [
  { re: /~{2,6}/y, cls: "sg-sigil", depth: true },
  { re: /<<[^<>\n]{1,80}>>/y, cls: "sg-xref" },
  { re: /<[^<>\n]{1,80}>/y, cls: "sg-ref" },
  { re: /\{[^{}\n]{0,120}\}/y, cls: "sg-interp" },
  { re: /\[\[[^\]\n]{1,80}\]\]/y, cls: "sg-anchor" },
  { re: /\{|\}|\(|\)|\[|\]/y, cls: "sg-punct" },
  { re: /\b(?:nil|true|false)\b/y, cls: "sg-value" },
  { re: /\b\d[\d.,]*\b/y, cls: "sg-value" },
  // Emphasis runs before the call matcher so `_HDK_ (` is emphasis, not a call.
  { re: /\*(?=[A-Za-z])[^*\n]{1,120}\*/y, cls: "sg-emph" },
  { re: /_(?=[A-Za-z])[^_\n]{1,80}_/y, cls: "sg-emph" },
  { re: /\b[A-Za-z_][\w.-]*(?=\s*(?::|\{))/y, cls: "sg-key" },
  { re: /\b[A-Za-z_][\w-]*(?=\s*=)/y, cls: "sg-key" },
  { re: /\b[A-Za-z_][\w.-]*[A-Za-z_0-9]\s*(?=\()/y, cls: "sg-call" },
  { re: /\b[A-Za-z_][\w.-]*\.[A-Za-z_][\w.-]*/y, cls: "sg-path" },
  { re: /:{1,2}|=/y, cls: "sg-punct" },
];

// Line-start forms. These depend on being at the first non-space character,
// which a position scan cannot see, so they are tried once per line.
const LINE_START = [
  { re: /#![^\n]*/y, cls: "sg-shebang" },
  { re: /\/\/[^\n]*/y, cls: "sg-comment" },
  { re: /`\w+/y, cls: "sg-keyword" },
  { re: /use(?=\s)/y, cls: "sg-keyword", then: { re: /\s+([\w.-]+)/y, cls: "sg-module" } },
  { re: /module(?=\s)/y, cls: "sg-keyword", then: { re: /\s+([\w.-]+)/y, cls: "sg-module" } },
  { re: /(?:type|meta|fn|rule|assert)\b/y, cls: "sg-keyword" },
  { re: /\[\[[^\]\n]{1,80}\]\]/y, cls: "sg-anchor" },
  { re: /\[[^\]\n]{0,120}\]/y, cls: "sg-attr" },
  { re: /(?:\|===|\+{4,}|_{4,}|-{2,})[^\n]*/y, cls: "sg-fence" },
];


function matchAt(re, text, index) {
  re.lastIndex = index;
  const hit = re.exec(text);
  if (!hit) return null;
  return { text: hit[0], end: index + hit[0].length, groups: hit.slice(1) };
}

function push(segments, text, cls, extra) {
  if (!text) return;
  const last = segments[segments.length - 1];
  if (last && last.cls === cls && !extra) {
    last.text += text;
    return;
  }
  segments.push({ text, cls, ...extra });
}

/** Tokenize one line of Selagraph into styled segments. */
export function tokenizeLine(line) {
  const segments = [];
  const lead = /^[ \t]*/.exec(line)[0];
  push(segments, lead, PLAIN);
  let i = lead.length;

  for (const starter of LINE_START) {
    const hit = matchAt(starter.re, line, i);
    if (!hit) continue;
    push(segments, hit.text, starter.cls);
    i = hit.end;
    if (starter.then) {
      const next = matchAt(starter.then.re, line, i);
      if (next) {
        push(segments, next.text.slice(0, next.text.length - next.groups[0].length), PLAIN);
        push(segments, next.groups[0], starter.then.cls);
        i = next.end;
      }
    }
    break;
  }

  while (i < line.length) {
    let matched = null;
    for (const matcher of MATCHERS) {
      const hit = matchAt(matcher.re, line, i);
      if (!hit) continue;
      matched = { hit, matcher };
      break;
    }
    if (!matched) {
      // Advance one character. A wider jump would swallow the next number,
      // keyword or dotted path, and a token lost that way is a token silently
      // recoloured as prose.
      push(segments, line[i], PLAIN);
      i += 1;
      continue;
    }
    const { hit, matcher } = matched;
    const extra = matcher.depth ? { depth: hit.text.length } : undefined;
    push(segments, hit.text, matcher.cls, extra);
    i = hit.end;
  }

  if (!segments.length) push(segments, "", PLAIN);
  return segments;
}

/** Tokenize a whole excerpt. */
export function tokenize(code) {
  return code.split("\n").map(tokenizeLine);
}

/** Depth of the tilde ladder opening a line: 0 when the line opens nothing. */
export function sigilDepth(line) {
  const hit = /^(~{2,6})/.exec(line.trimStart());
  return hit ? hit[1].length : 0;
}

/** Escape text for placement in HTML, preserving it byte for byte. */
export function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Render a tokenized line's segments to spans. */
function renderSegments(segments) {
  return segments
    .map((segment) =>
      segment.cls
        ? `<span class="${segment.cls}"${segment.depth ? ` data-depth="${segment.depth}"` : ""}>${escapeHtml(segment.text)}</span>`
        : escapeHtml(segment.text)
    )
    .join("");
}

/**
 * Render a listing to an HTML string.
 *
 * The markup is built here rather than in a template, and it contains no
 * whitespace that is not part of the excerpt. Inside a `pre` — and inside
 * anything with `white-space: pre` — a template's own indentation is rendered
 * literally, which would silently reindent the corpus. Building the string is
 * what keeps a listing verbatim.
 *
 * @param {string} code verbatim Selagraph text
 * @param {{ startLine?: number, mark?: number[] }} options
 *   `startLine` is the line number of the corpus the excerpt begins at, so the
 *   gutter shows real provenance. `mark` lists excerpt-relative lines (1-based)
 *   to mark.
 */
export function renderListing(code, { startLine = 1, mark = [] } = {}) {
  return tokenize(code)
    .map((segments, index) => {
      const number = startLine + index;
      const marked = mark.includes(index + 1) ? " is-marked" : "";
      return (
        `<span class="code-line${marked}" data-line="${number}">` +
        `<span class="code-gutter" aria-hidden="true">${number}</span>` +
        `<span class="code-text">${renderSegments(segments)}</span>` +
        `</span>`
      );
    })
    .join("");
}

/**
 * Render a design-contract snippet to an HTML string.
 *
 * The design is not a slice of rice.sel, so its lines carry no corpus line
 * numbers: a gutter would invent provenance the snippet does not have. They
 * are marked `design-line` rather than `code-line`, so the corpus-verbatim
 * check never mistakes a contract for an excerpt.
 *
 * @param {string} code verbatim Selagraph design text
 * @param {{ mark?: number[] }} options
 *   `mark` lists lines (1-based) to mark.
 */
export function renderDesignListing(code, { mark = [] } = {}) {
  return tokenize(code)
    .map((segments, index) => {
      const marked = mark.includes(index + 1) ? " is-marked" : "";
      return (
        `<span class="design-line${marked}" data-design-line="${index + 1}">` +
        `<span class="code-text">${renderSegments(segments)}</span>` +
        `</span>`
      );
    })
    .join("");
}

export { PLAIN };

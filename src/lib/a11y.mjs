// WCAG 2.2 AA contrast helpers used by scripts/a11y-check.mjs and tests.

export const AA_NORMAL = 4.5;
export const AA_LARGE = 3.0;

export const TEXT_TOKENS = ["ink", "dim", "faint", "sigil", "struct", "ref"];
export const NEUTRAL_TOKENS = ["ink", "dim", "faint"];
export const BACKGROUND_TOKENS = ["ground", "panel", "raised"];

/** Parse the color tokens for the dark default and the light theme. */
export function parseThemeTokens(css) {
  const read = (block) => {
    const tokens = {};
    for (const match of block.matchAll(/--color-([a-z-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) {
      tokens[match[1]] = match[2].toLowerCase();
    }
    return tokens;
  };
  const themeMatch = /@theme\s*\{([\s\S]*?)\n\}/.exec(css);
  const lightMatch = /html\[data-theme=["']light["']\]\s*\{([\s\S]*?)\n\}/.exec(css);
  return {
    dark: read(themeMatch?.[1] ?? ""),
    light: { ...read(themeMatch?.[1] ?? ""), ...read(lightMatch?.[1] ?? "") },
  };
}

function channel(hex) {
  const value = parseInt(hex, 16) / 255;
  return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
}

export function luminance(hex) {
  const clean = hex.replace("#", "");
  const r = channel(clean.slice(0, 2));
  const g = channel(clean.slice(2, 4));
  const b = channel(clean.slice(4, 6));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/** Check every text token against the backgrounds it is used on. */
export function contrastReport(css) {
  const themes = parseThemeTokens(css);
  const rows = [];
  for (const [theme, tokens] of Object.entries(themes)) {
    for (const text of TEXT_TOKENS) {
      const backgrounds = NEUTRAL_TOKENS.includes(text)
        ? BACKGROUND_TOKENS
        : ["ground", "panel"];
      for (const background of backgrounds) {
        const fg = tokens[text];
        const bg = tokens[background];
        if (!fg || !bg) {
          rows.push({ theme, text, background, ratio: 0, pass: false, missing: true });
          continue;
        }
        const ratio = contrastRatio(fg, bg);
        rows.push({
          theme,
          text,
          background,
          foreground: fg,
          backgroundValue: bg,
          ratio,
          pass: ratio >= AA_NORMAL,
        });
      }
    }
  }
  return rows;
}

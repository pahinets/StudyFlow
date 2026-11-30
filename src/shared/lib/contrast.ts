export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

const SHORT_HEX_RE = /^#([0-9a-f]{3})$/i;
const FULL_HEX_RE = /^#([0-9a-f]{6})$/i;

/**
 * Parse a 3-digit or 6-digit CSS hex color string into 8-bit RGB channels.
 */
export function parseHexColor(hex: string): RgbColor {
  const trimmed = hex.trim();
  const shortMatch = SHORT_HEX_RE.exec(trimmed);
  if (shortMatch?.[1]) {
    const [r, g, b] = shortMatch[1].split('');
    return {
      r: Number.parseInt(`${r}${r}`, 16),
      g: Number.parseInt(`${g}${g}`, 16),
      b: Number.parseInt(`${b}${b}`, 16),
    };
  }

  const fullMatch = FULL_HEX_RE.exec(trimmed);
  if (fullMatch?.[1]) {
    const raw = fullMatch[1];
    return {
      r: Number.parseInt(raw.slice(0, 2), 16),
      g: Number.parseInt(raw.slice(2, 4), 16),
      b: Number.parseInt(raw.slice(4, 6), 16),
    };
  }

  throw new Error(`Invalid hex color: ${hex}`);
}

function linearizeChannel(channel255: number): number {
  const srgb = channel255 / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

/**
 * Compute WCAG 2.1 relative luminance for a hex color (range 0..1).
 */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = parseHexColor(hex);
  const rLin = linearizeChannel(r);
  const gLin = linearizeChannel(g);
  const bLin = linearizeChannel(b);
  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

/**
 * Compute WCAG 2.1 contrast ratio between foreground and background hex colors (range 1..21).
 */
export function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check whether two colors satisfy WCAG AA contrast (>= 4.5:1 normal text, >= 3:1 large text or UI).
 */
export function meetsWcagAA(
  foregroundHex: string,
  backgroundHex: string,
  largeText = false,
): boolean {
  const threshold = largeText ? 3 : 4.5;
  return getContrastRatio(foregroundHex, backgroundHex) >= threshold;
}

/**
 * Pick white or dark slate ink for maximum contrast against a solid background hex color.
 */
export function pickContrastingInk(backgroundHex: string): '#ffffff' | '#0f172a' {
  const onWhite = getContrastRatio('#ffffff', backgroundHex);
  const onDark = getContrastRatio('#0f172a', backgroundHex);
  return onWhite >= onDark ? '#ffffff' : '#0f172a';
}

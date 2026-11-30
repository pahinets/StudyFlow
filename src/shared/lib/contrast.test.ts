import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  getContrastRatio,
  getRelativeLuminance,
  meetsWcagAA,
  parseHexColor,
  pickContrastingInk,
} from './contrast';
import { SUBJECT_PALETTE } from './palette';

function extractThemeVars(css: string, blockMarker: string): Record<string, string> {
  const start = css.indexOf(blockMarker);
  if (start === -1) {
    throw new Error(`Missing block ${blockMarker}`);
  }
  const openBrace = css.indexOf('{', start);
  const closeBrace = css.indexOf('}', openBrace);
  const block = css.slice(openBrace + 1, closeBrace);
  const vars: Record<string, string> = {};
  const re = /(--color-[a-z-]+)\s*:\s*(#[0-9a-f]{3,6})\s*;/gi;
  for (const match of block.matchAll(re)) {
    const name = match[1];
    const value = match[2];
    if (name && value) {
      vars[name] = value;
    }
  }
  return vars;
}

const themesCss = fs.readFileSync(
  path.resolve(process.cwd(), 'src/shared/styles/themes.css'),
  'utf8',
);
const lightVars = extractThemeVars(themesCss, ":root[data-theme='light']");
const darkVars = extractThemeVars(themesCss, ":root[data-theme='dark']");

function token(vars: Record<string, string>, name: string): string {
  const val = vars[name];
  if (!val) {
    throw new Error(`Missing token ${name}`);
  }
  return val;
}

describe('contrast helpers', () => {
  it('parses short and full hex colors', () => {
    expect(parseHexColor('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseHexColor('#0f172a')).toEqual({ r: 15, g: 23, b: 42 });
    expect(() => parseHexColor('red')).toThrow();
  });

  it('computes expected relative luminance and contrast ratio bounds', () => {
    expect(getRelativeLuminance('#000000')).toBe(0);
    expect(getRelativeLuminance('#ffffff')).toBe(1);
    expect(getContrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(getContrastRatio('#1d4ed8', '#1d4ed8')).toBeCloseTo(1, 5);
  });

  it('picks high-contrast ink for every subject palette color (WCAG AA UI >= 3:1)', () => {
    for (const color of SUBJECT_PALETTE) {
      const ink = pickContrastingInk(color.hex);
      expect(meetsWcagAA(ink, color.hex, true)).toBe(true);
    }
  });
});

describe('themes.css WCAG AA compliance', () => {
  const themes: Array<{ name: string; vars: Record<string, string> }> = [
    { name: 'light', vars: lightVars },
    { name: 'dark', vars: darkVars },
  ];

  for (const { name, vars } of themes) {
    it(`meets WCAG AA normal text contrast (>= 4.5:1) in ${name} theme`, () => {
      const pairs: Array<[string, string]> = [
        ['--color-text', '--color-bg'],
        ['--color-text', '--color-surface'],
        ['--color-text', '--color-surface-raised'],
        ['--color-text', '--color-surface-subtle'],
        ['--color-text', '--color-primary-soft'],
        ['--color-text-muted', '--color-bg'],
        ['--color-text-muted', '--color-surface'],
        ['--color-text-muted', '--color-surface-subtle'],
        ['--color-primary', '--color-bg'],
        ['--color-primary', '--color-surface'],
        ['--color-primary', '--color-primary-soft'],
        ['--color-on-primary', '--color-primary'],
        ['--color-danger', '--color-surface'],
        ['--color-danger', '--color-danger-soft'],
        ['--color-on-danger', '--color-danger'],
        ['--color-warning', '--color-surface'],
        ['--color-warning', '--color-warning-soft'],
        ['--color-today', '--color-surface'],
        ['--color-today', '--color-today-soft'],
        ['--color-success', '--color-surface'],
        ['--color-success', '--color-success-soft'],
      ];

      for (const [fgKey, bgKey] of pairs) {
        const fg = token(vars, fgKey);
        const bg = token(vars, bgKey);
        const ratio = getContrastRatio(fg, bg);
        expect(ratio, `${name}: ${fgKey} (${fg}) on ${bgKey} (${bg})`).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`meets WCAG AA non-text UI focus contrast (>= 3:1) in ${name} theme`, () => {
      expect(meetsWcagAA(token(vars, '--color-focus-ring'), token(vars, '--color-bg'), true)).toBe(
        true,
      );
      expect(
        meetsWcagAA(token(vars, '--color-focus-ring'), token(vars, '--color-surface'), true),
      ).toBe(true);
    });
  }
});

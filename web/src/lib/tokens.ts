/**
 * The token values, mirrored in TypeScript.
 *
 * `tailwind.config.ts` is the source of truth for what components may *use*;
 * this module exists so the styleguide and the tests can reason about the actual
 * hex values (measuring contrast, asserting the ramp is monotone) without
 * parsing the Tailwind config at runtime. A test asserts the two agree.
 */

export const GROUND = {
  '900': '#0E151C',
  '800': '#141D26',
  '700': '#1C2733',
  '600': '#26333F',
  '500': '#3A4956',
} as const;

export const PAPER = {
  '000': '#F5F6F7',
  '100': '#ECEEF0',
  '200': '#E2E5E8',
} as const;

export const INK = {
  '900': '#0F141A',
  '700': '#39424D',
  '500': '#5C6672',
  '300': '#828B95',
} as const;

export const CHALK = {
  '000': '#F5F6F7',
  '300': '#AEB9C4',
  '500': '#7C8996',
} as const;

export const RULE = {
  heavy: '#8F99A3',
  hair: '#C9CFD5',
  faint: '#E2E5E8',
  ondark: '#26333F',
} as const;

/**
 * The reserved hue: matplotlib tab10 C4, the ink Figure 4 of 1706.03762 uses for
 * head 5's attention beams. Steps generated at fixed OKLCH hue 306.9°.
 */
export const SIGNAL = {
  '900': '#56267b',
  '700': '#6e3b98',
  '500': '#925ebf',
  '400': '#aa77d9',
  '300': '#c490f4',
  '200': '#daadff',
} as const;

/** The two surfaces a mark can be asked to sit on. */
export const SURFACE_PAPER = PAPER['000'];
export const SURFACE_GROUND = GROUND['900'];

/** Steps approved for use on each surface (validated as ordinal ramps). */
export const SIGNAL_ON_PAPER = [SIGNAL['700'], SIGNAL['500'], SIGNAL['400']] as const;
export const SIGNAL_ON_GROUND = [SIGNAL['400'], SIGNAL['300'], SIGNAL['200']] as const;

export const DURATION = {
  fast: 120,
  base: 200,
  slow: 320,
  slower: 560,
} as const;

export const EASING = {
  standard: [0.2, 0, 0, 1],
  enter: [0, 0, 0.2, 1],
  exit: [0.4, 0, 1, 1],
} as const;

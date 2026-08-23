/**
 * WCAG relative-luminance contrast. The styleguide uses this to REPORT the
 * measured ratio of each token against the surface it is meant to sit on, rather
 * than asserting a ratio in prose that can drift out of date when a hex changes.
 */

function srgbChannels(hex: string): [number, number, number] {
  const h = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) {
    throw new Error(`contrast: expected a 6-digit hex colour, received "${hex}"`);
  }
  const read = (i: number): number => Number.parseInt(h.slice(i, i + 2), 16) / 255;
  return [read(0), read(2), read(4)];
}

const linearize = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

export function relativeLuminance(hex: string): number {
  const [r, g, b] = srgbChannels(hex).map(linearize) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/** Formatted to two decimals, the way a contrast checker reports it. */
export function contrastRatio(a: string, b: string): string {
  return `${contrast(a, b).toFixed(2)}:1`;
}

/**
 * The floor a colour must clear for its job.
 * Chart marks need 3:1; body text needs 4.5:1; large text needs 3:1.
 */
export type ContrastJob = 'mark' | 'text' | 'large-text';

const FLOORS: Record<ContrastJob, number> = {
  mark: 3,
  text: 4.5,
  'large-text': 3,
};

export function meetsFloor(a: string, b: string, job: ContrastJob): boolean {
  return contrast(a, b) >= FLOORS[job];
}

export function floorFor(job: ContrastJob): number {
  return FLOORS[job];
}

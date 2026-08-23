/**
 * What it actually takes to hold a model in memory.
 *
 * The models page tells you these weights can be downloaded. It should also tell
 * you what happens next, because "open weight" and "runnable on your machine"
 * are very different claims and the gap between them is several orders of
 * magnitude.
 *
 * This is arithmetic, not a measurement. The formula is shown in the UI so the
 * numbers can be checked rather than trusted.
 */

export type Precision = 'fp16' | 'int8' | 'int4';

export const PRECISIONS: ReadonlyArray<{
  id: Precision;
  label: string;
  bytesPerParam: number;
  note: string;
}> = [
  {
    id: 'fp16',
    label: '16-bit',
    bytesPerParam: 2,
    note: 'How models are usually released. No quality loss, largest footprint.',
  },
  {
    id: 'int8',
    label: '8-bit',
    bytesPerParam: 1,
    note: 'Halves the memory for a small, usually acceptable quality cost.',
  },
  {
    id: 'int4',
    label: '4-bit',
    bytesPerParam: 0.5,
    note: 'The practical floor for running large models locally. Quality cost is real but often tolerable.',
  },
];

export const bytesPerParam = (p: Precision): number =>
  PRECISIONS.find((x) => x.id === p)!.bytesPerParam;

/**
 * Gigabytes needed to hold the weights.
 *
 * Uses TOTAL parameters, never active. This is the point most explanations get
 * wrong: in a mixture-of-experts model any expert may be selected for the next
 * token, so every expert has to be resident. The "37B active" figure describes
 * compute per token, not memory.
 */
export function weightsGB(totalParamsB: number, precision: Precision): number {
  return totalParamsB * bytesPerParam(precision);
}

/**
 * A rough allowance for everything that is not weights — the KV cache, the
 * activations, the runtime. Real usage varies hugely with context length and
 * batch size, so this is deliberately a flat, clearly-labelled margin rather
 * than a precise-looking number that would be wrong in a different way.
 */
export const OVERHEAD = 1.2;

export function totalGB(totalParamsB: number, precision: Precision): number {
  return weightsGB(totalParamsB, precision) * OVERHEAD;
}

export interface Hardware {
  name: string;
  vramGB: number;
}

/** Common accelerators, smallest first. */
export const HARDWARE: readonly Hardware[] = [
  { name: 'RTX 4090', vramGB: 24 },
  { name: 'A100 80GB', vramGB: 80 },
  { name: 'H100 80GB', vramGB: 80 },
];

/** How many of a given card it would take. Always rounds up — you cannot buy 0.4 of a GPU. */
export function unitsNeeded(gb: number, card: Hardware): number {
  return Math.max(1, Math.ceil(gb / card.vramGB));
}

/** A plain-language verdict on where this can run. */
export function verdict(gb: number): string {
  if (gb <= 24) return 'Fits on a single consumer GPU.';
  if (gb <= 80) return 'Needs a single data-centre GPU.';
  if (gb <= 640) return 'Needs a multi-GPU server.';
  return 'Needs a multi-node cluster. Downloadable, but not runnable by an individual.';
}

export function formatGB(gb: number): string {
  if (gb >= 1000) return `${(gb / 1000).toFixed(2)} TB`;
  return `${Math.round(gb)} GB`;
}

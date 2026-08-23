/**
 * Table 1 of 1706.03762, as functions.
 *
 * The paper argues for self-attention on three axes, and Table 1 is where that
 * argument actually lives. The complexity COLUMNS are the paper's; the numbers
 * this module produces are those formulas evaluated at a chosen n — an
 * illustration of the paper's own claim, not a measurement the paper reports.
 * The UI says so.
 */

export interface LayerType {
  id: 'self-attention' | 'recurrent' | 'convolutional' | 'restricted';
  name: string;
  /** Verbatim from Table 1. */
  complexity: string;
  sequentialOps: string;
  maxPathLength: string;
  /** Operations per layer, for a given sequence length. */
  cost: (n: number, d: number, k: number, r: number) => number;
  /** Steps that cannot be parallelised. */
  sequential: (n: number) => number;
  /** Longest path a signal must travel between any two positions. */
  path: (n: number, k: number, r: number) => number;
}

export const LAYER_TYPES: readonly LayerType[] = [
  {
    id: 'self-attention',
    name: 'Self-Attention',
    complexity: 'O(n² · d)',
    sequentialOps: 'O(1)',
    maxPathLength: 'O(1)',
    cost: (n, d) => n * n * d,
    sequential: () => 1,
    path: () => 1,
  },
  {
    id: 'recurrent',
    name: 'Recurrent',
    complexity: 'O(n · d²)',
    sequentialOps: 'O(n)',
    maxPathLength: 'O(n)',
    cost: (n, d) => n * d * d,
    sequential: (n) => n,
    path: (n) => n,
  },
  {
    id: 'convolutional',
    name: 'Convolutional',
    complexity: 'O(k · n · d²)',
    sequentialOps: 'O(1)',
    maxPathLength: 'O(log_k(n))',
    cost: (n, d, k) => k * n * d * d,
    sequential: () => 1,
    path: (n, k) => Math.log(n) / Math.log(k),
  },
  {
    id: 'restricted',
    name: 'Self-Attention (restricted)',
    complexity: 'O(r · n · d)',
    sequentialOps: 'O(1)',
    maxPathLength: 'O(n / r)',
    cost: (n, d, _k, r) => r * n * d,
    sequential: () => 1,
    path: (n, _k, r) => n / r,
  },
];

/**
 * The paper's stated condition: self-attention is cheaper per layer than a
 * recurrent layer when the sequence is shorter than the representation — which,
 * it notes, "is most often the case with sentence representations used by
 * state-of-the-art models in machine translation".
 *
 *   n² · d  <  n · d²   ⟺   n < d
 */
export function selfAttentionIsCheaper(n: number, d: number): boolean {
  return n < d;
}

export function costsFor(n: number, d: number, k: number, r: number) {
  return LAYER_TYPES.map((layer) => ({
    layer,
    cost: layer.cost(n, d, k, r),
    sequential: layer.sequential(n),
    path: layer.path(n, k, r),
  }));
}

/** Formats a large operation count the way a reader can actually compare. */
export function formatOps(value: number): string {
  if (value >= 1e9) return `${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
  return value.toFixed(0);
}

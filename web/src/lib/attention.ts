/**
 * Scaled dot-product attention, computed for real on toy vectors.
 *
 * Equation (1) of 1706.03762 is four operations, and a reader with no background
 * deserves to watch each one happen on numbers small enough to check by hand
 * rather than be shown the formula and told it works.
 *
 * The vectors below are ILLUSTRATIVE — chosen to be legible and to produce a
 * clearly peaked distribution. They are not from the paper, and the UI says so.
 * The *mechanism* is the paper's, exactly.
 */

export const D_K = 4;

export interface TokenVectors {
  token: string;
  q: readonly number[];
  k: readonly number[];
  v: readonly number[];
}

/**
 * Four words from the paper's own Figure 4 sentence, so the example carries over
 * from the visualization above it.
 */
export const TOY: readonly TokenVectors[] = [
  { token: 'The', q: [2, 0, 1, 0], k: [2, 0, 1, 0], v: [3, 0, 1, 0] },
  { token: 'Law', q: [0, 3, 0, 1], k: [0, 2, 0, 1], v: [0, 4, 1, 0] },
  { token: 'will', q: [1, 0, 2, 0], k: [1, 0, 2, 0], v: [1, 0, 3, 0] },
  { token: 'never', q: [0, 1, 0, 2], k: [0, 1, 0, 2], v: [0, 1, 0, 3] },
];

export function dot(a: readonly number[], b: readonly number[]): number {
  return a.reduce((sum, value, i) => sum + value * (b[i] ?? 0), 0);
}

/** Raw compatibility scores: one query against every key. */
export function scores(query: readonly number[], tokens: readonly TokenVectors[]): number[] {
  return tokens.map((t) => dot(query, t.k));
}

/**
 * The division by √d_k.
 *
 * Footnote 4 of the paper: if the components of q and k are independent with
 * mean 0 and variance 1, their dot product has variance d_k. So scores grow with
 * key dimension, pushing softmax into a region where it has extremely small
 * gradients. Dividing by √d_k undoes exactly that growth.
 */
export function scale(rawScores: readonly number[], dk: number = D_K): number[] {
  return rawScores.map((s) => s / Math.sqrt(dk));
}

/** Numerically stable softmax — subtracting the max changes nothing mathematically. */
export function softmax(values: readonly number[]): number[] {
  if (values.length === 0) return [];
  const max = Math.max(...values);
  const exps = values.map((v) => Math.exp(v - max));
  const total = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / total);
}

/** The output: values mixed in proportion to the weights. */
export function weightedSum(
  weights: readonly number[],
  tokens: readonly TokenVectors[],
): number[] {
  const out = new Array<number>(tokens[0]?.v.length ?? 0).fill(0);
  tokens.forEach((t, i) => {
    t.v.forEach((value, d) => {
      out[d] = (out[d] ?? 0) + value * (weights[i] ?? 0);
    });
  });
  return out;
}

export interface AttentionTrace {
  raw: number[];
  scaled: number[];
  weights: number[];
  output: number[];
}

/** The whole of equation (1), with every intermediate kept for display. */
export function attend(
  queryIndex: number,
  tokens: readonly TokenVectors[] = TOY,
  dk: number = D_K,
): AttentionTrace {
  const query = tokens[queryIndex]?.q ?? [];
  const raw = scores(query, tokens);
  const scaled = scale(raw, dk);
  const weights = softmax(scaled);
  return { raw, scaled, weights, output: weightedSum(weights, tokens) };
}

/**
 * Demonstrates WHY the scaling is there: the same scores without it.
 * Larger d_k means larger dot products means a sharper, flatter-gradient softmax.
 */
export function withoutScaling(queryIndex: number, tokens: readonly TokenVectors[] = TOY) {
  return softmax(scores(tokens[queryIndex]?.q ?? [], tokens));
}

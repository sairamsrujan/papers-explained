import { z } from 'zod';
import raw from './generated/figure3.json';

/**
 * Figure 3 (left) of 1409.3215 — BLEU against sentence length.
 *
 * Positions are normalised against the plot's own clip rectangle rather than
 * converted to BLEU. See `scripts/extract_figure3.py` for why: the y-tick text
 * gives a baseline rather than a tick position, and the paper prints no
 * per-bucket numbers to calibrate against. The chart therefore draws the real
 * shape against the real axis and makes no per-point numeric claim.
 */

const SeriesSchema = z.object({
  label: z.string(),
  overall: z.number(),
  normalised: z.array(z.number().min(0).max(1)).min(2),
});

const Figure3Schema = z.object({
  paper: z.object({ arxivId: z.string(), title: z.string(), stamp: z.string() }),
  figure: z.object({
    number: z.number().int(),
    page: z.number().int(),
    panel: z.string(),
    caption: z.string().min(1),
    xLabel: z.string(),
    yLabel: z.string(),
  }),
  axis: z.object({ x: z.array(z.string()).min(2), y: z.array(z.string()).min(2) }),
  buckets: z.array(z.string()).min(2),
  series: z.object({ lstm: SeriesSchema, baseline: SeriesSchema }),
  omitted: z.object({ bucket: z.string().nullable(), reason: z.string() }),
});

export type Figure3 = z.infer<typeof Figure3Schema>;

export const figure3: Figure3 = Figure3Schema.parse(raw);

/** The bucket after which the paper concedes a minor decline. */
export const DEGRADATION_THRESHOLD = 35;

/** Index of the last bucket at or below the threshold. */
export function thresholdIndex(data: Figure3): number {
  return data.buckets.findIndex((b) => Number(b) > DEGRADATION_THRESHOLD) - 1;
}

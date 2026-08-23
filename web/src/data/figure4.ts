import { z } from 'zod';
import raw from './generated/figure4.json';

/**
 * The Figure 4 dataset, validated at module load.
 *
 * `generated/figure4.json` is written by `scripts/extract_figure4.py`, which
 * decodes the beam opacities out of the PDF's vector data. This schema is the
 * contract between the extractor and the UI: if the extractor's output ever
 * changes shape, the build fails here rather than rendering something wrong.
 *
 * Parsing happens in a server module so Zod stays out of the client bundle —
 * the page passes the parsed value down to the client component as props.
 */

const BeamSchema = z.object({
  head: z.number().int().min(1).max(8),
  source: z.number().int().min(0),
  target: z.number().int().min(0),
  sourceToken: z.string().min(1),
  targetToken: z.string().min(1),
  /**
   * The 8-bit numerator, e.g. 233 in 233/255. This is the value the UI shows,
   * because the figure was quantised to 8 bits and this is the real resolution
   * of the measurement.
   */
  alpha8: z.number().int().min(0).max(255),
  /**
   * The raw opacity as stored in the PDF's ExtGState, to ~6 decimals. Close to
   * alpha8/255 but not bit-identical (the PDF holds 0.501968 where 128/255 is
   * 0.50196078) — which is itself evidence of the 8-bit quantisation upstream.
   */
  alpha: z.number().min(0).max(1),
});

const Figure4Schema = z.object({
  paper: z.object({
    arxivId: z.string(),
    title: z.string(),
    stamp: z.string(),
  }),
  figure: z.object({
    number: z.number().int(),
    page: z.number().int(),
    caption: z.string().min(1),
    layer: z.number().int(),
    layersTotal: z.number().int(),
    attentionType: z.string(),
  }),
  tokens: z.array(z.string()).min(1),
  sourceIndex: z.number().int().min(0),
  crossCheck: z.object({
    description: z.string(),
    alpha8: z.number().int(),
  }),
  beamsFromIts: z.array(BeamSchema).min(1),
  headsPresent: z.array(z.number().int()).min(1),
});

export type Beam = z.infer<typeof BeamSchema>;
export type Figure4 = z.infer<typeof Figure4Schema>;

export const figure4: Figure4 = Figure4Schema.parse(raw);

/** The heads Figure 4's lower panel isolates: 5 and 6. */
export const HEADS = figure4.headsPresent;

export function beamsForHeads(data: Figure4, heads: readonly number[]): Beam[] {
  return data.beamsFromIts.filter((beam) => heads.includes(beam.head));
}

/**
 * How much of the softmax row the figure actually renders. Beams below the
 * renderer's visibility threshold were drawn at alpha 0, so this never reaches
 * 1 — which is exactly why the page must not call these "attention weights".
 */
export function renderedMass(data: Figure4, head: number): number {
  return data.beamsFromIts
    .filter((beam) => beam.head === head)
    .reduce((total, beam) => total + beam.alpha, 0);
}

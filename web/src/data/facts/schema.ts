import { z } from 'zod';

/**
 * The facts registry.
 *
 * Every number rendered anywhere on this site resolves through here, and every
 * entry must carry a locator pointing at where it lives in the PDF. That is the
 * mechanism behind the site's central claim: a reader can take any figure on the
 * page back to the exact table, section or caption it came from.
 *
 * A fact with no locator fails the test suite. There is no way to add an
 * untraceable number without the build going red.
 */

export const PAPERS = {
  '1706.03762v7': {
    arxivId: '1706.03762v7',
    title: 'Attention Is All You Need',
    stamp: 'arXiv:1706.03762v7  [cs.CL]  2 Aug 2023',
    year: 2017,
  },
  '1409.3215v3': {
    arxivId: '1409.3215v3',
    title: 'Sequence to Sequence Learning with Neural Networks',
    stamp: 'arXiv:1409.3215v3  [cs.CL]  14 Dec 2014',
    year: 2014,
  },
  '2405.20139v1': {
    arxivId: '2405.20139v1',
    title: 'GNN-RAG: Graph Neural Retrieval for Large Language Model Reasoning',
    stamp: 'arXiv:2405.20139v1  [cs.CL]  30 May 2024',
    year: 2024,
  },
  'k3-tech-report': {
    arxivId: 'k3_tech_report',
    title: 'Kimi K3: Open Frontier Intelligence',
    stamp: 'Kimi K3 Technical Report',
    year: 2026,
  },
  '1512.03385': {
    arxivId: '1512.03385',
    title: 'Deep Residual Learning for Image Recognition',
    stamp: 'arXiv:1512.03385  [cs.CV]  10 Dec 2015',
    year: 2015,
  },
  '1810.04805': {
    arxivId: '1810.04805',
    title: 'BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding',
    stamp: 'arXiv:1810.04805  [cs.CL]  24 May 2019',
    year: 2019,
  },
  '1406.2661': {
    arxivId: '1406.2661',
    title: 'Generative Adversarial Networks',
    stamp: 'arXiv:1406.2661  [cs.LG]  10 Jun 2014',
    year: 2014,
  },
  '2006.11239': {
    arxivId: '2006.11239',
    title: 'Denoising Diffusion Probabilistic Models',
    stamp: 'arXiv:2006.11239  [cs.LG]  19 Jun 2020',
    year: 2020,
  },
  'alphagozero-2017': {
    arxivId: 'Nature 550 (2017)',
    title: 'Mastering the game of Go without human knowledge',
    stamp: 'Silver et al., Nature 550, 354–359 (2017)',
    year: 2017,
  },
  '2203.02155': {
    arxivId: '2203.02155',
    title: 'Training language models to follow instructions with human feedback',
    stamp: 'arXiv:2203.02155  [cs.CL]  4 Mar 2022',
    year: 2022,
  },
  '2103.00020': {
    arxivId: '2103.00020',
    title: 'Learning Transferable Visual Models From Natural Language Supervision',
    stamp: 'arXiv:2103.00020  [cs.CV]  26 Feb 2021',
    year: 2021,
  },
  '2312.00752': {
    arxivId: '2312.00752',
    title: 'Mamba: Linear-Time Sequence Modeling with Selective State Spaces',
    stamp: 'arXiv:2312.00752  [cs.LG]  8 Dec 2023',
    year: 2023,
  },
  '1301.3781': {
    arxivId: '1301.3781',
    title: 'Efficient Estimation of Word Representations in Vector Space',
    stamp: 'arXiv:1301.3781  [cs.CL]  16 Jan 2013',
    year: 2013,
  },
  '1701.06538': {
    arxivId: '1701.06538',
    title: 'Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer',
    stamp: 'arXiv:1701.06538  [cs.LG]  22 Jan 2017',
    year: 2017,
  },
  '2001.08361': {
    arxivId: '2001.08361',
    title: 'Scaling Laws for Neural Language Models',
    stamp: 'arXiv:2001.08361  [cs.LG]  23 Jan 2020',
    year: 2020,
  },
} as const;

export type PaperId = keyof typeof PAPERS;

export const FactSchema = z.object({
  /** Stable dotted id, e.g. `transformer.bleu.enfr.table2`. */
  id: z.string().regex(/^[a-z0-9]+(\.[a-z0-9_]+)+$/),
  value: z.union([z.number(), z.string()]),
  unit: z.string().optional(),
  paper: z.custom<PaperId>((v) => typeof v === 'string' && v in PAPERS),
  /** Where in the PDF. Never empty — this is the whole point. */
  locator: z.string().min(3),
  /** What the number means, in the reader's language. */
  label: z.string().min(1),
  /** Anything a careful reader deserves to know, e.g. a conflicting figure. */
  note: z.string().optional(),
});

export type Fact = z.infer<typeof FactSchema>;

export function defineFacts<T extends string>(facts: Record<T, Fact>): Record<T, Fact> {
  for (const [key, fact] of Object.entries(facts) as [string, Fact][]) {
    FactSchema.parse(fact);
    if (key !== fact.id) {
      throw new Error(`fact key "${key}" does not match its id "${fact.id}"`);
    }
  }
  return facts;
}

/** Formats a fact's value for display; numbers keep the paper's own precision. */
export function formatValue(fact: Fact): string {
  return typeof fact.value === 'number' ? String(fact.value) : fact.value;
}

export function citationOf(fact: Fact): string {
  return `${PAPERS[fact.paper].arxivId}, ${fact.locator}`;
}

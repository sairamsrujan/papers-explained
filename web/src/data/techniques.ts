import { z } from 'zod';

/**
 * The ideas modern open-weight models are assembled from.
 *
 * Techniques are the stable layer. Benchmark numbers churn monthly and model
 * versions are renamed constantly, but "this model uses grouped-query attention"
 * stays true, and grouped-query attention has one paper that will still be at the
 * same arXiv identifier in ten years.
 *
 * Every technique therefore cites a PRIMARY paper by arXiv id. Two of them are
 * PDFs sitting in this repository, decoded directly; the rest are cited by
 * identifier, which anyone can pull up and check.
 */

const TechniqueSchema = z.object({
  id: z.string().min(2),
  name: z.string().min(2),
  short: z.string().min(2),
  /** What problem it solves, for someone with no background. */
  plain: z.string().min(40),
  /** An everyday comparison. */
  analogy: z.string().min(20),
  paper: z.object({
    title: z.string().min(4),
    arxivId: z.string().regex(/^\d{4}\.\d{4,5}$/),
    year: z.number().int(),
    /** Set when the PDF is in this repo and facts were decoded from it. */
    localPdf: z.boolean(),
  }),
});

export type Technique = z.infer<typeof TechniqueSchema>;

export const TECHNIQUES: readonly Technique[] = [
  {
    id: 'transformer',
    name: 'The Transformer',
    short: 'Transformer',
    plain:
      'Drop recurrence entirely and build the model out of attention plus simple per-position layers. Every model on this page is a Transformer underneath.',
    analogy:
      'Replacing a single-file queue with a room where everyone can talk to everyone at once.',
    paper: {
      title: 'Attention Is All You Need',
      arxivId: '1706.03762',
      year: 2017,
      localPdf: true,
    },
  },
  {
    id: 'moe',
    name: 'Mixture of Experts',
    short: 'MoE',
    plain:
      'Instead of running the whole network for every word, keep many specialised sub-networks and wake only a few per word. A model can then be enormous in total while staying cheap to run.',
    analogy:
      'A hospital with hundreds of specialists. Your visit involves two of them, not all of them — but the hospital still needs every one on staff.',
    paper: {
      title: 'Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer',
      arxivId: '1701.06538',
      year: 2017,
      localPdf: false,
    },
  },
  {
    id: 'rope',
    name: 'Rotary Position Embedding',
    short: 'RoPE',
    plain:
      'A way of telling the model where each word sits by rotating its vector by an angle that depends on position. It encodes relative distance directly, and it extends to longer inputs than it was trained on.',
    analogy:
      'A clock face. The angle carries the position, and the gap between two hands means the same thing wherever on the dial they are.',
    paper: {
      title: 'RoFormer: Enhanced Transformer with Rotary Position Embedding',
      arxivId: '2104.09864',
      year: 2021,
      localPdf: false,
    },
  },
  {
    id: 'gqa',
    name: 'Grouped-Query Attention',
    short: 'GQA',
    plain:
      'Let several attention heads share one set of keys and values instead of each keeping its own. It shrinks the memory the model must hold while generating, which is what makes long contexts affordable.',
    analogy:
      'A team sharing one filing cabinet instead of each keeping a private copy of the same files.',
    paper: {
      title:
        'GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints',
      arxivId: '2305.13245',
      year: 2023,
      localPdf: false,
    },
  },
  {
    id: 'mla',
    name: 'Multi-head Latent Attention',
    short: 'MLA',
    plain:
      'Compress the keys and values into a smaller shared representation before storing them, then reconstruct what is needed. It attacks the same memory problem as grouped-query attention, more aggressively.',
    analogy:
      'Storing a zipped archive rather than the loose files, and unzipping only the part you need.',
    paper: {
      title: 'DeepSeek-V3 Technical Report',
      arxivId: '2412.19437',
      year: 2024,
      localPdf: false,
    },
  },
  {
    id: 'flash-attention',
    name: 'FlashAttention',
    short: 'FlashAttention',
    plain:
      'A way of computing exactly the same attention while moving far less data between the chip and its memory. Nothing about the maths changes; the model just trains and runs several times faster.',
    analogy:
      'Cooking straight from the counter instead of walking to the pantry for every single ingredient.',
    paper: {
      title: 'FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness',
      arxivId: '2205.14135',
      year: 2022,
      localPdf: false,
    },
  },
  {
    id: 'dpo',
    name: 'Direct Preference Optimisation',
    short: 'DPO',
    plain:
      'Tune a model on human preferences — which of two answers is better — without the separate reward model and reinforcement-learning loop that made this expensive and unstable.',
    analogy:
      'Learning to cook from someone saying "this one, not that one" rather than first training a judge to score every dish.',
    paper: {
      title: 'Direct Preference Optimization: Your Language Model is Secretly a Reward Model',
      arxivId: '2305.18290',
      year: 2023,
      localPdf: false,
    },
  },
] as const;

for (const t of TECHNIQUES) TechniqueSchema.parse(t);

const BY_ID = new Map(TECHNIQUES.map((t) => [t.id, t]));
export const getTechnique = (id: string): Technique | undefined => BY_ID.get(id);
export const arxivUrl = (id: string): string => `https://arxiv.org/abs/${id}`;

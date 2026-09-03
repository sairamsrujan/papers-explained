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
  /* --- profiles: every other paper on disk gets a cited entry --- */
  '1409.0473': { arxivId: '1409.0473', title: 'Neural Machine Translation by Jointly Learning to Align and Translate', stamp: 'arXiv:1409.0473 [cs.CL] 2014', year: 2014 },
  '1607.06450': { arxivId: '1607.06450', title: 'Layer Normalization', stamp: 'arXiv:1607.06450 [stat.ML] 2016', year: 2016 },
  '2104.09864': { arxivId: '2104.09864', title: 'RoFormer: Enhanced Transformer with Rotary Position Embedding', stamp: 'arXiv:2104.09864 [cs.CL] 2021', year: 2021 },
  '2205.14135': { arxivId: '2205.14135', title: 'FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness', stamp: 'arXiv:2205.14135 [cs.LG] 2022', year: 2022 },
  '2305.13245': { arxivId: '2305.13245', title: 'GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints', stamp: 'arXiv:2305.13245 [cs.CL] 2023', year: 2023 },
  '2305.18290': { arxivId: '2305.18290', title: 'Direct Preference Optimization', stamp: 'arXiv:2305.18290 [cs.LG] 2023', year: 2023 },
  '1412.6980': { arxivId: '1412.6980', title: 'Adam: A Method for Stochastic Optimization', stamp: 'arXiv:1412.6980 [cs.LG] 2014', year: 2014 },
  '1312.6114': { arxivId: '1312.6114', title: 'Auto-Encoding Variational Bayes', stamp: 'arXiv:1312.6114 [stat.ML] 2013', year: 2013 },
  'alexnet-neurips-2012': { arxivId: 'NeurIPS 2012', title: 'ImageNet Classification with Deep Convolutional Neural Networks', stamp: 'NeurIPS 2012', year: 2012 },
  '1502.03167': { arxivId: '1502.03167', title: 'Batch Normalization', stamp: 'arXiv:1502.03167 [cs.LG] 2015', year: 2015 },
  '1505.04597': { arxivId: '1505.04597', title: 'U-Net: Convolutional Networks for Biomedical Image Segmentation', stamp: 'arXiv:1505.04597 [cs.CV] 2015', year: 2015 },
  '2010.11929': { arxivId: '2010.11929', title: 'An Image is Worth 16x16 Words', stamp: 'arXiv:2010.11929 [cs.CV] 2020', year: 2020 },
  '2106.09685': { arxivId: '2106.09685', title: 'LoRA: Low-Rank Adaptation of Large Language Models', stamp: 'arXiv:2106.09685 [cs.CL] 2021', year: 2021 },
  '1910.10683': { arxivId: '1910.10683', title: 'Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer', stamp: 'arXiv:1910.10683 [cs.LG] 2019', year: 2019 },
  'gpt2-openai-2019': { arxivId: 'OpenAI 2019', title: 'Language Models are Unsupervised Multitask Learners', stamp: 'OpenAI, 2019', year: 2019 },
  '2005.14165': { arxivId: '2005.14165', title: 'Language Models are Few-Shot Learners', stamp: 'arXiv:2005.14165 [cs.CL] 2020', year: 2020 },
  '2005.11401': { arxivId: '2005.11401', title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', stamp: 'arXiv:2005.11401 [cs.CL] 2020', year: 2020 },
  '2201.11903': { arxivId: '2201.11903', title: 'Chain-of-Thought Prompting Elicits Reasoning in Large Language Models', stamp: 'arXiv:2201.11903 [cs.CL] 2022', year: 2022 },
  '2203.15556': { arxivId: '2203.15556', title: 'Training Compute-Optimal Large Language Models', stamp: 'arXiv:2203.15556 [cs.LG] 2022', year: 2022 },
  '2402.03300': { arxivId: '2402.03300', title: 'DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models', stamp: 'arXiv:2402.03300 [cs.CL] 2024', year: 2024 },
  '1312.5602': { arxivId: '1312.5602', title: 'Playing Atari with Deep Reinforcement Learning', stamp: 'arXiv:1312.5602 [cs.LG] 2013', year: 2013 },
  '1707.06347': { arxivId: '1707.06347', title: 'Proximal Policy Optimization Algorithms', stamp: 'arXiv:1707.06347 [cs.LG] 2017', year: 2017 },
  'alphago-nature-2016': { arxivId: 'Nature 529 (2016)', title: 'Mastering the game of Go with deep neural networks and tree search', stamp: 'Silver et al., Nature 529, 484–489 (2016)', year: 2016 },
  '1712.01815': { arxivId: '1712.01815', title: 'Mastering Chess and Shogi by Self-Play with a General Reinforcement Learning Algorithm', stamp: 'arXiv:1712.01815 [cs.AI] 2017', year: 2017 },
  'imagenet-cvpr09': { arxivId: 'CVPR 2009', title: 'ImageNet: A Large-Scale Hierarchical Image Database', stamp: 'CVPR 2009', year: 2009 },
  'alphafold2-nature-2021': { arxivId: 'Nature 596 (2021)', title: 'Highly accurate protein structure prediction with AlphaFold', stamp: 'Jumper et al., Nature 596, 583–589 (2021)', year: 2021 },
  '2303.08774': { arxivId: '2303.08774', title: 'GPT-4 Technical Report', stamp: 'arXiv:2303.08774 [cs.CL] 2023', year: 2023 },
  '2312.11805': { arxivId: '2312.11805', title: 'Gemini: A Family of Highly Capable Multimodal Models', stamp: 'arXiv:2312.11805 [cs.CL] 2023', year: 2023 },
  '2302.13971': { arxivId: '2302.13971', title: 'LLaMA: Open and Efficient Foundation Language Models', stamp: 'arXiv:2302.13971 [cs.CL] 2023', year: 2023 },
  '2307.09288': { arxivId: '2307.09288', title: 'Llama 2: Open Foundation and Fine-Tuned Chat Models', stamp: 'arXiv:2307.09288 [cs.CL] 2023', year: 2023 },
  '2310.06825': { arxivId: '2310.06825', title: 'Mistral 7B', stamp: 'arXiv:2310.06825 [cs.CL] 2023', year: 2023 },
  '2401.04088': { arxivId: '2401.04088', title: 'Mixtral of Experts', stamp: 'arXiv:2401.04088 [cs.LG] 2024', year: 2024 },
  '2407.21783': { arxivId: '2407.21783', title: 'The Llama 3 Herd of Models', stamp: 'arXiv:2407.21783 [cs.AI] 2024', year: 2024 },
  '2412.19437': { arxivId: '2412.19437', title: 'DeepSeek-V3 Technical Report', stamp: 'arXiv:2412.19437 [cs.CL] 2024', year: 2024 },
  '2501.12948': { arxivId: '2501.12948', title: 'DeepSeek-R1', stamp: 'arXiv:2501.12948 [cs.CL] 2025', year: 2025 },
  '2501.00656': { arxivId: '2501.00656', title: 'OLMo 2 Furious', stamp: 'arXiv:2501.00656 [cs.CL] 2025', year: 2025 },
  '2503.19786': { arxivId: '2503.19786', title: 'Gemma 3 Technical Report', stamp: 'arXiv:2503.19786 [cs.CL] 2025', year: 2025 },
  '2505.09388': { arxivId: '2505.09388', title: 'Qwen3 Technical Report', stamp: 'arXiv:2505.09388 [cs.CL] 2025', year: 2025 },
  '2508.06471': { arxivId: '2508.06471', title: 'GLM-4.5', stamp: 'arXiv:2508.06471 [cs.CL] 2025', year: 2025 },
  '2508.10925': { arxivId: '2508.10925', title: 'gpt-oss', stamp: 'arXiv:2508.10925 [cs.CL] 2025', year: 2025 },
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

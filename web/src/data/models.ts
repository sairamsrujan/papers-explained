import { z } from 'zod';

/**
 * The open-weight model landscape.
 *
 * TWO TIERS, NEVER BLENDED.
 *
 * `primary` — the technical report is a PDF in this repository and the numbers
 * were read out of it. Cited by paper and page, like the four explainer papers.
 *
 * `secondary` — no technical report exists yet. Compiled from vendor
 * announcements and community trackers gathered August 2026, which sometimes
 * contradict each other. Marked as such on every card.
 *
 * Downloading the papers moved most of this file from the second tier to the
 * first, and it corrected things. The trackers had GLM at 744–753B total; the
 * GLM-4.5 paper states 355B with 32B activated — a different release, and a
 * reminder that "GLM" in a tracker headline is not a specific claim about a
 * specific model.
 *
 * `paramsB` / `activeB` are billions, used by the memory estimator. They are the
 * same figures as the display strings, in a form arithmetic can be done on.
 *
 * "Open weight" means the weights can be downloaded. It does NOT mean open
 * source — only Olmo publishes training data and code as well.
 */

const ModelSchema = z.object({
  id: z.string().min(2),
  family: z.string().min(2),
  lab: z.string().min(2),
  release: z.string().min(2),
  released: z.string().min(4),
  totalParams: z.string().nullable(),
  activeParams: z.string().nullable(),
  /** Numeric, in billions. Null when the source states no single figure. */
  paramsB: z.number().positive().nullable(),
  activeB: z.number().positive().nullable(),
  context: z.string().nullable(),
  license: z.string().min(2),
  architecture: z.enum(['moe', 'dense', 'mixed']),
  uses: z.array(z.string()).min(1),
  note: z.string().optional(),
  disputed: z.string().optional(),
  tier: z.enum(['primary', 'secondary']),
  source: z.string().min(4),
  sourceUrl: z.string().url().optional(),
  /** arXiv id of the report in this repo, when tier is primary. */
  paperId: z.string().optional(),
  fullyOpen: z.boolean(),
});

export type Model = z.infer<typeof ModelSchema>;

export const MODELS: readonly Model[] = [
  /* ------------------------------------------------ primary: paper on disk */
  {
    id: 'kimi-k3',
    family: 'Kimi',
    lab: 'Moonshot AI',
    release: 'Kimi K3',
    released: '2026',
    totalParams: '2.8T',
    activeParams: '104B',
    paramsB: 2800,
    activeB: 104,
    context: '1M',
    license: 'Open weights',
    architecture: 'moe',
    uses: ['transformer', 'moe'],
    note: '896 routed experts, 16 active per token. Uses Kimi Delta Attention and Attention Residuals rather than standard attention.',
    tier: 'primary',
    source: 'Kimi K3 Technical Report, abstract p.1',
    fullyOpen: false,
  },
  {
    id: 'deepseek-v3',
    family: 'DeepSeek',
    lab: 'DeepSeek',
    release: 'DeepSeek-V3',
    released: 'December 2024',
    totalParams: '671B',
    activeParams: '37B',
    paramsB: 671,
    activeB: 37,
    context: '128K',
    license: 'MIT',
    architecture: 'moe',
    uses: ['transformer', 'moe', 'mla', 'rope'],
    note: 'Introduced multi-head latent attention, which compresses the keys and values every other model has to keep in memory.',
    tier: 'primary',
    source: 'DeepSeek-V3 Technical Report, abstract p.1',
    paperId: '2412.19437',
    fullyOpen: false,
  },
  {
    id: 'glm-4-5',
    family: 'GLM',
    lab: 'Z.ai (formerly Zhipu AI)',
    release: 'GLM-4.5',
    released: 'August 2025',
    totalParams: '355B',
    activeParams: '32B',
    paramsB: 355,
    activeB: 32,
    context: '128K',
    license: 'MIT',
    architecture: 'moe',
    uses: ['transformer', 'moe', 'rope'],
    note: 'Hybrid reasoning: the same weights answer directly or think first, depending on what is asked.',
    tier: 'primary',
    source: 'GLM-4.5 paper, abstract p.1',
    paperId: '2508.06471',
    fullyOpen: false,
  },
  {
    id: 'qwen3-235b',
    family: 'Qwen',
    lab: 'Alibaba',
    release: 'Qwen3-235B-A22B',
    released: 'May 2025',
    totalParams: '235B',
    activeParams: '22B',
    paramsB: 235,
    activeB: 22,
    context: '128K',
    license: 'Apache 2.0',
    architecture: 'moe',
    uses: ['transformer', 'moe', 'rope', 'gqa'],
    note: 'The naming says it outright: 235B total, A22B active. The family also ships dense models down to sizes that run on a laptop.',
    tier: 'primary',
    source: 'Qwen3 Technical Report, abstract p.1',
    paperId: '2505.09388',
    fullyOpen: false,
  },
  {
    id: 'gpt-oss-120b',
    family: 'gpt-oss',
    lab: 'OpenAI',
    release: 'gpt-oss-120b',
    released: 'August 2025',
    totalParams: '116.8B',
    activeParams: '5.1B',
    paramsB: 116.8,
    activeB: 5.1,
    context: '128K',
    license: 'Apache 2.0',
    architecture: 'moe',
    uses: ['transformer', 'moe', 'rope', 'gqa', 'flash-attention'],
    note: 'OpenAI’s first open-weight release. 36 layers; a 20.9B / 3.6B-active sibling ships alongside it.',
    tier: 'primary',
    source: 'gpt-oss paper, p.2 — “116.8B total parameters and 5.1B active parameters per token”',
    paperId: '2508.10925',
    fullyOpen: false,
  },
  {
    id: 'llama-3-405b',
    family: 'Llama',
    lab: 'Meta',
    release: 'Llama 3.1 405B',
    released: 'July 2024',
    totalParams: '405B',
    activeParams: '405B — dense, all of them',
    paramsB: 405,
    activeB: 405,
    context: '128K',
    license: 'Llama Community License',
    architecture: 'dense',
    uses: ['transformer', 'rope', 'gqa', 'dpo'],
    note: 'Dense, not mixture-of-experts — every parameter runs for every token, which is why it is far more expensive per token than a larger MoE model.',
    tier: 'primary',
    source: 'The Llama 3 Herd of Models, p.1 — 8B, 70B and 405B',
    paperId: '2407.21783',
    fullyOpen: false,
  },
  {
    id: 'mixtral-8x7b',
    family: 'Mistral',
    lab: 'Mistral AI',
    release: 'Mixtral 8×7B',
    released: 'January 2024',
    totalParams: '46.7B',
    activeParams: '13B',
    paramsB: 46.7,
    activeB: 13,
    context: '32K',
    license: 'Apache 2.0',
    architecture: 'moe',
    uses: ['transformer', 'moe', 'rope', 'gqa'],
    note: 'The release that made mixture-of-experts mainstream in open weights: 47B accessible, 13B used per token.',
    tier: 'primary',
    source: 'Mixtral of Experts, abstract p.1',
    paperId: '2401.04088',
    fullyOpen: false,
  },
  {
    id: 'gemma-3-27b',
    family: 'Gemma',
    lab: 'Google',
    release: 'Gemma 3 27B',
    released: 'March 2025',
    totalParams: '27B',
    activeParams: '27B — dense',
    paramsB: 27,
    activeB: 27,
    context: '128K',
    license: 'Gemma Terms of Use',
    architecture: 'dense',
    uses: ['transformer', 'rope', 'gqa'],
    note: 'Sized to run on a single machine. 1B, 4B, 12B and 27B variants, all dense.',
    tier: 'primary',
    source: 'Gemma 3 Technical Report, Table 1',
    paperId: '2503.19786',
    fullyOpen: false,
  },
  {
    id: 'olmo-2-32b',
    family: 'Olmo',
    lab: 'Allen Institute for AI',
    release: 'OLMo 2 32B',
    released: 'January 2025',
    totalParams: '32B',
    activeParams: '32B — dense',
    paramsB: 32,
    activeB: 32,
    context: '4K',
    license: 'Fully open: weights, data and code',
    architecture: 'dense',
    uses: ['transformer', 'rope', 'gqa', 'dpo'],
    note: 'The only family here that is open source in the full sense — the training data and code are published, so it can be rebuilt rather than only run.',
    tier: 'primary',
    source: 'OLMo 2 Furious, p.1 — 7B, 13B and 32B',
    paperId: '2501.00656',
    fullyOpen: true,
  },

  /* --------------------------------- secondary: no technical report yet */
  {
    id: 'deepseek-v4-pro',
    family: 'DeepSeek',
    lab: 'DeepSeek',
    release: 'DeepSeek-V4-Pro',
    released: 'April 2026',
    totalParams: '1.6T',
    activeParams: '49B',
    paramsB: 1600,
    activeB: 49,
    context: '1M',
    license: 'MIT',
    architecture: 'moe',
    uses: ['transformer', 'moe', 'mla', 'rope'],
    note: 'Reported to replace V3’s multi-head latent attention with a dual-path hybrid design. No technical report located.',
    tier: 'secondary',
    source: 'Open-weights release timeline, retrieved August 2026',
    sourceUrl: 'https://hidekazu-konishi.com/entry/open_weights_llm_release_history_and_timeline.html',
    fullyOpen: false,
  },
  {
    id: 'glm-5-2',
    family: 'GLM',
    lab: 'Z.ai (formerly Zhipu AI)',
    release: 'GLM-5.2',
    released: 'June 2026',
    totalParams: '≈744–753B',
    activeParams: '≈40B',
    paramsB: null,
    activeB: 40,
    context: '1M',
    license: 'MIT',
    architecture: 'moe',
    uses: ['transformer', 'moe', 'rope'],
    disputed:
      'Trackers published within days of each other give 744B, 745B and 753B, and one gives 1T. No technical report was located. The GLM-4.5 paper above, which does exist, states 355B — so these headline figures describe a different, later model and cannot be checked against anything published.',
    tier: 'secondary',
    source: 'Multiple community trackers, retrieved August 2026 — figures conflict',
    fullyOpen: false,
  },
  {
    id: 'qwen-3-6',
    family: 'Qwen',
    lab: 'Alibaba',
    release: 'Qwen3.6',
    released: 'April 2026',
    totalParams: 'Several sizes',
    activeParams: 'e.g. 3B (35B-A3B)',
    paramsB: null,
    activeB: null,
    context: null,
    license: 'Apache 2.0',
    architecture: 'mixed',
    uses: ['transformer', 'moe', 'rope', 'gqa'],
    note: 'Later than the Qwen3 report above; no paper of its own located.',
    tier: 'secondary',
    source: 'Open-weights release timeline, retrieved August 2026',
    sourceUrl: 'https://hidekazu-konishi.com/entry/open_weights_llm_release_history_and_timeline.html',
    fullyOpen: false,
  },
];

for (const m of MODELS) ModelSchema.parse(m);

export const modelsUsing = (techniqueId: string): Model[] =>
  MODELS.filter((m) => m.uses.includes(techniqueId));

export const FAMILIES = [...new Set(MODELS.map((m) => m.family))];

export const MODEL_SOURCES = [
  ...new Set(MODELS.map((m) => m.sourceUrl).filter((u): u is string => Boolean(u))),
];

export const primaryCount = MODELS.filter((m) => m.tier === 'primary').length;

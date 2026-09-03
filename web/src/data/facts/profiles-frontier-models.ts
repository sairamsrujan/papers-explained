import { defineFacts } from './schema';

/** Profile numbers for the frontier, science and open-model batches. */

export const profileFrontierFacts = defineFacts({
  // --- AlphaFold 2 (Nature 596) ---
  'alphafold.casp': {
    id: 'alphafold.casp',
    value: 'CASP14 winner by a distance',
    paper: 'alphafold2-nature-2021',
    locator: 'Abstract, p.1',
    label: 'Accuracy competitive with experiment in a majority of cases',
  },
  'alphafold.rmsd': {
    id: 'alphafold.rmsd',
    value: '0.96 Å median backbone error',
    paper: 'alphafold2-nature-2021',
    locator: 'p.2',
    label: 'Cα RMSD at 95% residue coverage across CASP14 targets',
  },
  'alphafold.ipa': {
    id: 'alphafold.ipa',
    value: 'invariant point attention',
    paper: 'alphafold2-nature-2021',
    locator: 'p.5',
    label: 'Attention augmented with 3D points in each residue’s local frame',
    note: 'Rotation/translation equivariant updates on the residue gas; trained with FAPE loss.',
  },

  // --- GPT-4 (2303.08774) ---
  'gpt4.bar': {
    id: 'gpt4.bar',
    value: 'top ~10% on a simulated bar exam',
    paper: '2303.08774',
    locator: 'Abstract, p.1',
    label: 'Professional and academic benchmark performance',
  },
  'gpt4.mmlu': {
    id: 'gpt4.mmlu',
    value: '86.4% MMLU',
    paper: '2303.08774',
    locator: 'Table 1, p.7',
    label: '57-subject multiple-choice, 5-shot',
  },
  'gpt4.humaneval': {
    id: 'gpt4.humaneval',
    value: '67.0% HumanEval',
    paper: '2303.08774',
    locator: 'Table 1, p.7',
    label: 'Python coding tasks, zero-shot',
    note: 'The same report that studied capability scaling before training ran.',
  },

  // --- Gemini (2312.11805) ---
  'gemini.mmlu': {
    id: 'gemini.mmlu',
    value: '90.04% MMLU',
    paper: '2312.11805',
    locator: 'p.6',
    label: 'First model past human-expert performance on MMLU',
  },
  'gemini.mmmu': {
    id: 'gemini.mmmu',
    value: '62.4% MMMU (+5pp SOTA)',
    paper: '2312.11805',
    locator: 'p.2',
    label: 'College-level multimodal reasoning across disciplines',
  },
  'gemini.family': {
    id: 'gemini.family',
    value: 'Ultra · Pro · Nano, natively multimodal',
    paper: '2312.11805',
    locator: 'Abstract, p.1',
    label: 'One family from datacentre to on-device',
  },
});

export const profileModelsFacts = defineFacts({
  // --- LLaMA 1 ---
  'llama1.range': {
    id: 'llama1.range',
    value: '7B–65B parameters',
    paper: '2302.13971',
    locator: 'Abstract, p.1',
    label: 'Foundation models trained on trillions of tokens',
  },
  'llama1.beats': {
    id: 'llama1.beats',
    value: '13B beats GPT-3 175B on most benchmarks',
    paper: '2302.13971',
    locator: 'Abstract, p.1',
    label: 'The Chinchilla lesson applied: smaller, trained longer',
    note: '65B competitive with Chinchilla-70B and PaLM-540B.',
  },
  'llama1.long': {
    id: 'llama1.long',
    value: '7B still improving past 1T tokens',
    paper: '2302.13971',
    locator: 'p.1',
    label: 'Evidence that Chinchilla’s ratios were a floor, not a ceiling',
  },

  // --- Llama 2 ---
  'llama2.spec': {
    id: 'llama2.spec',
    value: '7B / 13B / 70B · 2T tokens · 4,096 context',
    paper: '2307.09288',
    locator: 'p.3–4',
    label: '40% more data than LLaMA 1, doubled context, grouped-query attention',
  },
  'llama2.chat': {
    id: 'llama2.chat',
    value: 'RLHF + Ghost Attention + safety tuning',
    paper: '2307.09288',
    locator: 'Abstract, p.1',
    label: 'The alignment recipe shipped openly with the chat models',
  },

  // --- Mistral 7B ---
  'mistral.mmlu': {
    id: 'mistral.mmlu',
    value: '60.1% MMLU',
    paper: '2310.06825',
    locator: 'Table 2, p.4',
    label: 'Five-shot, pretrained 7B — and code near Code-Llama 7B',
    note: 'Outperforms Llama 2 13B on every reported metric.',
  },
  'mistral.swa': {
    id: 'mistral.swa',
    value: 'sliding-window attention + GQA',
    paper: '2310.06825',
    locator: 'Abstract, p.1',
    label: 'Effective context far beyond the window, at constant cache cost',
  },

  // --- Mixtral ---
  'mixtral.spec': {
    id: 'mixtral.spec',
    value: '8 experts · 47B total · 13B active per token',
    paper: '2401.04088',
    locator: 'Abstract, p.1',
    label: 'Sparse mixture-of-experts, decoder-only, 32K context',
  },
  'mixtral.beats': {
    id: 'mixtral.beats',
    value: 'matches Llama 2 70B and GPT-3.5',
    paper: '2401.04088',
    locator: 'Abstract, p.1',
    label: 'Vastly ahead on maths, code and multilingual — Apache 2.0 to boot',
  },
  'mixtral.mmlu': {
    id: 'mixtral.mmlu',
    value: '70.6% MMLU',
    paper: '2401.04088',
    locator: 'Table 2, p.4',
    label: 'Five-shot base-model score',
  },

  // --- Llama 3 ---
  'llama3.spec': {
    id: 'llama3.spec',
    value: '8B / 70B / 405B · 15.6T tokens · 128K context',
    paper: '2407.21783',
    locator: 'Abstract, p.1',
    label: 'Flagship trained on 3.8×10²⁵ FLOPs — ~50× the largest Llama 2',
  },
  'llama3.mmlu': {
    id: 'llama3.mmlu',
    value: '87.3% MMLU 5-shot (405B)',
    paper: '2407.21783',
    locator: 'Evaluation results, p.3',
    label: 'Frontier-adjacent, openly downloadable',
  },

  // --- DeepSeek-V3 ---
  'v3.spec': {
    id: 'v3.spec',
    value: '671B total · 37B active · 14.8T tokens',
    paper: '2412.19437',
    locator: 'Abstract, p.1 · p.5',
    label: 'Multi-head latent attention + DeepSeekMoE, FP8 training',
  },
  'v3.cost': {
    id: 'v3.cost',
    value: '2.788M H800 GPU hours',
    paper: '2412.19437',
    locator: 'Abstract, p.1',
    label: 'Full training compute — the number that ended the “only giants” era',
    note: 'About $5.576M at market H800 rates.',
  },
  'v3.mmlu': {
    id: 'v3.mmlu',
    value: '88.5% MMLU · 75.9 MMLU-Pro',
    paper: '2412.19437',
    locator: 'p.6',
    label: 'Best open-source base model at release, near closed-frontier scores',
  },

  // --- DeepSeek-R1 ---
  'r1.aime': {
    id: 'r1.aime',
    value: '79.8% AIME 2024 pass@1',
    paper: '2501.12948',
    locator: 'Table 3, p.9',
    label: 'Competition maths from pure reinforcement learning',
  },
  'r1.math500': {
    id: 'r1.math500',
    value: '97.3% MATH-500',
    paper: '2501.12948',
    locator: 'Table 3, p.9',
    label: 'Near-saturation on the standard reasoning set',
  },
  'r1.pure': {
    id: 'r1.pure',
    value: 'reasoning from RL alone, verified rewards',
    paper: '2501.12948',
    locator: 'p.2',
    label: 'GRPO with correctness-based rewards — no supervised fine-tuning',
  },
  'r1.distill': {
    id: 'r1.distill',
    value: '1.5B → 70B distilled students',
    paper: '2501.12948',
    locator: 'Table 6, p.35',
    label: 'Distilled reasoning models, all openly released',
  },

  // --- OLMo 2 ---
  'olmo2.sizes': {
    id: 'olmo2.sizes',
    value: '7B / 13B / 32B, base + instruct',
    paper: '2501.00656',
    locator: 'p.1',
    label: 'Fully open: weights, data recipes, code, checkpoints, evals',
  },
  'olmo2.post': {
    id: 'olmo2.post',
    value: 'SFT → DPO → RLVR (Tülu-style)',
    paper: '2501.00656',
    locator: 'p.1',
    label: 'Post-training pipeline published end to end',
    note: 'Pre-training data: olmo-mix-1124; mid-training: dolmino-mix-1124.',
  },

  // --- Gemma 3 ---
  'gemma3.sizes': {
    id: 'gemma3.sizes',
    value: '1B / 4B / 12B / 27B · 128K context',
    paper: '2503.19786',
    locator: 'Abstract, p.1',
    label: 'A size for every machine, with long context throughout',
  },
  'gemma3.train': {
    id: 'gemma3.train',
    value: '14T tokens (27B) · wide multilingual coverage',
    paper: '2503.19786',
    locator: 'p.1–3',
    label: '4B-IT competitive with the previous generation’s 27B',
  },

  // --- Qwen3 ---
  'qwen3.spec': {
    id: 'qwen3.spec',
    value: 'Qwen3-235B-A22B: 235B total · 22B active',
    paper: '2505.09388',
    locator: 'p.2',
    label: 'Flagship MoE of a 0.6B–235B family, 36T tokens, 119 languages',
  },
  'qwen3.think': {
    id: 'qwen3.think',
    value: 'thinking and non-thinking modes in one model',
    paper: '2505.09388',
    locator: 'Abstract, p.1',
    label: 'Hybrid reasoning toggled per request, plus AIME’24 at 85.7',
  },

  // --- GLM-4.5 ---
  'glm45.spec': {
    id: 'glm45.spec',
    value: '355B total · 32B active · 23T tokens',
    paper: '2508.06471',
    locator: 'Abstract, p.1',
    label: 'Open MoE with hybrid thinking/direct modes',
  },
  'glm45.arc': {
    id: 'glm45.arc',
    value: 'TAU-bench 70.1 · AIME 24 91.0 · SWE Verified 64.2',
    paper: '2508.06471',
    locator: 'Abstract, p.1',
    label: 'Agentic, reasoning and coding scores at release',
  },

  // --- gpt-oss ---
  'oss.sizes': {
    id: 'oss.sizes',
    value: 'gpt-oss-120b and gpt-oss-20b',
    paper: '2508.10925',
    locator: 'Model card, p.1',
    label: 'OpenAI’s first open-weight reasoning models — Apache 2.0',
  },
  'oss.cot': {
    id: 'oss.cot',
    value: 'adjustable reasoning effort · full chain-of-thought exposed',
    paper: '2508.10925',
    locator: 'p.4',
    label: 'Customizable, steerable, text-only MoE reasoners',
  },
});

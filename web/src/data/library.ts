import papers from '@/data/generated/papers.json';

/**
 * The library: every paper on disk, curated.
 *
 * Fifty-five PDFs sit in `Research Papers/` — four supplied with the project,
 * the rest fetched from arXiv or, for the handful never posted there, from
 * their publisher's or authors' own archive. Each fetched one carries a
 * recorded SHA-256 in `src/data/generated/papers.json`, which this module
 * joins against at module scope.
 *
 * The one-sentence `why` lines are editorial — they say what each paper is
 * remembered for. They are judgements, and they are allowed to be; what they
 * are not is numbers. Every number on this site still resolves through the
 * facts registry or the checksummed papers themselves.
 */

export const THREADS = [
  'vision',
  'language',
  'generative',
  'rl-games',
  'alignment',
  'training',
  'architecture',
  'retrieval',
  'science',
  'open-models',
  'frontier',
] as const;

export type Thread = (typeof THREADS)[number];

export const THREAD_LABEL: Record<Thread, string> = {
  vision: 'Vision',
  language: 'Language',
  generative: 'Generative',
  'rl-games': 'RL & Games',
  alignment: 'Alignment & Reasoning',
  training: 'Scaling & Training',
  architecture: 'Architecture',
  retrieval: 'Retrieval',
  science: 'Science',
  'open-models': 'Open Weights',
  frontier: 'Frontier Reports',
};

/** One line on why the thread exists as a category at all. */
export const THREAD_WHY: Record<Thread, string> = {
  vision: 'Teaching machines to see — the field that lit deep learning’s fuse.',
  language: 'From word vectors to few-shot learners.',
  generative: 'Models that invent: images first, then everything else.',
  'rl-games': 'Learning by doing — and the game-playing results that made headlines.',
  alignment: 'Making models helpful, harmless, and able to think step by step.',
  training: 'The recipes: optimizers, normalisation, and how big to go.',
  architecture: 'How the networks themselves are shaped.',
  retrieval: 'Pointing a model at knowledge outside its weights.',
  science: 'Where the methods rewrote a natural science.',
  'open-models': 'Weights you can download, run and inspect.',
  frontier: 'The closed labs’ own technical reports.',
};

export interface LibraryEntry {
  /** Stable key; identical to papers.json for every fetched paper. */
  key: string;
  title: string;
  year: number;
  authors: string;
  /** Where it was published, as the paper itself states it. */
  venue: string;
  threads: Thread[];
  /** What the paper is remembered for, in one sentence. */
  why: string;
  /** Internal explainer route, when this site has one. */
  href?: string;
  /** True for the four PDFs the project shipped with. */
  supplied?: boolean;
}

const e = (
  key: string,
  title: string,
  year: number,
  authors: string,
  venue: string,
  threads: Thread[],
  why: string,
  extra: Partial<LibraryEntry> = {},
): LibraryEntry => ({ key, title, year, authors, venue, threads, why, ...extra });

/*
 * Page counts for the four supplied PDFs were measured with pypdf against the
 * exact files in `Research Papers/` (they are not in papers.json, which covers
 * only fetched papers). Every other page count arrives from papers.json, where
 * the download script measured it.
 */
export const SUPPLIED_PAGES: Record<string, number> = {
  seq2seq: 9,
  transformer: 15,
  'gnn-rag': 21,
  'kimi-k3': 47,
};

export const LIBRARY: LibraryEntry[] = [
  // --- the three papers this site explains, plus Kimi K3 -------------------
  e('seq2seq', 'Sequence to Sequence Learning with Neural Networks', 2014, 'Sutskever, Vinyals & Le', 'NeurIPS 2014', ['language'],
    'Two LSTMs — one to read a sentence, one to write its translation — made end-to-end sequence-to-sequence learning work.', { href: '/paper/sequence-to-sequence/', supplied: true }),
  e('bahdanau', 'Neural Machine Translation by Jointly Learning to Align and Translate', 2014, 'Bahdanau, Cho & Bengio', 'ICLR 2015', ['language', 'architecture'],
    'Let the decoder look back over the whole input sentence with learned attention weights instead of one squeezed vector.', { href: '/paper/bahdanau/' }),
  e('transformer', 'Attention Is All You Need', 2017, 'Vaswani et al.', 'NeurIPS 2017', ['language', 'architecture'],
    'Threw away recurrence entirely: stacked self-attention became the architecture nearly everything else is built from.', { href: '/paper/attention-is-all-you-need/', supplied: true }),
  e('kimi-k3', 'Kimi K3 Technical Report', 2026, 'Moonshot AI', 'Moonshot AI', ['open-models', 'architecture'],
    'A 2.8-trillion-parameter MoE with attention residuals — an engineering catalogue more than a single load-bearing insight.', { supplied: true }),

  // --- vision foundations -----------------------------------------------------
  e('imagenet', 'ImageNet: A Large-Scale Hierarchical Image Database', 2009, 'Deng et al.', 'CVPR 2009', ['vision', 'training'],
    'Fourteen million labelled images — the dataset whose annual contest became deep learning’s launchpad.', { href: '/paper/imagenet/' }),
  e('alexnet', 'ImageNet Classification with Deep Convolutional Neural Networks', 2012, 'Krizhevsky, Sutskever & Hinton', 'NeurIPS 2012', ['vision'],
    'A GPU-trained CNN cut ImageNet’s error nearly in half, and the field turned on a dime toward neural networks.', { href: '/paper/alexnet/' }),
  e('batchnorm', 'Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift', 2015, 'Ioffe & Szegedy', 'ICML 2015', ['training', 'vision'],
    'Normalising layer inputs let far deeper nets train faster and more stably — a default ingredient ever since.', { href: '/paper/batchnorm/' }),
  e('resnet', 'Deep Residual Learning for Image Recognition', 2015, 'He et al.', 'CVPR 2016', ['vision', 'architecture'],
    'Skip connections made hundred-layer networks trainable; residual blocks became the grammar of depth everywhere.', { href: '/paper/resnet/' }),

  // --- language before the LLM era ----------------------------------------------
  e('word2vec', 'Efficient Estimation of Word Representations in Vector Space', 2013, 'Mikolov et al.', 'ICLR 2013', ['language'],
    'Words as points in space where king − man + woman lands near queen — meaning you can do arithmetic on.', { href: '/paper/word2vec/' }),

  // --- generative ------------------------------------------------------------------
  e('vae', 'Auto-Encoding Variational Bayes', 2013, 'Kingma & Welling', 'ICLR 2014', ['generative'],
    'Made variational inference scalable, giving generative models a principled latent space to sample from.', { href: '/paper/vae/' }),
  e('gan', 'Generative Adversarial Networks', 2014, 'Goodfellow et al.', 'NeurIPS 2014', ['generative'],
    'A forger and a detector trained against each other until the forgeries look real — generation as a two-player game.', { href: '/paper/gan/' }),
  e('unet', 'U-Net: Convolutional Networks for Biomedical Image Segmentation', 2015, 'Ronneberger, Fischer & Brox', 'MICCAI 2015', ['vision', 'generative'],
    'Encoder–decoder with skip connections, built for microscopy — and later the backbone of diffusion models.', { href: '/paper/unet/' }),
  e('ddpm', 'Denoising Diffusion Probabilistic Models', 2020, 'Ho, Jain & Abbeel', 'NeurIPS 2020', ['generative'],
    'Learn to un-corrupt images step by step, and sampling becomes generation — the idea behind modern image synthesis.', { href: '/paper/ddpm/' }),

  // --- RL and games --------------------------------------------------------------------
  e('dqn', 'Playing Atari with Deep Reinforcement Learning', 2013, 'Mnih et al.', 'NIPS Deep Learning Workshop 2013', ['rl-games'],
    'Q-learning plus a convolutional net mastered seven Atari games from pixels alone — no game-specific code.', { href: '/paper/dqn/' }),
  e('alphago', 'Mastering the game of Go with deep neural networks and tree search', 2016, 'Silver et al.', 'Nature 529', ['rl-games'],
    'Defeated Lee Sedol 4–1; policy and value networks inside Monte-Carlo tree search cracked a 2,500-year-old game.', { href: '/paper/alphago/' }),
  e('alphago-zero', 'Mastering the game of Go without human knowledge', 2017, 'Silver et al.', 'Nature 550', ['rl-games'],
    'Beat its predecessor 100–0 having seen not one human game — tabula rasa self-play was enough, and better.', { href: '/paper/alphago-zero/' }),
  e('alphazero', 'Mastering Chess and Shogi by Self-Play with a General Reinforcement Learning Algorithm', 2017, 'Silver et al.', 'arXiv', ['rl-games'],
    'The same self-play recipe generalized: chess and shogi fell in under a day each.', { href: '/paper/alphazero/' }),
  e('ppo', 'Proximal Policy Optimization Algorithms', 2017, 'Schulman et al.', 'arXiv', ['rl-games', 'alignment'],
    'Clipped surrogate objectives made policy-gradient training stable and simple — still the RL workhorse.', { href: '/paper/ppo/' }),

  // --- scaling & training -----------------------------------------------------------------
  e('adam', 'Adam: A Method for Stochastic Optimization', 2014, 'Kingma & Ba', 'ICLR 2015', ['training'],
    'Per-parameter adaptive learning rates from first and second moments — the optimizer almost everything trains with.', { href: '/paper/adam/' }),
  e('layernorm', 'Layer Normalization', 2016, 'Ba, Kiros & Hinton', 'arXiv', ['training', 'architecture'],
    'Normalise across features rather than batch members, so it works at inference and in recurrent nets too.', { href: '/paper/layernorm/' }),
  e('scaling-laws', 'Scaling Laws for Neural Language Models', 2020, 'Kaplan et al.', 'arXiv', ['training', 'language'],
    'Loss falls as a smooth power law in parameters, data and compute — turning “how big?” into arithmetic.', { href: '/paper/scaling-laws/' }),
  e('chinchilla', 'Training Compute-Optimal Large Language Models', 2022, 'Hoffmann et al.', 'NeurIPS 2022', ['training', 'language'],
    'For a fixed compute budget most models were starved of data: tokens should scale roughly with parameters.', { href: '/paper/chinchilla/' }),
  e('lora', 'LoRA: Low-Rank Adaptation of Large Language Models', 2021, 'Hu et al.', 'ICLR 2022', ['training', 'open-models'],
    'Freeze the base model and learn tiny rank-decomposition deltas — fine-tuning that fits in gigabytes, not hundreds.', { href: '/paper/lora/' }),

  // --- architecture --------------------------------------------------------------------------
  e('moe', 'Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer', 2017, 'Shazeer et al.', 'ICLR 2017', ['architecture', 'training'],
    'Route each example to a few experts among many — enormous capacity at constant per-token cost.', { href: '/paper/moe/' }),
  e('rope', 'RoFormer: Enhanced Transformer with Rotary Position Embedding', 2021, 'Su et al.', 'Neurocomputing 2024', ['architecture'],
    'Rotate queries and keys by position so relative offsets fall out of dot products — length handling without lookup tables.', { href: '/paper/rope/' }),
  e('flash-attention', 'FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness', 2022, 'Dao et al.', 'NeurIPS 2022', ['architecture', 'training'],
    'Reorder attention’s memory traffic to fit SRAM: the same exact answer, dramatically faster wall clock.', { href: '/paper/flash-attention/' }),
  e('gqa', 'GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints', 2023, 'Ainslie et al.', 'EMNLP 2023', ['architecture'],
    'Share key-value heads across query heads to shrink the decoder cache — quality preserved, memory slashed.', { href: '/paper/gqa/' }),
  e('vit', 'An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale', 2020, 'Dosovitskiy et al.', 'ICLR 2021', ['vision', 'architecture'],
    'Images cut into patches, fed to a vanilla Transformer — and it won, ending CNN supremacy outright.', { href: '/paper/vit/' }),
  e('clip', 'Learning Transferable Visual Models From Natural Language Supervision', 2021, 'Radford et al.', 'ICML 2021', ['vision', 'language'],
    'Four hundred million image–caption pairs taught one model both sights and words — zero-shot classification by description.', { href: '/paper/clip/' }),
  e('mamba', 'Mamba: Linear-Time Sequence Modeling with Selective State Spaces', 2023, 'Gu & Dao', 'COLM 2024', ['architecture'],
    'Input-dependent state-space dynamics match transformer quality while scaling linearly with sequence length.', { href: '/paper/mamba/' }),
  e('mistral7b', 'Mistral 7B', 2023, 'Jiang et al.', 'arXiv', ['open-models', 'architecture'],
    'Sliding-window attention and rolling buffers made 7B punch far above its weight — Apache licensed.', { href: '/paper/mistral7b/' }),

  // --- LLM pre-training thread ------------------------------------------------------------------
  e('bert', 'BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding', 2018, 'Devlin et al.', 'NAACL 2019', ['language'],
    'Mask-and-predict pre-training over plain text transferred to eleven NLP benchmarks at once — fine-tuning went universal.', { href: '/paper/bert/' }),
  e('t5', 'Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer', 2019, 'Raffel et al.', 'JMLR 2020', ['language'],
    'Every task recast as text in, text out — one framework, one scale-up path for all of transfer learning.', { href: '/paper/t5/' }),
  e('gpt2', 'Language Models are Unsupervised Multitask Learners', 2019, 'Radford et al.', 'OpenAI', ['language', 'frontier'],
    'Zero-shot task performance from pure next-token prediction at 1.5B parameters — the supervised paradigm started slipping.', { href: '/paper/gpt2/' }),
  e('gpt3', 'Language Models are Few-Shot Learners', 2020, 'Brown et al.', 'NeurIPS 2020', ['language', 'frontier'],
    'At 175B parameters, examples in the prompt taught new tasks without a single gradient update.', { href: '/paper/gpt3/' }),
  e('chain-of-thought', 'Chain-of-Thought Prompting Elicits Reasoning in Large Language Models', 2022, 'Wei et al.', 'NeurIPS 2022', ['alignment', 'language'],
    'Ask for intermediate steps and hard problems become solvable — reasoning as something elicited, not engineered.', { href: '/paper/chain-of-thought/' }),
  e('instructgpt', 'Training language models to follow instructions with human feedback', 2022, 'Ouyang et al.', 'NeurIPS 2022', ['alignment'],
    'Fine-tune on demonstrations, then on human preference comparisons — the RLHF recipe behind every assistant since.', { href: '/paper/instructgpt/' }),

  // --- retrieval ---------------------------------------------------------------------------------
  e('rag', 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', 2020, 'Lewis et al.', 'NeurIPS 2020', ['retrieval', 'language'],
    'Interleave a dense retriever with a seq2seq generator so answers can draw on documents outside the weights.', { href: '/paper/rag/' }),
  e('gnn-rag', 'GNN-RAG: Graph Neural Retrieval for Large Language Model Reasoning', 2024, 'Mavromatis & Karypis', 'arXiv', ['retrieval', 'language'],
    'A GNN reasons over the knowledge graph first, handing the LLM distilled candidate answers instead of raw text.', { href: '/paper/gnn-rag/', supplied: true }),

  // --- alignment techniques ------------------------------------------------------------------------
  e('dpo', 'Direct Preference Optimization: Your Language Model is Secretly a Reward Model', 2023, 'Rafailov et al.', 'NeurIPS 2023', ['alignment'],
    'A closed-form loss makes the language model itself the reward model — RLHF’s effect without the RL pipeline.', { href: '/paper/dpo/' }),
  e('grpo', 'DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models', 2024, 'Shao et al.', 'arXiv', ['alignment', 'open-models'],
    'Group-relative advantage estimation cut PPO’s critic loose — the trick that later powered R1’s reasoning training.', { href: '/paper/grpo/' }),

  // --- open-weight models ---------------------------------------------------------------------------
  e('llama1', 'LLaMA: Open and Efficient Foundation Language Models', 2023, 'Touvron et al.', 'arXiv', ['open-models', 'language'],
    'Smaller models trained on more tokens matched much larger ones — and leaked, igniting the open-weights ecosystem.', { href: '/paper/llama1/' }),
  e('llama2', 'Llama 2: Open Foundation and Fine-Tuned Chat Models', 2023, 'Touvron et al.', 'arXiv', ['open-models', 'alignment'],
    'Open weights with a safety-tuned chat sibling and the full RLHF recipe written down — permissioned but pivotal.', { href: '/paper/llama2/' }),
  e('mixtral', 'Mixtral of Experts', 2024, 'Jiang et al.', 'arXiv', ['open-models', 'architecture'],
    'A sparse mixture-of-experts released openly: 46.7B total, about 13B active per token.', { href: '/paper/mixtral/' }),
  e('llama3', 'The Llama 3 Herd of Models', 2024, 'Meta AI', 'arXiv', ['open-models', 'language'],
    '8B to 405B trained on fifteen trillion tokens, with most of the engineering detail left in.', { href: '/paper/llama3/' }),
  e('deepseek-v3', 'DeepSeek-V3 Technical Report', 2024, 'DeepSeek-AI', 'arXiv', ['open-models', 'architecture'],
    '671B sparse parameters trained for a reported $5.6M — multi-head latent attention included, costs printed.', { href: '/paper/deepseek-v3/' }),
  e('deepseek-r1', 'DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning', 2025, 'DeepSeek-AI', 'arXiv', ['open-models', 'alignment'],
    'Pure reinforcement learning with verifiable rewards taught a model to think for thousands of tokens — openly.', { href: '/paper/deepseek-r1/' }),
  e('olmo2', 'OLMo 2 Furious', 2025, 'Walsh et al. (AI2)', 'arXiv', ['open-models'],
    'Not just weights: data, code and checkpoints published — open source in the full sense, and competitive.', { href: '/paper/olmo2/' }),
  e('gemma3', 'Gemma 3 Technical Report', 2025, 'Gemma Team (Google)', 'arXiv', ['open-models', 'vision'],
    'Dense 1B–27B models with long context and multimodality, sized to actually run on one machine.', { href: '/paper/gemma3/' }),
  e('qwen3', 'Qwen3 Technical Report', 2025, 'Qwen Team (Alibaba)', 'arXiv', ['open-models', 'alignment'],
    'One family spanning 0.6B to 235B, with thinking and non-thinking modes switchable in the same weights.', { href: '/paper/qwen3/' }),
  e('glm45', 'GLM-4.5', 2025, 'Z.ai', 'arXiv', ['open-models', 'alignment'],
    'Hybrid reasoning: the same 355B weights answer directly or deliberate first, chosen per request.', { href: '/paper/glm45/' }),
  e('gpt-oss', 'gpt-oss', 2025, 'OpenAI', 'arXiv', ['open-models', 'frontier'],
    'OpenAI’s first open weights since GPT-2: 117B and 21B MoE models with reasoning harnesses included.', { href: '/paper/gpt-oss/' }),

  // --- closed frontier reports --------------------------------------------------------------------------
  e('gemini1', 'Gemini: A Family of Highly Capable Multimodal Models', 2023, 'Gemini Team (Google)', 'Google DeepMind', ['frontier', 'vision'],
    'Natively multimodal from pre-training, with a million-token context window in its largest variant.', { href: '/paper/gemini1/' }),
  e('gpt4', 'GPT-4 Technical Report', 2023, 'OpenAI', 'OpenAI', ['frontier'],
    'Passed the bar exam; the report deliberately withholds architecture and training detail — provenance as policy.', { href: '/paper/gpt4/' }),
  e('alphafold2', 'Highly accurate protein structure prediction with AlphaFold', 2021, 'Jumper et al.', 'Nature 596', ['science', 'frontier'],
    'A two-track network predicted protein structures to atomic accuracy — the moment AI rewrote a natural science.', { href: '/paper/alphafold2/' }),
];

/**
 * The shelf: LIBRARY joined with the checksummed records in papers.json, plus
 * measured page counts for the four supplied PDFs. Sorted chronologically.
 */
export interface ShelfEntry extends LibraryEntry {
  pages: number | null;
  sha256: string | null;
  /** Landing page — arXiv abstract or the publisher's own page. */
  url: string | null;
  /** How the source is named, e.g. "arXiv 1512.03385" or "Nature 550 (2017)". */
  sourceLabel: string | null;
}

type PaperRecord = {
  arxivId: string | null;
  key: string;
  title: string;
  sourceLabel: string;
  file: string;
  pages: number;
  bytes: number;
  sha256: string;
  url: string;
};

const SUPPLIED_URL: Record<string, string> = {
  seq2seq: 'https://arxiv.org/abs/1409.3215',
  transformer: 'https://arxiv.org/abs/1706.03762',
  'gnn-rag': 'https://arxiv.org/abs/2405.20139',
};

export const SHELF: ShelfEntry[] = LIBRARY.map((entry) => {
  const record = (papers.papers as PaperRecord[]).find((p) => p.key === entry.key);
  return {
    ...entry,
    pages: record ? record.pages : SUPPLIED_PAGES[entry.key] ?? null,
    sha256: record ? record.sha256 : null,
    url: record ? record.url : SUPPLIED_URL[entry.key] ?? null,
    sourceLabel: record ? record.sourceLabel : entry.supplied ? 'supplied with the project' : null,
  };
}).sort((a, b) => a.year - b.year || a.key.localeCompare(b.key));

export const SHELF_YEARS = [...new Set(SHELF.map((p) => p.year))];

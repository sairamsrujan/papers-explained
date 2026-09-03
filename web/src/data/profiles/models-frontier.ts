import type { PaperProfile } from '@/components/viz/ProfileScrolly';

/** Interactive profiles for the open-weight lineage and the closed reports. */

export const MODEL_PROFILES: PaperProfile[] = [
  {
    slug: 'llama1',
    title: 'LLaMA: Open and Efficient Foundation Language Models',
    venue: 'Touvron et al. · Meta AI · arXiv 2023',
    description: 'Smaller models trained far longer beat the giants — and the leak that followed ignited the open-weights ecosystem.',
    lede: [
      'Everyone scaled parameters; LLaMA scaled tokens. The 13B model outperforms GPT-3 175B on most benchmarks, and the 65B stands with Chinchilla-70B and PaLM-540B — while fitting inference budgets the giants never could.',
      'Trained exclusively on public data, released to researchers — then leaked, and the leak became the ecosystem.',
    ],
    stats: [
      { dt: 'Family', factId: 'llama1.range' },
      { dt: 'The upset', factId: 'llama1.beats' },
      { dt: 'Training duration', factId: 'llama1.long' },
      { dt: 'Data', factId: 'llama1.long' },
    ],
    chapters: [
      {
        title: 'The Chinchilla play, applied',
        body: [
          'Where Kaplan-era thinking would have spent the budget on size, LLaMA spends it on tokens: 1T for the smaller models, 1.4T for the larger. A 7B model still improving past a trillion tokens was the paper’s quiet bombshell.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: '7B/13B training tokens', display: '1T', frac: 0.7 },
            { label: '33B/65B training tokens', display: '1.4T', frac: 1.0, hl: true },
          ],
        },
      },
      {
        title: 'Small beats huge',
        body: [
          'LLaMA-13B outperforms GPT-3 175B across most benchmarks — thirteen times fewer parameters winning on capability. The 65B competes with models eight times its size. Inference economics flipped overnight.',
        ],
        visual: { kind: 'hero', value: '13B > 175B', caption: 'on most benchmarks — the inequality that launched a thousand fine-tunes' },
      },
      {
        title: 'Public data only',
        body: [
          'CommonCrawl, C4, GitHub, Wikipedia, books, arXiv, StackExchange — no proprietary trove. Open weights trained on open data meant the recipe was reproducible, not just the checkpoint downloadable.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'public corpora', sub: 'trillions of tokens' },
            { label: 'train long', sub: 'past 1T tokens' },
            { label: 'release weights', sub: 'research license' },
          ],
        },
      },
      {
        title: 'The leak that built an ecosystem',
        body: [
          'Within days of release the weights escaped their research license — and Alpaca, Vicuna and a thousand fine-tunes followed. The paper intended a research artifact; it accidentally founded open-source AI.',
        ],
        visual: { kind: 'hero', value: '→ leak → era', caption: 'consequences, not contents — flagged as history' },
        note: 'The leak is documented history, not a claim from the paper.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2302.13971',
    arxivLabel: 'arXiv:2302.13971',
    sources: ['Abstract, p.1', 'p.1'],
  },
  {
    slug: 'llama2',
    title: 'Llama 2: Open Foundation and Fine-Tuned Chat Models',
    venue: 'Touvron et al. · Meta · arXiv 2023',
    description: '40% more data, doubled context, grouped-query attention — plus the full RLHF-and-safety recipe, published openly.',
    lede: [
      'The sequel scales the data forty percent, doubles context to 4,096, adopts grouped-query attention — and, crucially, ships chat models with their alignment recipe written down: RLHF, rejection sampling, Ghost Attention, and a long safety evaluation.',
      'Llama 2-Chat became the default open assistant of its year and the base of countless derivatives.',
    ],
    stats: [
      { dt: 'The deltas', factId: 'llama2.spec' },
      { dt: 'Alignment', factId: 'llama2.chat' },
      { dt: 'Family', factId: 'llama2.spec' },
      { dt: 'Release', factId: 'llama2.chat' },
    ],
    chapters: [
      {
        title: 'Bigger corpus, longer reach',
        body: [
          'Two trillion tokens — forty percent more than LLaMA 1 — with doubled context length and grouped-query attention for cheaper inference. The base models improve across the board before any tuning begins.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'LLaMA 1 corpus', display: '1–1.4T', frac: 0.6 },
            { label: 'Llama 2 corpus', display: '2T', frac: 1.0, hl: true },
          ],
        },
        note: 'Token counts, abstract and Section 2.',
      },
      {
        title: 'The alignment, written down',
        body: [
          'Supervised fine-tuning, then reward modelling, then iterative RLHF with rejection sampling; Ghost Attention teaches multi-turn consistency by concatenating instructions through the dialogue. The safety work — red-teaming, refusal tuning, evaluations — ships in the paper, not a separate post.',
        ],
        visual: {
          kind: 'loop',
          steps: [
            'SFT on demonstrations',
            'reward model on comparisons',
            'RLHF + rejection sampling',
            'Ghost Attention for multi-turn',
          ],
        },
      },
      {
        title: 'Chat becomes the product',
        body: [
          'Llama 2-Chat models, per the paper’s human evaluations of helpfulness and safety, substitute for closed models in much real usage. Open weights plus a real chat model collapsed the moat narrative of 2023.',
        ],
        visual: { kind: 'hero', value: 'Chat = default', caption: 'the release everyone fine-tuned from' },
        note: 'Market observation grounded in the paper’s stated evaluations.',
      },
      {
        title: 'Seeds of the herd',
        body: [
          'Attention variants, longer context, documented safety — the engineering that Llama 3 would push to 405B starts here. Read this paper as the chassis report for the open ecosystem’s workhorse years.',
        ],
        visual: { kind: 'hero', value: '7B · 13B · 70B', caption: 'three sizes, base and chat each' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2307.09288',
    arxivLabel: 'arXiv:2307.09288',
    sources: ['Abstract, p.1', 'p.3–4'],
  },
  {
    slug: 'mistral7b',
    title: 'Mistral 7B',
    venue: 'Jiang et al. · Mistral AI · arXiv 2023',
    description: 'Seven billion parameters that beat Llama 2 13B everywhere — sliding windows, GQA, and an Apache license.',
    lede: [
      'A dense 7B model that outperforms Llama 2 13B on every reported metric and approaches Code-Llama 7B on code — without sacrificing the rest. Sliding-window attention handles arbitrary-length sequences at constant cache cost; grouped-query attention keeps inference fast.',
      'Apache 2.0 licensed, and the template half the ecosystem copied.',
    ],
    stats: [
      { dt: 'MMLU 5-shot', factId: 'mistral.mmlu' },
      { dt: 'Attention recipe', factId: 'mistral.swa' },
      { dt: 'Versus', factId: 'mistral.mmlu' },
      { dt: 'License', factId: 'mistral.mmlu' },
    ],
    chapters: [
      {
        title: 'Half the size, ahead everywhere',
        body: [
          'MMLU 60.1% against Llama 2 13B’s 54.8, and likewise across reasoning, knowledge, reading comprehension and STEM suites. The lesson LLaMA started — train small models long — taken one step further with better architecture.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'Llama 2 13B MMLU', display: '54.8%', frac: 0.91 },
            { label: 'Mistral 7B MMLU', display: '60.1%', frac: 1.0, hl: true },
          ],
        },
        note: 'Table 2 values for the competitor; Mistral row verified in the PDF.',
      },
      {
        title: 'Windows that slide',
        body: [
          'Each layer attends to the previous 4,096 tokens — but stacked layers propagate information across windows, so effective reach grows with depth while the cache stays fixed. Arbitrary length in theory, 8K+ in practice, constant memory per step.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'window 4096', sub: 'per layer, rolling' },
            { label: 'stack N layers', sub: 'reach × N' },
            { label: 'cache constant', sub: 'per step' },
          ],
        },
      },
      {
        title: 'Code without the sacrifice',
        body: [
          'Near Code-Llama 7B on HumanEval and MBPP while keeping general benchmarks — no specialist trade-off. A generalist that codes was rarer then than it sounds now.',
        ],
        visual: { kind: 'hero', value: 'generalist', caption: 'code-capable without forgetting everything else' },
      },
      {
        title: 'Apache changed the weather',
        body: [
          'Permissive licensing meant commercial products could ship it unchanged. Mistral’s release strategy — small, excellent, open — became the playbook open-weights labs still run.',
        ],
        visual: { kind: 'hero', value: 'Apache 2.0', caption: 'the license as a product decision' },
        note: 'Release framing; the license is stated on the title page.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2310.06825',
    arxivLabel: 'arXiv:2310.06825',
    sources: ['Abstract, p.1', 'Table 2, p.4'],
  },
  {
    slug: 'mixtral',
    title: 'Mixtral of Experts',
    venue: 'Jiang et al. · Mistral AI · arXiv 2024',
    description: 'Eight experts, two per token, 47B of knowledge at 13B of cost — matching Llama 2 70B, open and permissive.',
    lede: [
      'Each layer’s feed-forward block is eight parallel experts; a router picks two per token and sums their outputs. Every token touches 47B parameters of knowledge but pays for 13B of compute — with a 32K context window and multilingual pre-training throughout.',
      'Released under Apache 2.0 at the moment the open ecosystem needed a 70B-class model it could actually run.',
    ],
    stats: [
      { dt: 'The shape', factId: 'mixtral.spec' },
      { dt: 'The standing', factId: 'mixtral.beats' },
      { dt: 'MMLU 5-shot', factId: 'mixtral.mmlu' },
      { dt: 'License', factId: 'mixtral.beats' },
    ],
    chapters: [
      {
        title: 'Two experts per token',
        body: [
          'Sparse mixture-of-experts, decoder-only: the router’s two choices combine additively per token per layer. The 2017 MoE paper’s gate, productionised — faster inference at low batch sizes, higher throughput at high ones.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'token arrives', sub: 'at each MoE layer' },
            { label: 'router picks 2 of 8', sub: 'per-layer, per-token' },
            { label: 'additive outputs', sub: '13B active of 47B' },
          ],
        },
      },
      {
        title: 'Seventy-billion class, running cost of thirteen',
        body: [
          'Matches or exceeds Llama 2 70B and GPT-3.5 across the evaluated benchmarks — vastly ahead on mathematics, code and multilingual tasks. The instruct variant then beats GPT-3.5 Turbo, Claude 2.1, Gemini Pro and Llama 2 70B-chat on human benchmarks.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'active per token', display: '13B', frac: 0.28 },
            { label: 'knowledge accessible', display: '47B', frac: 1.0, hl: true },
          ],
        },
      },
      {
        title: 'The Instruct sibling',
        body: [
          'Mixtral 8x7B-Instruct, fine-tuned to follow instructions, took the human-evaluation crown among open models at release. Base for builders, instruct for users — the two-SKU release the field converged on.',
        ],
        visual: { kind: 'hero', value: '×2 SKUs', caption: 'base + instruct, the standard release shape' },
      },
      {
        title: 'MoE goes mainstream',
        body: [
          'This is the release that made sparse models normal in open weights — the direct ancestor of the Qwen, DeepSeek and gpt-oss MoEs on this site’s models page.',
        ],
        visual: { kind: 'hero', value: '2024-01', caption: 'the month sparse went mainstream' },
        note: 'Historical framing; the technical facts above are measured.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2401.04088',
    arxivLabel: 'arXiv:2401.04088',
    sources: ['Abstract, p.1', 'Table 2, p.4'],
  },
  {
    slug: 'llama3',
    title: 'The Llama 3 Herd of Models',
    venue: 'Meta AI · arXiv 2024',
    description: '8B to 405B on 15.6 trillion tokens — the open herd that stood beside the frontier.',
    lede: [
      'The largest Llama is a dense 405B-parameter Transformer with a 128K context window, pre-trained on fifteen trillion multilingual tokens with nearly fifty times Llama 2’s flagship compute. At 87.3% MMLU it stood within points of the best closed models — downloadable.',
      'The paper’s real subject is the herd: small models for devices, mid models for servers, one giant that proved the recipe scales.',
    ],
    stats: [
      { dt: 'The scale', factId: 'llama3.spec' },
      { dt: 'Frontier score', factId: 'llama3.mmlu' },
      { dt: 'Corpus', factId: 'llama3.spec' },
      { dt: 'Context', factId: 'llama3.spec' },
    ],
    chapters: [
      {
        title: 'Fifteen trillion tokens',
        body: [
          'Corpus size grew roughly eightfold over Llama 2 while the flagship grew sixfold in parameters — the Chinchilla-corrected ratios, executed at frontier scale. Data pipelines, filtering and annealing schedules get full chapters of their own.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'Llama 2 corpus', display: '1.8T', frac: 0.12 },
            { label: 'Llama 3 corpus', display: '15.6T', frac: 1.0, hl: true },
          ],
        },
      },
      {
        title: 'A herd, not a model',
        body: [
          '8B for latency and devices, 70B as the workhorse, 405B as the flagship — plus vision, multilingual and safety-tuned variants. The paper evaluates the family as infrastructure with sizes for every budget.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: '8B', sub: 'fast, everywhere' },
            { label: '70B', sub: 'the workhorse' },
            { label: '405B', sub: 'flagship, 128K ctx' },
          ],
        },
      },
      {
        title: 'Within points of closed',
        body: [
          'The 405B model’s 87.3% MMLU sits beside GPT-4-class scores on the same table — the gap that justified closed APIs narrowed to single digits on standard benchmarks, with weights anyone can download.',
        ],
        visual: { kind: 'hero', value: '87.3%', caption: 'MMLU 5-shot, 405B — beside the frontier' },
      },
      {
        title: 'Openness with a license asterisk',
        body: [
          'Weights downloadable and broadly usable, but under a community license with use restrictions — open weights, not open source. The paper documents safety tuning extensively while keeping training data proprietary.',
        ],
        visual: { kind: 'hero', value: 'open-ish', caption: 'weights yes · data no · the industry compromise' },
        note: 'Licensing analysis grounded in the paper’s release terms.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2407.21783',
    arxivLabel: 'arXiv:2407.21783',
    sources: ['Abstract, p.1', 'Evaluation results, p.3'],
  },
  {
    slug: 'deepseek-v3',
    title: 'DeepSeek-V3 Technical Report',
    venue: 'DeepSeek-AI · arXiv 2024',
    description: '671B parameters trained for the price of a startup seed round — MLA, FP8, and the cost figure heard around the world.',
    lede: [
      'A 671-billion-parameter mixture-of-experts with 37B active per token, trained on 14.8 trillion tokens — for 2.788 million H800 GPU hours, about five and a half million dollars. The report’s cost transparency did as much as its benchmarks: frontier training was suddenly legible.',
      'Architecturally it introduced multi-head latent attention to the mainstream and trained the whole giant in FP8.',
    ],
    stats: [
      { dt: 'The shape', factId: 'v3.spec' },
      { dt: 'The cost', factId: 'v3.cost' },
      { dt: 'MMLU', factId: 'v3.mmlu' },
      { dt: 'Attention', factId: 'v3.spec' },
    ],
    chapters: [
      {
        title: 'Compress the cache, not the model',
        body: [
          'Multi-head latent attention projects keys and values into a small latent vector cached instead of the full matrices — the KV-cache tax that GQA trimmed gets compressed an order further. DeepSeekMoE adds fine-grained experts with shared isolates.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'keys + values', sub: 'full matrices' },
            { label: 'latent projection', sub: 'compress to cache' },
            { label: '37B active of 671B', sub: 'MoE on top' },
          ],
        },
      },
      {
        title: 'The five-million-dollar frontier model',
        body: [
          '2.788M H800-hours over 14.8T tokens, training stable throughout — no loss spikes, no restarts, at FP8 precision for most of the run. The number reset every assumption about who could afford the frontier.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'typical frontier run', display: '~$100M+', frac: 1.0 },
            { label: 'DeepSeek-V3', display: '~$5.6M', frac: 0.06, hl: true },
          ],
        },
        note: 'Order-of-magnitude comparison; industry estimates vs the reported 2.788M H800-hours.',
      },
      {
        title: 'Scores that forced the conversation',
        body: [
          '88.5% MMLU, 75.9 MMLU-Pro — the strongest open base model at release, comparable to leading closed systems and ahead of several on code and maths. Markets noticed before researchers finished reading.',
        ],
        visual: { kind: 'hero', value: '88.5%', caption: 'MMLU — open, downloadable, near-frontier' },
      },
      {
        title: 'The infrastructure paper',
        body: [
          'Auxiliary-loss-free load balancing, multi-token prediction, FP8 at scale — the report reads as much as a systems paper as a modelling one. Its descendant R1 would reuse the whole stack for reasoning.',
        ],
        visual: { kind: 'hero', value: 'stable', caption: 'no spikes, no restarts, 14.8T tokens' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2412.19437',
    arxivLabel: 'arXiv:2412.19437',
    sources: ['Abstract, p.1', 'p.5', 'p.6'],
  },
  {
    slug: 'deepseek-r1',
    title: 'DeepSeek-R1: Incentivizing Reasoning via Reinforcement Learning',
    venue: 'DeepSeek-AI · arXiv 2025',
    description: 'Reasoning without imitation: pure RL on verifiable rewards, then distilled into small models that anyone can run.',
    lede: [
      'R1-Zero learns to think by reinforcement learning alone — no supervised fine-tuning, just GRPO against verifiable answers — and long chains of thought emerge, including self-correction. R1 proper adds a cold start and stages, reaching 79.8% on AIME 2024 and 97.3% on MATH-500.',
      'Then the reasoning is distilled into 1.5B–70B students, open weights all the way down.',
    ],
    stats: [
      { dt: 'AIME 2024', factId: 'r1.aime' },
      { dt: 'MATH-500', factId: 'r1.math500' },
      { dt: 'How it learned', factId: 'r1.pure' },
      { dt: 'Distribution', factId: 'r1.pure' },
    ],
    chapters: [
      {
        title: 'Zero: thinking from nothing',
        body: [
          'R1-Zero starts from the base model with no demonstrations and only answer-correctness rewards. Reflection, backtracking and verification behaviours appear unprompted during training — the paper’s figures show AIME accuracy climbing alongside response length, thinking getting longer as it gets better.',
        ],
        visual: { kind: 'hero', value: 'RL only', caption: 'no SFT, no demonstrations — rewards on verifiable answers' },
      },
      {
        title: 'Then: make it usable',
        body: [
          'Pure RL thinks messily and mixes languages, so R1 adds a small cold-start fine-tune, reasoning-oriented RL, rejection sampling, and a final all-scenario alignment. Capability first, polish second — in that deliberate order.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'cold start', sub: 'thousands of traces' },
            { label: 'reasoning RL', sub: 'GRPO, verifiable rewards' },
            { label: 'rejection sample', sub: 'keep the best' },
            { label: 'align all', sub: 'helpful + harmless' },
          ],
        },
      },
      {
        title: 'The scores',
        body: [
          'AIME 2024 pass@1 79.8%, MATH-500 97.3% — within reach of the best closed reasoning models, at a fraction of anyone’s training assumption. The distillation table is the quieter shock: small students inherit most of it.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'AIME 2024', display: '79.8%', frac: 0.82 },
            { label: 'MATH-500', display: '97.3%', frac: 1.0, hl: true },
          ],
        },
        note: 'Pass@1, Table 3, p.9 — normalised here against each other, not a shared scale.',
      },
      {
        title: 'Reasoning becomes a commodity',
        body: [
          'Open weights plus distillation recipes mean any lab can field a reasoning model. The moat moved from “can it think” to “at what cost, latency and reliability” — engineering questions, which is exactly what this site’s models page tracks.',
        ],
        visual: { kind: 'hero', value: '1.5B → 70B', caption: 'distilled students, all openly released' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2501.12948',
    arxivLabel: 'arXiv:2501.12948',
    sources: ['p.2', 'Table 3, p.9'],
  },
  {
    slug: 'olmo2',
    title: 'OLMo 2 Furious',
    venue: 'Allen Institute for AI · arXiv 2025',
    description: 'The only fully open family here: weights, data recipes, code, checkpoints, evals — competitive anyway.',
    lede: [
      'Every other open model on this site publishes weights and withholds the rest. OLMo 2 publishes the training data recipes, the code, intermediate checkpoints and the evaluation suite — reproducibility as the product, in 7B, 13B and 32B flavours with instruct twins.',
      'Post-training follows the published Tülu-style path: supervised fine-tuning, preference optimisation, then reinforcement with verifiable rewards.',
    ],
    stats: [
      { dt: 'Family', factId: 'olmo2.sizes' },
      { dt: 'Post-training', factId: 'olmo2.post' },
      { dt: 'Openness', factId: 'olmo2.sizes' },
      { dt: 'Data recipe', factId: 'olmo2.post' },
    ],
    chapters: [
      {
        title: 'Open means rebuildable',
        body: [
          '“Open weights” usually means you can run it. OLMo 2 means you can remake it: olmo-mix-1124 for pre-training, dolmino for mid-training, training code and logs published. This site can cite the paper because the paper cites everything.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'olmo-mix-1124', sub: 'pretrain data' },
            { label: 'dolmino-mix', sub: 'mid-train' },
            { label: 'open checkpoints', sub: 'every stage inspectable' },
          ],
        },
      },
      {
        title: 'A documented alignment path',
        body: [
          'SFT, then DPO preference tuning, then RLVR — reinforcement learning with verifiable rewards — all with published data and code. The alignment chapters other reports summarise in a paragraph get a full pipeline here.',
        ],
        visual: {
          kind: 'loop',
          steps: [
            'supervised fine-tune on demonstrations',
            'DPO on preference pairs',
            'RLVR on verifiable tasks',
            'evaluate openly, iterate openly',
          ],
        },
      },
      {
        title: 'Competitive anyway',
        body: [
          'Full openness is sometimes read as an excuse for weaker models. OLMo 2’s evaluations sit on the Pareto frontier of performance per training FLOP against partially-open competitors — the transparency did not cost the capability.',
        ],
        visual: { kind: 'hero', value: 'Pareto', caption: 'performance per FLOP against the closed-data field, Figure 1' },
      },
      {
        title: 'The reference implementation',
        body: [
          'For researchers, OLMo 2 is where claims get checked: every number traceable to data you can download. This site’s provenance standard is, in effect, what AI2 ships as a product.',
        ],
        visual: { kind: 'hero', value: '7B · 13B · 32B', caption: 'base and instruct at each size' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2501.00656',
    arxivLabel: 'arXiv:2501.00656',
    sources: ['p.1'],
  },
  {
    slug: 'gemma3',
    title: 'Gemma 3 Technical Report',
    venue: 'Google DeepMind · arXiv 2025',
    description: '1B to 27B, 128K context, 140+ languages — the single-machine frontier.',
    lede: [
      'Gemma 3 keeps the dense recipe — no MoE — across 1B, 4B, 12B and 27B sizes, all with at least 128K-token context and wide multilingual coverage. The 4B instruct model competes with the previous generation’s 27B; the 27B instruct stands beside Gemini 1.5 Pro.',
      'Long context on one machine required reworking the KV cache — the report’s quietest engineering story.',
    ],
    stats: [
      { dt: 'The ladder', factId: 'gemma3.sizes' },
      { dt: 'Training scale', factId: 'gemma3.train' },
      { dt: 'Context', factId: 'gemma3.sizes' },
      { dt: 'Standing', factId: 'gemma3.train' },
    ],
    chapters: [
      {
        title: 'Dense, deliberate, small-to-large',
        body: [
          'Four sizes sharing architecture and data philosophy: 2T tokens for the 1B up to 14T for the 27B, with maths, chat and instruction data scaled alongside. Multilinguality is trained in, not translated on.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: '1B training tokens', display: '2T', frac: 0.14 },
            { label: '4B training tokens', display: '4T', frac: 0.29 },
            { label: '12B training tokens', display: '12T', frac: 0.86 },
            { label: '27B training tokens', display: '14T', frac: 1.0, hl: true },
          ],
        },
        note: 'Budgets from p.3.',
      },
      {
        title: 'Long context that fits',
        body: [
          '128K tokens with a cache engineered not to explode with length — sliding attention patterns plus cache-saving architecture changes. Running long context on one GPU is a systems achievement wearing a modelling costume.',
        ],
        visual: { kind: 'hero', value: '128K', caption: 'context on a single machine, all sizes' },
      },
      {
        title: 'Generations leapfrogging',
        body: [
          'Gemma3-4B-IT matching Gemma2-27B-IT compresses a whole hardware tier of progress into one release. When each generation’s small beats the last generation’s large, deployment maps redraw themselves.',
        ],
        visual: { kind: 'hero', value: '4B ≈ 27B', caption: 'last year’s flagship, this year’s efficient size' },
      },
      {
        title: 'Open weights, gated terms',
        body: [
          'Downloadable under Google’s Gemma terms — permissive for research and most commercial use, with use-policy strings attached. The middle path between Apache freedom and API-only control.',
        ],
        visual: { kind: 'hero', value: 'terms apply', caption: 'open weights, not open source — read before shipping' },
        note: 'Licensing summary, not legal advice.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2503.19786',
    arxivLabel: 'arXiv:2503.19786',
    sources: ['Abstract, p.1', 'p.1–3'],
  },
  {
    slug: 'qwen3',
    title: 'Qwen3 Technical Report',
    venue: 'Alibaba Qwen Team · arXiv 2025',
    description: '0.6B to 235B with thinking you can switch off — hybrid reasoning as a first-class family trait.',
    lede: [
      'Qwen3 spans 0.6B to 235B parameters across dense and MoE shapes, trained on 36 trillion tokens in 119 languages — and every size ships two personalities: a thinking mode that reasons step by step, and a fast mode that answers directly.',
      'The 235B-A22B flagship pairs 235B total parameters with 22B active per token and scores 85.7 on AIME’24.',
    ],
    stats: [
      { dt: 'Flagship', factId: 'qwen3.spec' },
      { dt: 'The trait', factId: 'qwen3.think' },
      { dt: 'Corpus', factId: 'qwen3.spec' },
      { dt: 'Maths', factId: 'qwen3.think' },
    ],
    chapters: [
      {
        title: 'One family, every budget',
        body: [
          'Eight dense sizes plus two MoE flagships cover phones to datacentres. Training in stages — long general pre-training, reasoning-heavy mid-training, then long-context extension — with data quality gates at each handoff.',
        ],
        visual: { kind: 'hero', value: '0.6B → 235B', caption: 'the widest size spread of any family on this site' },
      },
      {
        title: 'Thinking as a toggle',
        body: [
          'Hybrid models train both modes into shared weights: the same checkpoint deliberates on hard problems and fires instantly on easy ones, chosen per request. GLM-4.5 would ship the same idea months later.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'fast request', sub: 'direct response' },
            { label: 'shared weights', sub: 'both modes, one model' },
            { label: 'hard request', sub: 'thinking trace first' },
          ],
        },
      },
      {
        title: 'Sparse at the top',
        body: [
          'The 235B MoE activates 22B per token — frontier-adjacent reasoning at roughly a tenth of dense cost. AIME’24 85.7 sits in the company of dedicated reasoning models.',
        ],
        visual: { kind: 'hero', value: '22 / 235B', caption: 'active vs total — the MoE arithmetic, again' },
      },
      {
        title: 'Multilingual by volume',
        body: [
          'Thirty-six trillion tokens across 119 languages and dialects make multilinguality a property of the base rather than a fine-tune afterthought — the quiet advantage of training where the data already is.',
        ],
        visual: { kind: 'hero', value: '36T · 119', caption: 'tokens and languages in pre-training' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2505.09388',
    arxivLabel: 'arXiv:2505.09388',
    sources: ['Abstract, p.1', 'p.2'],
  },
  {
    slug: 'glm45',
    title: 'GLM-4.5',
    venue: 'Zhipu AI & Tsinghua (Z.ai) · arXiv 2025',
    description: '355B total, 32B active, three agentic benchmarks at release — the ARC foundation model.',
    lede: [
      'GLM-4.5 is an open mixture-of-experts — 355B parameters, 32B active per token — with hybrid reasoning baked in: thinking and direct-response modes in one model, trained across 23 trillion tokens with an agentic, reasoning and coding emphasis.',
      'It reports TAU-bench 70.1, AIME 24 at 91.0 and SWE-bench Verified 64.2 — agent work, not just chat.',
    ],
    stats: [
      { dt: 'The shape', factId: 'glm45.spec' },
      { dt: 'Agent·Reason·Code', factId: 'glm45.arc' },
      { dt: 'Corpus', factId: 'glm45.spec' },
      { dt: 'Reasoning', factId: 'glm45.spec' },
    ],
    chapters: [
      {
        title: 'Reasoning you can skip',
        body: [
          'Hybrid mode selection per request: deliberate traces for hard problems, direct answers for easy ones. The same weights serve both — no separate “thinking” SKU to deploy and version.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'request arrives', sub: 'any difficulty' },
            { label: 'mode router', sub: 'think or answer' },
            { label: 'shared 355B', sub: '32B active either way' },
          ],
        },
      },
      {
        title: 'ARC: agents, reasoning, coding',
        body: [
          'The report leads with tool-use benchmarks rather than chat vibes: TAU-bench for tool agents, AIME for reasoning, SWE-bench Verified for real code repair. Open models competing on agency, not just eloquence.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'TAU-bench', display: '70.1%', frac: 0.7 },
            { label: 'AIME 24', display: '91.0%', frac: 0.91 },
            { label: 'SWE Verified', display: '64.2%', frac: 0.64, hl: true },
          ],
        },
        note: 'Release scores, abstract — normalised bars, absolute labels.',
      },
      {
        title: 'Efficiency of the middle path',
        body: [
          'Thirty-two billion active parameters is a deliberate middle: cheaper than the 100B+ dense flagships, more capable than the 20B-class reasoners. The MoE arithmetic again — capacity you store, cost you pay per token.',
        ],
        visual: { kind: 'hero', value: '32 / 355B', caption: 'the active fraction that does the work' },
      },
      {
        title: 'The tracker-correction story',
        body: [
          'This report is also why this site distrusts trackers: community pages put “GLM” at 744–753B while the paper states 355B. Names of families are not claims about models — always check the PDF.',
        ],
        visual: { kind: 'hero', value: '355 ≠ 753', caption: 'read the report, not the headline' },
        note: 'Documented in this repository’s models data with the conflicting figures preserved.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2508.06471',
    arxivLabel: 'arXiv:2508.06471',
    sources: ['Abstract, p.1'],
  },
  {
    slug: 'gpt-oss',
    title: 'gpt-oss',
    venue: 'OpenAI · arXiv 2025',
    description: 'OpenAI’s first open weights since GPT-2: reasoning MoEs with adjustable effort and fully exposed chains of thought.',
    lede: [
      'gpt-oss-120b and gpt-oss-20b are text-only mixture-of-experts reasoners under Apache 2.0 — OpenAI rejoining the open-weights conversation seven years after GPT-2. Reasoning effort is adjustable per task: cheap answers cheap, hard problems get the full trace.',
      'The full chain-of-thought is exposed to the developer, not just the final answer — inspectability as a feature.',
    ],
    stats: [
      { dt: 'The release', factId: 'oss.sizes' },
      { dt: 'Reasoning control', factId: 'oss.cot' },
      { dt: 'License', factId: 'oss.sizes' },
      { dt: 'Modality', factId: 'oss.cot' },
    ],
    chapters: [
      {
        title: 'Seven years later',
        body: [
          'Between GPT-2 and gpt-oss, OpenAI released nothing openly — the entire frontier era ran on APIs. The return is a model card, not a marketing page: evaluations, safety work, and usage policy in the open.',
        ],
        visual: { kind: 'hero', value: '2019 → 2026', caption: 'the gap between open releases' },
        note: 'Timeline framing from the release history both reports imply.',
      },
      {
        title: 'Effort as a dial',
        body: [
          'Three reasoning-effort levels trade tokens for accuracy per request — the hybrid-thinking idea, shipped with explicit gears. Developers set the budget; the model spends it on the trace.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'effort: low', sub: 'quick answers' },
            { label: 'effort: medium', sub: 'balanced default' },
            { label: 'effort: high', sub: 'full deliberation' },
          ],
        },
      },
      {
        title: 'Chains you can read',
        body: [
          'Unlike API reasoning models that hide their traces, gpt-oss exposes the full chain-of-thought. Auditing, distillation research and debugging all get easier when the thinking is on the record.',
        ],
        visual: { kind: 'hero', value: 'visible CoT', caption: 'the trace is output, not exhaust' },
      },
      {
        title: 'Apache, at last',
        body: [
          'Apache 2.0 with a usage policy — the most permissive terms OpenAI has ever shipped a capable model under. Whatever the strategy behind it, the artifact is genuinely open weight.',
        ],
        visual: { kind: 'hero', value: 'Apache 2.0', caption: 'model card, p.4' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2508.10925',
    arxivLabel: 'arXiv:2508.10925',
    sources: ['Model card, p.1', 'p.4'],
  },
  {
    slug: 'gpt4',
    title: 'GPT-4 Technical Report',
    venue: 'OpenAI · arXiv 2023',
    description: 'Multimodal, bar-passing, and deliberately undescribed — the report that made opacity a release strategy.',
    lede: [
      'GPT-4 accepts images and text and produces text, passes a simulated bar exam near the top decile, and scores 86.4% on MMLU. The report is famous equally for what it withholds: architecture, scale, data, training — competitive and safety considerations cited, details absent.',
      'It also documents predicting capabilities before training ran — eval-driven development as process.',
    ],
    stats: [
      { dt: 'Bar exam', factId: 'gpt4.bar' },
      { dt: 'MMLU 5-shot', factId: 'gpt4.mmlu' },
      { dt: 'HumanEval', factId: 'gpt4.humaneval' },
      { dt: 'Inputs', factId: 'gpt4.bar' },
    ],
    chapters: [
      {
        title: 'Exams as benchmarks',
        body: [
          'Bar, LSAT, GRE, olympiads, AP suites: the report grades the model like a student, percentile-ranked against humans. Top-decile bar performance made capability legible to everyone outside ML — the demo that moved boardrooms.',
        ],
        visual: { kind: 'hero', value: 'top ~10%', caption: 'simulated bar exam — the headline that travelled' },
      },
      {
        title: 'Eyes, at last',
        body: [
          'Image inputs join text: diagrams, screenshots, photos become promptable. Multimodality stops being a separate research area and becomes a checkbox on the frontier model — every rival report since has matched it.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'image in', sub: 'pixels as context' },
            { label: 'text out', sub: 'reasoned answers' },
            { label: 'same model', sub: 'no separate vision SKU' },
          ],
        },
      },
      {
        title: 'Predict, then train',
        body: [
          'Section 3.2’s HumanEval scaling study — 67.0% zero-shot — exemplifies the report’s quieter innovation: forecasting what a training run will be able to do, so alignment, safety and deployment decisions precede the compute, not follow it.',
        ],
        visual: { kind: 'hero', value: '67.0%', caption: 'HumanEval 0-shot — predicted, then confirmed' },
      },
      {
        title: 'Provenance as policy',
        body: [
          'No architecture diagram, no parameter count, no dataset description. This page therefore cites scores, not mechanisms — the report’s silence is itself the most-copied release practice of the era.',
        ],
        visual: { kind: 'hero', value: '∅', caption: 'the methods section that isn’t there' },
        note: 'Editorial observation about the document, verifiable by reading it.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2303.08774',
    arxivLabel: 'arXiv:2303.08774',
    sources: ['Abstract, p.1', 'Section 3.2, p.2', 'Table 1, p.7'],
  },
  {
    slug: 'gemini1',
    title: 'Gemini: A Family of Highly Capable Multimodal Models',
    venue: 'Google DeepMind · arXiv 2023',
    description: '90.04% MMLU — the first model past human-expert level — natively multimodal from the first training token.',
    lede: [
      'Gemini Ultra scores 90.04% on MMLU, the first model to exceed human-expert performance on the benchmark, and leads on twenty examined multimodal benchmarks. Unlike retrofitted vision adapters, the family is multimodal from pre-training: text, image, audio and video in one training run.',
      'Ultra, Pro and Nano span datacentre to phone — one architecture, three budgets.',
    ],
    stats: [
      { dt: 'MMLU', factId: 'gemini.mmlu' },
      { dt: 'MMMU', factId: 'gemini.mmmu' },
      { dt: 'The family', factId: 'gemini.family' },
      { dt: 'Modality', factId: 'gemini.family' },
    ],
    chapters: [
      {
        title: 'Past the human line',
        body: [
          'MMLU’s human-expert reference stood as the line no model crossed — until 90.04%. Whether the benchmark survives saturation is a separate debate; the crossing itself redefined what “frontier” claims require.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'human-expert reference', display: '~89.8%', frac: 0.998 },
            { label: 'Gemini Ultra', display: '90.04%', frac: 1.0, hl: true },
          ],
        },
        note: 'Reference value from the report’s MMLU discussion.',
      },
      {
        title: 'Multimodal from birth',
        body: [
          'No vision tower bolted onto a language model: all modalities train together, so reasoning transfers across them. MMMU’s college-level image-plus-text problems reach 62.4%, five points past the previous best.',
        ],
        visual: { kind: 'hero', value: '62.4%', caption: 'MMMU — multimodal reasoning, not captioning' },
      },
      {
        title: 'Three sizes, one design',
        body: [
          'Ultra for the hardest reasoning, Pro for serving at scale, Nano for on-device — the family strategy every lab now mirrors. Efficiency work in Nano (distillation, quantization) ships in the same report as frontier results.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'Ultra', sub: 'frontier reasoning' },
            { label: 'Pro', sub: 'serving scale' },
            { label: 'Nano', sub: 'on-device' },
          ],
        },
      },
      {
        title: 'The benchmark you beat',
        body: [
          'MMLU saturation after Gemini rewrote evaluation culture: harder suites, contamination audits, agentic tasks. The report is both a capability claim and the obituary of the benchmark it conquered.',
        ],
        visual: { kind: 'hero', value: '90 → ?', caption: 'what “state of the art” means after the ceiling breaks' },
        note: 'Forward-looking framing; the measured claims above stand on their own.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2312.11805',
    arxivLabel: 'arXiv:2312.11805',
    sources: ['Abstract, p.1', 'p.2', 'p.6'],
  },
];

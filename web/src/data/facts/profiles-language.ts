import { defineFacts } from './schema';

/** Profile numbers for the language and scale batch. */

export const profileLanguageFacts = defineFacts({
  // --- T5 (1910.10683) ---
  't5.text2text': {
    id: 't5.text2text',
    value: 'every task is text in, text out',
    paper: '1910.10683',
    locator: 'Section 2.4, p.8',
    label: 'The unifying framework for pre-training and fine-tuning',
  },
  't5.c4': {
    id: 't5.c4',
    value: 'Colossal Clean Crawled Corpus',
    paper: '1910.10683',
    locator: 'Abstract, p.1',
    label: 'The new pre-training dataset cleaned from Common Crawl',
  },
  't5.size': {
    id: 't5.size',
    value: '11B parameters',
    paper: '1910.10683',
    locator: 'p.37',
    label: 'Largest model explored in the paper',
  },
  't5.sota': {
    id: 't5.sota',
    value: 'SOTA on summarization, QA, classification, translation',
    paper: '1910.10683',
    locator: 'Abstract, p.1',
    label: 'State of the art across GLUE, SuperGLUE, CNN/DM, SQuAD and WMT',
  },

  // --- GPT-2 (OpenAI 2019) ---
  'gpt2.size': {
    id: 'gpt2.size',
    value: '1.5B parameters',
    paper: 'gpt2-openai-2019',
    locator: 'Abstract, p.1',
    label: 'Largest GPT-2 model — a Transformer at WebText scale',
  },
  'gpt2.zero7of8': {
    id: 'gpt2.zero7of8',
    value: 'SOTA on 7 of 8 LM datasets, zero-shot',
    paper: 'gpt2-openai-2019',
    locator: 'Abstract, p.1',
    label: 'Zero-shot language modelling results across domains',
    note: 'Still underfitting WebText — capacity, not data, was the limit.',
  },
  'gpt2.coqa': {
    id: 'gpt2.coqa',
    value: '55 F1 on CoQA',
    paper: 'gpt2-openai-2019',
    locator: 'Abstract, p.1',
    label: 'Zero-shot question answering on documents',
    note: 'Matching or exceeding 3 of 4 supervised baselines without training on the task.',
  },

  // --- GPT-3 (2005.14165) ---
  'gpt3.params': {
    id: 'gpt3.params',
    value: '175B parameters',
    paper: '2005.14165',
    locator: 'Table 2.1, p.8',
    label: 'Largest GPT-3 model: 96 layers, 12,288 hidden units',
  },
  'gpt3.trivia': {
    id: 'gpt3.trivia',
    value: '64.3 / 68.0 / 71.2%',
    paper: '2005.14165',
    locator: 'Section 3.3, p.5',
    label: 'TriviaQA accuracy, zero- / one- / few-shot — few-shot beats fine-tuned SOTA',
  },
  'gpt3.lambada': {
    id: 'gpt3.lambada',
    value: '86.4% few-shot (76.2% zero-shot)',
    paper: '2005.14165',
    locator: 'Table 3.2, p.12',
    label: 'LAMBADA long-range dependency accuracy',
  },
  'gpt3.superglue': {
    id: 'gpt3.superglue',
    value: 71.8,
    paper: '2005.14165',
    locator: 'p.19',
    label: 'SuperGLUE few-shot score — near fine-tuned BERT-Large at 69.0',
    note: 'The two-shot setting MultiRC carried the average.',
  },

  // --- RAG (2005.11401) ---
  'rag.two': {
    id: 'rag.two',
    value: 'RAG-Sequence and RAG-Token',
    paper: '2005.11401',
    locator: 'Section 2, p.3',
    label: 'The two variants: one document per answer vs per generated token',
  },
  'rag.sota': {
    id: 'rag.sota',
    value: 'SOTA on NQ, WebQuestions, CuratedTrec',
    paper: '2005.11401',
    locator: 'Abstract, p.2',
    label: 'Open-domain QA benchmarks beaten with retrieved documents',
  },
  'rag.fever': {
    id: 'rag.fever',
    value: 'within 4.3% of pipeline SOTA',
    paper: '2005.11401',
    locator: 'Abstract, p.2',
    label: 'Fact verification (FEVER), without a specialised pipeline',
    note: 'Retriever is DPR; generator is BART.',
  },

  // --- Chain-of-Thought (2201.11903) ---
  'cot.eight': {
    id: 'cot.eight',
    value: '8 exemplars with reasoning traces',
    paper: '2201.11903',
    locator: 'Abstract, p.1',
    label: 'What it takes to unlock GSM8K state of the art on PaLM 540B',
  },
  'cot.beats': {
    id: 'cot.beats',
    value: 'beats fine-tuned GPT-3 with a verifier',
    paper: '2201.11903',
    locator: 'Abstract, p.1',
    label: 'Prompting alone surpassing a trained reward-model pipeline on GSM8K',
  },
  'cot.emerges': {
    id: 'cot.emerges',
    value: 'gains appear only past ~100B parameters',
    paper: '2201.11903',
    locator: 'Figure 4, p.5',
    label: 'Reasoning as an emergent ability across MAWPS and SVAMP',
  },

  // --- Chinchilla (2203.15556) ---
  'chinchilla.spec': {
    id: 'chinchilla.spec',
    value: '70B parameters · 1.4T tokens',
    paper: '2203.15556',
    locator: 'p.2',
    label: 'The compute-optimal point that beat a giant',
  },
  'chinchilla.beats': {
    id: 'chinchilla.beats',
    value: 'beats Gopher 280B, GPT-3 175B, J-1 178B, MT-NLG 530B',
    paper: '2203.15556',
    locator: 'Abstract, p.1',
    label: 'Uniform wins across downstream evaluations',
  },
  'chinchilla.mmlu': {
    id: 'chinchilla.mmlu',
    value: '67.6% MMLU 5-shot',
    paper: '2203.15556',
    locator: 'Table 6, p.11',
    label: 'Against GPT-3 43.9% and Gopher 60.0%',
  },

  // --- GRPO / DeepSeekMath (2402.03300) ---
  'grpo.math': {
    id: 'grpo.math',
    value: 'MATH 46.8 → 51.7% · GSM8K 82.9 → 88.2%',
    paper: '2402.03300',
    locator: 'p.2',
    label: 'GRPO over DeepSeekMath-Instruct, in- and out-of-domain',
  },
  'grpo.nocritic': {
    id: 'grpo.nocritic',
    value: 'no critic model — baseline from group scores',
    paper: '2402.03300',
    locator: 'Abstract, p.1',
    label: 'The PPO variant that made reasoning RL cheap enough to run',
  },
  'grpo.base': {
    id: 'grpo.base',
    value: '7B base: 64.2% GSM8K · 36.2% MATH',
    paper: '2402.03300',
    locator: 'p.2',
    label: 'What data quality alone bought before any RL',
    note: 'Outperforming Minerva 540B on the same probes.',
  },

  // --- DQN (1312.5602) ---
  'dqn.games': {
    id: 'dqn.games',
    value: '7 Atari games, same net, same algorithm',
    paper: '1312.5602',
    locator: 'Abstract, p.1',
    label: 'No per-game tuning of architecture or learning rule',
  },
  'dqn.scores': {
    id: 'dqn.scores',
    value: 'beats prior work on 6 of 7 · human on 3',
    paper: '1312.5602',
    locator: 'Abstract, p.1',
    label: 'From raw pixels to estimated future rewards',
  },
  'dqn.replay': {
    id: 'dqn.replay',
    value: 'experience replay over past transitions',
    paper: '1312.5602',
    locator: 'Section 2, p.2 (Figure 1 context)',
    label: 'Breaking the correlations that destabilise nonlinear Q-learning',
  },

  // --- PPO (1707.06347) ---
  'ppo.clip': {
    id: 'ppo.clip',
    value: 'clipped probability ratios, ε ≈ 0.2',
    paper: '1707.06347',
    locator: 'Section 3, Algorithm 1, p.3',
    label: 'A pessimistic bound on policy improvement — the whole trick',
  },
  'ppo.bench': {
    id: 'ppo.bench',
    value: '49 Atari games · 7 MuJoCo robots',
    paper: '1707.06347',
    locator: 'Section 6, p.6',
    label: 'Discrete and continuous control covered in one method',
  },
  'ppo.why': {
    id: 'ppo.why',
    value: 'TRPO’s benefits, first-order simplicity',
    paper: '1707.06347',
    locator: 'Abstract, p.1',
    label: 'Better sample complexity than TRPO, A2C and friends, empirically',
  },

  // --- AlphaGo 2016 (Nature 529) ---
  'alphago.rate': {
    id: 'alphago.rate',
    value: '99.8% vs other programs · 5–0 vs Fan Hui',
    paper: 'alphago-nature-2016',
    locator: 'Abstract, p.1',
    label: 'First program to beat a human professional at full-size Go',
  },
  'alphago.sl': {
    id: 'alphago.sl',
    value: '57.0% expert-move prediction',
    paper: 'alphago-nature-2016',
    locator: 'Methods, p.2',
    label: '13-layer supervised policy net, from 30M KGS positions',
    note: 'Against 44.4% previous state of the art.',
  },
  'alphago.pipeline': {
    id: 'alphago.pipeline',
    value: 'SL policy → RL policy → value net → MCTS',
    paper: 'alphago-nature-2016',
    locator: 'Methods, pp.2–4',
    label: 'Three networks and one search, each stage feeding the next',
    note: 'Distributed match version ran on 1,202 CPUs and 176 GPUs.',
  },

  // --- AlphaZero arXiv (1712.01815) ---
  'alphazero.day': {
    id: 'alphazero.day',
    value: 'superhuman chess, shogi and Go within 24 hours',
    paper: '1712.01815',
    locator: 'Abstract, p.1',
    label: 'One algorithm, three games, no game-specific tuning',
  },
  'alphazero.steps': {
    id: 'alphazero.steps',
    value: '700,000 training steps',
    paper: '1712.01815',
    locator: 'Figure 1, p.4',
    label: 'Elo tracked throughout self-play training at one second per move',
  },

  // --- ImageNet dataset (CVPR 2009) ---
  'imagenet.then': {
    id: 'imagenet.then',
    value: '12 subtrees · 5,247 synsets · 3.2M images',
    paper: 'imagenet-cvpr09',
    locator: 'p.1',
    label: 'The database at publication time',
  },
  'imagenet.goal': {
    id: 'imagenet.goal',
    value: 'majority of 80,000 WordNet synsets · 500–1,000 images each',
    paper: 'imagenet-cvpr09',
    locator: 'p.1',
    label: 'The stated ambition: tens of millions of annotated images',
  },
});

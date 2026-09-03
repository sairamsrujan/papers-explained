import type { PaperProfile } from '@/components/viz/ProfileScrolly';

/** Interactive profiles for pretraining, retrieval, reasoning and scale. */

export const LANGUAGE_PROFILES: PaperProfile[] = [
  {
    slug: 't5',
    title: 'Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer',
    venue: 'Raffel et al. · JMLR 2020',
    description: 'Cast every NLP task as text in, text out — one objective, one architecture, and a systematic survey of what actually transfers.',
    lede: [
      'Classification, translation, summarization, question answering: each wanted its own head and its own training ritual. T5 removes the distinction — feed text, demand text — and then, instead of arguing architectures, runs the controlled experiments the field had been skipping: objectives, data, scale, all varied one factor at a time.',
      'The payoff was state of the art nearly everywhere at once, and a new pre-training corpus for everyone.',
    ],
    stats: [
      { dt: 'The framework', factId: 't5.text2text' },
      { dt: 'The corpus', factId: 't5.c4' },
      { dt: 'Largest model', factId: 't5.size' },
      { dt: 'The sweep', factId: 't5.sota' },
    ],
    chapters: [
      {
        title: 'One interface for everything',
        body: [
          'Prefix the input with what you want — “translate English to German: …”, “summarize: …”, “cola sentence: …” — and train the same maximum-likelihood objective for pre-training and fine-tuning alike. No task heads, no special losses.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: '"translate: …"', sub: 'task as a prefix' },
            { label: 'encoder-decoder', sub: 'unchanged' },
            { label: 'German text', sub: 'any task, same pipe' },
          ],
        },
      },
      {
        title: 'The corpus the field adopted',
        body: [
          'Web text is filthy, so the paper documents a full cleaning pipeline — deduplication, language filtering, heuristic scrubbing — yielding the Colossal Clean Crawled Corpus. C4 outlived T5 itself as infrastructure.',
        ],
        visual: { kind: 'hero', value: 'C4', caption: 'Common Crawl, cleaned and shared — still a standard ingredient' },
      },
      {
        title: 'Ablate first, scale second',
        body: [
          'Corrupt-then-reconstruct variants, model shapes, pre-training mix, fine-tuning schedules: each factor isolated before the 11B run. The discipline is the paper’s real contribution — scale configured by evidence, not fashion.',
        ],
        visual: {
          kind: 'loop',
          steps: [
            'vary one factor',
            'measure downstream transfer',
            'keep the winner',
            'repeat, then scale to 11B',
          ],
        },
      },
      {
        title: 'The scoreboard, plural',
        body: [
          'GLUE, SuperGLUE, CNN/DailyMail summarization, SQuAD, WMT En-De/Fr/Ro — state of the art or near it across the board. Transfer learning stopped being a trick and became the default starting position of NLP.',
        ],
        visual: { kind: 'hero', value: 'all → text', caption: 'every benchmark entered through the same door' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/1910.10683',
    arxivLabel: 'arXiv:1910.10683',
    sources: ['Abstract, p.1', 'Section 2.4, p.8', 'p.37'],
  },
  {
    slug: 'gpt2',
    title: 'Language Models are Unsupervised Multitask Learners',
    venue: 'Radford et al. · OpenAI 2019',
    description: 'Zero-shot task performance from next-token prediction at 1.5B parameters — the paper that made scale the strategy.',
    lede: [
      'Train a large Transformer on enough web text with no task supervision at all, then simply ask it to do things — answer questions, translate, summarise — and it does them, decently, with no examples. The largest model set state of the art on most language-modelling sets tested, zero-shot.',
      'OpenAI famously staged the release over safety fears, which turned out to be the paper’s loudest amplifier.',
    ],
    stats: [
      { dt: 'Largest model', factId: 'gpt2.size' },
      { dt: 'Zero-shot LM', factId: 'gpt2.zero7of8' },
      { dt: 'CoQA, zero-shot', factId: 'gpt2.coqa' },
      { dt: 'Corpus', factId: 'gpt2.coqa' },
    ],
    chapters: [
      {
        title: 'Supervision without supervisors',
        body: [
          'WebText: millions of pages scraped from outbound Reddit links, curated by collective human judgement rather than annotators. The bet is that the web’s implicit structure — questions followed by answers, articles with summaries — teaches tasks as a side effect of modelling text.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'web pages', sub: 'millions, linked by humans' },
            { label: 'next-token loss', sub: 'nothing else' },
            { label: 'emergent tasks', sub: 'QA, translation, summary' },
          ],
        },
      },
      {
        title: 'Zero-shot, for real this time',
        body: [
          'On seven of eight language-modelling benchmarks the model leads without any task data — while still underfitting its own training set, which the paper reads as headroom, not failure. Performance rises log-linearly with size throughout.',
        ],
        visual: { kind: 'hero', value: '7 / 8', caption: 'zero-shot SOTA language-modelling sets' },
      },
      {
        title: 'Documents plus questions',
        body: [
          'Condition on a document and a question and the answers score 55 F1 on CoQA — competitive with supervised systems that trained on the task. Translation works by example-free prompting: English in, French requested, French out.',
        ],
        visual: { kind: 'hero', value: '55 F1', caption: 'CoQA, zero-shot — matching supervised baselines' },
      },
      {
        title: 'Still the template',
        body: [
          'Decoder-only, byte-pair encoded, trained to predict — every large model since is a scaled descendant with better data. GPT-2’s real result was methodological: multitask ability arrives unsummoned past a certain scale.',
        ],
        visual: { kind: 'hero', value: 'scale → skills', caption: 'the doctrine stated, not yet proven at 1.5B' },
        note: 'Editorial phrasing of the paper’s thesis; the benchmarks above are measured.',
      },
    ],
    arxivUrl: 'https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf',
    arxivLabel: 'OpenAI 2019',
    sources: ['Abstract, p.1'],
  },
  {
    slug: 'gpt3',
    title: 'Language Models are Few-Shot Learners',
    venue: 'Brown et al. · NeurIPS 2020',
    description: '175 billion parameters that learn tasks from examples inside the prompt — the paper that moved AI onto front pages.',
    lede: [
      'Scale the recipe a hundredfold — 175 billion parameters, dense attention throughout — and something qualitative arrives: describe a new task with a few examples in the prompt, and the model performs it with no gradient updates at all.',
      'It beat fine-tuned state of the art on TriviaQA while never training on it, and made “prompting” a profession.',
    ],
    stats: [
      { dt: 'Parameters', factId: 'gpt3.params' },
      { dt: 'TriviaQA few-shot', factId: 'gpt3.trivia' },
      { dt: 'LAMBADA few-shot', factId: 'gpt3.lambada' },
      { dt: 'SuperGLUE few-shot', factId: 'gpt3.superglue' },
    ],
    chapters: [
      {
        title: 'In-context learning arrives',
        body: [
          'Zero-shot asks cold; one-shot shows one example; few-shot shows a handful. GPT-3 improves steeply across the three — evidence that the model is doing something like learning at inference time, inside the forward pass, with weights frozen.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'TriviaQA zero-shot', display: '64.3%', frac: 0.9 },
            { label: 'TriviaQA one-shot', display: '68.0%', frac: 0.955 },
            { label: 'TriviaQA few-shot', display: '71.2%', frac: 1.0, hl: true },
          ],
        },
        note: 'Accuracies, Section 3.3 — few-shot setting beats fine-tuned SOTA.',
      },
      {
        title: 'Long memory, literally tested',
        body: [
          'LAMBADA demands predicting a passage’s final word from broad context: few-shot GPT-3 reaches 86.4%, from 76.2% zero-shot. The model reads far, and examples teach it to read farther.',
        ],
        visual: { kind: 'hero', value: '86.4%', caption: 'LAMBADA few-shot, Table 3.2' },
      },
      {
        title: 'Near human-curated models, untouched',
        body: [
          'SuperGLUE at 71.8 few-shot sits beside fine-tuned BERT-Large at 69.0 — achieved by a model that never saw the training sets, only task descriptions and a few demonstrations. Transfer learning without the transfer step.',
        ],
        visual: { kind: 'hero', value: '71.8', caption: 'SuperGLUE few-shot — beside systems trained for the benchmark' },
      },
      {
        title: 'The scale bet, validated',
        body: [
          'Four model sizes from 125M to 175B trace smooth improvement curves — the Kaplan power laws made flesh. The paper’s closing bet, that scaling keeps paying, set the next three years of the industry’s budgets.',
        ],
        visual: { kind: 'hero', value: '175B', caption: '96 layers · 12,288 wide · Table 2.1' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2005.14165',
    arxivLabel: 'arXiv:2005.14165',
    sources: ['Table 2.1, p.8', 'Section 3.3, p.5', 'Table 3.2, p.12', 'p.19'],
  },
  {
    slug: 'rag',
    title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
    venue: 'Lewis et al. · NeurIPS 2020',
    description: 'Interleave a dense retriever with a generator so answers can cite documents that never fit in weights.',
    lede: [
      'Parametric knowledge goes stale and hallucinates; retrieval systems cannot write. RAG wires a dense passage retriever into a seq2seq generator end to end — retrieved documents become part of the conditioning, and the generator learns when to trust them.',
      'Two variants — one document per answer, or a fresh document per token — both beat closed-book models where facts matter.',
    ],
    stats: [
      { dt: 'Two variants', factId: 'rag.two' },
      { dt: 'Open QA verdict', factId: 'rag.sota' },
      { dt: 'Fact checking', factId: 'rag.fever' },
      { dt: 'Components', factId: 'rag.fever' },
    ],
    chapters: [
      {
        title: 'Weights forget; documents don’t',
        body: [
          'Knowledge-intensive questions expose the parametric weakness: the model must have memorised every fact at training time. RAG instead keeps a non-parametric memory — Wikipedia chunks — that can be updated without a single gradient step.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'question', sub: 'who wrote…?' },
            { label: 'DPR retriever', sub: 'top-k passages' },
            { label: 'BART', sub: 'conditions on all of them' },
          ],
        },
      },
      {
        title: 'Sequence versus token',
        body: [
          'RAG-Sequence commits to one document per full answer; RAG-Token may draw a different document for each generated token. The second is more expressive — evidence can shift mid-sentence — and usually stronger.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'RAG-Sequence', sub: 'one doc, whole answer' },
            { label: 'RAG-Token', sub: 'fresh docs per token' },
          ],
        },
        note: 'Section 2 — marginalising over documents, not picking one.',
      },
      {
        title: 'State of the art, cited',
        body: [
          'Open Natural Questions, WebQuestions and CuratedTrec fall to retrieval-augmented generation; FEVER fact verification lands within points of specialised pipelines. The answers arrive with their sources attached — provenance as architecture.',
        ],
        visual: { kind: 'hero', value: 'SOTA ×3', caption: 'open-domain QA benchmarks, abstract' },
      },
      {
        title: 'The pattern that ate search',
        body: [
          'Every production assistant with citations traces back here: retrieve, condition, generate, attribute. GNN-RAG on this site pushes the same structure into knowledge graphs.',
        ],
        visual: { kind: 'hero', value: 'retrieve → write', caption: 'the loop behind every cited answer you have read' },
        note: 'Editorial characterisation of consequences.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2005.11401',
    arxivLabel: 'arXiv:2005.11401',
    sources: ['Abstract, p.2', 'Section 2, p.3'],
  },
  {
    slug: 'chain-of-thought',
    title: 'Chain-of-Thought Prompting Elicits Reasoning in Large Language Models',
    venue: 'Wei et al. · NeurIPS 2022',
    description: 'Show the model intermediate steps and hard problems become solvable — reasoning elicited, not engineered.',
    lede: [
      'Ask a large model a maths word problem and it blurts an answer, often wrong. Prefix the few-shot examples with their step-by-step working — “Roger started with 5 balls…” — and state of the art on GSM8K arrives from prompting alone, past fine-tuned GPT-3 with a verifier.',
      'The trick only works past a scale threshold, which is why nobody found it earlier.',
    ],
    stats: [
      { dt: 'The recipe', factId: 'cot.eight' },
      { dt: 'The upset', factId: 'cot.beats' },
      { dt: 'The threshold', factId: 'cot.emerges' },
      { dt: 'Across tasks', factId: 'cot.emerges' },
    ],
    chapters: [
      {
        title: 'Answers skip the work',
        body: [
          'Standard prompting maps question to answer in one leap — fine for recall, fatal for composition. Multi-step problems need the scratch paper humans use; the model was never being asked to show any.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'word problem', sub: '23 apples, 20 used…' },
            { label: 'direct answer', sub: 'guessed, often wrong' },
            { label: 'flawed', sub: 'no room to think' },
          ],
        },
      },
      {
        title: 'Write the working',
        body: [
          'Eight exemplars, each with its reasoning trace spelled out. The model imitates the shape — decomposing, carrying subtotals, concluding — and the intermediate tokens become computation the single forward pass can actually spend.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'exemplars + traces', sub: '8 shown' },
            { label: 'model imitates shape', sub: 'decompose, carry, conclude' },
            { label: 'SOTA GSM8K', sub: 'no fine-tuning' },
          ],
        },
      },
      {
        title: 'Emergence by ruler',
        body: [
          'Run the same prompts at 0.4B, 8B, 62B, 540B: MAWPS and SVAMP solve rates sit flat, then climb steeply. The behaviour is not a linear function of scale — it switches on, which is why small models “can’t reason” and large ones suddenly can.',
        ],
        visual: { kind: 'hero', value: '~100B+', caption: 'where the curves in Figure 4 bend upward' },
      },
      {
        title: 'Everything since is scaffolding',
        body: [
          'Self-consistency, tree search, tool use, long reasoning traces, R1’s RL — all elaborate on eliciting better intermediate tokens. The field’s reasoning era begins at this eight-exemplar prompt.',
        ],
        visual: { kind: 'hero', value: 'show work', caption: 'the instruction behind every thinking mode' },
        note: 'Editorial framing of consequences.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2201.11903',
    arxivLabel: 'arXiv:2201.11903',
    sources: ['Abstract, p.1', 'Figure 4, p.5'],
  },
  {
    slug: 'chinchilla',
    title: 'Training Compute-Optimal Large Language Models',
    venue: 'Hoffmann et al. · NeurIPS 2022 (arXiv)',
    description: 'Most models were starved of data — a 70B model on 1.4T tokens humiliated the 280B giants.',
    lede: [
      'Kaplan’s laws said how loss moves; this paper asks where to spend a fixed budget. The answer surprised everyone: prior giants were grotesquely under-trained, spending FLOPs on parameters while starving data. Chinchilla — 70 billion parameters on 1.4 trillion tokens — beat Gopher at 280B, GPT-3, Jurassic-1 and Megatron-Turing NLG almost everywhere.',
      'Inference got cheaper as a bonus: the winner is also the smallest of the giants.',
    ],
    stats: [
      { dt: 'The point', factId: 'chinchilla.spec' },
      { dt: 'The victims', factId: 'chinchilla.beats' },
      { dt: 'MMLU 5-shot', factId: 'chinchilla.mmlu' },
      { dt: 'Bonus', factId: 'chinchilla.spec' },
    ],
    chapters: [
      {
        title: 'The old mix was wrong',
        body: [
          'Fit loss as a function of parameters and tokens jointly across 400+ training runs, and the optimum at fixed compute sits far toward data: roughly twenty tokens per parameter, where the field had been training giants on a trickle.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'Gopher tokens/param', display: '~1×', frac: 0.2 },
            { label: 'Chinchilla tokens/param', display: '~20×', frac: 1.0, hl: true },
          ],
        },
        note: 'Proportions from the paper’s fitted ratios; 1.4T tokens on 70B parameters.',
      },
      {
        title: 'Prediction, then demolition',
        body: [
          'The fit predicted a 70B model on 1.4T tokens would beat 280B Gopher — so they trained exactly that. It won broadly: language modelling, MMLU at 67.6 against Gopher’s 60.0 and GPT-3’s 43.9, and on.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'GPT-3 175B MMLU', display: '43.9%', frac: 0.65 },
            { label: 'Gopher 280B MMLU', display: '60.0%', frac: 0.89 },
            { label: 'Chinchilla 70B MMLU', display: '67.6%', frac: 1.0, hl: true },
          ],
        },
        note: 'MMLU 5-shot, Table 6, p.11.',
      },
      {
        title: 'Smaller is a feature',
        body: [
          'Same capability in a quarter of the parameters means cheaper serving, wider deployment, and fine-tuning within reach. Compute-optimal training turned out to be inference-optimal too — the industry’s favourite kind of surprise.',
        ],
        visual: { kind: 'hero', value: '70 < 280', caption: 'the inequality that reprogrammed training budgets' },
      },
      {
        title: 'The doctrine, corrected',
        body: [
          'Scaling laws survived; their constants got sharper. LLaMA’s team read this paper, pushed data further still — 7B improving past a trillion tokens — and the open-weights era rode the corrected ratios all the way down to runnable sizes.',
        ],
        visual: { kind: 'hero', value: 'N ≈ D/20', caption: 'the rule of thumb, since tuned further' },
        note: 'Ratio form is the community’s summary of the fitted scaling relation.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2203.15556',
    arxivLabel: 'arXiv:2203.15556',
    sources: ['Abstract, p.1', 'p.2', 'Table 6, p.11'],
  },
  {
    slug: 'grpo',
    title: 'DeepSeekMath: Pushing the Limits of Mathematical Reasoning (GRPO)',
    venue: 'Shao et al. · arXiv 2024',
    description: 'Drop the critic, score groups against themselves — the RL algorithm that later powered R1’s reasoning.',
    lede: [
      'PPO’s critic doubles the memory of reinforcement learning — an unaffordable tax for long reasoning traces. Group Relative Policy Optimization samples a group of answers per question, scores them, and treats the group mean as the baseline: no value network, far less memory, straight to the point.',
      'On DeepSeekMath-Instruct it lifted GSM8K from 82.9 to 88.2 and MATH from 46.8 to 51.7 — the paper that made R1’s training thinkable.',
    ],
    stats: [
      { dt: 'The gains', factId: 'grpo.math' },
      { dt: 'The trick', factId: 'grpo.nocritic' },
      { dt: 'The base', factId: 'grpo.base' },
      { dt: 'Descendant', factId: 'grpo.nocritic' },
    ],
    chapters: [
      {
        title: 'The critic was the tax',
        body: [
          'PPO learns a value function as large as the policy to reduce variance. For mathematical reasoning with thousand-token traces, that second model is pure overhead — memory that could have been batch.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'policy π', sub: 'generates answers' },
            { label: 'critic V', sub: 'as big again, just for variance' },
            { label: 'memory crisis', sub: 'long traces × two models' },
          ],
        },
      },
      {
        title: 'Groups grade themselves',
        body: [
          'Sample several completions per question, score each with the verifiable reward, and normalise within the group: above-average answers get pushed up, below-average down. The baseline is computed, not learned — and training memory drops accordingly.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'one question', sub: 'sample G answers' },
            { label: 'score each', sub: 'correct or not' },
            { label: 'relative advantage', sub: 'group mean as baseline' },
          ],
        },
        note: 'GRPO, a PPO variant — abstract and Section 4.',
      },
      {
        title: 'Data first, then the trick',
        body: [
          'Before any RL, the 7B base — initialised from a code model, trained on a curated multilingual maths corpus — already scores 64.2% on GSM8K and 36.2% on MATH, past Minerva at 540B. The paper’s quieter lesson: corpus quality compounds like compute.',
        ],
        visual: { kind: 'hero', value: '7B > 540B', caption: 'on GSM8K/MATH probes, before RL — data over size' },
      },
      {
        title: 'The measured lift',
        body: [
          'Applied to the instruction-tuned model, GRPO moves GSM8K 82.9→88.2 and MATH 46.8→51.7, in-domain and out. A year later the same algorithm, scaled, produced DeepSeek-R1’s reasoning traces.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'Instruct GSM8K', display: '82.9%', frac: 0.94 },
            { label: '+ GRPO GSM8K', display: '88.2%', frac: 1.0, hl: true },
          ],
        },
        note: 'p.2 — MATH moved 46.8 → 51.7 alongside.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2402.03300',
    arxivLabel: 'arXiv:2402.03300',
    sources: ['Abstract, p.1', 'p.2'],
  },
  {
    slug: 'imagenet',
    title: 'ImageNet: A Large-Scale Hierarchical Image Database',
    venue: 'Deng et al. · CVPR 2009',
    description: 'Twelve subtrees, five thousand synsets, three million images — and an ambition for tens of millions more.',
    lede: [
      'Vision in 2009 trained on dozens of categories and thousands of images. This paper argues the bottleneck is the dataset, not the model — and builds one on WordNet’s backbone: synsets as categories, web search as the source, human verification as the filter.',
      'At publication it already held 3.2 million images across 5,247 synsets — and aimed at eighty thousand synsets with hundreds of images each.',
    ],
    stats: [
      { dt: 'At publication', factId: 'imagenet.then' },
      { dt: 'The ambition', factId: 'imagenet.goal' },
      { dt: 'Backbone', factId: 'imagenet.goal' },
      { dt: 'Consequence', factId: 'imagenet.then' },
    ],
    chapters: [
      {
        title: 'Models were starving',
        body: [
          'Object recognition research recycled the same few thousand images. Algorithms had improved as far as their data allowed — the paper’s opening move is to treat scale itself as the research contribution.',
        ],
        visual: { kind: 'hero', value: '3,000 → 3,200,000', caption: 'typical dataset size then vs ImageNet at publication' },
        note: 'Schematic comparison — “typical” covers the era’s common benchmarks.',
      },
      {
        title: 'WordNet as a scaffold',
        body: [
          'Rather than inventing categories, hang images on WordNet’s existing noun hierarchy: twelve subtrees, thousands of synsets, each a well-defined visual concept with parent-child relations a model can exploit.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'WordNet synset', sub: 'e.g. “tabby”' },
            { label: 'web search', sub: 'candidate images' },
            { label: 'human verification', sub: 'clean labels only' },
          ],
        },
      },
      {
        title: 'Built for growth',
        body: [
          'The collection pipeline — search, filter, verify, densify — was designed to run indefinitely toward the majority of WordNet’s eighty thousand synsets at hundreds of images each: tens of millions of annotations, an order no lab could fund by hand.',
        ],
        visual: { kind: 'hero', value: '80,000', caption: 'WordNet synsets in the stated ambition' },
      },
      {
        title: 'The contest that followed',
        body: [
          'The annual ILSVRC challenge on an ImageNet subset became deep learning’s proving ground: AlexNet’s 2012 demolition, the march past human error, and effectively every vision paper on this site trace their data lineage here.',
        ],
        visual: { kind: 'hero', value: '2010 → 2017', caption: 'eight years of challenges that set the field’s agenda' },
      },
    ],
    arxivUrl: 'https://image-net.org/',
    arxivLabel: 'CVPR 2009',
    sources: ['p.1'],
  },
];

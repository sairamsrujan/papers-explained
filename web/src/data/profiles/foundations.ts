import type { PaperProfile } from '@/components/viz/ProfileScrolly';

/** Interactive profiles for the training, attention and classic-vision papers. */

export const FOUNDATION_PROFILES: PaperProfile[] = [
  {
    slug: 'bahdanau',
    title: 'Neural Machine Translation by Jointly Learning to Align and Translate',
    venue: 'Bahdanau, Cho & Bengio · ICLR 2015',
    description: 'Let the decoder look back over the whole sentence with learned weights — the paper that made translations hold together.',
    lede: [
      'Sequence-to-sequence translation squeezed every source sentence through one fixed vector, and long sentences collapsed. This paper replaces the bottleneck with a spotlight: at each output word, learn a fresh weighted average over all input positions.',
      'Those weights double as an alignment a human can read. The Transformer’s attention — cited by it as reference [2] — is this idea, freed from recurrence.',
    ],
    stats: [
      { dt: 'En→Fr BLEU', factId: 'bahdanau.bleu.enfr' },
      { dt: 'Encoder width', factId: 'bahdanau.hidden' },
      { dt: 'Decoder reads', factId: 'bahdanau.context' },
      { dt: 'Versus baseline', factId: 'bahdanau.bleu.enfr' },
    ],
    chapters: [
      {
        title: 'One vector was the bottleneck',
        body: [
          'The encoder-decoder design forced variable-length sentences into a single fixed representation. Performance degraded sharply past thirty words — Figure 2 of the paper shows exactly that decay.',
          'Length was the enemy because memory was the container.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'source sentence', sub: 'variable length' },
            { label: 'single vector', sub: 'fixed size — everything must fit' },
            { label: 'decoder', sub: 'long sentences garble' },
          ],
        },
      },
      {
        title: 'A context per output word',
        body: [
          'Instead of one squeeze, the decoder computes alignment weights over every encoder position and reads their weighted average — a fresh context tailored to each word it is about to emit.',
          'The score function is itself a small learned network, so alignment is a by-product of translation quality, not a pre-processing step.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'annotations h₁…h_T', sub: 'bidirectional encoder' },
            { label: 'alignment weights α', sub: 'learned per output step' },
            { label: 'context cᵢ', sub: 'tailored to word i' },
          ],
        },
      },
      {
        title: 'Bidirectional, wide, long-trained',
        body: [
          'The encoder concatenates forward and backward recurrent nets of a thousand units each, so every annotation knows the word and its full neighbourhood. Training ran on sentences up to fifty words — then a longer run on full sentences.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'RNNencdec-50 En→Fr', display: '26.71', frac: 0.52 },
            { label: 'RNNsearch-50 En→Fr', display: '34.16', frac: 0.85, hl: true },
            { label: 'RNNsearch-50, longer', display: '36.15', frac: 1.0, hl: true },
          ],
        },
        note: 'BLEU on the test set, Table 1 of the paper — attention more than closes the gap to the Moses baseline at 35.63.',
      },
      {
        title: 'Why it endured',
        body: [
          'The plotted alignments read like human intuition — French determiners pointing at English nouns, verbs skipping across word order. Two years later the Transformer kept the alignment machinery and deleted everything else.',
        ],
        visual: { kind: 'hero', value: '+7.5 BLEU', caption: 'RNNsearch-50 over the bottlenecked baseline, En→Fr' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/1409.0473',
    arxivLabel: 'arXiv:1409.0473',
    sources: ['Table 1, p.7', 'Section 5.2, p.5', 'Sections 2–3, pp.2–4'],
  },
  {
    slug: 'layernorm',
    title: 'Layer Normalization',
    venue: 'Ba, Kiros & Hinton · arXiv 2016',
    description: 'Normalise across features, not across the batch — the trick that made RNNs trainable and freed Transformers from batch statistics.',
    lede: [
      'Batch normalization breaks wherever batch statistics are meaningless: recurrent nets, tiny batches, single examples at inference. Layer normalization computes its mean and variance along the features of one example instead — the same operation, a different axis, and suddenly none of those settings are special cases.',
      'It stabilises the hidden-state dynamics that made deep RNNs painful, and it became the default wrapping of every Transformer sublayer you will meet on this site.',
    ],
    stats: [
      { dt: 'The claim', factId: 'layernorm.stabilizes' },
      { dt: 'No dependence on', factId: 'layernorm.batchfree' },
      { dt: 'Tested across', factId: 'layernorm.tests' },
      { dt: 'Lives in every', factId: 'layernorm.tests' },
    ],
    chapters: [
      {
        title: 'Batch norm’s blind spots',
        body: [
          'Batch normalization divides by batch statistics, which do not exist for a single test example and misbehave through time in recurrent networks — change one word and every timestep’s statistics shift.',
          'Workarounds existed; each carried special cases for training versus inference.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'batch of examples', sub: 'mean/variance over the batch' },
            { label: 'batch size 1?', sub: 'statistics collapse' },
            { label: 'unrolled RNN?', sub: 'statistics drift per step' },
          ],
        },
      },
      {
        title: 'Summarise the example, not the crowd',
        body: [
          'Layer normalization instead aggregates across the summed inputs of a layer for one example: subtract that mean, divide by that deviation, then re-scale with learned gain and bias. Identical at train and test time, identical for batch sizes from one to thousands.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'one example', sub: 'all its features' },
            { label: 'μ, σ per layer', sub: 'no batch terms anywhere' },
            { label: '× gain + bias', sub: 'learned re-expression' },
          ],
        },
      },
      {
        title: 'Five demonstrations',
        body: [
          'The paper runs the gauntlet: order-embedding retrieval, an attentive reader where it beats the batch-normalised LSTM, skip-thought sentence vectors, a DRAW model on MNIST, and permuted MNIST — converging faster and ending better each time.',
        ],
        visual: {
          kind: 'loop',
          steps: [
            'order-embedding retrieval climbs',
            'attentive-reader curves beat BN-LSTM',
            'skip-thought vectors improve',
            'DRAW draws sooner',
            'permuted MNIST steadies',
          ],
        },
        note: 'Curves and tables in Section 5, pp.5–7.',
      },
      {
        title: 'The axis the field kept',
        body: [
          '“Norm-first, then sublayer, then residual” is the silhouette of the modern Transformer block — and its normalisation axis is this paper’s. Batch statistics still rule vision; sequences belong to layer norm.',
        ],
        visual: { kind: 'hero', value: '×N → ×1', caption: 'one normalisation that works at any batch size, including one' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/1607.06450',
    arxivLabel: 'arXiv:1607.06450',
    sources: ['Abstract, p.1', 'Section 2, p.2', 'Section 5, pp.5–7'],
  },
  {
    slug: 'rope',
    title: 'RoFormer: Enhanced Transformer with Rotary Position Embedding',
    venue: 'Su et al. · Neurocomputing 2024 (arXiv 2021)',
    description: 'Rotate queries and keys by absolute angle so relative offsets fall out of the dot product — now in nearly every open model.',
    lede: [
      'Absolute position embeddings tell a model where a token sits; relative ones tell it how far apart two tokens are. Rotary position embedding gets both at once: multiply each query and key by a rotation matrix keyed to its position, and the attention score becomes a pure function of relative distance — with long-range decay baked in.',
      'It decays gracefully to long sequences where learned absolute embeddings simply stop. This site’s open-weight landscape — LLaMA, Qwen, Mixtral — runs on it almost everywhere.',
    ],
    stats: [
      { dt: 'WMT14 En→De', factId: 'rope.end' },
      { dt: 'GLUE verdict', factId: 'rope.glue' },
      { dt: 'The mechanism', factId: 'rope.idea' },
      { dt: 'Runs on', factId: 'rope.idea' },
    ],
    chapters: [
      {
        title: 'Position had a scaling problem',
        body: [
          'Absolute embeddings are lookup tables: positions never seen in training have no entry, so longer inputs break. Relative schemes patch the symptom with extra bias terms per offset — expressive, but clumsy.',
          'What the paper wanted was relative information with zero extra parameters.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'absolute table', sub: 'breaks past training length' },
            { label: 'relative biases', sub: 'one parameter per distance' },
            { label: 'rotary: neither', sub: 'rotation carries position for free' },
          ],
        },
      },
      {
        title: 'Two dimensions, one rotation',
        body: [
          'Treat each pair of features as a point in the plane and rotate it by an angle proportional to its position. The dot product between a query at m and a key at n then depends only on (m − n) — relative position, derived, not stored.',
          'The rotary matrix is orthogonal, so magnitudes — and training stability — are untouched.',
        ],
        visual: { kind: 'hero', value: 'R(m−n)', caption: 'score depends on distance, never on absolute table entries' },
      },
      {
        title: 'Measured on translation and GLUE',
        body: [
          'On WMT14 English→German the rotary variant edges the identical Transformer baseline; fine-tuned across six GLUE tasks it wins three outright against BERT under matched settings. Small margins, zero-cost mechanism.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'Transformer baseline WMT14', display: '27.3', frac: 0.986 },
            { label: 'RoFormer WMT14', display: '27.5', frac: 1.0, hl: true },
          ],
        },
        note: 'BLEU, single models averaged over the last 5 checkpoints, Table 1.',
      },
      {
        title: 'The long-context dividend',
        body: [
          'Because nothing is looked up, nothing expires — rotary models degrade on long inputs by degrees rather than by cliff. That property, more than the benchmark points, is why the mechanism survived while its competitors did not.',
        ],
        visual: { kind: 'hero', value: '∞', caption: 'no absolute table means no hard length ceiling' },
        note: 'Schematic — the paper’s long-sequence advantage is demonstrated on relative-distance benchmarks, not as an unbounded guarantee.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2104.09864',
    arxivLabel: 'arXiv:2104.09864',
    sources: ['Table 1, p.9', 'Table 2, p.10', 'Sections 3.2–3.4, pp.4–7'],
  },
  {
    slug: 'flash-attention',
    title: 'FlashAttention: Fast and Memory-Efficient Exact Attention',
    venue: 'Dao et al. · NeurIPS 2022',
    description: 'Exact attention, three times faster — by treating the GPU memory hierarchy, not the maths, as the problem.',
    lede: [
      'Attention is slow mostly because memory moves are slow: materialising the N×N matrix shuttles it between high-bandwidth memory and the chip’s fast SRAM. FlashAttention tiles the computation so the matrix is never written out at all — same exact result, far less traffic.',
      'Because it is exact, nothing downstream changes: any Transformer trains faster, reaches longer context, and scores better for it.',
    ],
    stats: [
      { dt: 'GPT-2 training', factId: 'flash.gpt2' },
      { dt: 'BERT-large training', factId: 'flash.bert' },
      { dt: 'The move', factId: 'flash.io' },
      { dt: 'Enabled', factId: 'flash.gpt2' },
    ],
    chapters: [
      {
        title: 'The real bottleneck is the road',
        body: [
          'Standard attention writes the full score matrix to slow memory, reads it back for softmax, writes again, reads again for the output. On modern GPUs arithmetic is cheap and bandwidth is not — most of attention’s wall clock is transit, not computation.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'N×N scores', sub: 'write to HBM' },
            { label: 'softmax', sub: 'read back' },
            { label: '× values', sub: 'read back again' },
          ],
        },
        note: 'Three round trips per attention call in the naïve implementation.',
      },
      {
        title: 'Tile it, stream it, forget it',
        body: [
          'Rescale softmax online across blocks held in SRAM and accumulate the output incrementally: each tile of the score matrix is born, consumed, and discarded on-chip. Backward pass recomputes tiles rather than re-reading them — FLOPs traded for the scarcer currency.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'blocks in SRAM', sub: 'fast on-chip memory' },
            { label: 'online softmax', sub: 'rescale as you go' },
            { label: 'recompute backward', sub: 'flops for bandwidth' },
          ],
        },
      },
      {
        title: 'Speed, then quality, then new abilities',
        body: [
          'Three-times GPT-2 training, fifteen percent off BERT-large versus the MLPerf record — and the freed budget compounds: lower GPT-2 perplexity, plus the first-ever better-than-chance Transformers on 16K and 64K Path-finding tasks.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'baseline attention', display: '1.0×', frac: 0.33 },
            { label: 'FlashAttention, GPT-2 @1K', display: '3.0×', frac: 1.0, hl: true },
          ],
        },
        note: 'Wall-clock training speedups from the abstract; quality and capability numbers likewise.',
      },
      {
        title: 'Exactness is the feature',
        body: [
          'Sparse and approximate attentions ask practitioners to trade quality for speed and re-validate everything. Exactness means a drop-in: the model you had, only faster — which is why the technique spread through every training stack within a year.',
        ],
        visual: { kind: 'hero', value: '= result', caption: 'identical outputs; the algorithm changed, the maths didn’t' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2205.14135',
    arxivLabel: 'arXiv:2205.14135',
    sources: ['Abstract, p.1', 'Long-range arena results, p.1'],
  },
  {
    slug: 'gqa',
    title: 'GQA: Training Generalized Multi-Query Transformer Models',
    venue: 'Ainslie et al. · EMNLP 2023',
    description: 'Share key-value heads across query groups — MQA’s speed with MHA’s quality, uptrained for 5% of the original cost.',
    lede: [
      'Decoding is memory-bound on the key-value cache: multi-head attention keeps one cache per head, multi-query attention keeps one cache total but pays in quality. Grouped-query attention stations groups of queries on shared heads — a dial between the two, not a compromise on either.',
      'And the upgrade path is the killer feature: convert an existing multi-head checkpoint by averaging its heads, then uptrain briefly. No training from scratch.',
    ],
    stats: [
      { dt: 'The promise', factId: 'gqa.parity' },
      { dt: 'Upgrade cost', factId: 'gqa.recipe' },
      { dt: 'Tested on', factId: 'gqa.tests' },
      { dt: 'Adopted by', factId: 'gqa.recipe' },
    ],
    chapters: [
      {
        title: 'The cache is the cost',
        body: [
          'Autoregressive decoding loads every key and value for every head, every token. Shrinking heads shrinks the per-token memory traffic directly — which is why single-head multi-query decodes dramatically faster and noticeably worse.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'MHA heads cached', display: 'H heads', frac: 1.0 },
            { label: 'GQA-G heads cached', display: 'G heads', frac: 0.5, hl: true },
            { label: 'MQA heads cached', display: '1 head', frac: 0.25 },
          ],
        },
        note: 'Schematic proportions — exact ratios depend on the chosen group count.',
      },
      {
        title: 'Groups, not extremes',
        body: [
          'Partition query heads into G groups sharing one key-value head each: G = H recovers multi-head; G = 1 recovers multi-query. Everything in between is new territory, and quality degrades far more slowly than the head count does.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'H query heads', sub: 'unchanged' },
            { label: 'partition into G groups', sub: 'G between 1 and H' },
            { label: 'G key-value heads', sub: 'averaged from the checkpoint' },
          ],
        },
      },
      {
        title: 'Converted, not retrained',
        body: [
          'Mean-pool each group’s heads from an existing T5-XXL checkpoint and continue training for a twentieth of the original compute. Summarization scores land beside the multi-head original on CNN/DM, arXiv, PubMed, MediaSum and Multi-News.',
        ],
        visual: { kind: 'hero', value: '5%', caption: 'additional compute to convert an existing checkpoint' },
      },
      {
        title: 'The quiet default',
        body: [
          'Llama 2 shipped with GQA, and most open models since — Mistral, Qwen, Gemma among them — followed. A technique paper’s highest honour is becoming invisible infrastructure.',
        ],
        visual: { kind: 'hero', value: 'G = 8', caption: 'the customary grouping in Llama-class models' },
        note: 'The paper studies several group counts; 8 became the community default.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2305.13245',
    arxivLabel: 'arXiv:2305.13245',
    sources: ['Abstract, p.1', 'Section 3, p.3', 'Section 3.1, p.3'],
  },
  {
    slug: 'dpo',
    title: 'Direct Preference Optimization',
    venue: 'Rafailov et al. · NeurIPS 2023',
    description: 'The language model is secretly a reward model — preference alignment as one classification loss, no RL loop.',
    lede: [
      'RLHF works but sprawls: fit a reward model, sample from the policy in a training loop, run PPO, babysit all of it. DPO derives the optimal policy for the same objective in closed form and shows it is just a classifier over preference pairs — the reward model was inside the language model all along.',
      'No separate reward network, no sampling loop, no PPO instability. Same objective, one loss.',
    ],
    stats: [
      { dt: 'TL;DR win rate', factId: 'dpo.tldr' },
      { dt: 'The derivation', factId: 'dpo.closed' },
      { dt: 'Evaluated on', factId: 'dpo.tasks' },
      { dt: 'Models up to', factId: 'dpo.tasks' },
    ],
    chapters: [
      {
        title: 'The pipeline it deletes',
        body: [
          'Classic RLHF trains a reward model on human comparisons, then optimises the policy against it with RL — sampling generations, estimating advantages, clipping, tuning temperatures. Every stage is a place for training to quietly drift or collapse.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'fit reward model', sub: 'on preference pairs' },
            { label: 'sample policy', sub: 'generations in the loop' },
            { label: 'PPO', sub: 'clipped, temperature-sensitive' },
          ],
        },
      },
      {
        title: 'The optimal policy, written down',
        body: [
          'Reparameterise the reward in terms of the policy and the reference model, substitute into the Bradley-Terry preference model, and the RL objective collapses into binary cross-entropy over preferred-vs-rejected pairs. The reward model’s optimal form is a log-ratio of policies.',
        ],
        visual: { kind: 'hero', value: 'one loss', caption: 'no reward network, no sampler, no RL' },
      },
      {
        title: 'Beating the loop it replaces',
        body: [
          'On TL;DR summarization DPO wins roughly three in five GPT-4 judgements against PPO’s slightly-over-half — and humans prefer DPO head-to-head 58–42. On single-turn dialogue it matches or beats every baseline, including best-of-128 sampling from the reference.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'PPO win rate', display: '57%', frac: 0.93 },
            { label: 'DPO win rate', display: '61%', frac: 1.0, hl: true },
          ],
        },
        note: 'TL;DR, GPT-4 judged, Section 6.2; the paper notes DPO’s β was barely tuned.',
      },
      {
        title: 'Simplicity as a strategy',
        body: [
          'DPO also proved robust to sampling temperature where PPO degrades toward the base model. Alignment research since has largely been variations on this loss — a rare case of the simpler method winning on results, not just elegance.',
        ],
        visual: { kind: 'hero', value: 'stable', caption: 'performance holds where PPO’s slides with temperature' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2305.18290',
    arxivLabel: 'arXiv:2305.18290',
    sources: ['Section 4, Figure 1, p.2', 'Section 6.2, p.9', 'Sections 6.1–6.3'],
  },
  {
    slug: 'adam',
    title: 'Adam: A Method for Stochastic Optimization',
    venue: 'Kingma & Ba · ICLR 2015',
    description: 'Per-parameter learning rates from running moment estimates — the optimizer defaults printed in nearly every codebase since.',
    lede: [
      'Stochastic gradients are noisy and uneven: some parameters need small careful steps, others want to move. Adam tracks an exponential moving average of the gradient and of its square — momentum plus a per-parameter scale — and corrects both for their cold start.',
      'It converges with a best-known-order regret guarantee, and empirically it simply worked on everything tried. The defaults in the algorithm box became the defaults of the field.',
    ],
    stats: [
      { dt: 'Defaults', factId: 'adam.defaults' },
      { dt: 'Theory', factId: 'adam.regret' },
      { dt: 'Tested on', factId: 'adam.tests' },
      { dt: 'Since', factId: 'adam.defaults' },
    ],
    chapters: [
      {
        title: 'One rate cannot fit all',
        body: [
          'Sparse features arrive rarely and loudly; dense ones chatter constantly. A single global learning rate either drowns the rare signals or destabilises the common ones — the classic dilemma of stochastic optimisation.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'noisy minibatch gradients', sub: 'per-parameter magnitudes vary wildly' },
            { label: 'one global step size', sub: 'wrong for almost everyone' },
            { label: 'adaptive step sizes', sub: 'each parameter its own pace' },
          ],
        },
      },
      {
        title: 'Two running averages',
        body: [
          'Maintain m — first moment, a momentum term — and v — second moment, an uncentered variance. Divide a bias-corrected m by √v and step: parameters with loud, inconsistent gradients get damped; quiet, steady ones accelerate. The bias correction matters most in the first steps, when both averages start at zero.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'm ← β₁m + (1−β₁)g', sub: 'momentum' },
            { label: 'v ← β₂v + (1−β₂)g²', sub: 'scale' },
            { label: 'θ ← θ − α·m̂/(√v̂ + ε)', sub: 'bias-corrected step' },
          ],
        },
        note: 'Algorithm 1 with α=0.001, β₁=0.9, β₂=0.999, ε=10⁻⁸.',
      },
      {
        title: 'Theory and practice agreed',
        body: [
          'The paper proves a regret bound matching the best known for online convex optimisation, then beats AdaGrad and friends on logistic regression, multilayer nets and convolutional nets — large models, large datasets, first try.',
        ],
        visual: { kind: 'hero', value: 'O(√T)', caption: 'regret bound, Theorem 4.1 — theory kept pace with practice' },
      },
      {
        title: 'The defaults outlived the paper',
        body: [
          'α, β₁, β₂, ε from the algorithm box became the shipped defaults of every major framework. When this site’s models trained — ResNets, Transformers, diffusion nets — Adam or a close descendant almost always drove.',
        ],
        visual: { kind: 'hero', value: '0.001 / 0.9 / 0.999', caption: 'the four numbers every practitioner has typed' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/1412.6980',
    arxivLabel: 'arXiv:1412.6980',
    sources: ['Algorithm 1, p.2', 'Theorem 4.1, p.3', 'Section 6, p.5'],
  },
  {
    slug: 'vae',
    title: 'Auto-Encoding Variational Bayes',
    venue: 'Kingma & Welling · ICLR 2014',
    description: 'Sample the noise outside the gradient path and variational inference becomes backprop — the blueprint for learned latent spaces.',
    lede: [
      'Generative models with continuous latents were stuck: the posterior is intractable, and sampling through it blocks gradients. The reparameterization trick moves the randomness outside the computation graph — z becomes a deterministic function of the parameters plus external noise — so the whole bound optimises with ordinary stochastic gradients.',
      'The result is a principled encoder-decoder pair: compress data into a structured latent distribution, then sample new points from it.',
    ],
    stats: [
      { dt: 'The trick', factId: 'vae.trick' },
      { dt: 'The objective', factId: 'vae.objective' },
      { dt: 'Demonstrated on', factId: 'vae.tests' },
      { dt: 'Descendant of', factId: 'vae.objective' },
    ],
    chapters: [
      {
        title: 'Intractable posteriors',
        body: [
          'To train a latent-variable generator you must reason about all possible hidden explanations of each datum — an integral with no closed form and no gradient. Variational inference bounds the objective instead, but the bound itself still resisted cheap optimisation.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'data x', sub: 'observed' },
            { label: 'latent z', sub: 'integrate over everything?' },
            { label: 'no gradient', sub: 'sampling blocks the path' },
          ],
        },
      },
      {
        title: 'Move the noise outside',
        body: [
          'Reparameterise the latent draw as a mean plus a scaled standard noise sample: all randomness now enters through an input wire, and the mean and variance are ordinary differentiable parameters. One line of algebra unblocks an entire field.',
        ],
        visual: { kind: 'hero', value: 'z = μ + σ·ε', caption: 'differentiable sampling, Section 2.4' },
      },
      {
        title: 'An autoencoder with a conscience',
        body: [
          'The recognition model encodes data into a distribution over latents; the generator decodes samples back. A KL term keeps the latent code honest against the prior, so the space between encodings stays meaningful — interpolate there and faces morph rather than scramble.',
        ],
        visual: {
          kind: 'loop',
          steps: [
            'encode x into q(z|x)',
            'draw ε, form z = μ + σ·ε',
            'decode z into x̂',
            'ELBO step on both networks',
          ],
        },
        note: 'Demonstrated on MNIST and Frey Faces, Section 5.',
      },
      {
        title: 'The template everything followed',
        body: [
          'Encoder, structured latent, decoder, ELBO — the scaffold of half of generative modelling to come, from β-VAEs to the latent backbones diffusion later re-used. Adversarial nets would win the headlines; variational methods won the textbooks.',
        ],
        visual: { kind: 'hero', value: 'q → z → p', caption: 'the loop every latent-variable model still traces' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/1312.6114',
    arxivLabel: 'arXiv:1312.6114',
    sources: ['Section 2.4, p.3', 'Sections 2–3, pp.2–5', 'Section 5, p.6'],
  },
  {
    slug: 'alexnet',
    title: 'ImageNet Classification with Deep Convolutional Neural Networks',
    venue: 'Krizhevsky, Sutskever & Hinton · NeurIPS 2012',
    description: 'GPUs, ReLUs, dropout — the 2012 result that ended the neural-network winter in a single competition.',
    lede: [
      'A deep convolutional network trained on two GPUs cut ImageNet’s error nearly in half overnight — top-5 error 17.0% against the previous 26.2%. The recipe was not subtle: more data (with augmentation), more compute (never trained on CPUs before), and three engineering choices that became standard overnight.',
      'ReLU nonlinearity, dropout regularisation, overlapping pooling — each a small fixture, together a phase change for the field.',
    ],
    stats: [
      { dt: 'ILSVRC-2012 top-5', factId: 'alexnet.top5' },
      { dt: 'Network scale', factId: 'alexnet.size' },
      { dt: 'ReLU speedup', factId: 'alexnet.relu' },
      { dt: 'Architecture', factId: 'alexnet.size' },
    ],
    chapters: [
      {
        title: 'The margin that ended a debate',
        body: [
          'Second place reached 26.2% top-5 error; AlexNet reached 17.0. A gap that size, on the year’s hardest benchmark, does not invite refinement of the old approach — it ends the argument about whether deep networks were worth the trouble.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'previous best', display: '26.2%', frac: 1.0 },
            { label: 'AlexNet', display: '17.0%', frac: 0.65, hl: true },
          ],
        },
        note: 'Test errors, abstract of the paper.',
      },
      {
        title: 'Three fixtures, one furnace',
        body: [
          'ReLUs train six times faster than saturating tanh units; dropout (zeroing half the hidden units at random per example) fights co-adaptation in a 60M-parameter model that would otherwise memorise; overlapping max-pooling smooths the representation. None invented here — all deployed here at scale, together, first.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'conv layers ×5', sub: 'ReLU throughout' },
            { label: 'max pools ×3', sub: 'overlapping' },
            { label: 'fully connected ×3', sub: 'dropout 0.5 + softmax' },
          ],
        },
      },
      {
        title: 'Trained where nothing had been',
        body: [
          'The whole 60-million-parameter network ran on two GTX 580s — three gigabytes each — for five to six days, with the model sharded across them. GPU training of large nets went from curiosity to the only way within months.',
        ],
        visual: { kind: 'hero', value: '2 × GTX 580', caption: 'the datacentre that fit on a desk' },
      },
      {
        title: 'Aftermath',
        body: [
          'Every subsequent ImageNet winner was a neural network; within three years ResNet pushed error below human level. The connection to later entries here is direct: Sutskever co-authored both this and Seq2Seq, and the GPUs this paper proved out trained nearly everything else.',
        ],
        visual: { kind: 'hero', value: '2012 → ∞', caption: 'the year the winter ended' },
        note: 'Schematic — a claim about history, flagged as such.',
      },
    ],
    arxivUrl: 'https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract-Conference.html',
    arxivLabel: 'NeurIPS 2012',
    sources: ['Abstract, p.1', 'p.1', 'Section 3.1, p.3'],
  },
  {
    slug: 'batchnorm',
    title: 'Batch Normalization',
    venue: 'Ioffe & Szegedy · ICML 2015',
    description: 'Normalise every layer’s inputs and deep nets train 14× faster — past human accuracy on ImageNet as a side effect.',
    lede: [
      'As early layers drift during training, every deeper layer chases a moving target — internal covariate shift. Batch normalization standardises each mini-batch’s activations on the fly, then restores representational power with learned scale and shift.',
      'The payoff was immediate and historical: the same accuracy in a fourteenth of the steps, and with the freed budget, an ensemble past human-level ImageNet error.',
    ],
    stats: [
      { dt: 'Speedup', factId: 'batchnorm.speed' },
      { dt: 'ImageNet top-5', factId: 'batchnorm.error' },
      { dt: 'The enemy', factId: 'batchnorm.covariate' },
      { dt: 'Mechanism', factId: 'batchnorm.covariate' },
    ],
    chapters: [
      {
        title: 'The moving-target problem',
        body: [
          'Each layer’s weights update every step, so the distribution feeding the next layer never sits still — downstream layers must continuously re-adapt to upstream drift. Saturation and vanishing gradients ride along for free.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'layer k updates', sub: 'weights move' },
            { label: 'layer k+1’s inputs drift', sub: 'statistics move with them' },
            { label: 'deep layers re-adapt', sub: 'forever, expensively' },
          ],
        },
      },
      {
        title: 'Standardise, then re-learn',
        body: [
          'For each activation, subtract the mini-batch mean and divide by its deviation — then multiply by a learned γ and add a learned β. The network can recover the original mapping exactly if it wants to, but starts from whitened, well-behaved inputs where gradients flow.',
          'Inference uses population statistics accumulated during training, so deployment needs no batch at all.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'mini-batch stats', sub: 'μ, σ² per activation' },
            { label: 'normalise', sub: 'x̂ = (x − μ)/σ' },
            { label: 'restore', sub: 'y = γx̂ + β, learned' },
          ],
        },
      },
      {
        title: 'Fourteen times faster, then past human',
        body: [
          'Matching baseline accuracy took a fourteenth of the steps; the remaining budget bought deeper models, higher learning rates, and less careful initialisation — and an ensemble at 4.8% test error, the best published and past measured human performance.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'baseline steps', display: '14×', frac: 1.0 },
            { label: 'batch-normalised steps', display: '1×', frac: 0.07, hl: true },
          ],
        },
        note: 'Steps to equal accuracy, abstract — then the ensemble pushed further.',
      },
      {
        title: 'Also: a regulariser for free',
        body: [
          'Each example’s normalisation depends on its random batch-mates, injecting mild noise that behaves like regularisation — dropout could often be dropped. LayerNorm, its batch-free heir, carries the idea into every Transformer on this site.',
        ],
        visual: { kind: 'hero', value: 'γ · β', caption: 'two learned parameters per activation — the whole idea, twice' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/1502.03167',
    arxivLabel: 'arXiv:1502.03167',
    sources: ['Abstract, p.1', 'Introduction, p.1'],
  },
  {
    slug: 'unet',
    title: 'U-Net: Convolutional Networks for Biomedical Image Segmentation',
    venue: 'Ronneberger, Fischer & Brox · MICCAI 2015',
    description: 'A symmetric encoder-decoder with skip wires that won two biomedical segmentation challenges from thirty training images.',
    lede: [
      'Biomedical segmentation had little labelled data and enormous images. U-Net answers with symmetry: a contracting path that captures context, an expansive path that localises it, and skip connections stitching fine detail across at every scale.',
      'Augmented from dozens of images into thousands of training samples, it won both challenges it entered — and its skeleton later carried diffusion models.',
    ],
    stats: [
      { dt: 'Depth', factId: 'unet.layers' },
      { dt: 'Trophies', factId: 'unet.wins' },
      { dt: 'Large images', factId: 'unet.tile' },
      { dt: 'Data trick', factId: 'unet.tile' },
    ],
    chapters: [
      {
        title: 'Thirty images is not a dataset',
        body: [
          'Electron-microscopy stacks arrive annotated by hand — thirty slices was a luxury. The paper’s answer was aggressive elastic deformation: warp the few images you have into the thousands of plausible variants you need.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: '30 EM slices', sub: 'hand-labelled' },
            { label: 'elastic warps', sub: 'random deformations' },
            { label: 'thousands of samples', sub: 'plausible tissue everywhere' },
          ],
        },
      },
      {
        title: 'Down, then up, with shortcuts',
        body: [
          'Each contracting step halves resolution and doubles channels; each expansive step upsamples and concatenates the matching contracting feature map — high resolution restored without losing what the deep path learned. Twenty-three convolutional layers total.',
          'The same contracting-expansive grammar with skips is what you saw in ResNet and will see in every diffusion U-Net.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: '572×572 input', sub: 'contract: 2×(3×3 conv + ReLU) + pool' },
            { label: 'bottleneck', sub: 'deepest context' },
            { label: '388×388 output', sub: 'expand: up-conv + concat + convs' },
          ],
        },
        note: 'Resolutions for the paper’s EM configuration, Figure 1.',
      },
      {
        title: 'Bigger than the GPU',
        body: [
          'Microscopy images dwarf GPU memory, so the network predicts a tile and the image is processed in overlapping pieces with mirrored borders — seamless segmentation of arbitrarily large inputs, no seam artefacts.',
        ],
        visual: { kind: 'hero', value: 'tile + mirror', caption: 'the overlap-tile strategy, Figure 2' },
      },
      {
        title: 'Two trophies, one template',
        body: [
          'The EM segmentation challenge at ISBI 2012 and the 2015 cell-tracking categories both fell by large margins, averaging seven rotated test-time versions. Nine years later DDPM’s network chapter is this shape with attention added — influence you can trace box by box.',
        ],
        visual: { kind: 'hero', value: '×2 wins', caption: 'ISBI 2012 neuronal structures · ISBI 2015 cell tracking' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/1505.04597',
    arxivLabel: 'arXiv:1505.04597',
    sources: ['Abstract, p.1', 'Section 2, Figure 2, p.3', 'Section 2, p.4'],
  },
  {
    slug: 'vit',
    title: 'An Image is Worth 16×16 Words',
    venue: 'Dosovitskiy et al. · ICLR 2021',
    description: 'Cut the image into patches and feed a plain Transformer — with enough data, the CNN’s head start evaporates.',
    lede: [
      'Convolutional nets own strong priors about images: locality, translation equivariance. The Vision Transformer bets those priors are a crutch — chop the image into sixteen-pixel patches, embed them like word tokens with a [CLS] token up front, and let attention learn structure from data instead.',
      'On modest datasets it loses. On 300 million images it wins, and the CNN era ends not with an argument but a scaling curve.',
    ],
    stats: [
      { dt: 'Tokenisation', factId: 'vit.patch' },
      { dt: 'ImageNet top-1', factId: 'vit.imagenet' },
      { dt: 'Scale ladder', factId: 'vit.scale' },
      { dt: 'Data scale', factId: 'vit.scale' },
    ],
    chapters: [
      {
        title: 'The patch as a word',
        body: [
          'A 224-pixel image becomes 196 flattened 16×16 patches, each linearly projected and given a position embedding — tokenisation, but for vision. The architecture is then an almost unmodified Transformer encoder from language.',
          'Nothing in the network knows what a pixel neighbourhood is. That is the experiment.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'image 224²', sub: 'split 14×14 grid' },
            { label: '196 patches', sub: 'flatten + project' },
            { label: '+ [CLS] + positions', sub: 'plain Transformer' },
          ],
        },
      },
      {
        title: 'On ImageNet, it loses',
        body: [
          'Trained on ImageNet’s 1.3M images alone, ViT underperforms ResNets of similar cost — without convolutional priors it is data-hungry, and the paper shows the deficit plainly rather than hiding it.',
        ],
        visual: { kind: 'hero', value: '1.3M < enough', caption: 'the honest middle of the paper: bias matters when data doesn’t' },
      },
      {
        title: 'At JFT scale, priors become overhead',
        body: [
          'Pre-train on 14 to 300 million images and the story reverses: 88.55% ImageNet top-1, strong transfer to CIFAR-100 and nineteen VTAB tasks. Given enough examples, learned structure beats baked-in structure.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'ViT-Base 86M', display: '86M', frac: 0.14 },
            { label: 'ViT-Large 307M', display: '307M', frac: 0.49 },
            { label: 'ViT-Huge 632M', display: '632M', frac: 1.0, hl: true },
          ],
        },
        note: 'Table 1 parameter counts; best results need the largest data.',
      },
      {
        title: 'The unification dividend',
        body: [
          'One architecture now serves text, images, and their joint models — CLIP’s image tower and the multimodal frontier are ViT descendants. Separate sensory cortices were an implementation detail of history, not a requirement of learning.',
        ],
        visual: { kind: 'hero', value: '88.55%', caption: 'ImageNet top-1 — the number that ended the debate' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2010.11929',
    arxivLabel: 'arXiv:2010.11929',
    sources: ['Abstract, p.1', 'Section 2, p.2', 'Table 1, p.5'],
  },
  {
    slug: 'lora',
    title: 'LoRA: Low-Rank Adaptation of Large Language Models',
    venue: 'Hu et al. · ICLR 2022',
    description: 'Freeze the giant, learn two tiny matrices — fine-tuning GPT-3-scale models on a single GPU’s worth of memory.',
    lede: [
      'Full fine-tuning copies the entire model per task and keeps optimizer states for every parameter — prohibitive at 175B scale. LoRA freezes the pretrained weights and injects trainable rank-decomposition pairs into each layer: the update lives in a tiny subspace, and the base never moves.',
      'Task adapters become swappable files, and ten thousand times fewer parameters train for three times less memory.',
    ],
    stats: [
      { dt: 'The compression', factId: 'lora.shrink' },
      { dt: 'The rule', factId: 'lora.freeze' },
      { dt: 'Quality', factId: 'lora.freeze' },
      { dt: 'Adapters', factId: 'lora.freeze' },
    ],
    chapters: [
      {
        title: 'Fine-tuning was a storage crisis',
        body: [
          'One full GPT-3 copy per task, plus Adam moments for 175 billion weights — hundreds of gigabytes before the first gradient. Independent fine-tunes could neither share hardware efficiently nor coexist.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'base model', sub: 'frozen forever' },
            { label: 'full copy per task', sub: 'hundreds of GB each' },
            { label: 'task switch', sub: 'swap entire mountains' },
          ],
        },
      },
      {
        title: 'Low rank is enough',
        body: [
          'The hypothesis: task adaptation has low intrinsic rank. Replace the weight delta with A·B, two skinny matrices — rank r against dimension d, r often 4 to 64. Forward pass adds one cheap low-rank branch; at inference the product merges back into W with zero latency cost.',
        ],
        visual: { kind: 'hero', value: 'W + BA', caption: 'r ≪ d — the whole method in five symbols' },
      },
      {
        title: 'Measured on the giant',
        body: [
          'Fine-tuning GPT-3 175B on standard benchmarks with Adam: ten thousand times fewer trainable parameters, three times less GPU memory — matching or beating full fine-tuning. Rank 4 sufficed where the paper expected more.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'full fine-tune params', display: '175B', frac: 1.0 },
            { label: 'LoRA params (r=4)', display: '≈17.5M', frac: 0.08, hl: true },
          ],
        },
        note: 'Proportions from the abstract’s 10,000× figure — log-scale reality, linear picture.',
      },
      {
        title: 'Adapters as files',
        body: [
          'Because the base never moves, one GPU can host dozens of task adapters hot-swapped per request — the economic model behind every fine-tune API and the open-source adapter ecosystem. The base is a platform; LoRAs are apps.',
        ],
        visual: { kind: 'hero', value: 'app store', caption: 'schematic — but an accurate description of the ecosystem' },
        note: 'Editorial characterisation of consequences, flagged as such.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/2106.09685',
    arxivLabel: 'arXiv:2106.09685',
    sources: ['Abstract, p.1'],
  },
];

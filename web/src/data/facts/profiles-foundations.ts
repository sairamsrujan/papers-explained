import { defineFacts } from './schema';

/**
 * Profile numbers for the foundations batch — every locator verified against
 * the checksummed PDF on disk (see the extraction notes in each entry).
 */

export const profileFoundationsFacts = defineFacts({
  // --- Bahdanau attention (1409.0473) ---
  'bahdanau.bleu.enfr': {
    id: 'bahdanau.bleu.enfr',
    value: 34.16,
    paper: '1409.0473',
    locator: 'Table 1, p.7',
    label: 'BLEU on English→French, RNNsearch-50',
    note: 'Trained longer it reaches 36.15; the attention-free RNNencdec-50 stops at 26.71.',
  },
  'bahdanau.hidden': {
    id: 'bahdanau.hidden',
    value: 1000,
    paper: '1409.0473',
    locator: 'Section 5.2, p.5',
    label: 'Hidden units per direction in the bidirectional encoder',
  },
  'bahdanau.context': {
    id: 'bahdanau.context',
    value: 'one vector per source word',
    paper: '1409.0473',
    locator: 'Section 2.1–3, p.2–4',
    label: 'What the decoder attends over instead of a single fixed vector',
  },

  // --- LayerNorm (1607.06450) ---
  'layernorm.stabilizes': {
    id: 'layernorm.stabilizes',
    value: 'stabilizes hidden-state dynamics in RNNs',
    paper: '1607.06450',
    locator: 'Abstract, p.1',
    label: 'The headline claim of the paper',
  },
  'layernorm.batchfree': {
    id: 'layernorm.batchfree',
    value: 'no batch statistics',
    paper: '1607.06450',
    locator: 'Section 2, p.2',
    label: 'Why it works where batch normalization cannot: RNNs and batch size 1',
  },
  'layernorm.tests': {
    id: 'layernorm.tests',
    value: 'order embedding · attentive reader · skip-thought · DRAW · permuted MNIST',
    paper: '1607.06450',
    locator: 'Section 5, pp.5–7',
    label: 'The five experiments where layer normalization beat the baselines',
  },

  // --- RoPE (2104.09864) ---
  'rope.end': {
    id: 'rope.end',
    value: '27.5 vs 27.3 BLEU',
    paper: '2104.09864',
    locator: 'Table 1, p.9',
    label: 'WMT14 English→German, RoFormer vs the Transformer baseline',
  },
  'rope.glue': {
    id: 'rope.glue',
    value: '3 of 6 GLUE tasks',
    paper: '2104.09864',
    locator: 'Table 2, p.10',
    label: 'Datasets where RoFormer significantly outperforms BERT',
    note: 'Fine-tuned 3 epochs, sequence length 512, batch 32.',
  },
  'rope.idea': {
    id: 'rope.idea',
    value: 'rotate queries and keys by absolute position',
    paper: '2104.09864',
    locator: 'Sections 3.2–3.4, pp.4–7',
    label: 'The mechanism: relative offsets emerge from the dot product itself',
  },
  'rope.flex': {
    id: 'rope.flex',
    value: 'length flexibility · distance decay · linear-attention compatible',
    paper: '2104.09864',
    locator: 'Abstract, p.1',
    label: 'The three properties the abstract claims for RoPE',
  },

  // --- FlashAttention (2205.14135) ---
  'flash.gpt2': {
    id: 'flash.gpt2',
    value: '3× faster GPT-2 training',
    paper: '2205.14135',
    locator: 'Abstract, p.1',
    label: 'Wall-clock speedup at sequence length 1K — exact attention, not approximate',
    note: 'Also 2.4× on long-range arena and 0.7 better perplexity, same weights class.',
  },
  'flash.bert': {
    id: 'flash.bert',
    value: '15% end-to-end on BERT-large',
    paper: '2205.14135',
    locator: 'Abstract, p.1',
    label: 'Wall-clock speedup vs the MLPerf 1.1 training record at length 512',
  },
  'flash.io': {
    id: 'flash.io',
    value: 'tiling between HBM and SRAM',
    paper: '2205.14135',
    locator: 'Abstract, p.1',
    label: 'The mechanism: cut memory reads/writes, never materialise N×N',
  },

  // --- GQA (2305.13245) ---
  'gqa.parity': {
    id: 'gqa.parity',
    value: 'quality close to MHA, speed close to MQA',
    paper: '2305.13245',
    locator: 'Abstract, p.1',
    label: 'The paper’s one-sentence promise',
  },
  'gqa.recipe': {
    id: 'gqa.recipe',
    value: '5% additional compute',
    paper: '2305.13245',
    locator: 'Section 3, p.3',
    label: 'Cost of uptraining an MHA checkpoint into GQA — no retraining from scratch',
  },
  'gqa.tests': {
    id: 'gqa.tests',
    value: 'CNN/Daily Mail · arXiv · PubMed · MediaSum · Multi-News',
    paper: '2305.13245',
    locator: 'Section 3.1, p.3',
    label: 'Summarization suites where uptrained XXL models were converted and scored',
  },

  // --- DPO (2305.18290) ---
  'dpo.tldr': {
    id: 'dpo.tldr',
    value: '61% vs PPO 57%',
    paper: '2305.18290',
    locator: 'Section 6.2, p.9',
    label: 'TL;DR summarization win rates (GPT-4 judged)',
    note: 'Humans preferred DPO over PPO 58% to 42% head-to-head on the same task.',
  },
  'dpo.closed': {
    id: 'dpo.closed',
    value: 'optimal policy in closed form',
    paper: '2305.18290',
    locator: 'Section 4, Figure 1, p.2',
    label: 'The derivation that replaces the whole RL loop with a classification loss',
  },
  'dpo.tasks': {
    id: 'dpo.tasks',
    value: 'sentiment · summarization · single-turn dialogue',
    paper: '2305.18290',
    locator: 'Sections 6.1–6.3',
    label: 'Benchmarks, on models up to 6B parameters',
    note: 'Exceeds PPO-based RLHF at sentiment control (Section 1, p.1).',
  },

  // --- Adam (1412.6980) ---
  'adam.defaults': {
    id: 'adam.defaults',
    value: 'α=0.001 · β₁=0.9 · β₂=0.999 · ε=10⁻⁸',
    paper: '1412.6980',
    locator: 'Algorithm 1, p.2',
    label: 'The default hyperparameters printed in almost every ML codebase since',
  },
  'adam.regret': {
    id: 'adam.regret',
    value: 'O(√T) regret bound',
    paper: '1412.6980',
    locator: 'Theorem 4.1, p.3',
    label: 'Convergence guarantee in the online convex setting',
  },
  'adam.tests': {
    id: 'adam.tests',
    value: 'logistic regression · MLPs · CNNs',
    paper: '1412.6980',
    locator: 'Section 6, p.5',
    label: 'Model classes where Adam beat AdaGrad and friends',
  },

  // --- VAE (1312.6114) ---
  'vae.trick': {
    id: 'vae.trick',
    value: 'z = μ + σ ⊙ ε, ε ∼ N(0, I)',
    paper: '1312.6114',
    locator: 'Section 2.4, p.3',
    label: 'The reparameterization trick: sample outside the gradient path',
  },
  'vae.objective': {
    id: 'vae.objective',
    value: 'SGVB lower-bound estimator',
    paper: '1312.6114',
    locator: 'Sections 2–3, p.2–5',
    label: 'Differentiable ELBO optimizable with plain stochastic gradients',
    note: 'Both the AEVB gradient estimator for global parameters and for the recognition model.',
  },
  'vae.tests': {
    id: 'vae.tests',
    value: 'MNIST · Frey Faces',
    paper: '1312.6114',
    locator: 'Section 5, p.6',
    label: 'Image datasets used to demonstrate generative and latent-space behaviour',
  },

  // --- AlexNet (NeurIPS 2012) ---
  // The abstract reports TWO different evaluations: the ILSVRC-2010 test
  // numbers (37.5% top-1, 17.0% top-5) and the ILSVRC-2012 competition entry
  // (winning 15.3% vs the runner-up's 26.2%). They must never be paired
  // across years — 17.0% against 26.2% compares different test sets.
  'alexnet.top5': {
    id: 'alexnet.top5',
    value: '17.0%',
    paper: 'alexnet-neurips-2012',
    locator: 'Abstract, p.1',
    label: 'Top-5 test error on ILSVRC-2010 (top-1: 37.5%)',
  },
  'alexnet.top5.2012': {
    id: 'alexnet.top5.2012',
    value: '15.3% vs 26.2%',
    paper: 'alexnet-neurips-2012',
    locator: 'Abstract, p.1',
    label: 'ILSVRC-2012 top-5: the winning entry against the runner-up',
  },
  'alexnet.depth': {
    id: 'alexnet.depth',
    value: '8 learned layers: 5 conv + 3 FC',
    paper: 'alexnet-neurips-2012',
    locator: 'Section 3, p.2',
    label: 'Network depth — five convolutional, three fully-connected',
  },
  'alexnet.size': {
    id: 'alexnet.size',
    value: '60M parameters · 650K neurons',
    paper: 'alexnet-neurips-2012',
    locator: 'p.1',
    label: 'Network scale — five convolutional layers, three fully-connected',
  },
  'alexnet.relu': {
    id: 'alexnet.relu',
    value: '6× faster than tanh',
    paper: 'alexnet-neurips-2012',
    locator: 'Section 3.1, p.3',
    label: 'ReLU reaching 25% CIFAR-10 training error six times faster',
  },

  // --- BatchNorm (1502.03167) ---
  'batchnorm.speed': {
    id: 'batchnorm.speed',
    value: '14× fewer training steps',
    paper: '1502.03167',
    locator: 'Abstract, p.1',
    label: 'Steps to reach the same accuracy as the un-normalized baseline',
  },
  'batchnorm.error': {
    id: 'batchnorm.error',
    value: '4.9% validation · 4.8% test',
    paper: '1502.03167',
    locator: 'Abstract, p.1',
    label: 'Top-5 ImageNet error — best published at the time, past human raters',
  },
  'batchnorm.covariate': {
    id: 'batchnorm.covariate',
    value: 'internal covariate shift',
    paper: '1502.03167',
    locator: 'Introduction, p.1',
    label: 'The named enemy: layer inputs drifting as earlier layers change',
  },

  // --- U-Net (1505.04597) ---
  'unet.layers': {
    id: 'unet.layers',
    value: 23,
    paper: '1505.04597',
    locator: 'Section 2, p.4',
    label: 'Convolutional layers in the full contracting + expansive path',
  },
  'unet.wins': {
    id: 'unet.wins',
    value: 'ISBI 2012 EM + ISBI 2015 cell tracking',
    paper: '1505.04597',
    locator: 'Abstract, p.1',
    label: 'Both challenges won by large margins, from a sliding-window baseline',
  },
  'unet.tile': {
    id: 'unet.tile',
    value: 'overlap-tile with mirrored borders',
    paper: '1505.04597',
    locator: 'Section 2, Figure 2, p.3',
    label: 'Seamless segmentation of arbitrarily large images',
    note: 'Seven rotated input versions averaged at test time.',
  },

  // --- ViT (2010.11929) ---
  'vit.patch': {
    id: 'vit.patch',
    value: '16×16 patches',
    paper: '2010.11929',
    locator: 'Abstract, p.1',
    label: 'How images become token sequences for a vanilla Transformer',
  },
  'vit.imagenet': {
    id: 'vit.imagenet',
    value: '88.55% top-1',
    paper: '2010.11929',
    locator: 'Section 2, experiments summary, p.2',
    label: 'Best model on ImageNet (also 94.55% CIFAR-100, 77.63% VTAB)',
  },
  'vit.scale': {
    id: 'vit.scale',
    value: '86M → 307M → 632M',
    paper: '2010.11929',
    locator: 'Table 1, p.5',
    label: 'Base, Large and Huge parameter counts — pre-trained on up to 300M images',
    note: 'Large-scale training trumps the missing convolutional inductive bias.',
  },

  // --- LoRA (2106.09685) ---
  'lora.shrink': {
    id: 'lora.shrink',
    value: '10,000× fewer trainable parameters · 3× less GPU memory',
    paper: '2106.09685',
    locator: 'Abstract, p.1',
    label: 'Fine-tuning GPT-3 175B with Adam, rank-decomposed deltas only',
  },
  'lora.freeze': {
    id: 'lora.freeze',
    value: 'freeze W, learn A and B',
    paper: '2106.09685',
    locator: 'Abstract, p.1',
    label: 'Base weights never move; task adapters swap in and out',
    note: 'Performs on-par or better than full fine-tuning.',
  },
});

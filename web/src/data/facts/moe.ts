import { defineFacts } from './schema';

/** Numbers read out of "Outrageously Large Neural Networks" (arXiv:1701.06538). */

export const moeFacts = defineFacts({
  'moe.capacity': {
    id: 'moe.capacity',
    value: '>1000× capacity',
    paper: '1701.06538',
    locator: 'Abstract, p.1',
    label: 'Model capacity improvement over dense baselines',
    note: 'With only minor losses in computational efficiency.',
  },
  'moe.params': {
    id: 'moe.params',
    value: 137,
    unit: 'B parameters',
    paper: '1701.06538',
    locator: 'Abstract, p.1',
    label: 'Size of the largest mixture-of-experts layer built in the paper',
    note: 'Applied convolutionally between stacked LSTM layers.',
  },
  'moe.gating': {
    id: 'moe.gating',
    value: 'noisy top-K softmax',
    paper: '1701.06538',
    locator: 'Section 2.1, Eq. (2), p.4',
    label: 'The gating network that routes each example to a few experts',
    note: 'Sparsity picks the top experts; trainable noise keeps every expert alive.',
  },
  'moe.perplexity': {
    id: 'moe.perplexity',
    value: '24% lower perplexity',
    paper: '1701.06538',
    locator: 'p.6',
    label: 'Test-set gain of the 4096-expert model on the 1-Billion-Word benchmark',
    note: 'At similar computational budgets of roughly 8 million ops per timestep.',
  },
});

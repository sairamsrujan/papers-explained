import { defineFacts } from './schema';

/**
 * Attention Is All You Need (1706.03762v7).
 *
 * Every entry below was read off the PDF, not recalled. Where the paper
 * contradicts itself the contradiction is recorded as two separate facts, both
 * cited — the site shows both rather than quietly choosing one.
 */
export const transformerFacts = defineFacts({
  'transformer.d_model': {
    id: 'transformer.d_model',
    value: 512,
    label: 'Model dimension',
    paper: '1706.03762v7',
    locator: 'Section 3.1, p.3',
  },
  'transformer.heads': {
    id: 'transformer.heads',
    value: 8,
    label: 'Parallel attention heads',
    paper: '1706.03762v7',
    locator: 'Section 3.2.2, p.5',
  },
  'transformer.d_k': {
    id: 'transformer.d_k',
    value: 64,
    label: 'Key and value dimension per head',
    paper: '1706.03762v7',
    locator: 'Section 3.2.2, p.5',
    note: 'd_k = d_v = d_model / h = 512 / 8',
  },
  'transformer.d_ff': {
    id: 'transformer.d_ff',
    value: 2048,
    label: 'Feed-forward inner dimension',
    paper: '1706.03762v7',
    locator: 'Section 3.3, p.5',
  },
  'transformer.layers': {
    id: 'transformer.layers',
    value: 6,
    label: 'Encoder and decoder layers',
    paper: '1706.03762v7',
    locator: 'Section 3.1, p.3',
  },
  'transformer.bleu.ende': {
    id: 'transformer.bleu.ende',
    value: 28.4,
    unit: 'BLEU',
    label: 'English→German, big model',
    paper: '1706.03762v7',
    locator: 'Table 2, p.8',
  },
  'transformer.bleu.enfr_table2': {
    id: 'transformer.bleu.enfr_table2',
    value: 41.8,
    unit: 'BLEU',
    label: 'English→French, big model — as reported in the abstract and Table 2',
    paper: '1706.03762v7',
    locator: 'Abstract p.1 and Table 2, p.8',
    note: 'The Section 6.1 text reports 41.0 for the same model. The paper contradicts itself.',
  },
  'transformer.bleu.enfr_body': {
    id: 'transformer.bleu.enfr_body',
    value: 41.0,
    unit: 'BLEU',
    label: 'English→French, big model — as reported in the Section 6.1 text',
    paper: '1706.03762v7',
    locator: 'Section 6.1, p.8',
    note: 'The abstract and Table 2 report 41.8 for the same model.',
  },
  'transformer.steps.base': {
    id: 'transformer.steps.base',
    value: '100,000',
    label: 'Training steps, base model',
    paper: '1706.03762v7',
    locator: 'Section 5.2, p.7',
  },
  'transformer.hours.base': {
    id: 'transformer.hours.base',
    value: 12,
    unit: 'hours',
    label: 'Training time, base model',
    paper: '1706.03762v7',
    locator: 'Section 5.2, p.7',
  },
  'transformer.steps.big': {
    id: 'transformer.steps.big',
    value: '300,000',
    label: 'Training steps, big model',
    paper: '1706.03762v7',
    locator: 'Section 5.2, p.7',
  },
  'transformer.days.big': {
    id: 'transformer.days.big',
    value: 3.5,
    unit: 'days',
    label: 'Training time, big model',
    paper: '1706.03762v7',
    locator: 'Section 5.2, p.7',
  },
  'transformer.gpus': {
    id: 'transformer.gpus',
    value: 8,
    label: 'NVIDIA P100 GPUs',
    paper: '1706.03762v7',
    locator: 'Section 5.2, p.7',
  },
  'transformer.params.base': {
    id: 'transformer.params.base',
    value: '65M',
    label: 'Parameters, base model',
    paper: '1706.03762v7',
    locator: 'Table 3, p.9',
  },
  'transformer.params.big': {
    id: 'transformer.params.big',
    value: '213M',
    label: 'Parameters, big model',
    paper: '1706.03762v7',
    locator: 'Table 3, p.9',
  },
  'transformer.bahdanau_ref': {
    id: 'transformer.bahdanau_ref',
    value: '[2]',
    label: 'Bahdanau et al. 2014, the attention mechanism this paper builds on',
    paper: '1706.03762v7',
    locator: 'References [2], p.10',
    note: 'Attention already existed. What this paper removed was recurrence.',
  },
} as const);

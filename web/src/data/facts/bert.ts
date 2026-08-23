import { defineFacts } from './schema';

/**
 * Numbers read out of "BERT: Pre-training of Deep Bidirectional Transformers
 * for Language Understanding" (arXiv:1810.04805), whose PDF lives in
 * `Research Papers/downloaded/`.
 */

export const bertFacts = defineFacts({
  'bert.base.params': {
    id: 'bert.base.params',
    value: 110,
    unit: 'M',
    paper: '1810.04805',
    locator: 'Model sizes, p.3',
    label: 'BERT-Base total parameters (L=12, H=768, A=12)',
  },
  'bert.large.params': {
    id: 'bert.large.params',
    value: 340,
    unit: 'M',
    paper: '1810.04805',
    locator: 'Model sizes, p.3',
    label: 'BERT-Large total parameters (L=24, H=1024, A=16)',
  },
  'bert.mlm.rate': {
    id: 'bert.mlm.rate',
    value: 15,
    unit: '%',
    paper: '1810.04805',
    locator: 'Section 3.1, Task #1, p.4',
    label: 'Share of token positions chosen at random for masked-LM prediction',
  },
  'bert.mask.prob': {
    id: 'bert.mask.prob',
    value: 80,
    unit: '%',
    paper: '1810.04805',
    locator: 'Section 3.1, Task #1, p.4',
    label: 'Chosen tokens replaced with the [MASK] token',
  },
  'bert.random.prob': {
    id: 'bert.random.prob',
    value: 10,
    unit: '%',
    paper: '1810.04805',
    locator: 'Section 3.1, Task #1, p.4',
    label: 'Chosen tokens replaced with a random token',
  },
  'bert.keep.prob': {
    id: 'bert.keep.prob',
    value: 10,
    unit: '%',
    paper: '1810.04805',
    locator: 'Section 3.1, Task #1, p.4',
    label: 'Chosen tokens left unchanged',
    note: 'The 80/10/10 split keeps the model from over-trusting a visible [MASK] signal.',
  },
  'bert.corpus.books': {
    id: 'bert.corpus.books',
    value: 800,
    unit: 'M words',
    paper: '1810.04805',
    locator: 'Pre-training corpus, p.5',
    label: 'BooksCorpus size used for pre-training',
  },
  'bert.corpus.wiki': {
    id: 'bert.corpus.wiki',
    value: 2500,
    unit: 'M words',
    paper: '1810.04805',
    locator: 'Pre-training corpus, p.5',
    label: 'English Wikipedia size used for pre-training',
    note: 'Lists, headers and titles were stripped.',
  },
  'bert.glue.score': {
    id: 'bert.glue.score',
    value: 80.5,
    paper: '1810.04805',
    locator: 'Section 4.1, p.6',
    label: 'GLUE test score, BERT-Large',
    note: 'OpenAI GPT scored 72.8 on the same leaderboard at the time of writing.',
  },
  'bert.glue.gpt': {
    id: 'bert.glue.gpt',
    value: 72.8,
    paper: '1810.04805',
    locator: 'Section 4.1, p.6',
    label: 'GLUE test score, OpenAI GPT, at the time of writing',
  },
  'bert.squad.f1': {
    id: 'bert.squad.f1',
    value: 93.2,
    paper: '1810.04805',
    locator: 'Table 2, p.7',
    label: 'SQuAD v1.1 test F1, BERT-Large ensemble + TriviaQA',
  },
  'bert.pretrain.steps': {
    id: 'bert.pretrain.steps',
    value: '1,000,000 steps',
    paper: '1810.04805',
    locator: 'Appendix A.1, p.13',
    label: 'Pre-training optimisation steps',
    note: 'Batch of 256 sequences × 512 tokens = 128,000 tokens per batch.',
  },
});

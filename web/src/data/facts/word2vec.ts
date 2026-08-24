import { defineFacts } from './schema';

/** Numbers read out of "Efficient Estimation of Word Representations in Vector Space" (arXiv:1301.3781). */

export const word2vecFacts = defineFacts({
  'w2v.king.queen': {
    id: 'w2v.king.queen',
    value: 'king − man + woman ≈ queen',
    paper: '1301.3781',
    locator: 'Section 2.1, p.2',
    label: 'The vector-arithmetic result that made embeddings famous',
  },
  'w2v.corpus': {
    id: 'w2v.corpus',
    value: '1.6 billion words',
    paper: '1301.3781',
    locator: 'Abstract, p.1',
    label: 'Size of the training corpus',
    note: 'High-quality vectors learned in under a day.',
  },
  'w2v.two.models': {
    id: 'w2v.two.models',
    value: 'CBOW and Skip-gram',
    paper: '1301.3781',
    locator: 'Sections 3.1–3.2, p.4',
    label: 'The two proposed architectures',
    note: 'CBOW predicts the centre word from context; Skip-gram predicts context from the centre word.',
  },
  'w2v.huffman': {
    id: 'w2v.huffman',
    value: 'Huffman binary tree',
    paper: '1301.3781',
    locator: 'Section 2.2, p.3',
    label: 'How hierarchical softmax organises the vocabulary',
    note: 'Frequent words sit near the root, so common words cost few comparisons.',
  },
  'w2v.question.types': {
    id: 'w2v.question.types',
    value: '5 semantic · 9 syntactic',
    paper: '1301.3781',
    locator: 'Table 1, p.6',
    label: 'Categories of analogy questions in the test set',
  },
});

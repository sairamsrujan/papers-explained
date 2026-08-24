import { defineFacts } from './schema';

/** Numbers read out of "Scaling Laws for Neural Language Models" (arXiv:2001.08361). */

export const scalingLawsFacts = defineFacts({
  'scaling.power.law': {
    id: 'scaling.power.law',
    value: 'loss ∝ power law',
    paper: '2001.08361',
    locator: 'Abstract, p.1',
    label: 'Loss scales as a power law in model size, dataset size and training compute',
    note: 'Trends span many orders of magnitude.',
  },
  'scaling.exp.n': {
    id: 'scaling.exp.n',
    value: 'α_N ≈ 0.076',
    paper: '2001.08361',
    locator: 'Equation (1.1), p.4',
    label: 'Exponent of the loss-vs-parameters power law',
  },
  'scaling.exp.d': {
    id: 'scaling.exp.d',
    value: 'α_D ≈ 0.095',
    paper: '2001.08361',
    locator: 'Equation (1.2), p.4',
    label: 'Exponent of the loss-vs-data power law, with early stopping',
  },
  'scaling.tandem': {
    id: 'scaling.tandem',
    value: 'scale N and D together',
    paper: '2001.08361',
    locator: 'Universality of overfitting, p.3',
    label: 'Performance improves predictably only while both grow in tandem',
    note: 'Growing either alone eventually saturates.',
  },
});

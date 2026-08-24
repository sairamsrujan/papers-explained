import { defineFacts } from './schema';

/** Numbers read out of "Generative Adversarial Networks" (arXiv:1406.2661). */

export const ganFacts = defineFacts({
  'gan.d.steps': {
    id: 'gan.d.steps',
    value: 'k steps of D per 1 step of G',
    paper: '1406.2661',
    locator: 'Section 1, p.3',
    label: 'Alternating optimisation schedule',
    note: 'Keeping D near its optimum lets the generator see a useful error signal.',
  },
  'gan.optimum.criterion': {
    id: 'gan.optimum.criterion',
    value: 'C(G) = −log 4',
    paper: '1406.2661',
    locator: 'Proposition 2, p.5',
    label: 'Value of the training criterion at the global optimum',
    note: 'Reached exactly when pg = pdata and the discriminator outputs 1/2 everywhere.',
  },
  'gan.optimum.jsd': {
    id: 'gan.optimum.jsd',
    value: 'C(G) = −log(4) + 2·JSD(pdata ∥ pg)',
    paper: '1406.2661',
    locator: 'Equation (6), p.5',
    label: 'The criterion as Jensen–Shannon divergence plus a constant',
  },
  'gan.mnist.parzen': {
    id: 'gan.mnist.parzen',
    value: '225 ± 2',
    paper: '1406.2661',
    locator: 'Table 1, p.6',
    label: 'Parzen window log-likelihood on MNIST',
  },
  'gan.tfd.parzen': {
    id: 'gan.tfd.parzen',
    value: '2057 ± 26',
    paper: '1406.2661',
    locator: 'Table 1, p.6',
    label: 'Parzen window log-likelihood on the Toronto Face Database',
  },
});

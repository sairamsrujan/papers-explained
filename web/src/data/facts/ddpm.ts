import { defineFacts } from './schema';

/** Numbers read out of "Denoising Diffusion Probabilistic Models" (arXiv:2006.11239). */

export const ddpmFacts = defineFacts({
  'ddpm.steps': {
    id: 'ddpm.steps',
    value: 1000,
    paper: '2006.11239',
    locator: 'Section 4, p.5',
    label: 'Diffusion steps T in every experiment',
    note: 'Chosen without a sweep; set to match the number of evaluations earlier work used (Appendix C, p.14).',
  },
  'ddpm.beta.start': {
    id: 'ddpm.beta.start',
    value: 'β₁ = 10⁻⁴',
    paper: '2006.11239',
    locator: 'Section 4, p.5',
    label: 'First variance in the linear noise schedule',
  },
  'ddpm.beta.end': {
    id: 'ddpm.beta.end',
    value: 'β_T = 0.02',
    paper: '2006.11239',
    locator: 'Section 4, p.5',
    label: 'Final variance in the linear noise schedule',
  },
  'ddpm.is': {
    id: 'ddpm.is',
    value: '9.46 ± 0.11',
    paper: '2006.11239',
    locator: 'Table 1, p.5',
    label: 'Inception score, unconditional CIFAR-10',
    note: 'The fixed-variance baseline scores 7.67 ± 0.13 (Table 2).',
  },
  'ddpm.fid': {
    id: 'ddpm.fid',
    value: 3.17,
    paper: '2006.11239',
    locator: 'Abstract, p.1 · Table 1, p.5',
    label: 'Fréchet Inception Distance, unconditional CIFAR-10',
    note: 'State of the art at publication; baseline parameterisation scores 13.51.',
  },
  'ddpm.attention.res': {
    id: 'ddpm.attention.res',
    value: '16×16',
    paper: '2006.11239',
    locator: 'Section 4, Experiments setup, p.5',
    label: 'Feature-map resolution at which self-attention is applied inside the U-Net',
  },
});

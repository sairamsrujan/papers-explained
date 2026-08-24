import { defineFacts } from './schema';

/**
 * Numbers read out of "Training language models to follow instructions with
 * human feedback" (InstructGPT, arXiv:2203.02155).
 */

export const instructgptFacts = defineFacts({
  'rlhf.small.beats.large': {
    id: 'rlhf.small.beats.large',
    value: '1.3B preferred over 175B',
    paper: '2203.02155',
    locator: 'Abstract, p.1',
    label: 'Labelers preferred InstructGPT-1.3B outputs to GPT-3-175B outputs',
    note: 'Despite having 100× fewer parameters, on the API prompt distribution.',
  },
  'rlhf.three.steps': {
    id: 'rlhf.three.steps',
    value: 'SFT → reward model → PPO',
    paper: '2203.02155',
    locator: 'Figure 2, p.3 · Section 3',
    label: 'The three-step alignment recipe',
  },
  'rlhf.rm.comparisons': {
    id: 'rlhf.rm.comparisons',
    value: '33,207 comparisons',
    paper: '2203.02155',
    locator: 'Appendix, dataset table, p.34',
    label: 'Labelled comparison pairs used to train the reward model',
  },
  'rlhf.ppo.prompts': {
    id: 'rlhf.ppo.prompts',
    value: '31,144 prompts',
    paper: '2203.02155',
    locator: 'Appendix, dataset table, p.34',
    label: 'Prompts in the PPO training split',
  },
});

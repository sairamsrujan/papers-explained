import type { PaperProfile } from '@/components/viz/ProfileScrolly';

/** Interactive profiles for reinforcement learning and the science landmark. */

export const GAMES_PROFILES: PaperProfile[] = [
  {
    slug: 'dqn',
    title: 'Playing Atari with Deep Reinforcement Learning',
    venue: 'Mnih et al. · NIPS Deep Learning Workshop 2013',
    description: 'Raw pixels in, future rewards out — one network, one algorithm, seven games, and the start of deep RL.',
    lede: [
      'Take a convolutional network, feed it game frames, and ask it to predict the future score of each possible move. Trained with Q-learning on raw pixels alone, the same architecture and the same hyperparameters master seven Atari games — beating all prior methods on six, and a human expert on three.',
      'The famous trick is experience replay: learn from random past transitions so correlated gameplay stops destabilising the nonlinear approximator.',
    ],
    stats: [
      { dt: 'Scope', factId: 'dqn.games' },
      { dt: 'Scoreboard', factId: 'dqn.scores' },
      { dt: 'Stabiliser', factId: 'dqn.replay' },
      { dt: 'Input', factId: 'dqn.scores' },
    ],
    chapters: [
      {
        title: 'No features were hand-made',
        body: [
          'Every successful game AI until then ran on engineered features — ball positions, velocities, hand-tuned. DQN’s input is the screen: 84×84 grayscale pixels, four frames of history, nothing else.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: '4 frames', sub: '84×84 pixels' },
            { label: 'conv layers', sub: '32·64·64 filters' },
            { label: 'Q-values per action', sub: '512-unit head' },
          ],
        },
        note: 'Architecture as in Figure 1 of the paper.',
      },
      {
        title: 'Break the correlations',
        body: [
          'Online Q-learning with function approximation diverges: successive frames look alike, so updates chase their own tail. Store a million transitions and train on random samples — the past becomes an i.i.d. curriculum and the same algorithm steadies.',
        ],
        visual: {
          kind: 'loop',
          steps: [
            'play, store (s, a, r, s′) in replay memory',
            'sample a random minibatch',
            'Bellman update toward r + γ·max Q',
            'a frozen target net holds still meanwhile',
          ],
        },
      },
      {
        title: 'Seven games, one setting',
        body: [
          'Beam Rider, Breakout, Enduro, Pong, Q*bert, Seaquest, Space Invaders — no per-game architecture or hyperparameter changes. Six fall to all previous methods; three fall to human experts. Generality was the result, not a claim.',
        ],
        visual: { kind: 'hero', value: '6 / 7 · 3 human', caption: 'beats prior work · beats human experts' },
      },
      {
        title: 'The lineage starts here',
        body: [
          'Everything in the RL thread on this site — DQN’s descendants, PPO’s stability, the AlphaGo family’s search-guided self-play — inherits the premise proved here: high-dimensional control from pixels, end to end, with one algorithm.',
        ],
        visual: { kind: 'hero', value: '2013', caption: 'deep reinforcement learning begins' },
        note: 'Editorial framing; the paper predates the term.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/1312.5602',
    arxivLabel: 'arXiv:1312.5602',
    sources: ['Abstract, p.1', 'Section 2 (Figure 1 context), p.2'],
  },
  {
    slug: 'ppo',
    title: 'Proximal Policy Optimization Algorithms',
    venue: 'Schulman et al. · arXiv 2017',
    description: 'Trust-region benefits without the second-order machinery — clip the objective and the policy stays honest.',
    lede: [
      'Policy gradients are touchy: one oversized update and performance collapses. TRPO fixed it with a trust-region constraint solved by conjugate gradients — correct, but fiddly and expensive. PPO replaces the machinery with a clipped surrogate objective that pessimistically bounds improvement by construction.',
      'Simpler to implement, more general, better sample efficiency — and the default RL algorithm of the alignment era.',
    ],
    stats: [
      { dt: 'The objective', factId: 'ppo.clip' },
      { dt: 'Benchmarks', factId: 'ppo.bench' },
      { dt: 'Versus', factId: 'ppo.why' },
      { dt: 'Used for', factId: 'ppo.why' },
    ],
    chapters: [
      {
        title: 'Steps too big break policies',
        body: [
          'Move the policy far from the data that justified it and the gradient estimates that follow are fiction. TRPO’s answer — maximise improvement subject to a KL leash, solved expensively each step — worked but resisted adoption.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'collect rollouts', sub: 'under current policy' },
            { label: 'big gradient step', sub: 'policy leaves the data' },
            { label: 'collapse', sub: 'estimates no longer valid' },
          ],
        },
      },
      {
        title: 'Clip instead of constrain',
        body: [
          'Take the probability ratio between new and old policy, clip it to a narrow band around one, and optimise the worse of clipped and unclipped. Large beneficial moves pass through; large risky moves are cut off at the knee.',
        ],
        visual: { kind: 'hero', value: 'clip(r, 1−ε, 1+ε)', caption: 'the pessimistic bound — ε around 0.2' },
      },
      {
        title: 'One method, both control regimes',
        body: [
          'Forty-nine Atari games and seven MuJoCo robots, a million timesteps each: PPO beats A2C, A2C with trust regions, and adaptive-KL variants on sample efficiency — first-order all the way down.',
        ],
        visual: { kind: 'hero', value: '49 + 7', caption: 'Atari games and MuJoCo tasks, Section 6' },
      },
      {
        title: 'The alignment workhorse',
        body: [
          'RLHF’s step three — optimise against the learned reward without drifting — is PPO almost everywhere, including InstructGPT and, later, GRPO’s starting point. A methods paper’s highest honour is becoming the step nobody replaces.',
        ],
        visual: { kind: 'hero', value: 'default', caption: 'the RL algorithm behind the assistant era' },
        note: 'Editorial characterisation; the adoption record supports it.',
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/1707.06347',
    arxivLabel: 'arXiv:1707.06347',
    sources: ['Abstract, p.1', 'Section 3, Algorithm 1, p.3', 'Section 6, p.6'],
  },
  {
    slug: 'alphago',
    title: 'Mastering the game of Go with deep neural networks and tree search',
    venue: 'Silver et al. · Nature 529 (2016)',
    description: 'Supervised policy, reinforced policy, value network, Monte-Carlo search — the pipeline that beat a European champion 5–0.',
    lede: [
      'Go’s branching factor humiliated search alone and its evaluation humiliated heuristics. The 2016 answer was a four-stage pipeline: learn expert moves, improve them by self-play reinforcement learning, learn to evaluate positions from those games, then combine everything inside Monte-Carlo tree search.',
      'Against other programs it won 99.8%; against Fan Hui, the European champion, it won 5–0 — the first full-size human professional defeat.',
    ],
    stats: [
      { dt: 'Versus programs', factId: 'alphago.rate' },
      { dt: 'Move prediction', factId: 'alphago.sl' },
      { dt: 'The pipeline', factId: 'alphago.pipeline' },
      { dt: 'Match vs Fan Hui', factId: 'alphago.rate' },
    ],
    chapters: [
      {
        title: 'Stage one: imitate the experts',
        body: [
          'A thirteen-layer policy network trained on thirty million human positions predicts expert moves at 57% — far above the prior 44.4%. Small accuracy gains here translate into large strength gains later, because the search that follows leans on these probabilities everywhere.',
        ],
        visual: {
          kind: 'bars',
          items: [
            { label: 'prior SOTA', display: '44.4%', frac: 0.78 },
            { label: 'SL policy net', display: '57.0%', frac: 1.0, hl: true },
          ],
        },
        note: 'Held-out test accuracy, Methods p.2.',
      },
      {
        title: 'Stage two: improve by playing',
        body: [
          'Initialise a twin network from the supervised weights, then play it against randomly chosen past versions of itself — opponents that improve in lockstep without overfitting to any single style. Policy-gradient ascent on wins and losses hardens the strategy.',
        ],
        visual: {
          kind: 'loop',
          steps: [
            'current policy plays a past self',
            'win or loss becomes the reward',
            'weights ascend toward winners',
            'the pool of opponents strengthens',
          ],
        },
      },
      {
        title: 'Stage three: learn to judge',
        body: [
          'A value network, same shape as the policy, regresses position evaluations from thirty million self-play positions — distilling slow search into a fast judgement. Blending fast rollouts with slow value estimates in the tree beat either alone.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'self-play games', sub: '30M positions' },
            { label: 'value network', sub: 'who is winning?' },
            { label: 'mixed evaluation', sub: 'rollouts + value in MCTS' },
          ],
        },
      },
      {
        title: 'The match and the scale',
        body: [
          'The distributed version searched with 40 threads across 1,202 CPUs and 176 GPUs. What it beat — every program available, then a human professional 5–0 — announced that the remaining barrier in Go was search guided by learning, and learning was now sufficient.',
        ],
        visual: { kind: 'hero', value: '99.8%', caption: 'win rate against other Go programs' },
      },
    ],
    arxivUrl: 'https://www.nature.com/articles/nature16961',
    arxivLabel: 'Nature 529 (2016)',
    sources: ['Abstract, p.1', 'Methods, pp.2–4'],
  },
  {
    slug: 'alphazero',
    title: 'Mastering Chess and Shogi by Self-Play with a General Reinforcement Learning Algorithm',
    venue: 'Silver et al. · arXiv 2017 (Science 2018)',
    description: 'Tabula rasa, three games, twenty-four hours each — generality proved by deleting everything game-specific.',
    lede: [
      'AlphaGo still carried human knowledge in its supervised start and its hand-built features. AlphaZero deletes all of it: one network, one self-play loop, three rulebooks. Within a day it plays chess, shogi and Go beyond the strongest programs alive.',
      'The chess result landed hardest — a game humans believed required centuries of accumulated theory, learned from nothing in hours.',
    ],
    stats: [
      { dt: 'The claim', factId: 'alphazero.day' },
      { dt: 'Training budget', factId: 'alphazero.steps' },
      { dt: 'Knowledge used', factId: 'alphazero.day' },
      { dt: 'Method', factId: 'alphazero.steps' },
    ],
    chapters: [
      {
        title: 'Delete the human parts',
        body: [
          'No expert games, no handcrafted features, no game-specific tuning: the network sees raw boards, the search runs the same 800 simulations per move in every game, and all that differs is the rules — and they are given, not learned.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'rules only', sub: 'no features, no games' },
            { label: 'same loop', sub: '800 sims per move, all games' },
            { label: '700K steps', sub: 'Elo tracked throughout' },
          ],
        },
      },
      {
        title: 'Twenty-four hours each',
        body: [
          'Chess falls first, then shogi, then Go — each within a day of training from randomness to beyond the best existing programs. Stockfish, the chess king of the era, loses a hundred-game match without winning one.',
        ],
        visual: { kind: 'hero', value: '24h × 3', caption: 'to superhuman, three times over' },
      },
      {
        title: 'It rediscovered theory',
        body: [
          'Analysing the learned play shows AlphaZero re-deriving human opening principles — piece activity, king safety, pawn structure — and then, famously, disregarding some of them. The tabula rasa rediscovered centuries, then improved on them.',
        ],
        visual: { kind: 'hero', value: 'theory → beyond', caption: 'the paper’s analysis section, in four words' },
        note: 'Editorial compression of the paper’s opening-analysis discussion.',
      },
      {
        title: 'Generality, demonstrated not argued',
        body: [
          'The contribution is negative space: nothing in the algorithm knows it is playing chess. That is why the result transferred instantly into an argument about intelligence itself — and why this paper is cited far beyond games.',
        ],
        visual: { kind: 'hero', value: '1 algorithm', caption: 'the whole point, stated once' },
      },
    ],
    arxivUrl: 'https://arxiv.org/abs/1712.01815',
    arxivLabel: 'arXiv:1712.01815',
    sources: ['Abstract, p.1', 'Figure 1, p.4'],
  },
  {
    slug: 'alphafold2',
    title: 'Highly accurate protein structure prediction with AlphaFold',
    venue: 'Jumper et al. · Nature 596 (2021)',
    description: 'Median backbone error under an angstrom at CASP14 — the moment a grand-challenge biology problem fell to deep learning.',
    lede: [
      'Predicting a protein’s 3D shape from its amino-acid sequence resisted fifty years of effort. At CASP14, AlphaFold produced structures competitive with experiment in most cases — median backbone deviation 0.96 angstroms — and the structural-biology world reorganised around it within months.',
      'The machinery — Evoformer attention over sequences and pairs, structure module with invariant point attention, recycling — is this site’s only biology entry, and arguably its most consequential outside AI.',
    ],
    stats: [
      { dt: 'CASP14 verdict', factId: 'alphafold.casp' },
      { dt: 'Median backbone error', factId: 'alphafold.rmsd' },
      { dt: 'Core attention', factId: 'alphafold.ipa' },
      { dt: 'Loss', factId: 'alphafold.ipa' },
    ],
    chapters: [
      {
        title: 'The fifty-year problem',
        body: [
          'Sequence determines structure determines function — but the mapping defeated physics-based simulation and fragment assembly alike. CASP blind trials kept score every two years; progress had slowed to a crawl.',
        ],
        visual: { kind: 'hero', value: '50 years', caption: 'of mostly incremental progress before CASP14' },
      },
      {
        title: 'Two tracks, one conversation',
        body: [
          'The Evoformer attends over the multiple-sequence alignment and over residue-pair relations simultaneously, letting evolutionary couplings and geometric hypotheses inform each other block after block — with recycling, running the whole stack several times.',
        ],
        visual: {
          kind: 'pipeline',
          stages: [
            { label: 'MSA track', sub: 'evolutionary relations' },
            { label: 'pair track', sub: 'residue distances' },
            { label: 'recycle ×N', sub: 'refine iteratively' },
          ],
        },
      },
      {
        title: 'Attention that knows 3D',
        body: [
          'Invariant point attention augments queries, keys and values with points in each residue’s local frame — invariant to global rotation and translation by construction — then updates backbone frames equivariantly. Trained end to end against the frame-aligned point error.',
        ],
        visual: { kind: 'hero', value: 'IPA + FAPE', caption: 'equivariant attention, aligned loss — p.5' },
      },
      {
        title: 'Under an angstrom',
        body: [
          'Median 0.96 Å backbone error across CASP14 targets — atomic accuracy for a typical prediction, and side chains largely right too. Databases of 200M+ predicted structures followed; a Nobel Prize followed that.',
        ],
        visual: { kind: 'hero', value: '0.96 Å', caption: 'median backbone RMSD — roughly an atomic bond' },
      },
    ],
    arxivUrl: 'https://www.nature.com/articles/s41586-021-03819-2',
    arxivLabel: 'Nature 596 (2021)',
    sources: ['Abstract, p.1', 'p.2', 'p.5'],
  },
];

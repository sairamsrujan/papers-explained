import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column } from '@/components/Sheet';
import { Fact } from '@/components/Fact';
import { RlhfFigure } from '@/components/viz/RlhfFigure';

export const metadata: Metadata = {
  title: 'InstructGPT — Training with human feedback',
  description:
    'The three-step RLHF recipe — demonstrations, a reward model, PPO — that made a 1.3B model preferred over 175B GPT-3, animated from the source PDF.',
};

export default function InstructgptPage() {
  return (
    <Sheet stamp="arXiv:2203.02155 · instructions with human feedback">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Ouyang, Wu, Jiang et al. · OpenAI · NeurIPS 2022
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          The recipe that turned a language model into an assistant.
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          Raw GPT-3 completes text; it does not follow it. This paper closes the gap in three
          steps: show the model good answers, teach a reward model what humans prefer, then
          optimise against that judge with reinforcement learning. Its headline result settled the
          direction of the field:{' '}
          <Fact id="rlhf.small.beats.large" />.
        </p>
        <p className="mt-4 text-ink-700">Scroll through all three steps and the result.</p>

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y-heavy border-y-rule-heavy py-6 md:grid-cols-4">
          {[
            { dt: 'The three steps', dd: <Fact id="rlhf.three.steps" /> },
            { dt: 'Comparison labels', dd: <Fact id="rlhf.rm.comparisons" /> },
            { dt: 'PPO prompts', dd: <Fact id="rlhf.ppo.prompts" /> },
            { dt: 'Headline result', dd: <Fact id="rlhf.small.beats.large" /> },
          ].map((item) => (
            <div key={item.dt}>
              <dt className="font-mono text-2xs uppercase tracking-label text-ink-500">{item.dt}</dt>
              <dd className="mt-1 text-sm text-ink-900">{item.dd}</dd>
            </div>
          ))}
        </dl>
      </Column>

      <section aria-labelledby="rl-walkthrough" className="mt-14">
        <h2 id="rl-walkthrough" className="sr-only">
          The workflow, chapter by chapter
        </h2>
        <div className="rounded-sm border-hair border-rule-hair bg-paper-100 p-3 md:p-5">
          <RlhfFigure />
        </div>
      </section>

      <div className="mt-16 max-w-measure">
        <p className="footnote-rule text-xs text-ink-500">
          Sources: abstract p.1; the three steps Figure 2 and Section 3; dataset table p.34
          (33,207 RM comparisons · 31,144 PPO prompts). Figure-state 4 draws bar heights
          qualitatively; the paper prints win-rate curves (Figure 1) rather than single bars. The
          checksummed PDF:{' '}
          <Link
            href="https://arxiv.org/abs/2203.02155"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-rule-hair underline-offset-2"
          >
            arXiv:2203.02155 ↗
          </Link>
          .
        </p>
      </div>
    </Sheet>
  );
}

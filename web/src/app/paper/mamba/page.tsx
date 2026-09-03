import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column } from '@/components/Sheet';
import { Fact } from '@/components/Fact';
import { MambaFigure } from '@/components/viz/MambaFigure';

export const metadata: Metadata = {
  title: 'Mamba — Linear-time sequence modeling',
  description:
    'Attention pays quadratically; a state space model with a selection mechanism and a fused scan kernel matches Transformers twice its size — animated from the source PDF.',
};

export default function MambaPage() {
  return (
    <Sheet stamp="arXiv:2312.00752 · Mamba">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Albert Gu &amp; Tri Dao · CMU &amp; Princeton · COLM 2024
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          The Transformer&rsquo;s first real challenger in seven years.
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          Every sequence model since 2017 has been a Transformer variant. Mamba is not: it evolves
          a fixed-size state through time, paying only linear cost — and wins language modelling
          back for recurrence with one idea: let the input decide what the state remembers. The
          result: <Fact id="mamba.matches.twice" />, at <Fact id="mamba.throughput" />.
        </p>
        <p className="mt-4 text-ink-700">
          Scroll through: attention&rsquo;s bill, the state space funnel, the selection mechanism,
          the hardware-aware scan, and the scoreboard.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y-heavy border-y-rule-heavy py-6 md:grid-cols-4">
          {[
            { dt: 'Quality', dd: <Fact id="mamba.matches.twice" /> },
            { dt: 'Inference throughput', dd: <Fact id="mamba.throughput" /> },
            { dt: 'Scan kernel speedup', dd: <Fact id="mamba.scan.speedup" /> },
            { dt: 'The mechanism', dd: <Fact id="mamba.selection" /> },
          ].map((item) => (
            <div key={item.dt}>
              <dt className="font-mono text-2xs uppercase tracking-label text-ink-500">{item.dt}</dt>
              <dd className="mt-1 text-sm text-ink-900">{item.dd}</dd>
            </div>
          ))}
        </dl>
      </Column>

      <section aria-labelledby="mb-walkthrough" className="mt-16">
        <h2 id="mb-walkthrough" className="sr-only">
          The architecture and workflow, chapter by chapter
        </h2>
        <div className="rounded-sm border-hair border-rule-hair bg-paper-100 p-3 md:p-5">
          <MambaFigure />
        </div>
      </section>

      <div className="mt-16 max-w-measure">
        <p className="footnote-rule text-xs text-ink-500">
          Sources: abstract p.1 (quality claim · linear time · hardware-aware algorithm); selection
          mechanism Sections 3.1–3.2; kernel throughput p.15, Figure 8 discussion. Figure-state 1
          reproduces attention&rsquo;s causal mask shape schematically; all quantities shown are
          printed in the paper. The checksummed PDF:{' '}
          <Link
            href="https://arxiv.org/abs/2312.00752"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-rule-hair underline-offset-2"
          >
            arXiv:2312.00752 ↗
          </Link>
          .
        </p>
      </div>
    </Sheet>
  );
}

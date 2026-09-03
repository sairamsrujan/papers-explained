import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column } from '@/components/Sheet';
import { Fact } from '@/components/Fact';
import { MoeFigure } from '@/components/viz/MoeFigure';

export const metadata: Metadata = {
  title: 'Mixture-of-Experts — Conditional computation',
  description:
    'A learned gate routes each example to a few experts among thousands — 1000× the capacity at nearly the same compute, animated from the source PDF.',
};

export default function MoePage() {
  return (
    <Sheet stamp="arXiv:1701.06538 · sparsely-gated MoE">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Shazeer, Mirhoseini, Maziarz et al. · Google Brain · ICLR 2017
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          Billions of parameters, and only two of them wake up per token.
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          Dense networks bill every parameter on every example. This paper inserted a learned
          switchboard between network layers: a gate scores hundreds to thousands of expert blocks
          and sends each input to just a couple of them. The result —{' '}
          <Fact id="moe.capacity" /> capacity with minor efficiency losses — is the exact trick
          behind Mixtral, DeepSeek-V3 and gpt-oss today.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y-heavy border-y-rule-heavy py-6 md:grid-cols-4">
          {[
            { dt: 'Largest layer', dd: <Fact id="moe.params" /> },
            { dt: 'Routing', dd: <Fact id="moe.gating" /> },
            { dt: 'Headline claim', dd: <Fact id="moe.capacity" /> },
            { dt: 'Benchmark gain', dd: <Fact id="moe.perplexity" /> },
          ].map((item) => (
            <div key={item.dt}>
              <dt className="font-mono text-2xs uppercase tracking-label text-ink-500">{item.dt}</dt>
              <dd className="mt-1 text-sm text-ink-900">{item.dd}</dd>
            </div>
          ))}
        </dl>
      </Column>

      <section aria-labelledby="me-walkthrough" className="mt-16">
        <h2 id="me-walkthrough" className="sr-only">
          The architecture and workflow, chapter by chapter
        </h2>
        <div className="rounded-sm border-hair border-rule-hair bg-paper-100 p-3 md:p-5">
          <MoeFigure />
        </div>
      </section>

      <div className="mt-16 max-w-measure">
        <p className="footnote-rule text-xs text-ink-500">
          Sources: abstract p.1; noisy top-K gating Section 2.1 with Eq. (2), p.4; Billion Word
          results p.6 (24% lower perplexity at ≈8M ops/timestep budgets). The checksummed PDF:{' '}
          <Link
            href="https://arxiv.org/abs/1701.06538"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-rule-hair underline-offset-2"
          >
            arXiv:1701.06538 ↗
          </Link>
          .
        </p>
      </div>
    </Sheet>
  );
}

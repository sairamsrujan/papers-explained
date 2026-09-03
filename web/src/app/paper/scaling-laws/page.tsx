import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column } from '@/components/Sheet';
import { Fact } from '@/components/Fact';
import { ScalingLawsFigure } from '@/components/viz/ScalingLawsFigure';

export const metadata: Metadata = {
  title: 'Scaling Laws — Performance as arithmetic',
  description:
    'Loss falls as a power law in parameters, data and compute — the curves that turned "how big?" into a calculation, animated from the source PDF.',
};

export default function ScalingLawsPage() {
  return (
    <Sheet stamp="arXiv:2001.08361 · scaling laws">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Kaplan, McCandlish, Henighan et al. · OpenAI · 2020
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          Before you train, you can predict how it will go.
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          Train hundreds of language models across every scale reachable, plot loss against
          parameters, data and compute on log-log axes — and chaos resolves into straight lines.{' '}
          <Fact id="scaling.power.law" />, with exponents like <Fact id="scaling.exp.n" /> for
          size. This paper is why frontier labs speak about scaling as engineering rather than
          gambling.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y-heavy border-y-rule-heavy py-6 md:grid-cols-4">
          {[
            { dt: 'The law', dd: <Fact id="scaling.power.law" /> },
            { dt: 'Parameters exponent', dd: <Fact id="scaling.exp.n" /> },
            { dt: 'Data exponent', dd: <Fact id="scaling.exp.d" /> },
            { dt: 'The caveat', dd: <Fact id="scaling.tandem" /> },
          ].map((item) => (
            <div key={item.dt}>
              <dt className="font-mono text-2xs uppercase tracking-label text-ink-500">{item.dt}</dt>
              <dd className="mt-1 text-sm text-ink-900">{item.dd}</dd>
            </div>
          ))}
        </dl>
      </Column>

      <section aria-labelledby="sl-walkthrough" className="mt-16">
        <h2 id="sl-walkthrough" className="sr-only">
          The findings, chapter by chapter
        </h2>
        <div className="rounded-sm border-hair border-rule-hair bg-paper-100 p-3 md:p-5">
          <ScalingLawsFigure />
        </div>
      </section>

      <div className="mt-16 max-w-measure">
        <p className="footnote-rule text-xs text-ink-500">
          Sources: abstract p.1; power-law fits Eqs. (1.1)–(1.2), p.4; universality of overfitting,
          p.3; sample efficiency of larger models, Section 5. Figure states plot schematic lines
          whose shapes follow the paper&rsquo;s figures; fitted constants shown are the printed
          ones. The checksummed PDF:{' '}
          <Link
            href="https://arxiv.org/abs/2001.08361"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-rule-hair underline-offset-2"
          >
            arXiv:2001.08361 ↗
          </Link>
          .
        </p>
      </div>
    </Sheet>
  );
}

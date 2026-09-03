import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column } from '@/components/Sheet';
import { Fact } from '@/components/Fact';
import { ClipFigure } from '@/components/viz/ClipFigure';

export const metadata: Metadata = {
  title: 'CLIP — Learning from natural language supervision',
  description:
    'Four hundred million image–text pairs, one contrastive matrix, and zero-shot classification by captioning — animated from the source PDF.',
};

export default function ClipPage() {
  return (
    <Sheet stamp="arXiv:2103.00020 · CLIP">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Radford, Kim, Hallacy et al. · OpenAI · ICML 2021
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          Teach vision the way the web already talks about it.
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          CLIP learns images from their captions —{' '}
          <Fact id="clip.pairs" /> of them — by one contrastive trick: given a grid of images and
          captions, put every image nearest its own text. No labels, no fixed classes. The payoff
          is classification by writing: to recognise a new category you simply describe it.
        </p>
        <p className="mt-4 text-ink-700">
          Scroll through: two encoders, the matrix, what scale replaced, zero-shot transfer, and
          where prompt engineering began.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y-heavy border-y-rule-heavy py-6 md:grid-cols-4">
          {[
            { dt: 'Pre-training pairs', dd: <Fact id="clip.pairs" /> },
            { dt: 'Zero-shot ImageNet', dd: <Fact id="clip.resnet50.match" /> },
            { dt: 'Labels never touched', dd: <Fact id="clip.imagenet.train" /> },
            { dt: 'Benchmark breadth', dd: <><Fact id="clip.datasets" /> datasets</> },
          ].map((item) => (
            <div key={item.dt}>
              <dt className="font-mono text-2xs uppercase tracking-label text-ink-500">{item.dt}</dt>
              <dd className="mt-1 text-sm text-ink-900">{item.dd}</dd>
            </div>
          ))}
        </dl>
      </Column>

      <section aria-labelledby="cp-walkthrough" className="mt-16">
        <h2 id="cp-walkthrough" className="sr-only">
          The architecture and workflow, chapter by chapter
        </h2>
        <div className="rounded-sm border-hair border-rule-hair bg-paper-100 p-3 md:p-5">
          <ClipFigure />
        </div>
      </section>

      <div className="mt-16 max-w-measure">
        <p className="footnote-rule text-xs text-ink-500">
          Sources: abstract p.1 (400M pairs · ResNet-50 match · 1.28M examples); contrastive task
          Figure 1, p.2; prompt engineering Figure 4, p.7; benchmark suite Figure 5, p.8. The
          checksummed PDF:{' '}
          <Link
            href="https://arxiv.org/abs/2103.00020"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-rule-hair underline-offset-2"
          >
            arXiv:2103.00020 ↗
          </Link>
          .
        </p>
      </div>
    </Sheet>
  );
}

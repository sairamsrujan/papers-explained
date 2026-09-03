import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column } from '@/components/Sheet';
import { Fact } from '@/components/Fact';
import { Equation } from '@/components/Equation';
import { ResNetFigure } from '@/components/viz/ResNetFigure';

export const metadata: Metadata = {
  title: 'ResNet — Deep Residual Learning',
  description:
    'The degradation problem, the identity shortcut, and the paper that made hundred-layer networks trainable — animated from the source PDF.',
};

export default function ResNetPage() {
  return (
    <Sheet stamp="arXiv:1512.03385 · deep residual learning">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          He, Zhang, Ren &amp; Sun · Microsoft Research · CVPR 2016
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          Deeper networks were failing to train. The fix was a wire.
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          In 2015 the field&rsquo;s strongest belief — depth helps — had quietly broken. Plain
          networks past about twenty layers trained to <em>worse</em> error than shallow ones. This
          paper diagnosed that failure and removed it with an identity shortcut: let each stack of
          layers learn only what it wants to <em>add</em> to its input.
        </p>
        <p className="mt-4 text-ink-700">
          Scroll, and the figure walks through it in order: the problem, the fix, the measured
          crossover, how it scaled to{' '}
          <Fact id="resnet.depth.max" />, the end-to-end workflow, and what it won. Every number is
          read from the PDF on disk.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y-heavy border-y-rule-heavy py-6 md:grid-cols-4">
          {[
            {
              dt: 'Top-5 error, ensemble',
              dd: (
                <>
                  <Fact id="resnet.top5.ensemble" /> — ILSVRC 2015 winner
                </>
              ),
            },
            {
              dt: 'Deepest net trained',
              dd: (
                <>
                  <Fact id="resnet.depth.max" /> layers
                </>
              ),
            },
            {
              dt: 'vs. VGG depth',
              dd: <Fact id="resnet.vgg.ratio" />,
            },
            {
              dt: 'Single 152-layer model',
              dd: (
                <>
                  <Fact id="resnet.single152.top5" /> top-5
                </>
              ),
            },
          ].map((item) => (
            <div key={item.dt}>
              <dt className="font-mono text-2xs uppercase tracking-label text-ink-500">{item.dt}</dt>
              <dd className="mt-1 text-sm text-ink-900">{item.dd}</dd>
            </div>
          ))}
        </dl>
      </Column>

      <section aria-labelledby="rn-walkthrough" className="mt-16">
        <h2 id="rn-walkthrough" className="sr-only">
          The architecture and workflow, chapter by chapter
        </h2>
        <div className="rounded-sm border-hair border-rule-hair bg-paper-100 p-3 md:p-5">
          <ResNetFigure />
        </div>
      </section>

      <div className="mt-16 max-w-measure">
        <Equation
          tex="y = \mathcal{F}(x,\,\{W_i\}) + x"
          number="(1)"
          label="A residual block: y equals the learned residual F of x plus x itself. Equation 1 of the paper."
        />
        <p className="text-sm text-ink-500">
          Equation (1), Section 3.1 — if the learned layers contribute nothing, F(x) → 0 and the
          block reduces to identity.
        </p>

        <p className="footnote-rule mt-10 text-xs text-ink-500">
          Sources: abstract p.1; Table 2, p.5 (top-1 errors); Table 4, p.6; Table 6, p.7; training
          setup Section 3.4, p.4 (<Fact id="resnet.sgd.batch" showUnit={false} /> per batch).
          Figure-state 1 reproduces the shape of the paper&rsquo;s Figure 1 qualitatively, since the
          printed curves carry no axis values; every other state plots printed numbers. The
          checksummed PDF:{' '}
          <Link
            href="https://arxiv.org/abs/1512.03385"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-rule-hair underline-offset-2"
          >
            arXiv:1512.03385 ↗
          </Link>
          .
        </p>
      </div>
    </Sheet>
  );
}

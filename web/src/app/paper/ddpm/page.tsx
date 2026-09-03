import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column } from '@/components/Sheet';
import { Fact } from '@/components/Fact';
import { Equation } from '@/components/Equation';
import { DdpmFigure } from '@/components/viz/DdpmFigure';

export const metadata: Metadata = {
  title: 'DDPM — Denoising Diffusion Probabilistic Models',
  description:
    'Destroy an image a thousand tiny nudges at a time, then learn to walk back — the diffusion chain, ε-prediction and the U-Net, animated from the source PDF.',
};

export default function DdpmPage() {
  return (
    <Sheet stamp="arXiv:2006.11239 · denoising diffusion">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Ho, Jain &amp; Abbeel · OpenAI · NeurIPS 2020
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          To create, first learn to un-destroy.
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          Diffusion models corrupt images with{' '}
          <Fact id="ddpm.steps" showUnit={false} /> ever-so-slightly larger nudges of Gaussian
          noise until nothing but static remains — then train a network to undo one nudge at a
          time. Generation becomes walking that chain backwards from pure noise. The forward path
          is fixed mathematics; everything interesting is learned on the way home.
        </p>
        <p className="mt-4 text-ink-700">
          Scroll through: the forward chain, the reverse chain, why predicting the noise beat
          predicting the mean, the U-Net that does the work, and the two loops side by side.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y-heavy border-y-rule-heavy py-6 md:grid-cols-4">
          {[
            {
              dt: 'Diffusion steps',
              dd: (
                <>
                  <Fact id="ddpm.steps" showUnit={false} /> (T)
                </>
              ),
            },
            {
              dt: 'Noise schedule',
              dd: (
                <>
                  <Fact id="ddpm.beta.start" /> → <Fact id="ddpm.beta.end" />
                </>
              ),
            },
            {
              dt: 'Inception score',
              dd: (
                <>
                  <Fact id="ddpm.is" />
                </>
              ),
            },
            {
              dt: 'FID, CIFAR-10',
              dd: (
                <>
                  <Fact id="ddpm.fid" />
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

      <section aria-labelledby="df-walkthrough" className="mt-16">
        <h2 id="df-walkthrough" className="sr-only">
          The architecture and workflow, chapter by chapter
        </h2>
        <div className="rounded-sm border-hair border-rule-hair bg-paper-100 p-3 md:p-5">
          <DdpmFigure />
        </div>
      </section>

      <div className="mt-16 max-w-measure">
        <Equation
          tex="L_{\text{simple}} = \mathbb{E}_{t,\,x_0,\,\epsilon}\Big[\big\|\,\epsilon - \epsilon_\theta\!\left(\sqrt{\bar\alpha_t}\,x_0 + \sqrt{1-\bar\alpha_t}\,\epsilon,\; t\right)\big\|^2\Big]"
          number="(—)"
          label="The simplified objective: predict the noise that was added. Equation 14 of the paper, unweighted."
        />
        <p className="text-sm text-ink-500">
          Equation (14), Section 3.4 — connected by the paper to denoising score matching.
        </p>

        <p className="footnote-rule mt-10 text-xs text-ink-500">
          Sources: forward process Eq. (2), p.2; parameterisation Eqs. (11)–(12), p.4; T and the
          linear β schedule Section 4, p.5; U-Net and self-attention placement Section 4, p.5;
          results Tables 1–2, p.5; schedule provenance Appendix C, p.14. The checksummed PDF:{' '}
          <Link
            href="https://arxiv.org/abs/2006.11239"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-rule-hair underline-offset-2"
          >
            arXiv:2006.11239 ↗
          </Link>
          .
        </p>
      </div>
    </Sheet>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column } from '@/components/Sheet';
import { Fact } from '@/components/Fact';
import { Equation } from '@/components/Equation';
import { GanFigure } from '@/components/viz/GanFigure';

export const metadata: Metadata = {
  title: 'GANs — Generative Adversarial Networks',
  description:
    'The forger-and-detective game that made generation trainable — the minimax objective, the equilibrium theory, and the loop, animated from the source PDF.',
};

export default function GanPage() {
  return (
    <Sheet stamp="arXiv:1406.2661 · generative adversarial nets">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Goodfellow, Pouget-Abadie, Mirza, Xu, Warde-Farley, Ozair, Courville &amp; Bengio · NeurIPS 2014
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          Generation as a contest: one network forges, one polices.
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          Before this paper, generative models needed explicit likelihoods, Markov chains, or
          approximate inference. GANs replaced all of it with a two-player game: a generator
          produces counterfeits from noise, a discriminator learns to catch them, and each
          improvement in one becomes training signal for the other.
        </p>
        <p className="mt-4 text-ink-700">
          Scroll through the setup, the adversarial loop, where theory says the game ends, the
          exact training round, and what was measured.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y-heavy border-y-rule-heavy py-6 md:grid-cols-4">
          {[
            {
              dt: 'Objective',
              dd: <>minimax — one equation, two players</>,
            },
            {
              dt: 'Optimum criterion',
              dd: (
                <>
                  <Fact id="gan.optimum.criterion" />
                </>
              ),
            },
            {
              dt: 'MNIST Parzen LL',
              dd: (
                <>
                  <Fact id="gan.mnist.parzen" />
                </>
              ),
            },
            {
              dt: 'TFD Parzen LL',
              dd: (
                <>
                  <Fact id="gan.tfd.parzen" />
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

      <section aria-labelledby="gn-walkthrough" className="mt-14">
        <h2 id="gn-walkthrough" className="sr-only">
          The architecture and workflow, chapter by chapter
        </h2>
        <div className="rounded-sm border-hair border-rule-hair bg-paper-100 p-3 md:p-5">
          <GanFigure />
        </div>
      </section>

      <div className="mt-16 max-w-measure">
        <Equation
          tex="\min_G \max_D \, V(D,G) = \mathbb{E}_{x\sim p_{\text{data}}}[\log D(x)] + \mathbb{E}_{z\sim p_z}[\log(1 - D(G(z)))]"
          number="(1)"
          label="The adversarial objective: the discriminator maximises its log-likelihood on real and fake alike; the generator minimises the second term."
        />
        <p className="text-sm text-ink-500">Equation (1), Section 3.</p>

        <p className="footnote-rule mt-10 text-xs text-ink-500">
          Sources: alternating schedule Section 1, p.3; Propositions 1–2 and Eq. (6), p.5; Table 1,
          p.6 (<Fact id="gan.d.steps" />). The checksummed PDF:{' '}
          <Link
            href="https://arxiv.org/abs/1406.2661"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-rule-hair underline-offset-2"
          >
            arXiv:1406.2661 ↗
          </Link>
          .
        </p>
      </div>
    </Sheet>
  );
}

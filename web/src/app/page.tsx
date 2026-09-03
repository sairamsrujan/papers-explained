import type { Metadata } from 'next';
import Link from 'next/link';
import { ThreadRiver } from '@/components/viz/ThreadRiver';
import { MarginStamp } from '@/components/MarginStamp';
import { allFacts } from '@/data/facts';
import papers from '@/data/generated/papers.json';

export const metadata: Metadata = {
  title: 'Papers, Explained',
  description:
    'Fifty-five landmark AI papers, every one on disk, explained from zero background with figures rebuilt from the papers’ own data.',
};

export default function HomePage() {
  const factCount = allFacts().length;

  return (
    <div className="mx-auto flex w-full max-w-page gap-0 px-gutter pb-24 pt-10 md:px-8">
      <aside className="sticky top-8 hidden h-96 w-rail shrink-0 items-start justify-center pt-2 lg:flex">
        <MarginStamp>papers · explained · from the source</MarginStamp>
      </aside>

      <main id="main" className="min-w-0 flex-1">
        <header className="max-w-measure">
          <p className="font-mono text-2xs uppercase tracking-label text-chalk-500">
            Fifty-five papers · zero background assumed
          </p>
          <h1 className="mt-4 font-display text-4xl text-chalk-000">
            Read the paper, not the summary of the summary.
          </h1>
          <p className="mt-6 text-lg text-chalk-300">
            Fourteen papers explained in depth with scroll-driven walkthroughs, forty more with
            interactive profiles — every number read from the checksummed PDF on disk. In two
            cases the numbers were decoded from the vector data of the published figure itself,
            because they were never printed anywhere. Each quantity carries the page it came from.
          </p>
          <p className="mt-4 text-chalk-300">
            Alongside them, a map of the open-weight models you can download today and the ideas
            they are assembled from — most now read from their own technical reports, downloaded
            and kept in the repository. The few too new to have published one are marked as such
            on their cards. The two tiers of sourcing are never blended.
          </p>
          <p className="mt-4 text-chalk-300">
            Where a paper contradicts itself, both figures are shown. Where trackers contradict each
            other, the disagreement is shown. Where a widely-repeated story contradicts the paper,
            the paper wins.
          </p>
        </header>

        <section aria-labelledby="river" className="mt-16">
          <h2 id="river" className="font-display text-2xl text-chalk-000">
            Fifty-five papers, one river
          </h2>
          <p className="mt-3 max-w-measure text-chalk-300">
            Time flows left to right through five subject streams — one dot per paper, wider water
            where a year ran deep. Select any dot to read what the paper is remembered for.
          </p>
          <div className="mt-6 border-t-heavy border-t-rule-ondark pt-6">
            <ThreadRiver />
          </div>
        </section>

        <section className="mt-20 max-w-measure border-t-heavy border-t-rule-ondark pt-8">
          <h2 className="font-display text-2xl text-chalk-000">Start here</h2>
          <p className="mt-4 text-chalk-300">
            The papers build on each other, so the order matters more than it looks.
          </p>
          <ol className="mt-6 flex flex-col gap-5">
            {[
              {
                href: '/viz/attention-beams/',
                title: 'Watch one word get resolved',
                why: 'No background needed at all. One sentence, one word, and the model deciding what it refers to — the gentlest possible way in.',
              },
              {
                href: '/paper/sequence-to-sequence/',
                title: 'Sequence to Sequence, 2014',
                why: 'First, because the Transformer was a reaction to it. You need to see the machinery that got deleted before the deletion means anything.',
              },
              {
                href: '/paper/attention-is-all-you-need/',
                title: 'Attention Is All You Need, 2017',
                why: 'The one everything else descends from. Makes far more sense once you have read what came before it.',
              },
              {
                href: '/models/',
                title: 'The models you can download',
                why: 'Where those ideas ended up: which of today’s open-weight models use which of them, and what it costs to run each.',
              },
              {
                href: '/citations/',
                title: 'Who cites whom',
                why: 'The receipts. Every connection above, shown as the reference numbers printed in the papers themselves.',
              },
            ].map((step, i) => (
              <li key={step.href} className="grid grid-cols-step gap-x-3 sm:grid-cols-step-wide sm:gap-x-5">
                <span aria-hidden="true" className="pt-1 font-mono text-sm tabular-nums text-chalk-500">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <Link
                    href={step.href}
                    className="font-display text-lg text-chalk-000 underline decoration-rule-ondark underline-offset-4 hover:decoration-chalk-300"
                  >
                    <span className="sr-only">Step {i + 1}. </span>
                    {step.title}
                  </Link>
                  <p className="mt-1 text-sm text-chalk-300">{step.why}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-20 max-w-measure border-t-heavy border-t-rule-ondark pt-8">
          <h2 className="font-display text-2xl text-chalk-000">How to check any of this</h2>
          <p className="mt-4 text-chalk-300">
            {factCount} quantities appear across the explainer and profile pages, and each one resolves
            through a registry entry naming its paper and its location in it — a table, a section, a
            caption. A test fails the build if any number lacks that citation.
          </p>
          <p className="mt-4 text-chalk-300">
            {papers.papers.length + 4} papers sit in the repository, four supplied and{' '}
            {papers.papers.length} downloaded from arXiv or their publishers&rsquo; archives, each
            with a checksum. Where a model is too new to have a report, its card says so rather
            than borrowing the authority of the ones that do.
          </p>
          <p className="mt-4">
            <Link
              href="/provenance/"
              className="font-mono text-sm text-chalk-000 underline decoration-rule-ondark underline-offset-4 hover:decoration-chalk-300"
            >
              Every number, with its source →
            </Link>
          </p>
        </section>

        <section className="mt-20 max-w-measure">
          <h2 className="font-display text-2xl text-chalk-000">Behind the figures</h2>
          <ul className="mt-5 flex flex-col gap-4 text-chalk-300">
            <li>
              <Link
                href="/library/"
                className="font-mono text-sm text-chalk-000 underline decoration-rule-ondark underline-offset-4 hover:decoration-chalk-300"
              >
                The Library →
              </Link>{' '}
              All {papers.papers.length + 4} papers on disk, drawn as spines in publication order,
              filterable by thread.
            </li>
            <li>
              <Link
                href="/paper/resnet/"
                className="font-mono text-sm text-chalk-000 underline decoration-rule-ondark underline-offset-4 hover:decoration-chalk-300"
              >
                ResNet →
              </Link>{' '}
              ·{' '}
              <Link
                href="/paper/bert/"
                className="font-mono text-sm text-chalk-000 underline decoration-rule-ondark underline-offset-4 hover:decoration-chalk-300"
              >
                BERT →
              </Link>{' '}
              ·{' '}
              <Link
                href="/paper/gan/"
                className="font-mono text-sm text-chalk-000 underline decoration-rule-ondark underline-offset-4 hover:decoration-chalk-300"
              >
                GAN →
              </Link>{' '}
              ·{' '}
              <Link
                href="/paper/ddpm/"
                className="font-mono text-sm text-chalk-000 underline decoration-rule-ondark underline-offset-4 hover:decoration-chalk-300"
              >
                Diffusion →
              </Link>{' '}
              ·{' '}
              <Link
                href="/paper/alphago-zero/"
                className="font-mono text-sm text-chalk-000 underline decoration-rule-ondark underline-offset-4 hover:decoration-chalk-300"
              >
                AlphaGo Zero →
              </Link>{' '}
              Scroll-driven architecture walkthroughs, animated from the papers&rsquo; own tables.
            </li>
            <li>
              <Link
                href="/viz/attention-beams/"
                className="font-mono text-sm text-chalk-000 underline decoration-rule-ondark underline-offset-4 hover:decoration-chalk-300"
              >
                Attention beams →
              </Link>{' '}
              How the attention weights were recovered from a figure that prints no numbers.
            </li>
            <li>
              <Link
                href="/styleguide/"
                className="font-mono text-sm text-chalk-000 underline decoration-rule-ondark underline-offset-4 hover:decoration-chalk-300"
              >
                Design tokens →
              </Link>{' '}
              The type, colour and rule system these pages are built from.
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}

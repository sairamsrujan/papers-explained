import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column } from '@/components/Sheet';
import { Fact } from '@/components/Fact';
import { AgzFigure } from '@/components/viz/AgzFigure';

export const metadata: Metadata = {
  title: 'AlphaGo Zero — Mastering Go without human knowledge',
  description:
    'Tabula rasa to superhuman in forty days: the self-play loop, the two-headed residual network, and the results — animated from the Nature paper.',
};

export default function AlphagoZeroPage() {
  return (
    <Sheet stamp="Silver et al. · Nature 550 (2017) · AlphaGo Zero">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Silver, Schrittwieser, Simonyan et al. · DeepMind · Nature 550, 354–359
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          It learned the oldest game on Earth by playing only against itself.
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          Every earlier Go program inherited centuries of human play. AlphaGo Zero began with
          nothing but the rules and its own random moves — then beat the machine that defeated
          Lee Sedol <Fact id="agz.beats.lee" />, after roughly <Fact id="agz.days.three" /> of
          training. The engine is a loop: search makes better decisions than the network, so
          search&rsquo;s decisions become the network&rsquo;s next lesson.
        </p>
        <p className="mt-4 text-ink-700">
          Scroll through: the blank board, the loop that replaced a teacher, the two-headed
          network, what hardware it needed, and the timeline.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y-heavy border-y-rule-heavy py-6 md:grid-cols-4">
          {[
            {
              dt: 'vs AlphaGo Lee',
              dd: (
                <>
                  <Fact id="agz.beats.lee" />
                </>
              ),
            },
            {
              dt: '40-day run',
              dd: (
                <>
                  <Fact id="agz.games.forty" />
                </>
              ),
            },
            {
              dt: 'Final Elo',
              dd: (
                <>
                  <Fact id="agz.elo" />
                </>
              ),
            },
            {
              dt: 'Inference hardware',
              dd: (
                <>
                  <Fact id="agz.tpus" />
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

      <section aria-labelledby="az-walkthrough" className="mt-16">
        <h2 id="az-walkthrough" className="sr-only">
          The architecture and workflow, chapter by chapter
        </h2>
        <div className="rounded-sm border-hair border-rule-hair bg-paper-100 p-3 md:p-5">
          <AgzFigure />
        </div>
      </section>

      <div className="mt-16 max-w-measure">
        <p className="footnote-rule text-xs text-ink-500">
          Sources: match result Abstract p.1 and p.8; three-day run p.6; loss function Methods,
          p.6; 40-day run statistics p.10; Elo ratings Figure 6b, p.12; hardware Methods, p.12.
          The authors&rsquo; copy of this Nature paper is on disk via{' '}
          <Link
            href="https://discovery.ucl.ac.uk/id/eprint/10045895/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-rule-hair underline-offset-2"
          >
            UCL Discovery ↗
          </Link>{' '}
          — checksum recorded on the provenance page.
        </p>
      </div>
    </Sheet>
  );
}

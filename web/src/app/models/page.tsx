import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column, Section } from '@/components/Sheet';
import { Plate } from '@/components/viz/Plate';
import { ModelLandscape } from '@/components/viz/ModelLandscape';
import { HardwareEstimator } from '@/components/viz/HardwareEstimator';
import { Term } from '@/components/Term';
import { MODELS, primaryCount } from '@/data/models';
import { TECHNIQUES, arxivUrl } from '@/data/techniques';

export const metadata: Metadata = {
  title: 'Open-Weight Models',
  description:
    'The models you can actually download and run, what each is built from, and how they relate to one another.',
};

export default function ModelsPage() {
  const moe = MODELS.filter((m) => m.architecture === 'moe').length;

  return (
    <Sheet stamp="open-weight landscape · august 2026">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          {MODELS.length} releases · {TECHNIQUES.length} shared techniques
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          The models you can actually download
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          A handful of labs now publish weights you can run yourself. They look like competitors,
          and they are — but architecturally they are close cousins, because they are all assembled
          from the same short list of published ideas.
        </p>
        <p className="mt-4 text-ink-700">
          That is the useful way to read this page. Not as a leaderboard, which goes stale in weeks,
          but as a map of which ideas each family picked up.
        </p>
      </Column>

      <div className="mt-8 max-w-measure border-hair border-rule-heavy bg-paper-100 p-5">
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Where these numbers come from
        </p>
        <p className="mt-3 text-ink-700">
          {primaryCount} of these {MODELS.length} models now have their technical report in this
          repository, and their figures were read out of it — same standard as the four explainer
          papers. The rest are the very newest releases, which have published no report yet; those
          are compiled from vendor announcements and release trackers gathered in August 2026 and
          are marked <em>secondary</em> on their cards.
        </p>
        <p className="mt-3 text-ink-700">
          Downloading the papers also corrected things. Trackers put GLM at 744–753B total; the
          GLM-4.5 paper states 355B with 32B activated. Where sources still contradict each other,
          the card says so instead of quietly picking a number.
        </p>
        <p className="footnote-rule text-xs text-ink-500">
          Every source is listed on the{' '}
          <Link
            href="/provenance/"
            className="underline decoration-rule-heavy underline-offset-2"
          >
            provenance page
          </Link>
          .
        </p>
      </div>

      <Plate
        label="The landscape."
        caption={
          <>
            Every family, with the techniques it is built from. Tap a technique to see which models
            share it — that shared idea is the actual relationship between them.
          </>
        }
        source={
          <>
            Specifications gathered August 2026. Sourcing tier is marked on each card individually.
          </>
        }
      >
        <ModelLandscape />
      </Plate>

      <Plate
        label="Can you actually run it?"
        caption={
          <>
            What it takes to hold each model in memory. Change the precision and watch the range —
            the same list contains something that fits on a gaming GPU and something that needs a
            cluster.
          </>
        }
        source={
          <>
            Arithmetic, not a benchmark: total parameters × bytes per parameter, plus a flat
            overhead allowance. The formula is shown alongside it.
          </>
        }
      >
        <HardwareEstimator />
      </Plate>

      <Section title="What they nearly all have in common">
        <Column>
          <p className="text-ink-700">
            {moe} of these {MODELS.length} releases are{' '}
            <Term id="moe">mixture-of-experts</Term> models. That is the single biggest shift in
            how open-weight models are built: total parameter counts have run past a trillion while
            the number actually used per word stayed in the tens of billions.
          </p>
          <p className="mt-4 text-ink-700">
            It is why a 2.8-trillion-parameter model can be served at all. You pay for the size of
            the part you wake up, not the size of the whole thing. The idea is not new — the paper
            it comes from was published in 2017, the same year as the Transformer, and the
            Transformer paper cites it directly as reference [32].
          </p>
          <p className="mt-4 text-ink-700">
            The rest of the shared list is about memory rather than size.{' '}
            <Term id="gqa">Grouped-query attention</Term> and multi-head latent attention both exist
            to shrink what the model must hold in memory while it generates, which is the real
            constraint behind long context windows.
          </p>
        </Column>
      </Section>

      <Section title="The ideas, and where each was published">
        <Column>
          <p className="text-ink-700">
            Unlike the model specifications above, these are stable. Benchmark numbers churn
            monthly; the paper that introduced rotary position embeddings will be at the same
            address in ten years.
          </p>
        </Column>

        <div className="mt-6 overflow-x-auto">
          <table className="booktabs">
            <caption className="sr-only">
              Techniques used across open-weight models, with the paper that introduced each
            </caption>
            <thead>
              <tr>
                <th scope="col">Technique</th>
                <th scope="col">What it is for</th>
                <th scope="col">Paper</th>
              </tr>
            </thead>
            <tbody>
              {TECHNIQUES.map((t) => (
                <tr key={t.id}>
                  <td className="whitespace-nowrap font-medium">{t.short}</td>
                  <td>{t.plain}</td>
                  <td className="whitespace-nowrap">
                    <a
                      href={arxivUrl(t.paper.arxivId)}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="font-mono text-xs underline decoration-rule-heavy underline-offset-2"
                    >
                      arXiv:{t.paper.arxivId}
                    </a>
                    <span className="block text-xs text-ink-500">{t.paper.year}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="footnote-rule max-w-measure text-xs text-ink-500">
            These are primary references — each is the paper that introduced the technique, cited by
            its permanent arXiv identifier. Two of them, the Transformer and the Kimi K3 report, are
            PDFs in this repository and are decoded directly.
          </p>
        </div>
      </Section>

      <Section title="Open weight is not the same as open source">
        <Column>
          <p className="text-ink-700">
            Almost every model here publishes weights and nothing else. You can download and run it;
            you cannot see what it was trained on or reproduce it. That is &ldquo;open
            weight&rdquo;.
          </p>
          <p className="mt-4 text-ink-700">
            One family on this page is different. Olmo publishes its training data and code as well,
            which means it can be rebuilt from scratch rather than only executed. It is much smaller
            than the frontier models here, and that trade is the point — it is the only one where
            you can actually inspect what went in.
          </p>
          <p className="mt-4 text-ink-700">
            Licences vary more than the marketing suggests too. Most of these are MIT or Apache 2.0,
            which are genuinely permissive. Llama ships under a custom community licence with usage
            thresholds, which is a different thing wearing similar language.
          </p>
        </Column>
      </Section>
    </Sheet>
  );
}

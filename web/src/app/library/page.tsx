import type { Metadata } from 'next';
import { Sheet, Column } from '@/components/Sheet';
import { LibraryExplorer } from '@/components/viz/LibraryExplorer';
import { SHELF, SHELF_YEARS, THREAD_LABEL, THREAD_WHY, THREADS } from '@/data/library';

export const metadata: Metadata = {
  title: 'The Library',
  description:
    'Fifty-five papers on disk — the fifty-one fetched ones checksummed, drawn as spines in publication order, filterable by the threads they belong to.',
};

export default function LibraryPage() {
  const first = SHELF_YEARS[0]!;
  const last = SHELF_YEARS[SHELF_YEARS.length - 1]!;
  const pagesTotal = SHELF.reduce((sum, p) => sum + (p.pages ?? 0), 0);
  const usedThreads = THREADS.filter((t) => SHELF.some((p) => p.threads.includes(t)));

  return (
    <Sheet stamp={`the library · ${SHELF.length} papers · ${first}–${last}`}>
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          {SHELF.length} papers · {last - first + 1} years · {pagesTotal.toLocaleString('en-US')}{' '}
          pages on disk
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          The whole shelf, standing in the order it was written.
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          Every PDF in this repository — the four the project shipped with and every one downloaded
          since — drawn as a spine on a wall. What a paper is remembered for sits one tap away,
          along with its checksum and its source.
        </p>
        <p className="mt-4 text-ink-700">
          Filter by thread to watch one line of the story run forward: attention in 2014 becomes
          the Transformer in 2017 becomes the open-weight giants of 2026. The one-sentence
          summaries are editorial; the page counts behind them are measured, and every
          fetched PDF carries its recorded checksum.
        </p>
      </Column>

      <div className="mt-10">
        <LibraryExplorer />
      </div>

      <section aria-labelledby="threads-key" className="mt-16">
        <h2 id="threads-key" className="border-t-hair border-t-rule-hair pt-5 font-display text-2xl text-ink-900">
          The threads
        </h2>
        <dl className="mt-5 grid gap-x-8 gap-y-4 md:grid-cols-2">
          {usedThreads.map((t) => (
            <div key={t}>
              <dt className="font-mono text-2xs uppercase tracking-label text-ink-900">
                {THREAD_LABEL[t]}
              </dt>
              <dd className="mt-1 max-w-measure text-sm text-ink-700">{THREAD_WHY[t]}</dd>
            </div>
          ))}
        </dl>
      </section>
    </Sheet>
  );
}

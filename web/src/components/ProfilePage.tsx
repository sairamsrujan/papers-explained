import Link from 'next/link';
import { Sheet, Column } from '@/components/Sheet';
import { Fact } from '@/components/Fact';
import { ProfileScrolly, type PaperProfile } from '@/components/viz/ProfileScrolly';

/**
 * One rendering path for every profiled paper.
 *
 * The deep walkthroughs earned bespoke figures; the remaining forty papers get
 * the same page grammar — venue stamp, lede, cited stat strip, scroll-driven
 * chapters, sourcing footnote — with figures declared as data. Same ceremony,
 * compressed: no paper enters the map without measured numbers attached.
 */
export function ProfilePage({ profile }: { profile: PaperProfile }) {
  return (
    <Sheet stamp={profile.arxivLabel}>
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">{profile.venue}</p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">{profile.title}</h1>
        {profile.lede.map((para, i) => (
          <p key={i} className={i === 0 ? 'mt-5 text-lg text-ink-700' : 'mt-4 text-ink-700'}>
            {para}
          </p>
        ))}

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y-heavy border-y-rule-heavy py-6 md:grid-cols-4">
          {profile.stats.map((item) => (
            <div key={item.dt}>
              <dt className="font-mono text-2xs uppercase tracking-label text-ink-500">{item.dt}</dt>
              <dd className="mt-1 text-sm text-ink-900">
                <Fact id={item.factId} />
              </dd>
            </div>
          ))}
        </dl>
      </Column>

      <section aria-label="The paper, chapter by chapter" className="mt-14">
        <div className="rounded-sm border-hair border-rule-hair bg-paper-100 p-3 md:p-5">
          <ProfileScrolly chapters={profile.chapters} />
        </div>
      </section>

      <div className="mt-16 max-w-measure">
        <p className="footnote-rule text-xs text-ink-500">
          Sources: {profile.sources.join(' · ')} The checksummed PDF:{' '}
          <Link
            href={profile.arxivUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-rule-hair underline-offset-2"
          >
            {profile.arxivLabel} ↗
          </Link>
          .
        </p>
      </div>
    </Sheet>
  );
}

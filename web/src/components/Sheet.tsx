import { MarginStamp } from './MarginStamp';

/**
 * The light table.
 *
 * The deep blue-slate ground is the instrument housing; the paper surface is the
 * specimen sitting on it. Prose inside a Sheet holds a ~68ch measure; figure
 * plates are allowed to break out of that column to the full sheet width.
 *
 * The left rail carries the arXiv stamp on wide viewports and collapses on
 * narrow ones, where the stamp would eat the measure.
 */
export function Sheet({
  stamp,
  children,
}: {
  stamp: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-page gap-0 px-gutter pb-24 pt-6 md:px-8">
      <aside className="sticky top-8 hidden h-96 w-rail shrink-0 items-start justify-center pt-2 lg:flex">
        <MarginStamp>{stamp}</MarginStamp>
      </aside>
      <main
        id="main"
        className="min-w-0 flex-1 bg-paper-000 px-gutter py-12 shadow-sm md:px-12 lg:px-16"
      >
        {children}
      </main>
    </div>
  );
}

/** Prose column — the ~68ch measure the body face is set for. */
export function Column({ children }: { children: React.ReactNode }) {
  return <div className="max-w-measure">{children}</div>;
}

/**
 * A section heading.
 *
 * Deliberately unnumbered. An earlier version prefixed each one with `Section 1`, `Section 2`
 * and claimed the numbers matched the paper's own — they did not. They were this
 * site's own narrative order wearing a symbol borrowed from academic citation,
 * which is decoration pretending to be structure. A marker that encodes nothing
 * true is worse than no marker.
 *
 * Where a real section of a real paper is meant, it is written out in full
 * ("Section 3.2.2, p.5") in the citation, where it can actually be followed.
 *
 * The anchor id comes from the title, so headings remain linkable.
 */
export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const id = slugify(title);
  return (
    <section aria-labelledby={id} className="mt-16 first:mt-0">
      <h2
        id={id}
        className="border-t-hair border-t-rule-hair pt-5 font-display text-2xl text-ink-900"
      >
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'section'
  );
}

'use client';

import { useId } from 'react';
import { stateFor, useChapters } from './Scrolly';
import type { FactId } from '@/data/facts';

/**
 * The profile engine.
 *
 * Forty remaining papers cannot each get a bespoke figure — but every one of
 * them deserves more than a row in a table. So the interactive vocabulary this
 * site invented for the deep walkthroughs is compressed into four portable
 * visual kinds: bars, pipelines, loops and hero numbers. Each profile is pure
 * data (see `src/data/profiles/`); this component renders it with the same
 * scroll-driven staging, the same sticky figure, the same reserved hue.
 *
 * Bars use inline widths from `frac`, never fabricated scales: the axis is the
 * printed values themselves, shown on every bar — and repeated in a
 * screen-reader table twin, because bar lengths are not text.
 *
 * The figure column is static on phones (it would otherwise pin itself over
 * the prose it illustrates) and sticky from `md:` up, where the two columns
 * sit side by side.
 */

export type ProfileVisual =
  | { kind: 'bars'; items: { label: string; display: string; frac: number; hl?: boolean }[] }
  | { kind: 'pipeline'; stages: { label: string; sub?: string }[] }
  | { kind: 'loop'; steps: string[] }
  | { kind: 'hero'; value: string; caption: string };

export interface ProfileChapter {
  title: string;
  body: string[];
  visual?: ProfileVisual;
  note?: string;
}

export interface PaperProfile {
  slug: string;
  title: string;
  venue: string;
  description: string;
  lede: string[];
  stats: { dt: string; factId: FactId }[];
  chapters: ProfileChapter[];
  arxivUrl: string;
  arxivLabel: string;
  sources: string[];
}

function Visual({ visual, caption }: { visual: ProfileVisual; caption: string }) {
  switch (visual.kind) {
    case 'bars':
      return (
        <div className="flex flex-col gap-4 py-2">
          {visual.items.map((item) => (
            <div key={item.label}>
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-sm text-ink-900">{item.label}</p>
                <p className="shrink-0 font-mono text-sm text-ink-900">{item.display}</p>
              </div>
              <div className="mt-1.5 h-5 w-full rounded-sm border-hair border-rule-hair bg-paper-200">
                <div
                  className="h-full rounded-sm transition-all duration-slower ease-standard"
                  style={{
                    width: `${Math.max(0, Math.min(1, item.frac)) * 100}%`,
                    backgroundColor: item.hl ? 'var(--beam-strong)' : 'var(--bar-plain, #5c6672)',
                  }}
                />
              </div>
            </div>
          ))}
          {/* Table twin: the values above are lengths, not text. */}
          <table className="sr-only">
            <caption>{caption} — values</caption>
            <tbody>
              {visual.items.map((item) => (
                <tr key={item.label}>
                  <th scope="row">{item.label}</th>
                  <td>{item.display}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'pipeline':
      return (
        <div className="flex flex-wrap items-stretch gap-2 py-2" role="list" aria-label="Process stages">
          {visual.stages.map((stage, i) => (
            <div key={stage.label} className="flex min-w-0 flex-1 items-stretch gap-2" role="listitem">
              {i > 0 ? (
                <span aria-hidden="true" className="self-center font-mono text-sm text-ink-500">
                  →
                </span>
              ) : null}
              <div className="flex-1 rounded-sm border-hair border-rule-heavy bg-paper-000 p-2.5">
                <p className="font-mono text-xs text-ink-900">{stage.label}</p>
                {stage.sub ? <p className="mt-1 font-mono text-2xs text-ink-500">{stage.sub}</p> : null}
              </div>
            </div>
          ))}
        </div>
      );
    case 'loop':
      return (
        <ol className="flex flex-col gap-0 py-2">
          {visual.steps.map((step, i) => (
            <li key={step} className="relative flex gap-3 pb-5 last:pb-0">
              <span aria-hidden="true" className="flex flex-col items-center">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-hair border-rule-heavy bg-paper-000 font-mono text-xs text-ink-900">
                  {i + 1}
                </span>
                {i < visual.steps.length - 1 ? (
                  <span className="mt-1 w-px flex-1 bg-rule-hair" aria-hidden="true" />
                ) : null}
              </span>
              <p className="pt-0.5 text-sm text-ink-900">{step}</p>
            </li>
          ))}
        </ol>
      );
    case 'hero':
      return (
        <div className="py-6 text-center">
          <p className="font-mono text-4xl text-ink-900">{visual.value}</p>
          <p className="mt-3 font-mono text-xs text-ink-500">{visual.caption}</p>
        </div>
      );
  }
}

export function ProfileScrolly({ chapters }: { chapters: ProfileChapter[] }) {
  const { ref, active } = useChapters(chapters.length);
  const headingPrefix = useId();
  const current = chapters[active];

  return (
    <div ref={ref} data-active-step={active} className="beam-scope grid gap-6 md:grid-cols-scrolly">
      <div className="self-start md:sticky md:top-10">
        <div
          className="rounded-sm border-hair border-rule-hair bg-paper-000 px-4 py-3"
          role="group"
          aria-label={
            current
              ? `Figure ${active + 1} of ${chapters.length}: ${current.title}`
              : `Figure 1 of ${chapters.length}`
          }
        >
          {/*
            All visuals stay mounted in one grid cell so the plate keeps the
            tallest chapter's height instead of jumping as you scroll; only the
            active one is drawn and exposed, the rest are hidden outright.
          */}
          <div className="grid">
            {chapters.map((chapter, i) =>
              chapter.visual ? (
                <div
                  key={i}
                  className={`col-start-1 row-start-1 ${stateFor(active, i)}`}
                  aria-hidden={active === i ? undefined : true}
                >
                  <Visual visual={chapter.visual} caption={chapter.title} />
                </div>
              ) : null,
            )}
          </div>
          {chapters.every((c) => !c.visual) ? null : (
            <p className="border-t-hair border-t-rule-faint pt-2 font-mono text-2xs text-ink-500">
              figure {active + 1} of {chapters.length}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col">
        {chapters.map((chapter, i) => (
          <section
            key={i}
            data-chapter={i}
            aria-labelledby={`${headingPrefix}-chapter-${i}`}
            className="border-t-hair border-t-rule-hair py-10 first:border-t-0 first:pt-0"
          >
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              Chapter {i + 1} of {chapters.length}
            </p>
            <h2
              id={`${headingPrefix}-chapter-${i}`}
              className="mt-3 font-display text-xl text-ink-900"
            >
              {chapter.title}
            </h2>
            {chapter.body.map((para, j) => (
              <p key={j} className="mt-3 text-ink-700">
                {para}
              </p>
            ))}
            {chapter.note ? <p className="mt-3 text-sm text-ink-500">{chapter.note}</p> : null}
          </section>
        ))}
      </div>
    </div>
  );
}

'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { SHELF, THREADS, THREAD_LABEL, type ShelfEntry } from '@/data/library';

/**
 * The shelf wall.
 *
 * Fifty-five papers drawn as book spines standing in publication order. A
 * spine's height is the page count of the actual PDF on disk, log-scaled so a
 * 6-page paper stays visible beside a 92-page one. The wall is a real
 * instrument, not decoration: every height traces to a measured file, and the
 * selected spine's details sit directly beneath it.
 *
 * The reserved hue appears here only as selection ink — attention, in this
 * system's one saturated colour.
 */

const MIN_PAGES = Math.min(...SHELF.map((p) => p.pages ?? 8));
const MAX_PAGES = Math.max(...SHELF.map((p) => p.pages ?? 8));
const MIN_H = 56;
const MAX_H = 224;

function spineHeight(pages: number | null): number {
  const p = pages ?? 16;
  const t =
    (Math.log(p) - Math.log(MIN_PAGES)) / (Math.log(MAX_PAGES) - Math.log(MIN_PAGES));
  return Math.round(MIN_H + t * (MAX_H - MIN_H));
}

/** Papers grouped by year, years ascending — the wall's columns. */
const COLUMNS: { year: number; papers: ShelfEntry[] }[] = (() => {
  const byYear = new Map<number, ShelfEntry[]>();
  for (const p of SHELF) byYear.set(p.year, [...(byYear.get(p.year) ?? []), p]);
  return [...byYear.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([year, papers]) => ({ year, papers }));
})();

export function LibraryExplorer() {
  const reduceMotion = useReducedMotion() ?? false;
  const [selectedKey, setSelectedKey] = useState<string>('transformer');
  const [thread, setThread] = useState<string>('all');

  const selected = SHELF.find((p) => p.key === selectedKey) ?? SHELF[0]!;

  const matchesThread = useMemo(() => {
    if (thread === 'all') return () => true;
    return (p: ShelfEntry) => p.threads.includes(thread as never);
  }, [thread]);

  const threadCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of SHELF) for (const t of p.threads) counts.set(t, (counts.get(t) ?? 0) + 1);
    return counts;
  }, []);

  const ledgerRows = SHELF.filter(matchesThread);

  return (
    <div className="beam-scope">
      {/* Thread filters */}
      <div role="group" aria-label="Filter the shelf by thread" className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={thread === 'all'}
          onClick={() => setThread('all')}
          className={`rounded-sm border px-2 py-1 font-mono text-2xs uppercase tracking-label transition-colors duration-fast ${
            thread === 'all'
              ? 'border-transparent bg-ink-900 text-paper-000'
              : 'border-rule-hair bg-transparent text-ink-500 hover:text-ink-900'
          }`}
        >
          All · {SHELF.length}
        </button>
        {THREADS.map((t) => {
          const active = thread === t;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={active}
              onClick={() => setThread(active ? 'all' : t)}
              className={`rounded-sm border px-2 py-1 font-mono text-2xs uppercase tracking-label transition-colors duration-fast ${
                active
                  ? 'border-transparent bg-ink-900 text-paper-000'
                  : 'border-rule-hair bg-transparent text-ink-500 hover:text-ink-900'
              }`}
            >
              {THREAD_LABEL[t]} · {threadCounts.get(t) ?? 0}
            </button>
          );
        })}
      </div>

      {/* The wall. Plain buttons in a group, not a fake listbox: every spine
          is reachable by Tab and operates with Enter, exactly like the filter
          chips above. Dimmed spines stay selectable — filtering narrows the
          ledger, it never locks a paper away. */}
      <div className="mt-6 overflow-x-auto border-t-heavy border-t-rule-heavy pt-6">
        <div className="flex min-w-max items-end gap-x-3 px-gutter pb-1 md:px-8" role="group" aria-label="Papers by year, drawn as spines; height is page count">
          {COLUMNS.map(({ year, papers }) => (
            <div key={year} className="flex flex-col items-center gap-1">
              <div className="flex items-end gap-x-0.5">
                {papers.map((p, i) => {
                  const isSelected = p.key === selected.key;
                  const dimmed = !matchesThread(p);
                  return (
                    <motion.button
                      key={p.key}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`${p.title}, ${p.year}, ${p.pages} pages${dimmed ? ' (outside the current thread filter)' : ''}`}
                      title={p.key}
                      onClick={() => setSelectedKey(p.key)}
                      initial={reduceMotion ? false : { scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{
                        delay: reduceMotion ? 0 : Math.min(i * 0.02, 0.2),
                        duration: 0.35,
                        ease: [0.2, 0, 0, 1],
                      }}
                      style={{ height: spineHeight(p.pages), transformOrigin: 'bottom', ...(isSelected ? { backgroundColor: 'var(--beam-strong)', borderColor: 'var(--beam-strong)' } : {}) }}
                      className={`spine-hit relative w-3 rounded-t-sm border transition-opacity duration-fast ${
                        isSelected ? 'border-transparent' : 'border-rule-faint bg-paper-200 hover:bg-paper-100'
                      } ${dimmed ? 'opacity-25' : 'opacity-100'}`}
                    />
                  );
                })}
              </div>
              <span className={`font-mono text-2xs tabular-nums ${papers.some(matchesThread) ? 'text-ink-500' : 'text-ink-500 opacity-70'}`}>
                {year}
              </span>
            </div>
          ))}
        </div>
      </div>
      <p className="footnote-rule max-w-measure text-xs text-ink-500">
        Spine height is the page count of the PDF on disk, log-scaled. Select a spine — or tap any
        row below — to read what the paper is remembered for.
      </p>

      {/* Selected paper */}
      <div aria-live="polite" className="mt-6 border-hair border-rule-hair bg-paper-100 p-5 md:p-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selected.key}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              {selected.year} · {selected.venue}
              {selected.sourceLabel ? ` · ${selected.sourceLabel}` : ''}
            </p>
            <h3 className="mt-2 max-w-measure font-display text-xl text-ink-900">{selected.title}</h3>
            <p className="mt-1 font-mono text-xs text-ink-500">{selected.authors}</p>
            <p className="mt-4 max-w-measure text-base text-ink-700">{selected.why}</p>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-2 font-mono text-xs text-ink-500">
              {selected.pages !== null ? <span>{selected.pages} pages</span> : null}
              {selected.sha256 ? <span title="SHA-256 of the PDF on disk">sha256:{selected.sha256.slice(0, 12)}</span> : null}
              {selected.url ? (
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-rule-hair underline-offset-2 hover:text-ink-900"
                >
                  Read at source ↗
                </a>
              ) : (
                <span>no public copy — supplied with the project</span>
              )}
              {selected.href ? (
                <a href={selected.href} className="underline decoration-rule-heavy underline-offset-2 hover:text-ink-900">
                  Explained on this site →
                </a>
              ) : null}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* The ledger — same data, as a table, for readers and screen readers alike */}
      <h3 className="mt-16 border-t-hair border-t-rule-hair pt-5 font-display text-xl text-ink-900">
        The ledger
      </h3>
      <p className="mt-2 max-w-measure text-ink-700">
        Every paper on disk, in order, filtered to{' '}
        {thread === 'all' ? 'every thread' : THREAD_LABEL[thread as keyof typeof THREAD_LABEL]}.
      </p>
      <div className="mt-5 overflow-x-auto">
        <table className="booktabs">
          <caption className="sr-only">All papers in the library, chronologically</caption>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Paper</th>
              <th scope="col">Remembered for</th>
              <th scope="col">Source</th>
            </tr>
          </thead>
          <tbody>
            {ledgerRows.map((p) => (
              <tr key={p.key}>
                <td className="num align-top whitespace-nowrap">{p.year}</td>
                <td className="align-top">
                  <span className="font-medium text-ink-900">{p.title}</span>
                  <span className="block text-xs text-ink-500">
                    {p.authors} · {p.venue}
                  </span>
                  <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedKey(p.key)}
                      aria-pressed={p.key === selected.key}
                      className="underline decoration-rule-hair underline-offset-2 hover:text-ink-900"
                    >
                      Show on the shelf ↑
                    </button>
                    {p.href ? (
                      <a
                        href={p.href}
                        className="underline decoration-rule-heavy underline-offset-2 hover:text-ink-900"
                      >
                        Explained here →
                      </a>
                    ) : null}
                  </span>
                </td>
                <td className="max-w-measure align-top text-sm text-ink-700">{p.why}</td>
                <td className="align-top whitespace-nowrap">
                  {p.url ? (
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={p.sha256 ? `SHA-256 ${p.sha256}` : undefined}
                      className="font-mono text-xs underline decoration-rule-hair underline-offset-2 hover:text-ink-900"
                    >
                      {p.sourceLabel} ↗
                    </a>
                  ) : (
                    <span className="font-mono text-xs text-ink-500">supplied</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {ledgerRows.length === 0 ? (
          <p className="py-6 font-mono text-sm text-ink-500">No papers carry this thread.</p>
        ) : null}
      </div>
    </div>
  );
}

'use client';

import { useId, useMemo, useState } from 'react';
import { MODELS, modelsUsing, type Model } from '@/data/models';
import { TECHNIQUES, arxivUrl, getTechnique } from '@/data/techniques';

/**
 * The open-weight landscape, models first.
 *
 * Filtering by technique is the interaction that answers "what is the relation
 * between these models" — pick grouped-query attention and the families that
 * adopted it light up together. The relationship is the shared idea, not a line
 * drawn between logos.
 *
 * Secondary-sourced figures are marked on every card. The one primary-sourced
 * model is marked too, so a reader can see which is which at a glance rather
 * than having to trust the page uniformly.
 */

export function ModelLandscape() {
  const groupId = useId();
  const [filter, setFilter] = useState<string | null>(null);

  const shown = useMemo(() => (filter ? modelsUsing(filter) : [...MODELS]), [filter]);
  const activeTechnique = filter ? getTechnique(filter) : null;

  return (
    <div className="beam-scope flex flex-col">
      <div className="flex flex-col gap-3 border-b-hair border-b-rule-hair px-gutter py-4 md:px-8">
        <p id={groupId} className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Filter by shared technique
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby={groupId}>
          <button
            type="button"
            onClick={() => setFilter(null)}
            aria-pressed={filter === null}
            className={`border-hair px-3 py-1.5 font-mono text-xs transition-colors duration-fast ease-standard ${
              filter === null
                ? 'border-rule-heavy bg-ink-900 text-paper-000'
                : 'border-rule-hair bg-paper-000 text-ink-700 hover:bg-paper-100'
            }`}
          >
            All {MODELS.length}
          </button>
          {TECHNIQUES.map((t) => {
            const count = modelsUsing(t.id).length;
            if (count === 0) return null;
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(active ? null : t.id)}
                aria-pressed={active}
                className={`border-hair px-3 py-1.5 font-mono text-xs transition-colors duration-fast ease-standard ${
                  active
                    ? 'border-rule-heavy bg-ink-900 text-paper-000'
                    : 'border-rule-hair bg-paper-000 text-ink-700 hover:bg-paper-100'
                }`}
              >
                {t.short}{' '}
                <span className={active ? 'text-paper-000' : 'text-ink-500'}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p role="status" className="sr-only">
        {filter
          ? `Showing ${shown.length} of ${MODELS.length} models using ${activeTechnique?.name ?? filter}.`
          : `Showing all ${MODELS.length} models.`}
      </p>

      {activeTechnique ? (
        <div className="border-b-hair border-b-rule-hair bg-paper-100 px-gutter py-5 md:px-8">
          <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
            {activeTechnique.name}
          </p>
          <p className="mt-2 max-w-measure text-ink-900">{activeTechnique.plain}</p>
          <p className="mt-2 max-w-measure text-sm italic text-ink-700">
            {activeTechnique.analogy}
          </p>
          <p className="mt-3 font-mono text-xs text-ink-500">
            {activeTechnique.paper.title} ({activeTechnique.paper.year}) ·{' '}
            <a
              href={arxivUrl(activeTechnique.paper.arxivId)}
              className="underline decoration-rule-heavy underline-offset-2 hover:text-ink-900"
              rel="noopener noreferrer"
              target="_blank"
            >
              arXiv:{activeTechnique.paper.arxivId}
            </a>
            {activeTechnique.paper.localPdf ? ' · PDF in this repository' : null}
          </p>
        </div>
      ) : null}

      <ul className="grid gap-4 px-gutter py-6 md:grid-cols-2 md:px-8">
        {shown.map((model) => (
          <ModelCard key={model.id} model={model} highlight={filter} />
        ))}
      </ul>

      <div className="border-t-hair border-t-rule-hair bg-paper-100 px-gutter py-6 md:px-8">
        <p className="footnote-rule max-w-measure text-xs text-ink-500">
          Specifications gathered August 2026. Only the Kimi K3 row is decoded from a technical
          report held in this repository; every other row comes from vendor announcements and
          community release trackers, which is why each card names its source. Where trackers
          disagree, the disagreement is shown rather than resolved. &ldquo;Open weight&rdquo; means
          the weights can be downloaded — it does not mean the training data and code were
          published, which only Olmo does.
        </p>
      </div>
    </div>
  );
}

function ModelCard({ model, highlight }: { model: Model; highlight: string | null }) {
  const specs: [string, string | null][] = [
    ['total', model.totalParams],
    ['active', model.activeParams],
    ['context', model.context],
  ];

  return (
    <li className="flex flex-col border-hair border-rule-hair bg-paper-000 p-5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-2xs uppercase tracking-label text-ink-500">
          {model.lab}
        </span>
        <span className="font-mono text-2xs uppercase tracking-label text-ink-500">
          {model.released}
        </span>
      </div>

      <h3 className="mt-1 font-display text-xl text-ink-900">{model.release}</h3>

      <dl className="mt-3 grid grid-cols-3 gap-2">
        {specs.map(([label, value]) => (
          <div key={label}>
            <dt className="font-mono text-2xs uppercase tracking-label text-ink-500">{label}</dt>
            <dd
              className={`font-mono text-sm tabular-nums ${
                value ? 'text-ink-900' : 'text-ink-500'
              }`}
            >
              {value ?? 'not stated'}
            </dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 font-mono text-xs text-ink-700">
        {model.license}
        {model.fullyOpen ? (
          <span className="ml-2 border-hair border-rule-heavy px-1.5 py-0.5 text-2xs uppercase tracking-label">
            data + code too
          </span>
        ) : null}
      </p>

      {model.note ? <p className="mt-3 text-sm text-ink-700">{model.note}</p> : null}

      {model.disputed ? (
        <p className="mt-3 border-l-heavy border-l-rule-heavy pl-3 text-sm text-ink-700">
          <span className="font-medium text-ink-900">Sources disagree.</span> {model.disputed}
        </p>
      ) : null}

      <ul className="mt-4 flex flex-wrap gap-1.5">
        {model.uses.map((id) => {
          const t = getTechnique(id);
          if (!t) return null;
          const lit = highlight === id;
          return (
            <li
              key={id}
              className={`border-hair px-2 py-0.5 font-mono text-2xs ${
                lit
                  ? 'border-rule-heavy bg-signal-500 text-paper-000'
                  : 'border-rule-hair text-ink-500'
              }`}
            >
              {t.short}
            </li>
          );
        })}
      </ul>

      <p className="footnote-rule mt-auto text-xs text-ink-500">
        <span
          className={`mr-2 font-mono text-2xs uppercase tracking-label ${
            model.tier === 'primary' ? 'text-ink-900' : 'text-ink-500'
          }`}
        >
          {model.tier === 'primary' ? 'primary source' : 'secondary source'}
        </span>
        {model.sourceUrl ? (
          <a
            href={model.sourceUrl}
            rel="noopener noreferrer"
            target="_blank"
            className="underline decoration-rule-hair underline-offset-2 hover:text-ink-900"
          >
            {model.source}
          </a>
        ) : (
          model.source
        )}
      </p>
    </li>
  );
}

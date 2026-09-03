'use client';

import { useId, useMemo, useState } from 'react';
import { MODELS } from '@/data/models';
import {
  HARDWARE,
  OVERHEAD,
  PRECISIONS,
  bytesPerParam,
  formatGB,
  totalGB,
  unitsNeeded,
  verdict,
  weightsGB,
  type Precision,
} from '@/lib/memory';

/**
 * "You can download it" is not the same as "you can run it".
 *
 * Sorted by memory required, which puts the largest models at the top and makes
 * the range immediately visible: the same page lists something that fits on a
 * gaming GPU and something that needs a cluster.
 *
 * The bar is scaled against the largest model rather than against a card's
 * capacity, because the story here is the spread between models.
 */

const RUNNABLE = MODELS.filter((m) => m.paramsB !== null);

export function HardwareEstimator() {
  const groupId = useId();
  const [precision, setPrecision] = useState<Precision>('int4');

  const rows = useMemo(
    () =>
      RUNNABLE.map((m) => ({
        model: m,
        gb: totalGB(m.paramsB!, precision),
        weights: weightsGB(m.paramsB!, precision),
      })).sort((a, b) => b.gb - a.gb),
    [precision],
  );

  const max = rows[0]?.gb ?? 1;
  const card = HARDWARE.find((h) => h.name === 'H100 80GB')!;

  return (
    <div className="beam-scope flex flex-col">
      <div className="flex flex-col gap-3 border-b-hair border-b-rule-hair px-gutter py-4 md:px-8">
        <p id={groupId} className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Precision
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby={groupId}>
          {PRECISIONS.map((p) => {
            const active = p.id === precision;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPrecision(p.id)}
                aria-pressed={active}
                className={`border-hair px-3 py-1.5 font-mono text-xs transition-colors duration-fast ease-standard ${
                  active
                    ? 'border-rule-heavy bg-ink-900 text-paper-000'
                    : 'border-rule-hair bg-paper-000 text-ink-700 hover:bg-paper-100'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <p className="max-w-measure text-sm text-ink-700">
          {PRECISIONS.find((p) => p.id === precision)!.note}
        </p>
      </div>

      <div className="px-gutter py-6 md:px-8">
        <ul className="flex flex-col gap-4">
          {rows.map(({ model, gb }) => {
            const gpus = unitsNeeded(gb, card);
            return (
              <li key={model.id} className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="text-sm font-medium text-ink-900">{model.release}</span>
                  <span className="font-mono text-xs tabular-nums text-ink-700">
                    {formatGB(gb)}
                    <span className="text-ink-500">
                      {' '}
                      · {gpus === 1 ? '1 H100' : `${gpus} × H100`}
                    </span>
                  </span>
                </div>
                <div className="h-2.5 w-full bg-paper-200">
                  <div
                    className={`h-2.5 ${gb <= 80 ? 'bg-ink-500' : 'bg-signal-500'}`}
                    style={{ width: `${Math.max(1, (gb / max) * 100)}%` }}
                  />
                </div>
                <p className="font-mono text-2xs text-ink-500">
                  {model.totalParams} total
                  {model.architecture === 'moe' && model.activeParams
                    ? ` · only ${model.activeParams} active per token, but all of it must be in memory`
                    : ' · dense'}
                </p>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 max-w-measure border-hair border-rule-heavy bg-paper-100 p-5">
          <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
            Why the “active parameters” figure does not help here
          </p>
          <p className="mt-3 text-ink-700">
            A mixture-of-experts model only runs a fraction of itself per token — that is what makes
            it cheap to compute. But the router can pick any expert for the next token, so every
            expert has to be sitting in memory ready to go.
          </p>
          <p className="mt-3 text-ink-700">
            DeepSeek-V3 activates <span className="font-mono text-sm">37B</span> of its{' '}
            <span className="font-mono text-sm">671B</span> parameters per token. You still need
            room for all <span className="font-mono text-sm">671B</span>. Sparsity buys compute, not
            memory.
          </p>
        </div>

        <div className="mt-6 max-w-measure" aria-live="polite">
          <p className="font-mono text-2xs uppercase tracking-label text-ink-500">The arithmetic</p>
          <p className="mt-2 font-mono text-sm text-ink-900">
            total parameters × {bytesPerParam(precision)} bytes × {OVERHEAD} overhead
          </p>
          <p className="mt-2 text-sm text-ink-700">
            {verdict(rows[0]?.gb ?? 0)} That is for the largest model here at{' '}
            {PRECISIONS.find((p) => p.id === precision)!.label}; the smallest on the same list is{' '}
            {formatGB(rows[rows.length - 1]?.gb ?? 0)}.
          </p>
        </div>
      </div>

      <div className="border-t-hair border-t-rule-hair bg-paper-100 px-gutter py-6 md:px-8">
        <p className="footnote-rule max-w-measure text-xs text-ink-500">
          This is a calculation, not a benchmark. It counts weights plus a flat{' '}
          {Math.round((OVERHEAD - 1) * 100)}% allowance for the KV cache, activations and runtime —
          real overhead varies a great deal with context length and batch size, so a precise-looking
          figure here would be wrong in a more confident way. Parameter counts come from each
          model&rsquo;s own row above and carry their own sourcing.
        </p>
      </div>
    </div>
  );
}

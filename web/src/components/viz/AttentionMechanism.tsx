'use client';

import { useId, useMemo, useState } from 'react';
import { TOY, D_K, attend, withoutScaling } from '@/lib/attention';

/**
 * Equation (1), stepped through on numbers small enough to check by hand.
 *
 * Four stages, matching the four operations in the formula. The reader picks a
 * query word and walks the computation: compare, scale, normalise, mix. Every
 * number on screen is computed live from the toy vectors — nothing is written in
 * by hand, so the arithmetic cannot quietly drift from the formula.
 */

const STAGES = [
  {
    key: 'compare',
    title: 'Compare',
    tex: 'QKᵀ',
    blurb:
      'Take the chosen word’s query and dot it against every word’s key. A big number means "these two are relevant to each other".',
  },
  {
    key: 'scale',
    title: 'Scale',
    tex: '÷ √d_k',
    blurb:
      'Divide by the square root of the key dimension. Dot products grow with dimension, and a softmax fed large numbers becomes almost one-hot — with almost no gradient to learn from.',
  },
  {
    key: 'normalise',
    title: 'Normalise',
    tex: 'softmax',
    blurb:
      'Turn the scores into proportions that sum to exactly 1. Now they are shares of attention rather than arbitrary magnitudes.',
  },
  {
    key: 'mix',
    title: 'Mix',
    tex: '× V',
    blurb:
      'Add up every word’s value vector, each weighted by its share. That mixture is the output for this position.',
  },
] as const;

type StageKey = (typeof STAGES)[number]['key'];

export function AttentionMechanism() {
  const groupId = useId();
  const captionId = useId();

  const [queryIndex, setQueryIndex] = useState(1); // "Law"
  const [stage, setStage] = useState<StageKey>('compare');

  const trace = useMemo(() => attend(queryIndex), [queryIndex]);
  const unscaled = useMemo(() => withoutScaling(queryIndex), [queryIndex]);
  const stageIndex = STAGES.findIndex((s) => s.key === stage);

  const shown = (i: number): number =>
    stageIndex === 0 ? trace.raw[i]! : stageIndex === 1 ? trace.scaled[i]! : trace.weights[i]!;

  const maxShown = Math.max(...TOY.map((_, i) => Math.abs(shown(i))), 0.0001);

  return (
    <div className="beam-scope flex flex-col">
      <div className="flex flex-col gap-4 border-b-hair border-b-rule-hair px-gutter py-4 md:px-8">
        <fieldset className="flex flex-col gap-2">
          <legend className="font-mono text-2xs uppercase tracking-label text-ink-500">
            Attending from
          </legend>
          <div className="flex flex-wrap gap-2">
            {TOY.map((t, i) => {
              const checked = i === queryIndex;
              return (
                <label
                  key={t.token}
                  className={`radio-chip cursor-pointer border-hair px-3 py-1.5 font-mono text-xs transition-colors duration-fast ease-standard ${
                    checked
                      ? 'border-rule-heavy bg-ink-900 text-paper-000'
                      : 'border-rule-hair bg-paper-000 text-ink-700 hover:bg-paper-100'
                  }`}
                >
                  <input
                    type="radio"
                    name={groupId}
                    checked={checked}
                    onChange={() => setQueryIndex(i)}
                    autoComplete="off"
                    className="sr-only"
                  />
                  {t.token}
                </label>
              );
            })}
          </div>
        </fieldset>

        <ol className="flex flex-wrap gap-2">
          {STAGES.map((s, i) => {
            const active = s.key === stage;
            return (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => setStage(s.key)}
                  aria-current={active ? 'step' : undefined}
                  className={`flex items-baseline gap-2 border-hair px-3 py-1.5 font-mono text-xs transition-colors duration-fast ease-standard ${
                    active
                      ? 'border-rule-heavy bg-ink-900 text-paper-000'
                      : 'border-rule-hair bg-paper-000 text-ink-700 hover:bg-paper-100'
                  }`}
                >
                  <span className={active ? 'text-paper-000' : 'text-ink-500'}>{i + 1}</span>
                  {s.title}
                  <span className={active ? 'text-paper-000' : 'text-ink-300'}>{s.tex}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="px-gutter py-6 md:px-8">
        <p className="sr-only" id={captionId}>
          {`Attending from the word ${TOY[queryIndex]!.token}. ` +
            STAGES.map(
              (s, i) =>
                `Stage ${i + 1}, ${s.title}: ` +
                TOY.map((t, j) => {
                  const v =
                    i === 0 ? trace.raw[j]! : i === 1 ? trace.scaled[j]! : trace.weights[j]!;
                  return `${t.token} ${i >= 2 ? `${Math.round(v * 100)} percent` : v.toFixed(2)}`;
                }).join(', ')
            ).join('. ')}
        </p>

        <div role="img" aria-labelledby={captionId} className="flex flex-col gap-3">
          {TOY.map((t, i) => {
            const value = shown(i);
            const isQuery = i === queryIndex;
            const share = Math.abs(value) / maxShown;
            return (
              <div key={t.token} className="flex items-center gap-3">
                <span
                  className={`w-16 shrink-0 text-right font-mono text-xs ${
                    isQuery ? 'font-medium text-ink-900' : 'text-ink-700'
                  }`}
                >
                  {t.token}
                </span>

                <div className="relative h-6 flex-1 bg-paper-100">
                  {/*
                    A plain element with a CSS transition, not motion.div.
                    framer-motion applied the first `animate` value and then
                    ignored every later one, freezing every bar at the values of
                    whichever stage happened to render first — the numbers beside
                    them updated, the bars did not, which is worse than no
                    animation at all. scaleX still keeps this on the compositor,
                    and the global reduced-motion rule collapses the duration.
                  */}
                  <div
                    className="absolute inset-y-0 left-0 w-full origin-left bg-signal-500 transition-transform duration-slow ease-standard"
                    style={{ transform: `scaleX(${share})` }}
                  />
                </div>

                <span className="w-20 shrink-0 text-right font-mono text-xs tabular-nums text-ink-900">
                  {stageIndex >= 2 ? `${(value * 100).toFixed(1)}%` : value.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-5 max-w-measure text-sm text-ink-700">{STAGES[stageIndex]!.blurb}</p>

        {stage === 'normalise' ? (
          <p className="mt-3 max-w-measure font-mono text-xs text-ink-500">
            sum ={' '}
            {trace.weights.reduce((a, b) => a + b, 0).toFixed(4)} — softmax always produces exactly
            one unit of attention to spend.
          </p>
        ) : null}

        {stage === 'scale' ? (
          <div className="mt-4 max-w-measure border-hair border-rule-hair bg-paper-100 p-4">
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              What happens without the ÷ √d_k
            </p>
            <p className="mt-2 font-mono text-xs tabular-nums text-ink-700">
              {TOY.map((t, i) => `${t.token} ${(unscaled[i]! * 100).toFixed(1)}%`).join('   ')}
            </p>
            <p className="mt-2 text-sm text-ink-700">
              Sharper — and this is only <span className="font-mono">d_k = {D_K}</span>. The real
              model uses 64, where unscaled scores are large enough to flatten the gradient almost
              to nothing.
            </p>
          </div>
        ) : null}

        {stage === 'mix' ? (
          <div className="mt-4 max-w-measure border-hair border-rule-hair bg-paper-100 p-4">
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              Output for “{TOY[queryIndex]!.token}”
            </p>
            <p className="mt-2 font-mono text-sm tabular-nums text-ink-900">
              [{trace.output.map((v) => v.toFixed(2)).join(', ')}]
            </p>
            <p className="mt-2 text-sm text-ink-700">
              A blend of all four value vectors, dominated by whichever word won the most attention.
              This vector replaces the word&rsquo;s representation at this layer.
            </p>
          </div>
        ) : null}
      </div>

      <div className="overflow-x-auto border-t-hair border-t-rule-hair bg-paper-100 px-gutter py-6 md:px-8">
        <table className="booktabs">
          <caption className="sr-only">
            Every intermediate value in the attention computation for the selected query
          </caption>
          <thead>
            <tr>
              <th scope="col">Word</th>
              <th scope="col">key</th>
              <th scope="col">q · k</th>
              <th scope="col">÷ √{D_K}</th>
              <th scope="col">softmax</th>
              <th scope="col">value</th>
            </tr>
          </thead>
          <tbody>
            {TOY.map((t, i) => (
              <tr key={t.token}>
                <td className={i === queryIndex ? 'font-medium' : undefined}>{t.token}</td>
                <td className="num">[{t.k.join(' ')}]</td>
                <td className="num">{trace.raw[i]!.toFixed(2)}</td>
                <td className="num">{trace.scaled[i]!.toFixed(2)}</td>
                <td className="num">{trace.weights[i]!.toFixed(4)}</td>
                <td className="num">[{t.v.join(' ')}]</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="footnote-rule max-w-measure text-xs text-ink-500">
          The mechanism is equation (1) of 1706.03762 p.4, exactly. The vectors are illustrative,
          chosen to be readable at <span className="font-mono">d_k = {D_K}</span> — the paper uses
          64. Every number here is computed live from those vectors, not transcribed.
        </p>
      </div>
    </div>
  );
}

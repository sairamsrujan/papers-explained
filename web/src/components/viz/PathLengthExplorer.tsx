'use client';

import { useId, useMemo, useState } from 'react';
import { LAYER_TYPES, costsFor, formatOps, selfAttentionIsCheaper } from '@/lib/complexity';

const D_MODEL = 512; // Section 3.1
const KERNEL = 3; // k — the paper does not fix a kernel width for this comparison
const NEIGHBOURHOOD = 32; // r — likewise a stated assumption, not a paper value

/**
 * Table 1, made operable.
 *
 * The story here is one number, not four, so the chart uses emphasis rather than
 * four categorical hues: self-attention carries the reserved signal hue and every
 * other layer type recedes into neutral ink. That is also exactly the paper's
 * rhetorical move.
 */
export function PathLengthExplorer() {
  const sliderId = useId();
  const [n, setN] = useState(70);

  const rows = useMemo(() => costsFor(n, D_MODEL, KERNEL, NEIGHBOURHOOD), [n]);
  const maxCost = Math.max(...rows.map((r) => r.cost));
  const cheaper = selfAttentionIsCheaper(n, D_MODEL);

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b-hair border-b-rule-hair px-gutter py-4 md:px-8">
        <label
          htmlFor={sliderId}
          className="font-mono text-2xs uppercase tracking-label text-ink-500"
        >
          Sequence length n = <span className="text-ink-900">{n}</span> tokens
        </label>
        <input
          id={sliderId}
          type="range"
          min={4}
          max={1024}
          step={1}
          value={n}
          onChange={(event) => setN(Number(event.target.value))}
          className="w-full max-w-measure accent-ink-900"
        />
        <p className="font-mono text-2xs text-ink-500">
          d_model = {D_MODEL} · k = {KERNEL} · r = {NEIGHBOURHOOD}
        </p>
      </div>

      <div className="px-gutter py-6 md:px-8">
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Operations per layer
        </p>
        <ul className="mt-4 flex flex-col gap-3">
          {rows.map(({ layer, cost }) => {
            const isHero = layer.id === 'self-attention';
            return (
              <li key={layer.id} className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-4">
                  <span
                    className={`text-sm ${isHero ? 'font-medium text-ink-900' : 'text-ink-700'}`}
                  >
                    {layer.name}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-ink-700">
                    {formatOps(cost)}
                  </span>
                </div>
                <div className="h-2 w-full bg-paper-200">
                  <div
                    className={`h-2 ${isHero ? 'bg-signal-500' : 'bg-ink-300'}`}
                    style={{ width: `${(cost / maxCost) * 100}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 max-w-measure text-sm text-ink-700">
          {cheaper ? (
            <>
              At <span className="font-mono">n = {n}</span>, self-attention is the cheaper layer —
              because <span className="font-mono">n &lt; d</span>. The paper notes this is{' '}
              &ldquo;most often the case&rdquo; for sentences.
            </>
          ) : (
            <>
              At <span className="font-mono">n = {n}</span>, the sequence is longer than the
              representation (<span className="font-mono">n &gt; d</span>) and self-attention
              becomes the more expensive layer. This is the cost the paper accepts.
            </>
          )}
        </p>
      </div>

      <div className="overflow-x-auto border-t-hair border-t-rule-hair bg-paper-100 px-gutter py-6 md:px-8">
        <table className="booktabs">
          <caption className="sr-only">
            Table 1 of the paper: per-layer complexity, sequential operations and maximum path
            length, with each formula evaluated at the current sequence length
          </caption>
          <thead>
            <tr>
              <th scope="col">Layer type</th>
              <th scope="col">Complexity per layer</th>
              <th scope="col">Sequential ops</th>
              <th scope="col">Max path length</th>
              <th scope="col">Path at n = {n}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ layer, path, sequential }) => (
              <tr key={layer.id}>
                <td className={layer.id === 'self-attention' ? 'font-medium' : undefined}>
                  {layer.name}
                </td>
                <td className="num">{layer.complexity}</td>
                <td className="num">{layer.sequentialOps}</td>
                <td className="num">{layer.maxPathLength}</td>
                <td className="num">
                  {path < 10 ? path.toFixed(1) : Math.round(path)}
                  <span className="text-ink-500"> · {sequential === 1 ? '1 step' : `${sequential} steps`}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="footnote-rule max-w-measure text-xs text-ink-500">
          The four complexity columns are Table 1 of 1706.03762 p.6, verbatim. The final column
          evaluates those formulas at the chosen n — an illustration of the paper&rsquo;s claim,
          not a measurement it reports. k and r are not fixed by the paper for this comparison;
          the values used here are stated above.
        </p>
      </div>
    </div>
  );
}

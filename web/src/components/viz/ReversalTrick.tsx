'use client';

import { useId, useMemo, useState } from 'react';

/**
 * The source-reversal trick.
 *
 * The paper's own explanation is about "minimal time lag": the distance between
 * a source word and the target word it produces. Reversing the source leaves the
 * AVERAGE distance unchanged but collapses the distance for the first few words
 * — and that, the authors argue, is what lets gradients establish contact early
 * in training.
 *
 * So this visualization measures exactly that quantity and shows both numbers,
 * because "average unchanged, minimum collapsed" is the whole insight and either
 * half alone is misleading.
 */

const SOURCE = ['a', 'b', 'c', 'd', 'e'] as const;
const TARGET = ['α', 'β', 'γ', 'δ', 'ε'] as const;

interface Pairing {
  sourcePos: number;
  targetPos: number;
  distance: number;
}

/**
 * Distance from each source word to its corresponding target word, counting
 * across the concatenated sequence the model actually reads.
 */
export function pairings(reversed: boolean): Pairing[] {
  const n = SOURCE.length;
  return SOURCE.map((_, i) => {
    // Position of source word i once the source is (optionally) reversed.
    const sourcePos = reversed ? n - 1 - i : i;
    // The target sequence is never reversed, and follows the whole source.
    const targetPos = n + i;
    return { sourcePos, targetPos, distance: targetPos - sourcePos };
  });
}

export function minimalTimeLag(reversed: boolean): number {
  return Math.min(...pairings(reversed).map((p) => p.distance));
}

export function averageTimeLag(reversed: boolean): number {
  const all = pairings(reversed).map((p) => p.distance);
  return all.reduce((a, b) => a + b, 0) / all.length;
}

export function ReversalTrick() {
  const titleId = useId();
  const switchId = useId();
  const [reversed, setReversed] = useState(false);

  const pairs = useMemo(() => pairings(reversed), [reversed]);
  const minLag = minimalTimeLag(reversed);
  const avgLag = averageTimeLag(reversed);
  const order = useMemo(
    () => (reversed ? [...SOURCE].reverse() : [...SOURCE]),
    [reversed],
  );

  return (
    <div className="beam-scope flex flex-col">
      <div className="flex flex-wrap items-center gap-4 border-b-hair border-b-rule-hair px-gutter py-4 md:px-8">
        <label htmlFor={switchId} className="flex cursor-pointer items-center gap-3">
          <input
            id={switchId}
            type="checkbox"
            checked={reversed}
            onChange={(e) => setReversed(e.target.checked)}
            autoComplete="off"
            className="h-4 w-4 accent-ink-900"
          />
          <span className="font-mono text-xs text-ink-900">Reverse the source sentence</span>
        </label>
      </div>

      <div className="px-gutter py-8 md:px-8">
        <div role="img" aria-labelledby={titleId} className="overflow-x-auto">
          <p id={titleId} className="sr-only">
            {reversed
              ? `With the source reversed, the model reads ${order.join(' ')} then produces ${TARGET.join(' ')}. The first source word now sits ${minLag} steps from the word it produces, down from ${minimalTimeLag(false)}. The average distance is unchanged at ${avgLag}.`
              : `Reading the source in order, the model reads ${order.join(' ')} then produces ${TARGET.join(' ')}. Every source word sits ${minLag} steps from the word it produces. The average distance is ${avgLag}.`}
          </p>

          <div className="flex min-w-min flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-14 shrink-0 font-mono text-2xs uppercase tracking-label text-ink-500">
                reads
              </span>
              {order.map((token, i) => (
                <span
                  key={`${token}-${i}`}
                  className="flex h-9 w-9 items-center justify-center border-hair border-rule-hair bg-paper-100 font-mono text-sm text-ink-900 transition-transform duration-slow ease-standard"
                >
                  {token}
                </span>
              ))}
              {TARGET.map((token) => (
                <span
                  key={token}
                  className="flex h-9 w-9 items-center justify-center border-hair border-rule-hair bg-paper-000 font-mono text-sm text-ink-500"
                >
                  {token}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="w-14 shrink-0 font-mono text-2xs uppercase tracking-label text-ink-500">
                lag
              </span>
              {pairs.map((pair) => {
                const isShortest = pair.distance === minLag;
                return (
                  <span
                    key={pair.sourcePos}
                    style={{ order: pair.sourcePos }}
                    className={`flex h-9 w-9 items-center justify-center font-mono text-xs tabular-nums transition-colors duration-base ease-standard ${
                      isShortest ? 'bg-signal-500 text-paper-000' : 'text-ink-500'
                    }`}
                  >
                    {pair.distance}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-4">
          <div>
            <dt className="font-mono text-2xs uppercase tracking-label text-ink-500">
              Minimal time lag
            </dt>
            <dd className="mt-1 font-mono text-2xl tabular-nums text-ink-900">{minLag}</dd>
          </div>
          <div>
            <dt className="font-mono text-2xs uppercase tracking-label text-ink-500">
              Average time lag
            </dt>
            <dd className="mt-1 font-mono text-2xl tabular-nums text-ink-500">{avgLag}</dd>
          </div>
        </dl>

        <p className="mt-6 max-w-measure text-sm text-ink-700">
          {reversed ? (
            <>
              Reversing the source drops the minimal lag from{' '}
              <span className="font-mono">{minimalTimeLag(false)}</span> to{' '}
              <span className="font-mono">{minLag}</span> — the first word the model reads is now
              adjacent to the first word it must produce. The average is{' '}
              <strong className="font-medium text-ink-900">unchanged</strong>. That asymmetry is the
              paper&rsquo;s whole argument.
            </>
          ) : (
            <>
              Read in order, every source word sits <span className="font-mono">{minLag}</span>{' '}
              steps away from the word it produces. Nothing is close to anything.
            </>
          )}
        </p>
      </div>
    </div>
  );
}

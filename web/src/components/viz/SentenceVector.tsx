'use client';

import { useId, useState } from 'react';

/**
 * 8000 real numbers, drawn as 8000 real cells.
 *
 * "The deep LSTM uses 8000 real numbers to represent a sentence" (Section 3.4) is a
 * sentence a reader skims. The point only lands if the number is shown at its
 * actual size — so this draws every one of them, and says out loud that a
 * four-word sentence and a seventy-nine-word sentence both get exactly this many.
 */

const LAYERS = 4; // Section 3.4
const CELLS = 1000; // Section 3.4
const STATES = 2; // cell state + hidden state per layer
const TOTAL = LAYERS * CELLS * STATES; // 8000

const COLS = 100;
const ROWS = TOTAL / COLS; // 80

/** Deterministic pseudo-random fill — the same picture on every load. */
function intensity(i: number): number {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

export function SentenceVector() {
  const titleId = useId();
  const [sentence, setSentence] = useState<'short' | 'long'>('short');

  const words = sentence === 'short' ? 4 : 79;

  return (
    <div className="beam-scope flex flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b-hair border-b-rule-hair px-gutter py-4 md:px-8">
        <span className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Sentence length
        </span>
        {(
          [
            ['short', '4 words'],
            ['long', '79 words'],
          ] as const
        ).map(([key, label]) => (
          <label
            key={key}
            className={`radio-chip cursor-pointer border-hair px-3 py-1.5 font-mono text-xs transition-colors duration-fast ease-standard ${
              sentence === key
                ? 'border-rule-heavy bg-ink-900 text-paper-000'
                : 'border-rule-hair bg-paper-000 text-ink-700 hover:bg-paper-100'
            }`}
          >
            <input
              type="radio"
              name={titleId}
              checked={sentence === key}
              onChange={() => setSentence(key)}
              autoComplete="off"
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>

      <div className="px-gutter py-8 md:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
            {words} words in
          </p>
          <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
            {TOTAL.toLocaleString()} numbers out
          </p>
        </div>

        <svg
          viewBox={`0 0 ${COLS} ${ROWS}`}
          className="mt-3 h-auto w-full"
          preserveAspectRatio="none"
          role="img"
          aria-label={`A grid of ${TOTAL.toLocaleString()} cells, one for each number in the sentence vector. A ${words}-word sentence fills exactly the same grid as any other length.`}
          style={{ aspectRatio: `${COLS} / ${ROWS}` }}
        >
          {Array.from({ length: ROWS }, (_, r) =>
            Array.from({ length: COLS }, (_, c) => {
              const i = r * COLS + c;
              const layer = Math.floor(i / (CELLS * STATES));
              const a = 0.18 + intensity(i + words * 7919) * 0.72;
              return (
                <rect
                  key={i}
                  x={c}
                  y={r}
                  width={0.92}
                  height={0.92}
                  fill={layer % 2 === 0 ? 'var(--beam-strong)' : 'var(--beam-soft)'}
                  opacity={a}
                />
              );
            }),
          )}
        </svg>

        <p className="mt-5 max-w-measure text-sm text-ink-700">
          Every cell is one number. {LAYERS} layers × {CELLS.toLocaleString()} cells × {STATES}{' '}
          states per cell ={' '}
          <span className="font-mono">{TOTAL.toLocaleString()}</span>. Switch the sentence length:
          the grid does not change. A four-word sentence and a seventy-nine-word sentence are each
          compressed into exactly this, and the decoder writes its translation from nothing else.
        </p>
        <p className="mt-3 max-w-measure text-sm text-ink-700">
          This is the design people expected to fail on long sentences. It did not — the chart below
          is the paper&rsquo;s own evidence.
        </p>
      </div>

      <div className="border-t-hair border-t-rule-hair bg-paper-100 px-gutter py-6 md:px-8">
        <p className="footnote-rule max-w-measure text-xs text-ink-500">
          {LAYERS} layers of {CELLS.toLocaleString()} cells and{' '}
          {TOTAL.toLocaleString()} numbers per sentence are from Section 3.4 of 1409.3215 p.5. Cell
          shading is decorative — the paper publishes no activation values — and is generated
          deterministically so the picture is identical on every load.
        </p>
      </div>
    </div>
  );
}

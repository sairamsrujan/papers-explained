'use client';

import { useId, useState } from 'react';

/**
 * What multi-head attention does to the shape of the data.
 *
 * "Eight heads" is abstract until you watch 512 numbers get cut into eight
 * stripes of 64, processed separately, and stitched back. Every dimension here
 * is the paper's: d_model 512, h 8, d_k 64 (Section 3.2.2).
 *
 * The stripe count is real — eight drawn heads, not a suggestion of eight.
 */

const D_MODEL = 512;
const HEADS = 8;
const D_K = D_MODEL / HEADS; // 64
const SEQ = 27; // the Figure 4 sentence, so the example carries across the page

const STEPS = [
  {
    key: 'in',
    shape: `[batch, ${SEQ}, ${D_MODEL}]`,
    title: 'One vector per word',
    blurb: `Every word arrives as ${D_MODEL} numbers. Nothing is split yet.`,
    split: false,
  },
  {
    key: 'split',
    shape: `[batch, ${HEADS}, ${SEQ}, ${D_K}]`,
    title: 'Cut into heads',
    blurb: `Those ${D_MODEL} numbers are sliced into ${HEADS} strips of ${D_K}. Each head gets its own slice and never sees the others.`,
    split: true,
  },
  {
    key: 'attend',
    shape: `[batch, ${HEADS}, ${SEQ}, ${D_K}]`,
    title: 'Each head attends',
    blurb: `All ${HEADS} heads run equation (1) at once, in parallel. This is where head 5 and head 6 learn to disagree.`,
    split: true,
  },
  {
    key: 'concat',
    shape: `[batch, ${SEQ}, ${D_MODEL}]`,
    title: 'Stitched back',
    blurb: `The ${HEADS} outputs are concatenated and projected once more — back to ${D_MODEL}, ready for the next layer.`,
    split: false,
  },
] as const;

type StepKey = (typeof STEPS)[number]['key'];

export function ShapeTracker() {
  const groupId = useId();
  const [step, setStep] = useState<StepKey>('in');

  const index = STEPS.findIndex((s) => s.key === step);
  const current = STEPS[index]!;

  return (
    <div className="beam-scope flex flex-col">
      <div className="border-b-hair border-b-rule-hair px-gutter py-4 md:px-8">
        <ol className="flex flex-wrap gap-2" aria-label="Shape transformations">
          {STEPS.map((s, i) => {
            const active = s.key === step;
            return (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => setStep(s.key)}
                  aria-current={active ? 'step' : undefined}
                  className={`flex items-baseline gap-2 border-hair px-3 py-1.5 font-mono text-xs transition-colors duration-fast ease-standard ${
                    active
                      ? 'border-rule-heavy bg-ink-900 text-paper-000'
                      : 'border-rule-hair bg-paper-000 text-ink-700 hover:bg-paper-100'
                  }`}
                >
                  <span className={active ? 'text-paper-000' : 'text-ink-500'}>{i + 1}</span>
                  {s.title}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="px-gutter py-8 md:px-8">
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">Shape</p>
        <p
          className="mt-2 font-mono text-xl tabular-nums text-ink-900"
          aria-live="polite"
          id={groupId}
        >
          {current.shape}
        </p>

        <div
          className="mt-8 flex h-24 w-full gap-px overflow-hidden"
          role="img"
          aria-labelledby={groupId}
          aria-describedby={`${groupId}-desc`}
        >
          {Array.from({ length: HEADS }, (_, head) => {
            const highlighted = index === 2 && (head === 4 || head === 5);
            return (
              // CSS transitions rather than motion.div, for the same reason as
              // the attention bars: framer-motion kept the first `animate` value
              // and ignored subsequent ones, so the strips never moved. Splitting
              // is shown with transform and opacity only — nothing touches layout.
              <div
                key={head}
                // `transition` (not transition-transform + transition-opacity —
                // the two set the same property and the second wins, so opacity
                // would never have animated).
                className="h-full flex-1 origin-bottom transition duration-slow ease-standard"
                style={{
                  transform: `translateY(${current.split ? (head % 2 === 0 ? -6 : 6) : 0}px) scaleY(${
                    current.split ? 0.82 : 1
                  })`,
                  opacity: index === 2 ? 0.55 + (head % 3) * 0.22 : 1,
                  transitionDelay: `${head * 30}ms`,
                  background: highlighted
                    ? head === 4
                      ? 'var(--beam-strong)'
                      : 'var(--beam-soft)'
                    : undefined,
                }}
              >
                <div className={`h-full w-full ${highlighted ? '' : 'bg-ink-500'}`} />
              </div>
            );
          })}
        </div>

        <p className="mt-3 font-mono text-2xs uppercase tracking-label text-ink-500">
          {current.split
            ? `${HEADS} heads × ${D_K} dimensions`
            : `${D_MODEL} dimensions, undivided`}
        </p>

        <p id={`${groupId}-desc`} className="mt-5 max-w-measure text-sm text-ink-700">
          {current.blurb}
          {index === 2 ? (
            <>
              {' '}
              The two highlighted strips are heads 5 and 6 — the pair Figure 4 isolates.
            </>
          ) : null}
        </p>
      </div>

      <div className="overflow-x-auto border-t-hair border-t-rule-hair bg-paper-100 px-gutter py-6 md:px-8">
        <table className="booktabs">
          <caption className="sr-only">Shape at each stage of multi-head attention</caption>
          <thead>
            <tr>
              <th scope="col">Stage</th>
              <th scope="col">Shape</th>
            </tr>
          </thead>
          <tbody>
            {STEPS.map((s) => (
              <tr key={s.key}>
                <td className={s.key === step ? 'font-medium' : undefined}>{s.title}</td>
                <td className="num">{s.shape}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="footnote-rule max-w-measure text-xs text-ink-500">
          d_model = {D_MODEL}, h = {HEADS}, d_k = d_v = d_model / h = {D_K}, from Section 3.2.2 of
          1706.03762 p.5. The sequence length {SEQ} is the token count of the Figure 4 sentence used
          elsewhere on this page; batch is left symbolic because the paper batches by token count,
          not by a fixed number of sentences.
        </p>
      </div>
    </div>
  );
}

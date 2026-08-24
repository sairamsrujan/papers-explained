'use client';

import { stateFor as stateClass, useChapters } from './Scrolly';

/**
 * The scaling laws walkthrough, scroll-driven.
 *
 * Five states: the empirical surprise (straight lines on log-log), the three
 * dials with their exponents, why N and D must grow together, sample
 * efficiency of larger models, and the playbook this paper wrote — which
 * Chinchilla later re-tuned.
 */

export function ScalingLawsFigure() {
  const { ref, active } = useChapters(5);

  return (
    <div ref={ref} data-active-step={active} className="grid gap-6 md:grid-cols-scrolly">
      <div className="sticky top-6 self-start md:top-10">
        <svg
          viewBox="0 0 640 430"
          className="h-auto w-full"
          role="img"
          aria-label="An interactive diagram of scaling laws: loss falling in straight lines against compute on logarithmic axes, power-law fits for parameters and data, overfitting only when they stop growing together, larger models being more sample-efficient, and the resulting recipe."
        >
          {/* ---- state 0: the discovery ---------------------------------------- */}
          <g className={stateClass(active, 0)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Plot it right and chaos becomes a line
            </text>

            {/* axes */}
            <line x1="80" y1="330" x2="600" y2="330" className="stroke-rule-heavy" strokeWidth="2" />
            <line x1="80" y1="330" x2="80" y2="60" className="stroke-rule-heavy" strokeWidth="2" />
            {['10⁶', '10⁸', '10¹⁰', '10¹²'].map((tick, i) => (
              <text key={tick} x={110 + i * 140} y={352} fontSize="10.5" textAnchor="middle" className="fill-ink-300 font-mono">{tick}</text>
            ))}
            {[3.6, 3.0, 2.4].map((v, i) => (
              <text key={v} x="66" y={100 + i * 90} fontSize="10.5" textAnchor="end" className="fill-ink-300 font-mono">{v}</text>
            ))}

            {/* measured points + fit line */}
            {[
              [120, 96], [180, 122], [240, 146], [300, 170], [360, 194], [420, 218], [480, 240], [540, 262],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="4" className="fill-paper-000 stroke-rule-heavy" strokeWidth="2" />
            ))}
            <line x1="104" y1="82" x2="576" y2="278" strokeWidth="2.5" className="stroke-signal-700" />

            <text x="320" y="386" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              cross-entropy loss vs training compute · log–log
            </text>
            <text x="320" y="414" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              abstract p.1 — trends span many orders of magnitude
            </text>
          </g>

          {/* ---- state 1: three dials --------------------------------------------- */}
          <g className={stateClass(active, 1)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Three dials, one shape each
            </text>

            {[
              { name: 'L(N) — parameters', exp: 'α_N ≈ 0.076', x: 70 },
              { name: 'L(D) — data tokens', exp: 'α_D ≈ 0.095', x: 250 },
              { name: 'L(C) — compute', exp: 'same story', x: 430 },
            ].map((dial, i) => (
              <g key={dial.name}>
                <rect x={dial.x} y="64" width="160" height="150" rx="3" className="fill-paper-000 stroke-rule-hair" />
                <line x1={dial.x + 20} y1="190" x2={dial.x + 144} y2="92" className="stroke-rule-heavy" strokeWidth="2" />
                <path
                  d={`M ${dial.x + 24} ${i === 0 ? 110 : i === 1 ? 116 : 104} L ${dial.x + 140} ${186 - i * 4}`}
                  fill="none"
                  strokeWidth="2.5"
                  strokeDasharray="5 4"
                  className="stroke-signal-700"
                />
                <text x={dial.x + 80} y={232} textAnchor="middle" fontSize="11" className="fill-ink-900 font-mono">{dial.name}</text>
                <text x={dial.x + 80} y={252} textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">{dial.exp}</text>
              </g>
            ))}

            <text x="320" y="308" textAnchor="middle" fontSize="12.5" className="fill-ink-700 font-mono">
              Eqs. (1.1)–(1.2), p.4 — each dial alone predicts its slice of the loss
            </text>
            <text x="320" y="352" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">
              shallow exponents: ten times more of anything buys surprisingly little…
            </text>
            <text x="320" y="386" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              …which is exactly why scale became a strategy rather than a tweak
            </text>
          </g>

          {/* ---- state 2: tandem ------------------------------------------------------ */}
          <g className={stateClass(active, 2)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Grow both, or stall
            </text>

            <line x1="80" y1="330" x2="600" y2="330" className="stroke-rule-heavy" strokeWidth="2" />

            {/* tandem path keeps descending */}
            <polyline points="100,110 200,150 300,188 400,222 500,252 572,274" fill="none" strokeWidth="2.5" className="stroke-signal-700" />
            <text x="360" y="128" fontSize="11.5" className="fill-ink-900 font-mono">N and D together</text>

            {/* params-only saturates */}
            <polyline points="100,130 200,178 300,214 380,238 430,250 450,256 462,260" fill="none" strokeDasharray="6 4" strokeWidth="2" className="stroke-rule-heavy" />
            <text x="452" y="216" fontSize="11" className="fill-ink-500 font-mono">N alone</text>
            <text x="452" y="234" fontSize="10" className="fill-ink-300 font-mono">memorises, then stops</text>

            {/* data-only saturates */}
            <polyline points="100,150 200,196 280,226 330,240 356,247 368,251" fill="none" strokeDasharray="2 3" strokeWidth="2" className="stroke-ink-300" />
            <text x="330" y="290" fontSize="11" className="fill-ink-500 font-mono">D alone</text>

            <text x="320" y="372" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              “universality of overfitting” — predictable improvement only in tandem · p.3
            </text>
          </g>

          {/* ---- state 3: sample efficiency ---------------------------------------------- */}
          <g className={stateClass(active, 3)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Bigger models learn more per token
            </text>

            <line x1="80" y1="340" x2="600" y2="340" className="stroke-rule-heavy" strokeWidth="2" />
            <text x="320" y="366" textAnchor="middle" fontSize="10.5" className="fill-ink-300 font-mono">tokens seen →</text>

            {[
              { label: 'small model', pts: '100,120 200,170 300,210 400,242 500,268 572,288', cls: 'stroke-rule-heavy', dash: undefined },
              { label: 'medium', pts: '100,140 200,192 300,230 400,258 500,278 572,294', cls: 'stroke-ink-500', dash: '6 4' },
              { label: 'large', pts: '100,164 200,212 300,246 400,270 500,288 572,302', cls: 'stroke-signal-700', dash: undefined },
            ].map((curve) => (
              <g key={curve.label}>
                <polyline points={curve.pts} fill="none" strokeWidth="2.25" strokeDasharray={curve.dash} className={curve.cls} />
              </g>
            ))}
            <text x="112" y="108" fontSize="10.5" className="fill-ink-700 font-mono">small</text>
            <text x="112" y="132" fontSize="10.5" className="fill-ink-700 font-mono">large</text>

            <text x="320" y="398" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              at any fixed loss level, the larger model got there with fewer tokens
            </text>
          </g>

          {/* ---- state 4: the playbook ------------------------------------------------------- */}
          <g className={stateClass(active, 4)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              The playbook this paper handed the field
            </text>

            {[
              { n: '01', text: 'pick the compute budget C first' },
              { n: '02', text: 'spend most new C on size, not duration' },
              { n: '03', text: 'size data to match the model you chose' },
              { n: '04', text: 'predict final loss before training starts' },
            ].map((stepItem, i) => (
              <g key={stepItem.n}>
                <rect x="70" y={66 + i * 58} width="500" height="44" rx="3" className="fill-paper-000 stroke-rule-hair" />
                <text x="94" y={94 + i * 58} fontSize="14" className="fill-signal-700 font-mono">{stepItem.n}</text>
                <text x="136" y={94 + i * 58} fontSize="12.5" className="fill-ink-900 font-mono">{stepItem.text}</text>
              </g>
            ))}

            <text x="320" y="344" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              GPT-3 was trained under exactly this doctrine
            </text>
            <text x="320" y="392" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              two years later Chinchilla re-derived step 03 with better ratios — same law, sharper constants
            </text>
          </g>

          <defs>
            <marker id="sl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink-500" />
            </marker>
          </defs>
        </svg>
      </div>

      {/* ------------------------------ chapters ----------------------------- */}
      <div className="flex flex-col">
        {CHAPTERS.map((chapter, i) => (
          <section
            key={i}
            data-chapter={i}
            aria-label={chapter.title}
            className="border-t-hair border-t-rule-hair py-10 first:border-t-0 first:pt-0"
          >
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              Chapter {i + 1} of {CHAPTERS.length}
            </p>
            <h3 className="mt-3 font-display text-xl text-ink-900">{chapter.title}</h3>
            {chapter.body.map((para, j) => (
              <p key={j} className="mt-3 text-ink-700">
                {para}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

const CHAPTERS: { title: string; body: string[] }[] = [
  {
    title: 'The most consequential graph of the decade',
    body: [
      'Train hundreds of language models across every reachable scale and measure their loss. On linear axes the result looks like noise; on log-log paper it snaps into a straight line. Performance is not luck or architecture alchemy — it is a curve you can extrapolate.',
    ],
  },
  {
    title: 'Three dials, three exponents',
    body: [
      'Parameters, data, and compute each get their own power law, fitted across orders of magnitude. The exponents are small — roughly a tenth — meaning progress per doubling is modest but utterly reliable, and the three curves can be traded against each other inside a fixed budget.',
    ],
  },
  {
    title: 'The tandem rule',
    body: [
      'Scale parameters without data and you memorise; scale data without parameters and you plateau. Only moving them together follows the clean line indefinitely. This single caveat explains most failed scaling runs that were blamed on bad luck.',
    ],
  },
  {
    title: 'Why giants are frugal',
    body: [
      'Counter-intuitively, larger models reach any given loss level having consumed fewer tokens. Size is not just capacity bought with compute — it is sample efficiency bought with compute, which changes what the optimal purchase looks like.',
    ],
  },
  {
    title: 'Doctrine, then correction',
    body: [
      'The playbook — fix compute, spend it mostly on parameters, feed accordingly — governed the GPT-3 era. Chinchilla later kept the law and corrected the mix toward more data per parameter. Every frontier training run since has been an argument about where on these curves to sit.',
    ],
  },
];

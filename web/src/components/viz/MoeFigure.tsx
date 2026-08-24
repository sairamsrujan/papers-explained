'use client';

import { stateFor as stateClass, useChapters } from './Scrolly';

/**
 * The mixture-of-experts walkthrough, scroll-driven.
 *
 * Five states: dense scaling's wall, noisy top-K routing, load balancing,
 * where the MoE layer sits in a 2017 network, and what 137B sparse parameters
 * bought on identical per-timestep budgets.
 */

export function MoeFigure() {
  const { ref, active } = useChapters(5);

  return (
    <div ref={ref} data-active-step={active} className="grid gap-6 md:grid-cols-scrolly">
      <div className="sticky top-6 self-start md:top-10">
        <svg
          viewBox="0 0 640 430"
          className="h-auto w-full"
          role="img"
          aria-label="An interactive diagram of the sparsely-gated mixture-of-experts layer: dense networks paying for every parameter on every token, a gate sending each example to two experts among many, losses that keep expert usage balanced, the layer sitting between LSTM layers, and benchmark results."
        >
          {/* ---- state 0: the wall ------------------------------------------- */}
          <g className={stateClass(active, 0)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Dense means paying for everything, always
            </text>

            <line x1="70" y1="330" x2="330" y2="70" className="stroke-rule-heavy" strokeWidth="2.5" />
            <text x="200" y="60" fontSize="11.5" className="fill-ink-700 font-mono">capacity ↑</text>
            <text x="90" y="360" fontSize="11.5" className="fill-ink-500 font-mono">compute ↑ at the same rate</text>
            {[80, 150, 220].map((y, i) => (
              <g key={i}>
                <rect x={100 + i * 56} y={y} width="36" height={330 - y} rx="2" className="fill-ink-300 opacity-70" />
                <rect x={104 + i * 56} y={y} width="28" height={(330 - y) * 0.35} rx="2" className="fill-paper-000" />
                <text x={118 + i * 56} y={352} textAnchor="middle" fontSize="10" className="fill-ink-300 font-mono">
                  {['1B', '10B', '100B'][i]}
                </text>
              </g>
            ))}

            <text x="470" y="120" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">most neurons are</text>
            <text x="470" y="144" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">wasted</text>
            <text x="470" y="172" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">on any given input —</text>
            <text x="470" y="194" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">a frog sentence does not</text>
            <text x="470" y="216" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">need chemistry weights</text>

            <text x="320" y="404" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              conditional computation asks: why not bill only who worked?
            </text>
          </g>

          {/* ---- state 1: the gate --------------------------------------------- */}
          <g className={stateClass(active, 1)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              One gate, many experts, two winners
            </text>

            <circle cx="110" cy="210" r="30" className="fill-paper-000 stroke-rule-heavy" strokeWidth="2" />
            <text x="110" y="206" textAnchor="middle" fontSize="11" className="fill-ink-900 font-mono">input</text>
            <text x="110" y="224" textAnchor="middle" fontSize="9.5" className="fill-ink-500 font-mono">x</text>

            <path d="M 142 210 L 208 210" fill="none" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#me-arrow)" />
            <rect x="212" y="184" width="96" height="52" rx="3" strokeWidth="2.5" className="fill-paper-000 stroke-signal-700" />
            <text x="260" y="206" textAnchor="middle" fontSize="11.5" className="fill-ink-900 font-mono">gate</text>
            <text x="260" y="224" textAnchor="middle" fontSize="9.5" className="fill-ink-500 font-mono">softmax + noise</text>

            {Array.from({ length: 8 }).map((_, i) => {
              const chosen = i === 2 || i === 5;
              return (
                <g key={i}>
                  <path
                    d={`M 310 ${210 - (3 - Math.abs(i - 3.5)) * 8} C 350 ${210}, 370 ${62 + i * 44}, 396 ${62 + i * 44}`}
                    fill="none"
                    className={chosen ? 'stroke-signal-700' : 'stroke-rule-faint'}
                    strokeWidth={chosen ? 2.5 : 1.25}
                    markerEnd={chosen ? 'url(#me-arrow-signal)' : undefined}
                  />
                  <rect
                    x="400"
                    y={44 + i * 44}
                    width="130"
                    height="34"
                    rx="3"
                    className={chosen ? 'fill-paper-000 stroke-signal-700' : 'fill-paper-200 stroke-rule-faint'}
                    strokeWidth={chosen ? 2 : 1}
                  />
                  <text x={465} y={66 + i * 44} textAnchor="middle" fontSize="10.5" className={chosen ? 'fill-ink-900 font-mono' : 'fill-ink-300 font-mono'}>
                    expert {i + 1}{chosen ? ' ✓' : ''}
                  </text>
                </g>
              );
            })}

            <text x="240" y="386" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              weighted sum of k = 2 outputs · Section 2.1, Eq. (2)
            </text>
          </g>

          {/* ---- state 2: balance ----------------------------------------------- */}
          <g className={stateClass(active, 2)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Left alone, the gate plays favourites
            </text>

            {[
              [180, 'unbalanced', false],
              [280, 'balanced', true],
            ].map(([cy, label, even], idx) => {
              void label;
              const widths = even
                ? [46, 42, 48, 44, 47, 43]
                : [86, 58, 30, 16, 8, 6];
              return (
                <g key={idx} transform={`translate(0, ${Number(cy)})`}>
                  {widths.map((w, i) => (
                    <rect key={i} x={140 + (i % 6) * 62} y={0} width="50" height={w * 1.6} rx="2" className={even && i === 2 ? 'fill-signal-700' : 'fill-ink-300'} />
                  ))}
                  <text x={140} y={idx === 0 ? -14 : -18} fontSize="11.5" className="fill-ink-700 font-mono">
                    {idx === 0 ? 'self-reinforcing collapse' : 'with importance + load penalties'}
                  </text>
                </g>
              );
            })}

            <text x="320" y="376" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              trainable noise (W_noise) breaks ties early — Appendix A
            </text>
            <text x="320" y="404" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              an unused expert stops learning, so it never gets used again
            </text>
          </g>

          {/* ---- state 3: placement ---------------------------------------------- */}
          <g className={stateClass(active, 3)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Where it lived in 2017
            </text>

            {[
              { name: 'LSTM layer', moe: false },
              { name: 'MoE layer', moe: true },
              { name: 'LSTM layer', moe: false },
              { name: 'MoE layer', moe: true },
              { name: 'LSTM layer', moe: false },
            ].map((layer, i) => (
              <g key={i}>
                <rect
                  x="230"
                  y={64 + i * 54}
                  width="180"
                  height="40"
                  rx="3"
                  strokeWidth={layer.moe ? 2.5 : 2}
                  className={layer.moe ? 'fill-paper-000 stroke-signal-700' : 'fill-paper-000 stroke-rule-heavy'}
                />
                <text x="320" y={89 + i * 54} textAnchor="middle" fontSize="11.5" className="fill-ink-900 font-mono">{layer.name}</text>
                {i < 4 ? (
                  <line x1="320" y1={104 + i * 54} x2="320" y2={116 + i * 54} className="stroke-rule-hair" strokeWidth="2" markerEnd="url(#me-arrow)" />
                ) : null}
              </g>
            ))}

            <text x="480" y={92} fontSize="11" className="fill-ink-500 font-mono">recurrent core:</text>
            <text x="480" y={110} fontSize="11" className="fill-ink-500 font-mono">cheap, kept dense</text>
            <text x="480" y={146} fontSize="11" className="fill-ink-700 font-mono">between layers:</text>
            <text x="480" y={164} fontSize="11" className="fill-ink-700 font-mono">spend capacity here,</text>
            <text x="480" y={182} fontSize="11" className="fill-ink-700 font-mono">applied convolutionally</text>
            <text x="480" y={200} fontSize="10.5" className="fill-ink-300 font-mono">(same weights each position)</text>

            <text x="320" y="368" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              abstract p.1 — up to 137B parameters inside those purple layers alone
            </text>
            <text x="320" y="400" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              the pattern modern MoEs still follow: sparse blocks between cheap ones
            </text>
          </g>

          {/* ---- state 4: results ---------------------------------------------------- */}
          <g className={stateClass(active, 4)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Capacity without the compute bill
            </text>

            <rect x="70" y="66" width="500" height="72" rx="3" strokeWidth="2.5" className="fill-paper-000 stroke-signal-700" />
            <text x="94" y="98" fontSize="13" className="fill-ink-900 font-mono">&gt;1000× model capacity</text>
            <text x="94" y="122" fontSize="11" className="fill-ink-500 font-mono">vs dense baselines · minor efficiency losses · abstract p.1</text>
            <text x="546" y="106" textAnchor="end" fontSize="15" className="fill-ink-900 font-mono">137B</text>

            <rect x="70" y="156" width="500" height="72" rx="3" className="fill-paper-000 stroke-rule-hair" />
            <text x="94" y="188" fontSize="13" className="fill-ink-900 font-mono">24% lower perplexity</text>
            <text x="94" y="212" fontSize="11" className="fill-ink-500 font-mono">4096-expert model vs baseline · 1-Billion-Word test set · p.6</text>
            <text x="546" y="196" textAnchor="end" fontSize="15" className="fill-ink-900 font-mono">−24%</text>

            <rect x="70" y="246" width="500" height="72" rx="3" className="fill-paper-000 stroke-rule-hair" />
            <text x="94" y="278" fontSize="13" className="fill-ink-900 font-mono">equal op budgets</text>
            <text x="94" y="302" fontSize="11" className="fill-ink-500 font-mono">all models ≈ 8 million ops/timestep — capacity was free, speed was not spent · Fig. 2</text>
            <text x="546" y="286" textAnchor="end" fontSize="13" className="fill-ink-900 font-mono">≈8M ops</text>

            <text x="320" y="366" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              the idea slept for years, then woke up as the architecture of frontier models
            </text>
            <text x="320" y="400" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              Mixtral, DeepSeek-V3, Qwen3 and gpt-oss all run this play
            </text>
          </g>

          <defs>
            <marker id="me-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink-500" />
            </marker>
            <marker id="me-arrow-signal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-signal-700" />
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
    title: 'The dense tax',
    body: [
      'In a conventional network every parameter runs on every example, so capacity and compute scale together forever. But any given input activates only a fraction of what the network knows — the rest is idle weight you paid to move anyway.',
    ],
  },
  {
    title: 'A learned switchboard',
    body: [
      'The mixture-of-experts layer holds dozens to thousands of parallel feed-forward blocks and a tiny gating network that scores them all per input. A softmax with sparsity picks the top few; only their outputs are computed and summed, weighted by gate value.',
    ],
  },
  {
    title: 'Keeping everyone employed',
    body: [
      'Untrained gates collapse onto favourites: winners strengthen, losers starve, capacity evaporates. Two auxiliary losses — importance and load — plus trainable noise injected before selection keep traffic spread across experts, which is what makes a thousand-fold capacity claim honest.',
    ],
  },
  {
    title: 'Slotted into the era’s stack',
    body: [
      'This paper built language models from stacked LSTMs and inserted MoE layers between them, applied convolutionally so one giant layer serves every position in the sequence. The recurrent spine stays cheap; the sparse blocks carry the parameters.',
    ],
  },
  {
    title: 'Proof, then dormancy, then everything',
    body: [
      'On the Billion Word benchmark at matched operation budgets, the largest configuration cut perplexity by nearly a quarter while carrying over a hundred billion sparse parameters. The idea waited out the Transformer transition — then became the standard way to build very large open models, exactly as this site’s /models page documents.',
    ],
  },
];

'use client';

import { stateFor as stateClass, useChapters } from './Scrolly';

/**
 * The Mamba walkthrough, scroll-driven.
 *
 * Five states: attention's quadratic bill, classical SSMs as a fixed lens,
 * the selection mechanism (input-dependent B, C, Δ), the hardware-aware scan,
 * and the results — 3B matching 2× Transformers at 4–5× the throughput.
 */

export function MambaFigure() {
  const { ref, active } = useChapters(5);

  return (
    <div ref={ref} data-active-step={active} className="grid gap-6 md:grid-cols-scrolly">
      <div className="self-start md:sticky md:top-10">
        <svg
          viewBox="0 0 640 430"
          className="h-auto w-full"
          role="img"
          aria-label="An interactive diagram of Mamba: attention's quadratic cost grid versus linear recurrence, a state space model compressing history into one state, the selection mechanism making its dynamics input-dependent, the fused hardware-aware scan kernel, and benchmark results."
        >
          {/* ---- state 0: the quadratic bill ---------------------------------- */}
          <g className={stateClass(active, 0)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Attention taxes every token against every token
            </text>

            {Array.from({ length: 8 }).map((_, r) =>
              Array.from({ length: 8 }).map((_, c) => (
                <rect
                  key={`${r}-${c}`}
                  x={70 + c * 30}
                  y={60 + r * 30}
                  width="26"
                  height="26"
                  rx="2"
                  className={c <= r ? 'fill-ink-300' : 'fill-paper-100 stroke-rule-faint'}
                />
              )),
            )}
            <text x="310" y="318" fontSize="11.5" className="fill-ink-500 font-mono">
              causal attention: half of an N×N grid
            </text>

            <rect x="380" y="80" width="200" height="40" rx="3" className="fill-paper-200 stroke-rule-hair" />
            <text x="480" y="105" textAnchor="middle" fontSize="11.5" className="fill-ink-900 font-mono">context grows → cost grows²</text>
            <rect x="380" y="140" width="200" height="40" rx="3" strokeWidth="2.5" className="fill-paper-000 stroke-signal-700" />
            <text x="480" y="165" textAnchor="middle" fontSize="11.5" className="fill-ink-900 font-mono">goal: grow¹, remember more</text>

            <text x="320" y="240" fontSize="12.5" className="fill-ink-700 font-mono">
              recurrence pays that price…
            </text>
            {Array.from({ length: 8 }).map((_, i) => (
              <g key={i}>
                <rect x={70 + i * 66} y="270" width="46" height="34" rx="3" className="fill-paper-000 stroke-rule-heavy" />
                {i < 7 ? (
                  <line x1={116 + i * 66} y1="287" x2={132 + i * 66} y2="287" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#mb-arrow)" />
                ) : null}
              </g>
            ))}
            <text x="320" y="340" fontSize="11.5" className="fill-ink-500 font-mono">
              …but classic RNNs forgot, trained slowly, and lost to attention anyway
            </text>
            <text x="320" y="382" fontSize="12" className="fill-ink-900 font-mono">
              Mamba’s claim: keep the line, regain the memory
            </text>
          </g>

          {/* ---- state 1: an SSM -------------------------------------------------- */}
          <g className={stateClass(active, 1)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              A state space model is a shaped funnel
            </text>

            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect x="70" y={84 + i * 62} width="120" height="42" rx="3" className="fill-paper-200 stroke-rule-hair" />
                <text x="130" y={110 + i * 62} textAnchor="middle" fontSize="11" className="fill-ink-900 font-mono">
                  x(t){i === 0 ? '' : ''}
                </text>
                <path d={`M 194 ${105 + i * 62} L 250 ${105 + i * 62}`} fill="none" className="stroke-rule-hair" strokeWidth="2" markerEnd="url(#mb-arrow)" />
              </g>
            ))}

            <rect x="254" y="96" width="150" height="150" rx="4" strokeWidth="2.5" className="fill-paper-000 stroke-signal-700" />
            <text x="329" y="136" textAnchor="middle" fontSize="13" className="fill-ink-900 font-mono">h′(t) = A·h + B·u</text>
            <text x="329" y="162" textAnchor="middle" fontSize="13" className="fill-ink-900 font-mono">y(t) = C·h</text>
            <text x="329" y="196" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">state evolves by A,</text>
            <text x="329" y="214" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">input enters via B,</text>
            <text x="329" y="232" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">output read through C</text>

            <path d="M 408 170 L 448 170" fill="none" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#mb-arrow)" />
            <text x="497" y="176" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">y(t)</text>

            <text x="320" y="292" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              the entire past is compressed into h — one fixed-size memory
            </text>
            <text x="320" y="330" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              S4 made these work at scale by viewing them as convolutions when A,B,C are fixed
            </text>
            <text x="320" y="368" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              brilliant on audio — mediocre at language, which keeps changing its mind
            </text>
          </g>

          {/* ---- state 2: selection ----------------------------------------------- */}
          <g className={stateClass(active, 2)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              The fix: let the input steer the funnel
            </text>

            {['the', 'cat', 'sat', 'on', 'a', 'mat'].map((tok, i) => {
              const important = tok === 'cat' || tok === 'sat';
              return (
                <g key={tok}>
                  <rect x={64 + i * 88} y="70" width="72" height="40" rx="3" className={important ? 'fill-paper-000 stroke-signal-700' : 'fill-paper-200 stroke-rule-faint'} strokeWidth={important ? 2.5 : 1} />
                  <text x={100 + i * 88} y={95} textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">{tok}</text>
                  <path d={`M ${100 + i * 88} 114 L ${100 + i * 88} ${important ? 158 : 158}`} strokeDasharray={important ? undefined : '3 3'} className={important ? 'stroke-signal-700' : 'stroke-rule-faint'} strokeWidth={important ? 2.5 : 1.5} />
                  <text x={100 + i * 88} y={178} textAnchor="middle" fontSize="10" className={important ? 'fill-ink-900 font-mono' : 'fill-ink-300 font-mono'}>
                    {important ? 'remember' : 'skim'}
                  </text>
                </g>
              );
            })}

            <rect x="150" y="212" width="340" height="56" rx="3" strokeWidth="2.5" className="fill-paper-000 stroke-signal-700" />
            <text x="320" y="236" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">B, C, Δ become functions of the token</text>
            <text x="320" y="256" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">Δ gates how hard each input writes into the state</text>

            <text x="320" y="308" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              content-aware forgetting and recall — without any attention scores
            </text>
            <text x="320" y="346" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              the cost: no longer a plain convolution, so training must run it step by step…
            </text>
            <text x="320" y="384" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              which brings us to silicon
            </text>
          </g>

          {/* ---- state 3: the scan --------------------------------------------------- */}
          <g className={stateClass(active, 3)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Make the sequential thing parallel anyway
            </text>

            <rect x="60" y="66" width="250" height="150" rx="4" className="fill-none stroke-rule-faint" />
            <text x="185" y="90" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">naive loop</text>
            {Array.from({ length: 6 }).map((_, i) => (
              <g key={i}>
                <rect x={84 + (i % 3) * 74} y={108 + Math.floor(i / 3) * 44} width="54" height="32" rx="3" className="fill-paper-200 stroke-rule-hair" opacity={i === 0 ? 1 : 0.35} />
                {i === 0 ? (
                  <path d="M 111 124 C 60 160, 60 190, 80 196" fill="none" strokeDasharray="4 3" className="stroke-rule-heavy" strokeWidth="1.5" markerEnd="url(#mb-arrow)" />
                ) : null}
              </g>
            ))}
            <text x="185" y="204" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">one state at a time, HBM round-trips each step</text>

            <path d="M 322 140 L 360 140" fill="none" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#mb-arrow)" />

            <rect x="372" y="66" width="210" height="150" rx="4" className="fill-none stroke-signal-700" />
            <text x="477" y="90" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">fused scan</text>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={392 + (i % 2) * 94} y={106 + Math.floor(i / 2) * 44} width="76" height="32" rx="3" className="fill-paper-000 stroke-rule-heavy" strokeWidth="2" />
            ))}
            <text x="477" y="204" textAnchor="middle" fontSize="10.5" className="fill-ink-700 font-mono">
              states stay in SRAM; scan + gate + matmul in one kernel
            </text>

            <text x="320" y="262" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              parallel prefix scan over a thousand tiny recurrences
            </text>
            <text x="320" y="304" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">
              20–40× faster than a standard PyTorch scan
            </text>
            <text x="320" y="342" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              inference needs no KV cache — so batch size stops being a memory fight
            </text>
            <text x="320" y="386" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              p.15, Figure 8 discussion
            </text>
          </g>

          {/* ---- state 4: results ------------------------------------------------------ */}
          <g className={stateClass(active, 4)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              What the recipe scored
            </text>

            {[
              { name: 'Transformer 3B', val: 'baseline', w: 220, lit: false },
              { name: 'Mamba 3B', val: 'outperforms it', w: 260, lit: true },
              { name: 'Transformer 6B+', val: '= matched', w: 260, lit: false },
            ].map((row, i) => (
              <g key={row.name}>
                <text x="70" y={92 + i * 66} fontSize="12.5" className="fill-ink-900 font-mono">{row.name}</text>
                <rect x="70" y={104 + i * 66} width={row.w} height="24" rx="2" className={row.lit ? 'fill-signal-700' : 'fill-ink-300'} />
                <text x={row.w + 86} y={122 + i * 66} fontSize="11.5" className="fill-ink-700 font-mono">{row.val}</text>
              </g>
            ))}
            <text x="70" y="292" fontSize="10.5" className="fill-ink-500 font-mono">
              schematic — bar lengths rank the outcomes, they measure nothing
            </text>

            <rect x="70" y="300" width="500" height="52" rx="3" className="fill-paper-000 stroke-rule-hair" />
            <text x="320" y="322" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">
              pretraining loss ↓ · zero-shot downstream ↑ across tasks
            </text>
            <text x="320" y="342" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">
              abstract p.1 — “matches Transformers twice its size”
            </text>

            <text x="320" y="388" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              4–5× inference throughput · linear scaling with sequence length
            </text>
          </g>

          <defs>
            <marker id="mb-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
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
    title: 'The bill attention hands you',
    body: [
      'Transformers pay for their quality twice: once in training, where every token attends to every other, and again at inference, where the KV cache grows with context. Recurrent models avoid both bills but historically delivered worse quality. Mamba argues you can refuse the bill and keep the quality.',
    ],
  },
  {
    title: 'A state space model, briefly',
    body: [
      'Structured SSMs evolve a hidden state with linear equations and read outputs out of it — the whole history compressed into a fixed-size vector. With fixed parameters they can be computed either as a recurrence or as one long convolution, which is what made S4 genuinely fast. But a fixed lens treats every input identically.',
    ],
  },
  {
    title: 'Selection: the one-word idea',
    body: [
      'Make B, C and the step size Δ functions of the current token. Now the model can pass through filler, write hard when something matters, and stop propagating noise — the recurrent analogue of attention’s selectivity, recovered without ever comparing tokens pairwise. This is what fixed language modelling, where relevance shifts word by word.',
    ],
  },
  {
    title: 'Then engineer around the trade',
    body: [
      'Input-dependence kills the convolution view, leaving a slow-looking sequential scan. Mamba’s answer lives below the framework: a single fused GPU kernel that runs the recurrence as a parallel scan while states never leave fast SRAM — twenty to forty times faster than the obvious implementation.',
    ],
  },
  {
    title: 'The scoreboard',
    body: [
      'At three billion parameters, Mamba beats same-size Transformers on pretraining loss and downstream tasks, and matches Transformers twice its size — while serving four to five times higher inference throughput because there is no cache to carry. One architecture paper did not end the Transformer era, but it ended the argument that alternatives were inherently second-rate.',
    ],
  },
];

'use client';

import { stateFor as stateClass, useChapters } from './Scrolly';

/**
 * The diffusion walkthrough, scroll-driven.
 *
 * Five states: the forward noising chain, the learned reverse chain, the
 * ε-prediction objective and what it bought on CIFAR-10, the U-Net, and the
 * two loops (training / sampling) side by side. Noise density in each tile is
 * drawn literally — more dots, more Gaussian.
 */

const CHAIN = 7;

/** Deterministic pseudo-speckle per tile so SSR and client render identically. */
function speckles(tile: number): [number, number][] {
  const pts: [number, number][] = [];
  let seed = 17 + tile * 29;
  for (let i = 0; i < tile * 5; i++) {
    seed = (seed * 16807) % 2147483647;
    const x = 14 + (seed % 36);
    seed = (seed * 16807) % 2147483647;
    const y = 14 + (seed % 36);
    pts.push([x, y]);
  }
  return pts;
}

export function DdpmFigure() {
  const { ref, active } = useChapters(5);

  return (
    <div ref={ref} data-active-step={active} className="grid gap-6 md:grid-cols-scrolly">
      <div className="sticky top-6 self-start md:top-10">
        <svg
          viewBox="0 0 640 430"
          className="h-auto w-full"
          role="img"
          aria-label="An interactive diagram of a denoising diffusion model: an image gradually dissolving into Gaussian noise along the forward chain, the learned reverse chain predicting the noise at every step, the U-Net that does it, and the training versus sampling loops."
        >
          {/* ---- state 0: forward chain ------------------------------------- */}
          <g className={stateClass(active, 0)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Forward: destroy the image gently
            </text>
            {Array.from({ length: CHAIN }).map((_, t) => {
              const x = 46 + t * 82;
              const fade = 1 - (t / (CHAIN - 1)) * 0.85;
              return (
                <g key={t}>
                  {t > 0 ? (
                    <line
                      x1={x - 34}
                      y1={110}
                      x2={x - 44}
                      y2={110}
                      className="stroke-rule-heavy"
                      strokeWidth="2"
                      markerEnd="url(#df-arrow)"
                    />
                  ) : null}
                  <rect x={x} y={80} width="64" height="60" rx="4" className="fill-paper-000 stroke-rule-heavy" />
                  {/* a simple scene: sun + ground */}
                  <circle cx={x + 22} cy={100} r="9" fill={`rgba(15,20,26,${fade})`} />
                  <rect x={x + 8} y={120} width={48} height={4} rx={2} fill={`rgba(15,20,26,${fade})`} />
                  {speckles(t).map(([sx, sy], i) => (
                    <circle key={i} cx={x + sx} cy={80 + sy} r="1.6" className="fill-ink-300" />
                  ))}
                </g>
              );
            })}
            <text x="320" y="196" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              {'q(x_t | x_{t−1}) — a thousand tiny nudges of Gaussian noise'}
            </text>
            <text x="320" y="230" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              β grows linearly from 10⁻⁴ to 0.02 — until signal is gone entirely
            </text>
            <text x="320" y="272" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              (speckle density above is literal: more dots = more noise)
            </text>
          </g>

          {/* ---- state 1: reverse chain -------------------------------------- */}
          <g className={stateClass(active, 1)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Reverse: learn to walk back
            </text>
            {Array.from({ length: CHAIN }).map((_, idx) => {
              const t = CHAIN - 1 - idx;
              const x = 46 + idx * 82;
              const fade = 1 - (t / (CHAIN - 1)) * 0.85;
              return (
                <g key={idx}>
                  {idx > 0 ? (
                    <line
                      x1={x + 30}
                      y1={110}
                      x2={x + 40}
                      y2={110}
                      className="stroke-signal-700"
                      strokeWidth="2.5"
                      markerEnd="url(#df-arrow-signal)"
                    />
                  ) : null}
                  <rect x={x} y={80} width="64" height="60" rx="4" className="fill-paper-000 stroke-rule-heavy" />
                  <circle cx={x + 22} cy={100} r="9" fill={`rgba(15,20,26,${fade})`} />
                  <rect x={x + 8} y={120} width={48} height={4} rx={2} fill={`rgba(15,20,26,${fade})`} />
                  {speckles(t).map(([sx, sy], i) => (
                    <circle key={i} cx={x + sx} cy={80 + sy} r="1.6" className="fill-signal-500" />
                  ))}
                  <text x={x + 32} y={158} textAnchor="middle" fontSize="10" className="fill-ink-300 font-mono">
                    x{t === 0 ? '₀' : t}
                  </text>
                </g>
              );
            })}

            <text x="320" y="204" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              start from pure static — the model predicts the noise ε inside the current image
            </text>
            <text x="320" y="238" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              subtract a little of it, one thousand times
            </text>

            <rect x="180" y="272" width="280" height="56" rx="3" className="fill-paper-200 stroke-rule-hair" />
            <text x="320" y="296" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">
              {'x_{t−1} = 1/√α_t · (x_t − β_t·ε_θ(x_t, t)/√(1−ᾱ_t)) + σ_t z'}
            </text>
            <text x="320" y="316" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">
              Algorithm 2 — sampling resembles Langevin dynamics with a learned gradient
            </text>
          </g>

          {/* ---- state 2: predict the noise ------------------------------------ */}
          <g className={stateClass(active, 2)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Predicting ε was the trick
            </text>

            <text x="320" y="66" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              L_simple = ‖ ε − ε_θ(√ᾱ_t·x₀ + √(1−ᾱ_t)·ε, t) ‖²
            </text>

            {[
              { name: 'predict µ̃ (the bound)', is: '7.67 ± 0.13', fid: '13.51', y: 108 },
              { name: 'predict ε (L_simple)', is: '9.46 ± 0.11', fid: '3.17', y: 208 },
            ].map((row, i) => {
              const lit = i === 1;
              return (
                <g key={row.name}>
                  <text x="70" y={row.y} fontSize="12.5" className="fill-ink-900 font-mono">{row.name}</text>
                  <rect
                    x="70"
                    y={row.y + 12}
                    width={(Number(row.is.split(' ')[0]) / 10) * 260}
                    height="26"
                    rx="2"
                    className={lit ? 'fill-signal-700' : 'fill-ink-300'}
                  />
                  <text x={(Number(row.is.split(' ')[0]) / 10) * 260 + 84} y={row.y + 31} fontSize="13" className="fill-ink-900 font-mono">
                    Inception {row.is}
                  </text>
                  <text x="70" y={row.y + 58} fontSize="11.5" className="fill-ink-500 font-mono">
                    FID {row.fid} · CIFAR-10, unconditional
                  </text>
                </g>
              );
            })}

            <text x="320" y="330" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              Tables 1–2, p.5 — a weighted, simplified variational beat the exact bound
            </text>
            <text x="320" y="376" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              FID 3.17 was the best published number for unconditional CIFAR-10 at the time
            </text>
          </g>

          {/* ---- state 3: the U-Net ---------------------------------------------- */}
          <g className={stateClass(active, 3)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              One U-Net, told which step it is on
            </text>

            {/* encoder stem */}
            {[0, 1, 2].map((lvl) => (
              <g key={`enc${lvl}`}>
                <rect x={90 + lvl * 74} y={90 - lvl * 8} width={54 - lvl * 6} height={54 - lvl * 6} rx="3" className="fill-paper-200 stroke-rule-heavy" />
                {lvl < 2 ? (
                  <line x1={144 + lvl * 74} y1={117 - lvl * 8} x2={160 + lvl * 74} y2={117 - (lvl + 1) * 8} className="stroke-rule-hair" strokeWidth="2" markerEnd="url(#df-arrow)" />
                ) : null}
              </g>
            ))}

            {/* bottleneck */}
            <rect x="288" y="62" width="64" height="64" rx="3" strokeWidth="2.5" className="fill-paper-000 stroke-signal-700" />
            <text x="320" y="88" textAnchor="middle" fontSize="10" className="fill-ink-900 font-mono">self-</text>
            <text x="320" y="102" textAnchor="middle" fontSize="10" className="fill-ink-900 font-mono">attention</text>
            <text x="320" y="118" textAnchor="middle" fontSize="9.5" className="fill-ink-500 font-mono">16×16</text>

            {/* decoder stem */}
            {[2, 1, 0].map((lvl) => (
              <g key={`dec${lvl}`}>
                <rect x={496 - lvl * 74 - (54 - lvl * 6)} y={90 - lvl * 8} width={54 - lvl * 6} height={54 - lvl * 6} rx="3" className="fill-paper-200 stroke-rule-heavy" />
              </g>
            ))}
            <line x1="352" y1="94" x2="380" y2="94" className="stroke-rule-hair" strokeWidth="2" markerEnd="url(#df-arrow)" />

            {/* skip connections */}
            {[0, 1].map((lvl) => (
              <path
                key={lvl}
                d={`M ${117 + lvl * 74} ${86 - lvl * 8} C ${200 + lvl * 60} ${40 - lvl * 6}, ${420 - lvl * 60} ${40 - lvl * 6}, ${523 - lvl * 74} ${86 - lvl * 8}`}
                fill="none"
                strokeDasharray="4 4"
                className="stroke-rule-faint"
                strokeWidth="1.5"
              />
            ))}
            <text x="320" y="52" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">
              skip wires carry detail across (same grammar ResNet popularised)
            </text>

            {/* timestep conditioning */}
            <rect x="240" y="220" width="160" height="44" rx="3" className="fill-paper-200 stroke-rule-hair" />
            <text x="320" y="240" textAnchor="middle" fontSize="11" className="fill-ink-900 font-mono">t → sinusoidal embedding</text>
            <text x="320" y="256" textAnchor="middle" fontSize="10" className="fill-ink-500 font-mono">added into every layer</text>
            <line x1="320" y1="218" x2="320" y2="130" className="stroke-rule-faint" strokeWidth="2" markerEnd="url(#df-arrow)" />

            <text x="320" y="310" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              group normalisation throughout · backbone kin to PixelCNN++
            </text>
            <text x="320" y="352" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              the same net runs all 1000 steps — only t changes its mind
            </text>
          </g>

          {/* ---- state 4: two loops ------------------------------------------------ */}
          <g className={stateClass(active, 4)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Training loop vs sampling loop
            </text>

            {/* training loop */}
            <rect x="50" y="70" width="250" height="250" rx="4" className="fill-none stroke-rule-faint" />
            <text x="175" y="96" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">train</text>
            {[
              'pick an image x₀',
              'pick a random step t',
              'add exactly that much noise',
              'ask U-Net for ε',
              'one gradient step on ‖ε − ε_θ‖²',
            ].map((s, i) => (
              <g key={s}>
                <rect x="76" y={112 + i * 40} width="198" height="30" rx="3" className="fill-paper-200 stroke-rule-hair" />
                <text x="175" y={132 + i * 40} textAnchor="middle" fontSize="10.5" className="fill-ink-900 font-mono">{s}</text>
              </g>
            ))}
            <path d="M 76 296 C 56 296, 56 127, 72 127" fill="none" strokeDasharray="5 4" className="stroke-signal-700" strokeWidth="2" markerEnd="url(#df-arrow-signal)" />

            {/* sampling loop */}
            <rect x="340" y="70" width="250" height="250" rx="4" className="fill-none stroke-rule-faint" />
            <text x="465" y="96" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">sample</text>
            {[
              'draw x_T from pure N(0, I)',
              'for t = T … 1:',
              '   predict ε in current frame',
              '   subtract a slice of it',
              'after 1000 steps: read x₀ off',
            ].map((s, i) => (
              <text key={i} x="365" y={132 + i * 38} fontSize="10.5" className="fill-ink-900 font-mono">
                {s}
              </text>
            ))}
            <path d="M 366 296 C 346 296, 346 145, 362 145" fill="none" strokeDasharray="5 4" className="stroke-signal-700" strokeWidth="2" markerEnd="url(#df-arrow-signal)" />

            <text x="320" y="368" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              training sees random single steps; sampling must survive all thousand in sequence
            </text>
            <text x="320" y="400" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              that mismatch is why quality, not speed, is the story here
            </text>
          </g>

          <defs>
            <marker id="df-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink-500" />
            </marker>
            <marker id="df-arrow-signal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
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
    title: 'First, destroy everything',
    body: [
      'The forward process is fixed mathematics, not learning: a Markov chain that adds a whisper of Gaussian noise a thousand times, scaling the surviving signal down by √(1−β) each step so variance stays honest. Because each nudge is tiny, any single transition is trivially invertible in principle.',
    ],
  },
  {
    title: 'Then learn the way back',
    body: [
      'Generation is the reverse chain, started from pure static. The model never has to imagine a whole image at once — only to remove a small, precisely-sized amount of noise from what it currently holds, conditioned on how many steps remain.',
    ],
  },
  {
    title: 'Predict the noise, not the mean',
    body: [
      'Reparameterise so the target becomes the noise itself, then drop the awkward weighting term. That simplified objective trained better than the exact variational bound: Inception score 9.46 against 7.67, FID 3.17 against 13.51 — state of the art for unconditional CIFAR-10 at publication.',
    ],
  },
  {
    title: 'The machine under the hood',
    body: [
      'A U-Net with group normalisation, self-attention at the 16×16 feature resolution, and the step index t fed everywhere as a sinusoidal embedding. The same weights serve every step; knowing “how noisy am I?” is part of the input, not a separate model.',
    ],
  },
  {
    title: 'Two loops, one asymmetry',
    body: [
      'Training visits one random step per example; sampling must traverse all thousand in order. The paper accepts that cost for quality — and that trade is the fork in the road modern generative models drove through.',
    ],
  },
];

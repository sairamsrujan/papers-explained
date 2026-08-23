'use client';

import { stateFor as stateClass, useChapters } from './Scrolly';

/**
 * The residual learning walkthrough, scroll-driven.
 *
 * Six states, one figure: the degradation problem, the shortcut fix, Table 2's
 * opposite fates at equal depth, the family up to 152 layers, the end-to-end
 * pipeline, and the results. Every number shown is rendered by the page beside
 * its citation; inside this figure only measured values appear.
 *
 * States are plain SVG groups whose visibility follows the active chapter, so
 * the figure is fully readable before hydration and without JavaScript.
 */

// Table 2, p.5 — top-1 error (%), 10-crop testing.
const BARS = [
  { key: 'plain18', label: 'plain-18', err: 27.94, residual: false },
  { key: 'plain34', label: 'plain-34', err: 28.54, residual: false },
  { key: 'res18', label: 'ResNet-18', err: 27.88, residual: true },
  { key: 'res34', label: 'ResNet-34', err: 25.03, residual: true },
];

const ERR_MIN = 24;
const ERR_MAX = 29;
const barH = (err: number) => ((err - ERR_MIN) / (ERR_MAX - ERR_MIN)) * 150 + 40;

// Table 1, p.5 — residual building blocks per configuration.
const FAMILY = [
  { name: '18', blocks: 8 },
  { name: '34', blocks: 16 },
  { name: '50', blocks: 49 },
  { name: '101', blocks: 100 },
  { name: '152', blocks: 151 },
];

const PIPELINE = [
  { label: 'input', sub: '224×224' },
  { label: 'conv 7×7, 64, /2', sub: '112×112' },
  { label: 'max pool, /2', sub: '56×56' },
  { label: 'res2 · 64', sub: '56×56' },
  { label: 'res3 · 128', sub: '28×28' },
  { label: 'res4 · 256', sub: '14×14' },
  { label: 'res5 · 512', sub: '7×7' },
  { label: 'global avg pool', sub: '1×1' },
  { label: 'fc 1000', sub: 'softmax' },
];

export function ResNetFigure() {
  const { ref, active } = useChapters(6);

  return (
    <div ref={ref} data-active-step={active} className="grid gap-6 md:grid-cols-scrolly">
      {/* ------------------------------- the sticky figure ------------------ */}
      <div className="sticky top-6 self-start md:top-10">
        <svg
          viewBox="0 0 640 430"
          className="h-auto w-full"
          role="img"
          aria-label="An interactive diagram of the degradation problem, the residual block, ImageNet error rates from Table 2, the model family up to 152 layers, and the end-to-end network pipeline."
        >
          {/* ---- state 0: the degradation problem ------------------------- */}
          <g className={stateClass(active, 0)}>
            <text x="24" y="30" fontSize="13" className="fill-ink-900 font-mono">
              Deeper should mean better…
            </text>
            {[0, 1].map((col) => (
              <g key={col} transform={`translate(${90 + col * 260}, 70)`}>
                {Array.from({ length: col === 0 ? 7 : 14 }).map((_, i) => (
                  <rect
                    key={i}
                    x={(col === 0 ? 60 : 30)}
                    y={i * 18}
                    width={col === 0 ? 36 : 96}
                    height="12"
                    rx="2"
                    className="fill-paper-200 stroke-rule-hair"
                  />
                ))}
                <polyline
                  points={
                    col === 0
                      ? '60,140 78,132 96,126 114,124'
                      : '30,268 48,238 66,214 84,204 102,200 120,198'
                  }
                  fill="none"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="stroke-signal-700 transition-opacity duration-slow"
                />
                <text
                  x={col === 0 ? 78 : 78}
                  y={col === 0 ? 168 : 300}
                  textAnchor="middle"
                  fontSize="12"
                  className="fill-ink-700 font-mono"
                >
                  {col === 0 ? '20 layers' : '56 layers'}
                </text>
                <text
                  x={col === 0 ? 78 : 78}
                  y={col === 0 ? 186 : 318}
                  textAnchor="middle"
                  fontSize="11"
                  className="fill-ink-500 font-mono"
                >
                  {col === 0 ? 'training error ↓' : 'training error rises'}
                </text>
              </g>
            ))}
            <text x="320" y="416" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              shape after Figure 1 of the paper — curves printed without axes
            </text>
          </g>

          {/* ---- state 1: the residual block -------------------------------- */}
          <g className={stateClass(active, 1)}>
            <text x="24" y="30" fontSize="13" className="fill-ink-900 font-mono">
              Learn the difference, keep the rest
            </text>

            <circle cx="110" cy="230" r="26" className="fill-paper-000 stroke-ink-900" strokeWidth="2" />
            <text x="110" y="236" textAnchor="middle" fontSize="15" className="fill-ink-900 font-mono">x</text>

            <rect x="220" y="130" width="130" height="42" rx="3" className="fill-paper-200 stroke-rule-heavy" />
            <text x="285" y="156" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">weight layer</text>
            <rect x="220" y="196" width="130" height="42" rx="3" className="fill-paper-200 stroke-rule-heavy" />
            <text x="285" y="222" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">ReLU</text>
            <rect x="220" y="262" width="130" height="42" rx="3" className="fill-paper-200 stroke-rule-heavy" />
            <text x="285" y="288" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">weight layer</text>

            <line x1="136" y1="230" x2="216" y2="230" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#rn-arrow)" />
            <path d="M 170 230 L 170 350 L 420 350" fill="none" className="stroke-rule-faint" strokeWidth="2" />
            <line x1="354" y1="230" x2="394" y2="230" className="stroke-rule-heavy" strokeWidth="2" />

            {/* the shortcut — the paper's one idea */}
            <path
              d="M 110 204 C 110 110, 400 110, 428 210"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              className="stroke-signal-700"
              markerEnd="url(#rn-arrow-signal)"
            />
            <text x="272" y="92" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">
              identity shortcut — x passes through untouched
            </text>

            <circle cx="432" cy="230" r="24" className="fill-paper-000 stroke-ink-900" strokeWidth="2" />
            <text x="432" y="237" textAnchor="middle" fontSize="17" className="fill-ink-900 font-mono">+</text>

            <line x1="456" y1="230" x2="520" y2="230" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#rn-arrow)" />
            <text x="538" y="236" fontSize="15" className="fill-ink-900 font-mono">y</text>

            <text x="320" y="392" textAnchor="middle" fontSize="13" className="fill-ink-700 font-mono">
              y = F(x) + x   —   if the layers are useless, F(x) can simply go to zero
            </text>
          </g>

          {/* ---- state 2: same depth, opposite fate -------------------------- */}
          <g className={stateClass(active, 2)}>
            <text x="24" y="30" fontSize="13" className="fill-ink-900 font-mono">
              Top-1 error, ImageNet — Table 2
            </text>
            <line x1="70" y1="380" x2="600" y2="380" className="stroke-rule-heavy" strokeWidth="2" />
            {BARS.map((bar, i) => {
              const x = 110 + i * 130;
              const h = barH(bar.err);
              return (
                <g key={bar.key}>
                  <rect
                    x={x}
                    y={380 - h}
                    width="72"
                    height={h}
                    rx="2"
                    className={`transition-all duration-slower ease-standard ${
                      bar.residual ? 'fill-signal-700' : 'fill-ink-300'
                    }`}
                  />
                  <text x={x + 36} y={374 - h} textAnchor="middle" fontSize="13" className="fill-ink-900 font-mono">
                    {bar.err.toFixed(2)}
                  </text>
                  <text x={x + 36} y="402" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
                    {bar.label}
                  </text>
                </g>
              );
            })}
            <text x="320" y="424" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              grey = plain networks · purple = with shortcuts — deeper helps only there
            </text>
          </g>

          {/* ---- state 3: the family ---------------------------------------- */}
          <g className={stateClass(active, 3)}>
            <text x="24" y="30" fontSize="13" className="fill-ink-900 font-mono">
              One recipe, five depths
            </text>
            {FAMILY.map((fam, i) => {
              const x = 80 + i * 108;
              const h = 40 + (fam.blocks / 151) * 240;
              return (
                <g key={fam.name}>
                  {Array.from({ length: Math.min(fam.blocks, 40) }).map((_, b) => {
                    const shown = fam.blocks > 40 ? Math.ceil(h / 9) : fam.blocks;
                    const yy = 340 - (b + 1) * (h / shown);
                    return (
                      <rect
                        key={b}
                        x={x}
                        y={yy}
                        width="52"
                        height={Math.max(3, h / shown - 2)}
                        rx="1"
                        className={b % 3 === 2 && fam.blocks > 40 ? 'fill-paper-200 stroke-rule-hair' : 'fill-paper-000 stroke-rule-heavy'}
                      />
                    );
                  })}
                  <text x={x + 26} y="360" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">
                    {fam.name}
                  </text>
                </g>
              );
            })}
            <text x="320" y="392" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              blocks per network — beyond 34, each block becomes a bottleneck (1×1 → 3×3 → 1×1)
            </text>
          </g>

          {/* ---- state 4: the workflow --------------------------------------- */}
          <g className={stateClass(active, 4)}>
            <text x="24" y="30" fontSize="13" className="fill-ink-900 font-mono">
              End to end — an image becomes a class
            </text>
            {PIPELINE.map((stage, i) => {
              const col = i % 3;
              const row = Math.floor(i / 3);
              const x = 40 + col * 196;
              const y = 70 + row * 106;
              const lit = active >= 4;
              return (
                <g key={stage.label}>
                  <rect
                    x={x}
                    y={y}
                    width="164"
                    height="46"
                    rx="3"
                    className={lit ? 'fill-paper-000 stroke-rule-heavy' : 'fill-paper-200 stroke-rule-hair'}
                  />
                  <text x={x + 82} y={y + 21} textAnchor="middle" fontSize="11.5" className="fill-ink-900 font-mono">
                    {stage.label}
                  </text>
                  <text x={x + 82} y={y + 37} textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">
                    {stage.sub}
                  </text>
                  {col < 2 && i < PIPELINE.length - 1 ? (
                    <line
                      x1={x + 164}
                      y1={y + 23}
                      x2={x + 192}
                      y2={y + 23}
                      className="stroke-rule-heavy"
                      strokeWidth="2"
                      markerEnd="url(#rn-arrow)"
                    />
                  ) : null}
                </g>
              );
            })}
            <text x="320" y="416" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              feature maps shrink while channels widen — spatial detail trades for semantics
            </text>
          </g>

          {/* ---- state 5: the result ----------------------------------------- */}
          <g className={stateClass(active, 5)}>
            <text x="320" y="70" textAnchor="middle" fontSize="13" className="fill-ink-500 font-mono">
              ILSVRC 2015 classification winner
            </text>
            <text x="320" y="180" textAnchor="middle" fontSize="88" className="fill-ink-900 font-mono">
              3.57%
            </text>
            <text x="320" y="230" textAnchor="middle" fontSize="14" className="fill-ink-700 font-mono">
              top-5 error · ensemble of residual nets · ImageNet test
            </text>
            <line x1="170" y1="270" x2="470" y2="270" className="stroke-rule-hair" />
            <text x="320" y="310" textAnchor="middle" fontSize="13" className="fill-ink-700 font-mono">
              single ResNet-152: 4.49% top-5 · 152 layers · 8× deeper than VGG
            </text>
            <text x="320" y="344" textAnchor="middle" fontSize="13" className="fill-ink-700 font-mono">
              CIFAR-10, no augmentation tricks: ResNet-110 lands at 6.43%
            </text>
            <text x="320" y="404" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              abstract p.1 · Table 4 p.6 · Table 6 p.7
            </text>
          </g>

          <defs>
            <marker id="rn-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink-500" />
            </marker>
            <marker id="rn-arrow-signal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-signal-700" />
            </marker>
          </defs>
        </svg>
      </div>

      {/* ------------------------------ the chapters ------------------------ */}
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
    title: 'The wall they hit',
    body: [
      'By 2015 everyone knew depth worked — yet past about twenty layers, plain deep nets trained worse than shallow ones. Not overfitting: the training error itself climbs, visible in the paper’s Figure 1. A deeper model can always represent what a shallower one does — copy its solution and add identity layers — so this is an optimisation failure, not a capacity limit.',
    ],
  },
  {
    title: 'The idea: learn what changes',
    body: [
      'Instead of asking stacked layers to learn a full mapping H(x), let them learn the residual F(x) = H(x) − x, and pass x around them through an identity shortcut. If the extra layers have nothing useful to add, driving F(x) toward zero is easy; recovering the plain mapping is never harder than before. No new parameters — the addition just joins two paths.',
    ],
  },
  {
    title: 'Same depth, opposite fate',
    body: [
      'At eighteen layers everything trains fine. At thirty-four, the plain net gets worse than its shallower twin — while the residual version improves. That crossover is the whole argument: shortcuts did not merely enable extreme depth, they fixed ordinary depth.',
    ],
  },
  {
    title: 'Scaling the recipe',
    body: [
      'Beyond thirty-four layers each block becomes a bottleneck — a 1×1 convolution to compress, the 3×3 that does the work, a 1×1 to expand — keeping compute nearly flat while blocks accumulate. The same design reaches 101 and 152 layers, still cheaper than VGG-19 despite being far deeper.',
    ],
  },
  {
    title: 'The workflow',
    body: [
      'Follow one image through: a strided 7×7 convolution halves it immediately, a max pool halves it again, then four stages of residual blocks trade resolution for channels until a global average pool collapses 7×7×512 features into one 512-vector; a single fully connected layer scores all thousand classes. Nothing exotic — the paper implements it in common libraries, which is part of why it spread.',
    ],
  },
  {
    title: 'What it won',
    body: [
      'The ensemble took first place in ILSVRC 2015 classification at 3.57% top-5 error, with the single 152-layer model at 4.49%. On CIFAR-10 a 110-layer net reached 6.43%, and even a deliberately pathological 1,202-layer version still trained. Skip connections became the default grammar of depth.',
    ],
  },
];

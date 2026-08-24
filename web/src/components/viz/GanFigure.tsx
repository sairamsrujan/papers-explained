'use client';

import { stateFor as stateClass, useChapters } from './Scrolly';

/**
 * The adversarial walkthrough, scroll-driven.
 *
 * Five states: the two-player setup, the alternating loop with gradients
 * flowing back through the discriminator into the generator, the equilibrium
 * theory (two distributions converging, criterion = −log 4 + 2·JSD), the
 * training workflow, and what was measured.
 */

export function GanFigure() {
  const { ref, active } = useChapters(5);

  return (
    <div ref={ref} data-active-step={active} className="grid gap-6 md:grid-cols-scrolly">
      <div className="sticky top-6 self-start md:top-10">
        <svg
          viewBox="0 0 640 430"
          className="h-auto w-full"
          role="img"
          aria-label="An interactive diagram of a generative adversarial network: noise entering a generator, real data and fakes judged by a discriminator, gradients flowing back to teach both players, and the two distributions converging at the optimum."
        >
          {/* ---- state 0: the two players ---------------------------------- */}
          <g className={stateClass(active, 0)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              A forger and a detective
            </text>

            {/* noise prior */}
            {[
              [70, 96], [92, 84], [58, 116], [104, 108], [80, 128], [64, 140], [98, 148], [86, 162],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="3" className="fill-ink-300" />
            ))}
            <rect x="44" y="76" width="88" height="106" rx="4" className="fill-none stroke-rule-faint" />
            <text x="88" y="200" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              z ~ noise
            </text>

            {/* generator */}
            <path d="M 138 129 L 178 129" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#gn-arrow)" />
            <rect x="182" y="100" width="120" height="58" rx="3" className="fill-paper-000 stroke-rule-heavy" strokeWidth="2" />
            <text x="242" y="125" textAnchor="middle" fontSize="13" className="fill-ink-900 font-mono">generator</text>
            <text x="242" y="145" textAnchor="middle" fontSize="11" className="fill-ink-500 font-mono">G(z)</text>

            {/* discriminator */}
            <path d="M 306 129 L 346 129" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#gn-arrow)" />
            {/* real data */}
            <rect x="196" y="230" width="110" height="52" rx="3" className="fill-paper-200 stroke-rule-hair" />
            <text x="251" y="252" textAnchor="middle" fontSize="11.5" className="fill-ink-900 font-mono">real data</text>
            <text x="251" y="270" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">x ~ pdata</text>
            <path d="M 306 256 C 330 256, 330 190, 352 168" fill="none" className="stroke-rule-hair" strokeWidth="2" />

            <rect x="350" y="100" width="120" height="58" rx="3" className="fill-paper-000 stroke-rule-heavy" strokeWidth="2" />
            <text x="410" y="125" textAnchor="middle" fontSize="13" className="fill-ink-900 font-mono">discriminator</text>
            <text x="410" y="145" textAnchor="middle" fontSize="11" className="fill-ink-500 font-mono">real? fake?</text>

            <path d="M 474 129 L 514 129" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#gn-arrow)" />
            <text x="556" y="122" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">D(x)</text>
            <text x="556" y="142" textAnchor="middle" fontSize="11" className="fill-ink-500 font-mono">0 … 1</text>
          </g>

          {/* ---- state 1: the loop ------------------------------------------- */}
          <g className={stateClass(active, 1)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Two losses, opposite directions
            </text>

            <rect x="150" y="90" width="120" height="54" rx="3" className="fill-paper-000 stroke-rule-heavy" strokeWidth="2" />
            <text x="210" y="113" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">generator</text>
            <text x="210" y="132" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">wants D to say “real”</text>

            <rect x="370" y="90" width="120" height="54" rx="3" className="fill-paper-000 stroke-rule-heavy" strokeWidth="2" />
            <text x="430" y="113" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">discriminator</text>
            <text x="430" y="132" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">wants to tell truth</text>

            {/* forward pass */}
            <path d="M 274 117 L 366 117" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#gn-arrow)" />
            <text x="320" y="106" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">fakes →</text>

            {/* adversarial gradient — back through D into G */}
            <path
              d="M 430 148 L 430 208 L 210 208 L 210 152"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="7 5"
              className="stroke-signal-700"
              markerEnd="url(#gn-arrow-signal)"
            />
            <text x="320" y="228" textAnchor="middle" fontSize="11" className="fill-ink-500 font-mono">
              when G trains, its error flows through frozen D back into G’s weights
            </text>

            <rect x="150" y="266" width="340" height="66" rx="3" className="fill-paper-200 stroke-rule-hair" />
            <text x="320" y="292" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">
              min_G max_D V(D, G)
            </text>
            <text x="320" y="316" textAnchor="middle" fontSize="11" className="fill-ink-700 font-mono">
              one minimax objective — the game is the loss function
            </text>

            <text x="320" y="376" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              k discriminator steps per generator step keeps the judge honest
            </text>
          </g>

          {/* ---- state 2: the equilibrium ------------------------------------- */}
          <g className={stateClass(active, 2)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Where the game must end
            </text>

            <line x1="60" y1="300" x2="420" y2="300" className="stroke-rule-heavy" strokeWidth="2" />

            {/* real distribution */}
            <path d="M 80 298 C 130 290, 160 180, 220 176 C 280 180, 310 290, 360 298" fill="none" strokeWidth="2.5" className="stroke-rule-heavy" />
            {/* model distribution, converging */}
            <path d="M 90 298 C 140 284, 175 205, 225 200 C 275 205, 305 284, 355 298" fill="none" strokeWidth="2.5" strokeDasharray="6 4" className="stroke-signal-700" />
            <text x="220" y="156" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">p_data</text>
            <text x="262" y="238" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">p_g → p_data</text>

            {/* discriminator confidence */}
            <line x1="452" y1="120" x2="452" y2="300" className="stroke-rule-faint" />
            <line x1="452" y1="210" x2="560" y2="210" className="stroke-signal-700" strokeWidth="2.5" />
            <text x="506" y="198" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">D*(x) = ½</text>
            <text x="506" y="232" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">cannot tell anymore</text>

            <text x="240" y="342" textAnchor="middle" fontSize="12.5" className="fill-ink-700 font-mono">
              optimum: p_g = p_data · JSD = 0 · criterion = −log 4
            </text>
            <text x="240" y="382" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              Proposition 1–2 and Eq. 6 of the paper — the theory section in three symbols
            </text>
          </g>

          {/* ---- state 3: training workflow ------------------------------------ */}
          <g className={stateClass(active, 3)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              One round of training
            </text>

            {[
              { label: 'sample m noise vectors z', sub: 'z₁…z_m ~ prior', x: 40, y: 70 },
              { label: 'generate m fakes', sub: 'G(zᵢ)', x: 250, y: 70 },
              { label: 'sample m reals', sub: 'x₁…x_m ~ data', x: 250, y: 170 },
              { label: 'ascend D’s gradient k times', sub: 'maximise log D(x) + log(1 − D(G(z)))', x: 60, y: 270 },
              { label: 'one step of G', sub: 'minimise log(1 − D(G(z)))', x: 380, y: 270 },
            ].map((stepItem, i) => (
              <g key={i}>
                <rect x={stepItem.x} y={stepItem.y} width={i === 3 ? 260 : 200} height="56" rx="3" className="fill-paper-000 stroke-rule-heavy" />
                <text
                  x={stepItem.x + (i === 3 ? 130 : 100)}
                  y={stepItem.y + 24}
                  textAnchor="middle"
                  fontSize="11.5"
                  className="fill-ink-900 font-mono"
                >
                  {stepItem.label}
                </text>
                <text
                  x={stepItem.x + (i === 3 ? 130 : 100)}
                  y={stepItem.y + 43}
                  textAnchor="middle"
                  fontSize="10"
                  className="fill-ink-500 font-mono"
                >
                  {stepItem.sub}
                </text>
              </g>
            ))}
            <path d="M 244 98 L 246 98" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#gn-arrow)" />
            <path d="M 350 126 L 350 166" className="stroke-rule-hair" strokeWidth="2" />
            <path d="M 250 198 C 180 198, 170 266, 168 266" fill="none" className="stroke-rule-hair" strokeWidth="2" markerEnd="url(#gn-arrow)" />
            <path d="M 324 298 L 376 298" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#gn-arrow)" />
            <text x="320" y="396" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              repeat until neither player improves — early stopping by eye, 2014-style
            </text>
          </g>

          {/* ---- state 4: what was measured ------------------------------------- */}
          <g className={stateClass(active, 4)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              What the paper measured
            </text>

            {[
              { name: 'MNIST', val: '225 ± 2', sub: 'Parzen log-likelihood', y: 78 },
              { name: 'Toronto Faces', val: '2057 ± 26', sub: 'Parzen log-likelihood', y: 168 },
            ].map((row) => (
              <g key={row.name}>
                <rect x="60" y={row.y} width="520" height="62" rx="3" className="fill-paper-000 stroke-rule-hair" />
                <text x="84" y={row.y + 27} fontSize="13" className="fill-ink-900 font-mono">{row.name}</text>
                <text x="84" y={row.y + 48} fontSize="10.5" className="fill-ink-500 font-mono">{row.sub}</text>
                <text x="552" y={row.y + 40} textAnchor="end" fontSize="17" className="fill-ink-900 font-mono">{row.val}</text>
              </g>
            ))}

            <text x="320" y="292" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              plus CIFAR-10 samples — evaluated by eye, honestly reported as such
            </text>
            <text x="320" y="330" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              Table 1, p.6 — likelihood is a poor yardstick for GANs; the paper says so itself
            </text>
            <text x="320" y="384" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              what mattered was not the numbers — it was that generation now had an engine
            </text>
          </g>

          <defs>
            <marker id="gn-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink-500" />
            </marker>
            <marker id="gn-arrow-signal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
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
    title: 'Two networks, one con',
    body: [
      'A generator turns random noise into candidate samples; a discriminator looks at any image — generated or real — and outputs a probability that it came from the dataset. Neither sees a label. The generator’s only feedback is how well it fools its opponent.',
    ],
  },
  {
    title: 'The minimax game',
    body: [
      'Both players optimise one objective in opposite directions. In practice they alternate: k steps on the discriminator, then one on the generator. When the generator trains, its gradient travels straight through the frozen discriminator — which is why GANs are trained as a pair rather than built as a stack.',
    ],
  },
  {
    title: 'Where theory says it ends',
    body: [
      'For a fixed generator, the optimal discriminator is recoverable in closed form. Substituting it back shows the generator’s cost is minus a constant plus twice the Jensen–Shannon divergence between real and generated distributions — zero exactly when they coincide, with the discriminator reduced to coin-flipping everywhere.',
    ],
  },
  {
    title: 'The training round',
    body: [
      'Draw noise, draw reals, push the discriminator up its gradient several times, then take one generator step down its own. No likelihood is ever computed during training — which is the method’s superpower and, as the evaluation admits, what made it hard to score.',
    ],
  },
  {
    title: 'What it earned',
    body: [
      'Parzen-window likelihoods on MNIST and the Toronto Face Database were competitive with the deep generational models of 2014, and CIFAR-10 samples were shown as pictures. The paper’s influence did not come from those tables; it came from proving that adversarial training could drive a generator at all.',
    ],
  },
];

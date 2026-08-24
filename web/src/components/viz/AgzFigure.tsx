'use client';

import { stateFor as stateClass, useChapters } from './Scrolly';

/**
 * The AlphaGo Zero walkthrough, scroll-driven.
 *
 * Five states: the empty board, the self-play loop (the paper's whole idea),
 * the two-headed network and its loss, the hardware contrast, and the results
 * timeline. Board stones are placed deterministically so server and client
 * render identically.
 */

/** Deterministic "scattering" of stones for the tabula-rasa scene. */
const STONES: [number, number, 'b' | 'w'][] = [
  [9, 9, 'b'], [10, 8, 'w'], [8, 11, 'b'], [11, 12, 'w'], [7, 7, 'b'],
  [12, 6, 'w'], [6, 13, 'b'], [13, 14, 'w'], [5, 4, 'b'], [15, 5, 'w'],
  [4, 16, 'b'], [16, 16, 'w'], [3, 3, 'b'], [17, 3, 'w'],
];

export function AgzFigure() {
  const { ref, active } = useChapters(5);

  return (
    <div ref={ref} data-active-step={active} className="grid gap-6 md:grid-cols-scrolly">
      <div className="sticky top-6 self-start md:top-10">
        <svg
          viewBox="0 0 640 430"
          className="h-auto w-full"
          role="img"
          aria-label="An interactive diagram of AlphaGo Zero: an empty Go board learning purely from self-play, the loop that turns search into training data, the residual network with policy and value heads, the small hardware it needed, and the results timeline."
        >
          {/* ---- state 0: tabula rasa ---------------------------------------- */}
          <g className={stateClass(active, 0)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Start from nothing
            </text>

            <g transform="translate(70, 60)">
              {/* 19×19 grid */}
              {Array.from({ length: 19 }).map((_, i) => (
                <g key={`h${i}`}>
                  <line x1={i * 16} y1={0} x2={i * 16} y2={288} className="stroke-rule-faint" strokeWidth="1" />
                  <line x1={0} y1={i * 16} x2={288} y2={i * 16} className="stroke-rule-faint" strokeWidth="1" />
                </g>
              ))}
              {STONES.map(([gx, gy, colour], i) => {
                void i;
                return (
                  <circle
                    key={`${gx}-${gy}`}
                    cx={gx * 16}
                    cy={gy * 16}
                    r="7"
                    className={colour === 'b' ? 'fill-ink-900 stroke-paper-000' : 'fill-paper-000 stroke-ink-900'}
                    strokeWidth="1.5"
                  />
                );
              })}
            </g>

            <rect x="420" y="120" width="180" height="150" rx="3" className="fill-paper-000 stroke-rule-heavy" />
            {[
              'no human games',
              'no expert features',
              'only the rules',
            ].map((line, i) => (
              <text key={line} x="510" y={158 + i * 36} textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">
                {line}
              </text>
            ))}

            <text x="320" y="392" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              its first moves are uniform randomness — everything after is earned
            </text>
          </g>

          {/* ---- state 1: the self-play loop ----------------------------------- */}
          <g className={stateClass(active, 1)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              The loop that replaced a teacher
            </text>

            {/* four stations around a circle */}
            {[
              { label: 'neural network f_θ', sub: '(p, v)', x: 250, y: 66 },
              { label: 'MCTS with 1,600 simulations', sub: 'guided by p, judged by v', x: 400, y: 170 },
              { label: 'self-play game generated', sub: 'moves ∝ visit counts', x: 250, y: 274 },
              { label: 'train θ on (s, π, z)', sub: 'gradient descent', x: 100, y: 170 },
            ].map((station) => (
              <g key={station.label}>
                <rect x={station.x - 92} y={station.y - 30} width="184" height="60" rx="3" className="fill-paper-000 stroke-rule-heavy" />
                <text x={station.x} y={station.y - 6} textAnchor="middle" fontSize="11.5" className="fill-ink-900 font-mono">{station.label}</text>
                <text x={station.x} y={station.y + 14} textAnchor="middle" fontSize="10" className="fill-ink-500 font-mono">{station.sub}</text>
              </g>
            ))}

            <path d="M 346 96 C 400 110, 420 130, 430 138" fill="none" className="stroke-rule-heavy" strokeWidth="2.5" markerEnd="url(#az-arrow)" />
            <path d="M 430 202 C 420 210, 400 230, 346 244" fill="none" className="stroke-rule-heavy" strokeWidth="2.5" markerEnd="url(#az-arrow)" />
            <path d="M 154 244 C 100 230, 80 210, 70 202" fill="none" className="stroke-rule-heavy" strokeWidth="2.5" markerEnd="url(#az-arrow)" />
            <path d="M 70 138 C 80 130, 100 110, 154 96" fill="none" strokeWidth="3" strokeDasharray="7 5" strokeLinecap="round" className="stroke-signal-700" markerEnd="url(#az-arrow-signal)" />

            <text x="320" y="360" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              each iteration plays stronger — search distills into weights, better weights improve search
            </text>
            <text x="320" y="396" textAnchor="middle" fontSize="11.5" className="fill-ink-700 font-mono">
              the dashed edge is the whole paper: yesterday&rsquo;s play teaches tomorrow&rsquo;s brain
            </text>
          </g>

          {/* ---- state 2: one network, two heads -------------------------------- */}
          <g className={stateClass(active, 2)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              One tower, two opinions
            </text>

            {/* residual tower */}
            {Array.from({ length: 10 }).map((_, i) => (
              <rect key={i} x="120" y={64 + i * 26} width="160" height="18" rx="2" className={i % 2 ? 'fill-paper-200 stroke-rule-hair' : 'fill-paper-000 stroke-rule-heavy'} />
            ))}
            <text x="200" y="340" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              residual blocks · batch norm · ReLU
            </text>
            <text x="200" y="364" textAnchor="middle" fontSize="10.5" className="fill-ink-300 font-mono">
              (ResNet grammar again — 2015 paying dividends)
            </text>

            {/* heads */}
            <path d="M 280 90 L 330 78" fill="none" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#az-arrow)" />
            <path d="M 280 260 L 330 272" fill="none" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#az-arrow)" />

            <rect x="334" y="52" width="220" height="56" rx="3" strokeWidth="2.5" className="fill-paper-000 stroke-signal-700" />
            <text x="444" y="76" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">policy head π</text>
            <text x="444" y="96" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">probability over every move</text>

            <rect x="334" y="246" width="220" height="56" rx="3" className="fill-paper-000 stroke-rule-heavy" strokeWidth="2" />
            <text x="444" y="270" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">value head v</text>
            <text x="444" y="290" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">who is winning, in one number</text>

            <rect x="60" y="380" width="520" height="38" rx="3" className="fill-paper-200 stroke-rule-hair" />
            <text x="320" y="404" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">
              l = (z − v)² − πᵀ log p + c‖θ‖²   ·   Methods, p.6
            </text>
          </g>

          {/* ---- state 3: hardware ------------------------------------------------ */}
          <g className={stateClass(active, 3)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              What it cost to run
            </text>

            {[
              { name: 'AlphaGo Fan (2016)', hw: '176 GPUs', w: 320, lit: false },
              { name: 'AlphaGo Lee', hw: '48 TPUs', w: 240, lit: false },
              { name: 'AlphaGo Zero', hw: '4 TPUs', w: 64, lit: true },
            ].map((row, i) => (
              <g key={row.name}>
                <text x="60" y={104 + i * 84} fontSize="12.5" className="fill-ink-900 font-mono">{row.name}</text>
                <rect
                  x="60"
                  y={116 + i * 84}
                  width={row.w}
                  height="28"
                  rx="2"
                  className={row.lit ? 'fill-signal-700' : 'fill-ink-300'}
                />
                <text x={row.w + 76} y={136 + i * 84} fontSize="12.5" className="fill-ink-900 font-mono">{row.hw}</text>
              </g>
            ))}

            <text x="320" y="376" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              Methods, p.12 — evaluation hardware only; the point survives: no human data, less machine
            </text>
          </g>

          {/* ---- state 4: the timeline --------------------------------------------- */}
          <g className={stateClass(active, 4)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Three days to superhuman
            </text>

            <line x1="80" y1="90" x2="80" y2="350" className="stroke-rule-heavy" strokeWidth="2" />

            {[
              {
                when: 'day 0',
                what: 'random play; Elo ≈ 0 baseline',
                sub: 'training from scratch begins',
              },
              {
                when: '≈ day 3',
                what: 'defeats AlphaGo Lee 100–0',
                sub: '4.9M self-play games · 1,600 simulations per move',
              },
              {
                when: '≈ day 21',
                what: 'surpasses Master-strength play',
                sub: 'learning curve smooth — no oscillation, no catastrophic forgetting',
              },
              {
                when: 'day 40',
                what: 'Elo ≈ 5,185 · beats Master 89–11',
                sub: '29M games · 3.1M gradient steps of 2,048 positions',
              },
            ].map((event, i) => (
              <g key={event.when}>
                <circle cx="80" cy={110 + i * 72} r="6" className={i === 1 ? 'fill-signal-700' : 'fill-paper-000 stroke-ink-900'} strokeWidth="2" />
                <text x="104" y={106 + i * 72} fontSize="12.5" className="fill-ink-900 font-mono">{event.when}</text>
                <text x="104" y={126 + i * 72} fontSize="12" className="fill-ink-900 font-mono">{event.what}</text>
                <text x="104" y={144 + i * 72} fontSize="10.5" className="fill-ink-500 font-mono">{event.sub}</text>
              </g>
            ))}

            <text x="320" y="396" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              Figure 6, pp.6–12 — every milestone measured against its own predecessors
            </text>
          </g>

          <defs>
            <marker id="az-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink-500" />
            </marker>
            <marker id="az-arrow-signal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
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
    title: 'The blank board',
    body: [
      'Every previous Go program began with human knowledge — expert games, handcrafted features. This one starts from moves chosen uniformly at random. The rules of Go are its entire inheritance.',
    ],
  },
  {
    title: 'Search becomes teacher',
    body: [
      'A Monte-Carlo tree search, running sixteen hundred simulations per move, is steered by the network’s policy and scored by its value head. The moves the search finally chooses are stronger than the raw network’s own preferences — so they become training targets for the next generation of itself. Knowledge compounds through the loop.',
    ],
  },
  {
    title: 'One network, two judgements',
    body: [
      'A single residual tower ends in two heads: a policy over all legal moves, and a scalar value estimating the winner. One combined loss trains both against the outcomes of games the previous version of itself played — mean-squared error for value, cross-entropy for policy, plus regularisation.',
    ],
  },
  {
    title: 'Less machine than its ancestors',
    body: [
      'AlphaGo Fan ran across 176 GPUs; Lee’s edition used 48 TPUs. Zero evaluates on a single machine with 4 TPUs. Dropping human data dropped the hardware bill along with it.',
    ],
  },
  {
    title: 'The scoreboard',
    body: [
      'Three days in: 100–0 against the program that beat Lee Sedol. Forty days in: roughly Elo 5,185, beating AlphaGo Master — which had beaten the world’s top professionals — 89–11. The learning curve rises smoothly throughout; whatever instability people feared from pure self-play never appeared.',
    ],
  },
];

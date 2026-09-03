'use client';

import { stateFor as stateClass, useChapters } from './Scrolly';

/**
 * The BERT walkthrough, scroll-driven.
 *
 * Five states: the two model sizes, the pre-training corpus, the masked-LM
 * 80/10/10 recipe (the paper's own "my dog is hairy" example), next-sentence
 * prediction with the paper's own sentence pair, and fine-tuning fanning out to
 * the benchmarks. The reserved hue marks exactly one thing here — the token
 * that was actually replaced by [MASK].
 */

const TOKENS = [
  { word: 'my', state: 'plain' },
  { word: 'dog', state: 'chosen' },
  { word: 'is', state: 'plain' },
  { word: 'hairy', state: 'masked' },
] as const;

export function BertFigure() {
  const { ref, active } = useChapters(6);

  return (
    <div ref={ref} data-active-step={active} className="grid gap-6 md:grid-cols-scrolly">
      <div className="self-start md:sticky md:top-10">
        <svg
          viewBox="0 0 640 430"
          className="h-auto w-full"
          role="img"
          aria-label="An interactive diagram of BERT: its two sizes, the pre-training corpus, masked language modelling with the eighty ten ten split, next sentence prediction, and fine-tuning to benchmarks."
        >
          {/* ---- state 0: two models, one recipe --------------------------- */}
          <g className={stateClass(active, 0)}>
            <text x="24" y="30" fontSize="13" className="fill-ink-900 font-mono">
              One architecture, two sizes
            </text>
            {[
              { x: 70, name: 'BERT-Base', L: 'L = 12', H: 'H = 768', A: 'A = 12', P: '110M params' },
              { x: 350, name: 'BERT-Large', L: 'L = 24', H: 'H = 1024', A: 'A = 16', P: '340M params' },
            ].map((m) => (
              <g key={m.name} transform={`translate(${m.x}, 60)`}>
                <rect width="220" height="290" rx="4" className="fill-paper-000 stroke-rule-heavy" />
                <text x="110" y="40" textAnchor="middle" fontSize="15" className="fill-ink-900 font-mono">
                  {m.name}
                </text>
                {[m.L, m.H, m.A].map((row, i) => (
                  <g key={row}>
                    <rect x="30" y={70 + i * 52} width="160" height="36" rx="3" className="fill-paper-200 stroke-rule-hair" />
                    <text x="110" y={93 + i * 52} textAnchor="middle" fontSize="13" className="fill-ink-900 font-mono">
                      {row}
                    </text>
                  </g>
                ))}
                <text x="110" y="262" textAnchor="middle" fontSize="14" className="fill-ink-700 font-mono">
                  {m.P}
                </text>
              </g>
            ))}
            <text x="320" y="396" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              encoder-only Transformer · layers × hidden size × attention heads
            </text>
          </g>

          {/* ---- state 1: the corpus ---------------------------------------- */}
          <g className={stateClass(active, 1)}>
            <text x="24" y="30" fontSize="13" className="fill-ink-900 font-mono">
              Pre-training reads everything first
            </text>

            <rect x="50" y="80" width="150" height="180" rx="3" className="fill-paper-200 stroke-rule-heavy" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <line key={i} x1="62" y1={100 + i * 26} x2="188" y2={100 + i * 26} className="stroke-rule-faint" strokeWidth="6" strokeLinecap="round" />
            ))}
            <text x="125" y="288" textAnchor="middle" fontSize="13" className="fill-ink-900 font-mono">BooksCorpus</text>
            <text x="125" y="308" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">800M words</text>

            <rect x="240" y="80" width="190" height="180" rx="3" className="fill-paper-000 stroke-rule-heavy" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <g key={i}>
                <line x1="252" y1={100 + i * 26} x2={i % 2 ? 380 : 418} y2={100 + i * 26} className="stroke-rule-faint" strokeWidth="6" strokeLinecap="round" />
              </g>
            ))}
            <text x="335" y="288" textAnchor="middle" fontSize="13" className="fill-ink-900 font-mono">Wikipedia</text>
            <text x="335" y="308" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">2,500M words</text>

            <path d="M 450 170 C 490 170, 490 170, 520 170" fill="none" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#bt-arrow)" />

            <rect x="524" y="120" width="86" height="100" rx="3" className="fill-paper-200 stroke-rule-heavy" />
            <text x="567" y="162" textAnchor="middle" fontSize="11.5" className="fill-ink-900 font-mono">no labels</text>
            <text x="567" y="182" textAnchor="middle" fontSize="11.5" className="fill-ink-900 font-mono">required</text>

            <text x="320" y="360" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              plain text only — supervision is manufactured by hiding words
            </text>
          </g>

          {/* ---- state 2: the masking recipe --------------------------------- */}
          <g className={stateClass(active, 2)}>
            <text x="24" y="30" fontSize="13" className="fill-ink-900 font-mono">
              Task 1 — guess the covered word
            </text>

            <text x="320" y="72" textAnchor="middle" fontSize="13" className="fill-ink-500 font-mono">
              choose 15% of positions at random, then:
            </text>

            {TOKENS.map((tok, i) => {
              const x = 92 + i * 118;
              const isMasked = tok.state === 'masked';
              return (
                <g key={tok.word}>
                  <rect
                    x={x}
                    y={96}
                    width="94"
                    height="44"
                    rx="3"
                    strokeWidth="2"
                    className={
                      tok.state === 'chosen'
                        ? 'fill-paper-200 stroke-rule-heavy'
                        : isMasked
                          ? 'fill-signal-700'
                          : 'fill-paper-200 stroke-rule-faint'
                    }
                  />
                  <text
                    x={x + 47}
                    y={123}
                    textAnchor="middle"
                    fontSize="13"
                    className={isMasked ? 'fill-paper-000 font-mono' : 'fill-ink-900 font-mono'}
                  >
                    {isMasked ? '[MASK]' : tok.word}
                  </text>
                  {tok.state === 'chosen' ? (
                    <text x={x + 47} y={88} textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">
                      chosen
                    </text>
                  ) : null}
                </g>
              );
            })}

            {[
              { pct: '80%', label: 'become [MASK]', note: '(shown)' },
              { pct: '10%', label: 'random word', note: '' },
              { pct: '10%', label: 'stay unchanged', note: '' },
            ].map((o, i) => (
              <g key={o.pct} transform={`translate(${70 + i * 176}, 196)`}>
                <rect width="152" height="64" rx="3" className="fill-paper-000 stroke-rule-hair" />
                <text x="76" y="27" textAnchor="middle" fontSize="16" className="fill-ink-900 font-mono">{o.pct}</text>
                <text x="76" y="48" textAnchor="middle" fontSize="11" className="fill-ink-700 font-mono">{o.label}</text>
              </g>
            ))}

            <text x="320" y="316" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              the model never sees which positions were touched
            </text>
            <text x="320" y="352" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              mixing keeps [MASK] from appearing at fine-tune time
            </text>
          </g>

          {/* ---- state 3: next sentence prediction ---------------------------- */}
          <g className={stateClass(active, 3)}>
            <text x="24" y="30" fontSize="13" className="fill-ink-900 font-mono">
              Task 2 — do these sentences belong together?
            </text>

            <rect x="60" y="66" width="420" height="42" rx="3" className="fill-paper-200 stroke-rule-hair" />
            <text x="270" y="92" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">
              A: the man went to the store
            </text>
            <rect x="60" y="116" width="420" height="42" rx="3" className="fill-paper-200 stroke-rule-hair" />
            <text x="270" y="142" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">
              B: he bought a gallon of milk
            </text>

            <path d="M 480 137 C 510 137, 512 137, 534 137" fill="none" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#bt-arrow)" />
            <circle cx="566" cy="112" r="26" className="fill-paper-000 stroke-ink-900" strokeWidth="2" />
            <text x="566" y="118" textAnchor="middle" fontSize="11" className="fill-ink-900 font-mono">[CLS]</text>

            <rect x="60" y="210" width="230" height="54" rx="3" className="fill-paper-000 stroke-signal-700" strokeWidth="2.5" />
            <text x="175" y="232" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">IsNext ✓ — learned together</text>
            <text x="175" y="252" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">50% of pairs are constructed this way</text>

            <rect x="310" y="210" width="230" height="54" rx="3" className="fill-paper-000 stroke-rule-hair" />
            <text x="425" y="232" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">NotNext — a random sentence</text>
            <text x="425" y="252" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">the other 50%</text>

            <text x="320" y="330" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              pair understanding for QA and NLI, learned before any task label exists
            </text>
          </g>

          {/* ---- state 4: fine-tuning fan-out ---------------------------------- */}
          <g className={stateClass(active, 4)}>
            <text x="24" y="30" fontSize="13" className="fill-ink-900 font-mono">
              Then one small head per job
            </text>

            <rect x="40" y="150" width="140" height="130" rx="3" className="fill-paper-000 stroke-rule-heavy" />
            <text x="110" y="205" textAnchor="middle" fontSize="13" className="fill-ink-900 font-mono">pre-trained</text>
            <text x="110" y="228" textAnchor="middle" fontSize="13" className="fill-ink-900 font-mono">weights</text>

            {[
              { name: 'GLUE', score: '80.5', y: 62 },
              { name: 'SQuAD v1.1', score: '93.2 F1', y: 178 },
              { name: 'RACE', score: 'state of the art', y: 294 },
            ].map((task) => (
              <g key={task.name}>
                <path d={`M 180 215 C 280 215, 300 ${task.y + 32}, 388 ${task.y + 32}`} fill="none" className="stroke-rule-hair" strokeWidth="2" markerEnd="url(#bt-arrow)" />
                <rect x="392" y={task.y} width="216" height="64" rx="3" className="fill-paper-200 stroke-rule-heavy" />
                <text x="500" y={task.y + 27} textAnchor="middle" fontSize="13" className="fill-ink-900 font-mono">{task.name}</text>
                <text x="500" y={task.y + 49} textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">{task.score}</text>
              </g>
            ))}

            <text x="320" y="404" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              same weights, a fresh output layer, a few epochs each
            </text>
          </g>

          {/* ---- state 5: why bidirectional mattered --------------------------- */}
          <g className={stateClass(active, 5)}>
            <text x="24" y="30" fontSize="13" className="fill-ink-900 font-mono">
              What the ablations showed
            </text>

            {[
              { label: 'full BERT', val: 84.4, sub: 'MNLI acc, ablation table' },
              { label: 'without NSP', val: 83.9, sub: 'pair tasks suffer most' },
              { label: 'left-to-right only', val: 82.1, sub: 'biggest drop' },
            ].map((row, i) => (
              <g key={row.label} transform={`translate(70, ${70 + i * 84})`}>
                <text x="0" y="0" fontSize="13" className="fill-ink-900 font-mono">{row.label}</text>
                <rect x="0" y="12" width={(row.val - 78) * 55} height="20" rx="2" className={i === 0 ? 'fill-signal-700' : 'fill-ink-300'} />
                <text x={(row.val - 78) * 55 + 12} y="28" fontSize="12.5" className="fill-ink-900 font-mono">{row.val}</text>
                <text x="0" y="52" fontSize="10.5" className="fill-ink-500 font-mono">{row.sub}</text>
              </g>
            ))}

            <text x="320" y="348" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              both directions at once was the point — bars start at 78, read the labels
            </text>
          </g>

          <defs>
            <marker id="bt-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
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
    title: 'Two sizes of the same idea',
    body: [
      'BERT is an encoder-only Transformer — the left half of the original architecture, stacked twelve or twenty-four layers deep. No decoder, no generation: its whole job is to produce a representation of text that other small models can read.',
    ],
  },
  {
    title: 'Pre-training needs no labels',
    body: [
      'The corpus is ordinary prose — books and cleaned Wikipedia, billions of words. There is no annotation budget anywhere in this stage. Instead, supervision is manufactured by corrupting the text and asking the model to repair it.',
    ],
  },
  {
    title: 'Masked language modelling',
    body: [
      'Pick 15% of token positions at random. For the chosen ones: cover with [MASK] 80% of the time, swap in a random word 10%, leave untouched 10% — and the model must reconstruct what was lost. The mixture matters: a model that only ever sees literal masks expects them at fine-tuning time, where none exist.',
    ],
  },
  {
    title: 'Next sentence prediction',
    body: [
      'Half of training pairs genuinely follow one another; half are random. A binary head on the [CLS] token learns to tell them apart. This is what teaches BERT that sentences relate — the capability question answering later leans on. (Later work would soften this task, but that is another paper’s story.)',
    ],
  },
  {
    title: 'Fine-tune everything at once',
    body: [
      'For each downstream job: keep the weights, bolt on one small output layer, train a few epochs on the task itself. GLUE jumps to 80.5 against GPT’s 72.8 on the same leaderboard; SQuAD v1.1 reaches 93.2 F1 with an ensemble. Eleven NLP tasks, one recipe.',
    ],
  },
  {
    title: 'Why bidirectionality was the point',
    body: [
      'GPT read left to right; ELMo glued two directions together shallowly. BERT conditions on both sides simultaneously, in every layer. The paper’s own ablation quantifies it: removing next-sentence prediction costs a little, but degrading to a left-to-right objective costs much more across every benchmark tested.',
    ],
  },
];

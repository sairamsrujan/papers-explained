'use client';

import { stateFor as stateClass, useChapters } from './Scrolly';

/**
 * The RLHF walkthrough, scroll-driven.
 *
 * Five states: why raw language models don't follow instructions, supervised
 * fine-tuning, the reward model learned from comparisons, PPO with its KL
 * leash, and the headline result — 1.3B beating 175B by human preference.
 */

export function RlhfFigure() {
  const { ref, active } = useChapters(5);

  return (
    <div ref={ref} data-active-step={active} className="grid gap-6 md:grid-cols-scrolly">
      <div className="sticky top-6 self-start md:top-10">
        <svg
          viewBox="0 0 640 430"
          className="h-auto w-full"
          role="img"
          aria-label="An interactive diagram of RLHF as described in the InstructGPT paper: a base model completing text instead of following instructions, three training steps of demonstrations, comparison-trained rewards and reinforcement learning, ending with a small model preferred over a hundred-times-larger one."
        >
          {/* ---- state 0: the problem ---------------------------------------- */}
          <g className={stateClass(active, 0)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Next-token prediction is not obedience
            </text>

            <rect x="60" y="60" width="520" height="120" rx="4" className="fill-paper-000 stroke-rule-heavy" />
            <text x="84" y="92" fontSize="12.5" className="fill-ink-900 font-mono">
              prompt: “Write a story about a wise frog.”
            </text>
            <text x="84" y="122" fontSize="12.5" className="fill-ink-500 font-mono">
              GPT-3: “Sure! Here are five tips for caring for pet frogs:
            </text>
            <text x="84" y="146" fontSize="12.5" className="fill-ink-500 font-mono">
              1. Keep the terrarium humid… 2. Feed crickets…”
            </text>
            <text x="320" y="164" fontSize="10" className="fill-paper-000 font-mono">.</text>

            <rect x="60" y="210" width="250" height="110" rx="3" className="fill-paper-200 stroke-rule-hair" />
            <text x="185" y="248" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">trained to imitate</text>
            <text x="185" y="272" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">the internet</text>

            <rect x="330" y="210" width="250" height="110" rx="3" strokeWidth="2.5" className="fill-paper-000 stroke-signal-700" />
            <text x="455" y="248" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">asked, instead, to be</text>
            <text x="455" y="272" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">helpful</text>

            <text x="320" y="368" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              the gap between those two boxes is what this paper trains across
            </text>
          </g>

          {/* ---- state 1: step 1 SFT ------------------------------------------- */}
          <g className={stateClass(active, 1)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Step 1 — show it good answers
            </text>

            {[0, 1].map((i) => (
              <g key={i}>
                <rect x="70" y={80 + i * 96} width="230" height="66" rx="3" className="fill-paper-200 stroke-rule-hair" />
                <text x="90" y={106 + i * 96} fontSize="11" className="fill-ink-900 font-mono">
                  {i === 0 ? '“Explain the moon landing' : '“Summarise this contract in'}
                </text>
                <text x="90" y={126 + i * 96} fontSize="11" className="fill-ink-900 font-mono">
                  {i === 0 ? 'to a six-year-old…”' : 'three bullet points…”'}
                </text>
                <text x="90" y={140 + i * 96} fontSize="9.5" className="fill-ink-300 font-mono">
                  + labeler-written ideal reply
                </text>
              </g>
            ))}

            <path d="M 306 113 L 352 160" fill="none" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#rl-arrow)" />
            <path d="M 306 209 L 352 176" fill="none" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#rl-arrow)" />

            <rect x="356" y="130" width="150" height="76" rx="3" strokeWidth="2.5" className="fill-paper-000 stroke-signal-700" />
            <text x="431" y="162" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">fine-tune GPT-3</text>
            <text x="431" y="184" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">ordinary next-token loss</text>

            <text x="320" y="268" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              human demonstrations of following instructions
            </text>
            <text x="320" y="304" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              result: better behaviour — but only as good as imitation gets
            </text>
            <text x="320" y="340" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              humans can show what good looks like more reliably than they can write rules for it
            </text>
          </g>

          {/* ---- state 2: step 2 reward model ------------------------------------ */}
          <g className={stateClass(active, 2)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Step 2 — learn what people prefer
            </text>

            <text x="320" y="62" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              same prompt → two completions → pick the better one
            </text>

            <rect x="90" y="86" width="200" height="54" rx="3" className="fill-paper-000 stroke-rule-hair" />
            <text x="190" y="108" textAnchor="middle" fontSize="11" className="fill-ink-900 font-mono">completion A</text>
            <text x="190" y="128" textAnchor="middle" fontSize="10" className="fill-ink-500 font-mono">directly answers the ask</text>

            <rect x="350" y="86" width="200" height="54" rx="3" className="fill-paper-000 stroke-rule-hair" />
            <text x="450" y="108" textAnchor="middle" fontSize="11" className="fill-ink-900 font-mono">completion B</text>
            <text x="450" y="128" textAnchor="middle" fontSize="10" className="fill-ink-500 font-mono">confident, plausible, wrong</text>

            <path d="M 190 144 L 288 196" fill="none" className="stroke-rule-hair" strokeWidth="2" markerEnd="url(#rl-arrow)" />
            <path d="M 450 144 L 352 196" fill="none" className="stroke-rule-hair" strokeWidth="2" markerEnd="url(#rl-arrow)" />

            <rect x="240" y="198" width="160" height="56" rx="3" className="fill-paper-000 stroke-rule-heavy" strokeWidth="2" />
            <text x="320" y="222" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">reward model</text>
            <text x="320" y="242" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">scores any output</text>

            {[
              '33,207 labelled comparisons',
              'a scalar stand-in for taste',
              'cheap to apply, expensive to earn',
            ].map((line, i) => (
              <text key={line} x="320" y={296 + i * 30} textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
                {line}
              </text>
            ))}
            <text x="320" y="398" textAnchor="middle" fontSize="11" className="fill-ink-500 font-mono">
              dataset table, p.34
            </text>
          </g>

          {/* ---- state 3: step 3 PPO ---------------------------------------------- */}
          <g className={stateClass(active, 3)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Step 3 — optimise against the judge
            </text>

            <circle cx="150" cy="120" r="34" className="fill-paper-000 stroke-rule-heavy" strokeWidth="2" />
            <text x="150" y="116" textAnchor="middle" fontSize="11.5" className="fill-ink-900 font-mono">policy</text>
            <text x="150" y="134" textAnchor="middle" fontSize="10" className="fill-ink-500 font-mono">(the LLM)</text>

            <path d="M 186 120 L 280 120" fill="none" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#rl-arrow)" />
            <text x="233" y="108" textAnchor="middle" fontSize="10" className="fill-ink-500 font-mono">output</text>

            <rect x="284" y="94" width="130" height="52" rx="3" className="fill-paper-200 stroke-rule-hair" />
            <text x="349" y="124" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">reward model</text>

            <path d="M 414 120 C 470 120, 470 170, 420 196 L 200 232" fill="none" strokeWidth="3" strokeDasharray="7 5" strokeLinecap="round" className="stroke-signal-700" markerEnd="url(#rl-arrow-signal)" />
            <text x="330" y="176" fontSize="11" className="fill-ink-500 font-mono">reward flows back into weights</text>

            {/* KL leash */}
            <path d="M 118 152 C 100 210, 140 260, 220 268" fill="none" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#rl-arrow)" />
            <rect x="224" y="248" width="240" height="40" rx="3" className="fill-paper-200 stroke-rule-hair" />
            <text x="344" y="273" textAnchor="middle" fontSize="11" className="fill-ink-900 font-mono">
              penalty for drifting from the SFT model
            </text>

            <text x="320" y="338" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              without the leash, the policy games the judge into nonsense
            </text>
            <text x="320" y="374" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              31,144 prompts · PPO split, appendix p.34
            </text>
          </g>

          {/* ---- state 4: the result ------------------------------------------------ */}
          <g className={stateClass(active, 4)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Small aligned beats big raw
            </text>

            <line x1="70" y1="330" x2="600" y2="330" className="stroke-rule-heavy" strokeWidth="2" />

            <g>
              <rect x="110" y="180" width="72" height="150" rx="2" className="fill-ink-300" />
              <text x="146" y="168" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">175B</text>
              <text x="146" y="360" textAnchor="middle" fontSize="11" className="fill-ink-700 font-mono">GPT-3</text>
            </g>
            <g>
              <rect x="270" y="150" width="72" height="180" rx="2" className="fill-signal-700" />
              <text x="306" y="138" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">1.3B</text>
              <text x="306" y="360" textAnchor="middle" fontSize="11" className="fill-ink-700 font-mono">InstructGPT</text>
            </g>
            <text x="430" y="220" fontSize="12.5" className="fill-ink-700 font-mono">labeler preference,</text>
            <text x="430" y="242" fontSize="12.5" className="fill-ink-700 font-mono">API prompt distribution</text>
            <text x="430" y="276" fontSize="11.5" className="fill-ink-500 font-mono">bar heights qualitative —</text>
            <text x="430" y="296" fontSize="11.5" className="fill-ink-500 font-mono">Figure 1 prints win-rate curves</text>

            <text x="320" y="400" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              also: more truthful, less toxic — minimal regression on public NLP benchmarks
            </text>
          </g>

          <defs>
            <marker id="rl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink-500" />
            </marker>
            <marker id="rl-arrow-signal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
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
    title: 'A model that talks is not a model that listens',
    body: [
      'GPT-3 was trained to continue text from the internet. Ask it for a story about a wise frog and it might deliver frog-care tips — fluent, confident, beside the point. Nothing in its objective ever rewarded doing what was asked.',
    ],
  },
  {
    title: 'Step 1 — demonstrations',
    body: [
      'Labelers wrote responses to real user prompts, and the base model fine-tuned on them with ordinary next-token loss. This supervised warm-up gets behaviour roughly right; the paper’s bet is that the remaining gap needs preference, not imitation.',
    ],
  },
  {
    title: 'Step 2 — the reward model',
    body: [
      'Comparing two completions is far easier for a human than writing an ideal one, so that is what was collected — tens of thousands of pairs. A model trained to predict the preferred member of each pair becomes a differentiable stand-in for human judgement.',
    ],
  },
  {
    title: 'Step 3 — reinforcement learning',
    body: [
      'PPO pushes the policy toward outputs the reward model scores highly, with one crucial guard: a per-token penalty for straying too far from the supervised model. Unleashed, policies learn to exploit imperfect judges; leashed, they improve without collapsing into flattery or gibberish.',
    ],
  },
  {
    title: 'The number that ended the argument',
    body: [
      'On held-out API prompts, labelers preferred the outputs of the 1.3-billion-parameter InstructGPT over the original 175-billion-parameter GPT-3 — one hundred times fewer parameters winning on helpfulness. Truthfulness rose and toxicity fell, while public NLP benchmark scores barely moved. Every assistant you have used since is downstream.',
    ],
  },
];

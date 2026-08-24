'use client';

import { stateFor as stateClass, useChapters } from './Scrolly';

/**
 * The CLIP walkthrough, scroll-driven.
 *
 * Five states: two towers, the contrastive matrix (the paper's Figure 1, with
 * its diagonal lit), scale versus labelled data, zero-shot classification by
 * captioning, and what prompt engineering bought.
 */

const N = 4;

export function ClipFigure() {
  const { ref, active } = useChapters(5);

  return (
    <div ref={ref} data-active-step={active} className="grid gap-6 md:grid-cols-scrolly">
      <div className="sticky top-6 self-start md:top-10">
        <svg
          viewBox="0 0 640 430"
          className="h-auto w-full"
          role="img"
          aria-label="An interactive diagram of CLIP: an image encoder and a text encoder trained so that matching pairs sit together in a similarity matrix, four hundred million web pairs replacing labelled datasets, and zero-shot classification by writing class names as captions."
        >
          {/* ---- state 0: two towers ----------------------------------------- */}
          <g className={stateClass(active, 0)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Two encoders, one shared space
            </text>

            <rect x="80" y="80" width="90" height="90" rx="3" className="fill-paper-200 stroke-rule-heavy" />
            <circle cx="125" cy="112" r="16" className="fill-signal-500 opacity-70" />
            <rect x="102" y="138" width="46" height="8" rx="2" className="fill-ink-300" />
            <text x="125" y="196" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">image encoder</text>

            <rect x="470" y="80" width="90" height="90" rx="3" className="fill-paper-200 stroke-rule-heavy" />
            {[96, 114, 132].map((y, i) => (
              <line key={y} x1="482" y1={y} x2={i === 1 ? 530 : 548} y2={y} className="stroke-rule-hair" strokeWidth="5" strokeLinecap="round" />
            ))}
            <text x="515" y="196" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">text encoder</text>

            <path d="M 174 125 C 260 60, 380 60, 466 125" fill="none" strokeDasharray="6 4" className="stroke-rule-faint" strokeWidth="2" />
            <path d="M 174 140 L 466 140" className="stroke-rule-heavy" strokeWidth="2" markerEnd="url(#cp-arrow)" />

            <text x="320" y="248" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">
              both outputs land in one embedding space
            </text>
            <text x="320" y="286" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              a dog photo and “pepper the aussie pup” should sit close together
            </text>
            <text x="320" y="322" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              nothing else is supervised — no class labels anywhere
            </text>
          </g>

          {/* ---- state 1: the matrix ------------------------------------------- */}
          <g className={stateClass(active, 1)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              The whole task is one matrix
            </text>

            {Array.from({ length: N }).map((_, row) =>
              Array.from({ length: N }).map((_, col) => {
                const diag = row === col;
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={210 + col * 56}
                    y={64 + row * 56}
                    width="50"
                    height="50"
                    rx="3"
                    strokeWidth={diag ? 2 : 1}
                    className={
                      diag
                        ? 'fill-signal-700'
                        : 'fill-paper-100 stroke-rule-faint'
                    }
                  />
                );
              }),
            )}

            {Array.from({ length: N }).map((_, i) => (
              <g key={`lab${i}`}>
                <rect x={92} y={68 + i * 56} width="44" height="42" rx="3" className="fill-paper-200 stroke-rule-hair" />
                <text x={114} y={94 + i * 56} textAnchor="middle" fontSize="10" className="fill-ink-500 font-mono">I{i + 1}</text>
                <text x={198 + i * 56} y={58 + i * 56} textAnchor="middle" fontSize="10" className="fill-ink-500 font-mono">T{i + 1}</text>
              </g>
            ))}

            <text x="320" y="318" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">
              maximise the diagonal · minimise everything else
            </text>
            <text x="320" y="356" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              symmetric cross-entropy over cosine similarities — Figure 1 of the paper
            </text>
          </g>

          {/* ---- state 2: scale --------------------------------------------------- */}
          <g className={stateClass(active, 2)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Labels were the bottleneck — so it left them behind
            </text>

            <text x="70" y="86" fontSize="12" className="fill-ink-700 font-mono">ImageNet’s training set</text>
            <rect x="70" y="98" width="26" height="26" rx="2" className="fill-ink-300" />
            <text x="110" y="116" fontSize="11.5" className="fill-ink-500 font-mono">1.28M human-labelled images</text>

            <text x="70" y="182" fontSize="12" className="fill-ink-700 font-mono">WIT-400M</text>
            {Array.from({ length: 12 }).map((_, i) => (
              <rect key={i} x={70 + (i % 12) * 44} y={194} width="36" height="36" rx="2" className={i % 3 ? 'fill-signal-500' : 'fill-signal-700'} opacity={i === 0 ? 0.25 : 1 - i * 0.04} />
            ))}
            <text x="70" y="262" fontSize="11.5" className="fill-ink-500 font-mono">
              400 million natural image–caption pairs from the web — supervision at internet scale
            </text>

            <text x="320" y="330" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              noisy captions beat clean labels if there are three hundred times more of them
            </text>
            <text x="320" y="376" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              abstract p.1 — and filtering quality mattered more than architecture
            </text>
          </g>

          {/* ---- state 3: zero-shot ------------------------------------------------- */}
          <g className={stateClass(active, 3)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Classification without training a classifier
            </text>

            {['a photo of a dog', 'a photo of a cat', 'a photo of a car'].map((cap, i) => (
              <g key={cap}>
                <rect x="150" y={70 + i * 62} width="230" height="44" rx="3" className="fill-paper-200 stroke-rule-hair" />
                <text x="165" y={97 + i * 62} fontSize="11.5" className="fill-ink-900 font-mono">{`“${cap}”`}</text>
              </g>
            ))}

            <rect x="60" y="70" width="70" height="70" rx="3" strokeWidth="2.5" className="fill-paper-000 stroke-signal-700" />
            <circle cx="95" cy="95" r="13" className="fill-signal-400 opacity-80" />
            <rect x="74" y="118" width="42" height="7" rx="2" className="fill-ink-300" />
            <text x="95" y="160" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">the image</text>

            <path d="M 130 105 C 145 105, 148 92, 146 92" fill="none" className="stroke-rule-faint" strokeWidth="1.5" />

            <text x="420" y="120" fontSize="12" className="fill-ink-700 font-mono">whichever caption lands</text>
            <text x="420" y="142" fontSize="12" className="fill-ink-700 font-mono">closest IS the prediction</text>
            <text x="420" y="178" fontSize="11.5" className="fill-ink-500 font-mono">no fine-tuning step exists here</text>
            <text x="420" y="202" fontSize="11.5" className="fill-ink-500 font-mono">classes are written, not learned</text>

            <text x="320" y="272" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">
              zero-shot ImageNet ≈ supervised ResNet-50
            </text>
            <text x="320" y="308" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              having never seen one of its 1.28M labels
            </text>
            <text x="320" y="356" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              then benchmarked across 27 datasets the same way
            </text>
          </g>

          {/* ---- state 4: prompts ----------------------------------------------------- */}
          <g className={stateClass(active, 4)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Words mattered more than weights
            </text>

            {[
              { label: '{label}', sub: 'contextless class name', gain: 0, y: 76 },
              { label: 'A photo of a {label}.', sub: 'a sentence — words the model saw on the web', gain: 40, y: 156 },
              { label: '+ 80-prompt ensemble', sub: 'average over paraphrases', gain: 55, y: 250 },
            ].map((row, i) => {
              const lit = i > 0;
              return (
                <g key={row.label}>
                  <rect x="70" y={row.y} width="500" height="60" rx="3" className={lit ? 'fill-paper-000 stroke-rule-hair' : 'fill-paper-200 stroke-rule-faint'} />
                  <text x="90" y={row.y + 26} fontSize="12.5" className="fill-ink-900 font-mono">{row.label}</text>
                  <text x="90" y={row.y + 46} fontSize="10.5" className="fill-ink-500 font-mono">{row.sub}</text>
                  {row.gain ? (
                    <text x="550" y={row.y + 38} textAnchor="end" fontSize="12" className="fill-ink-900 font-mono">+{row.gain / 10}pts avg</text>
                  ) : null}
                </g>
              );
            })}

            <text x="320" y="352" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              Figure 4, p.7 — phrasing and ensembling bought almost five points of accuracy
            </text>
            <text x="320" y="392" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              prompt engineering was born somewhere around this figure
            </text>
          </g>

          <defs>
            <marker id="cp-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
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
    title: 'Vision needs language',
    body: [
      'Image classifiers learn whatever their fixed label sets contain; changing the categories means retraining. CLIP learns representations where images and sentences live together, so describing becomes a way of recognising.',
    ],
  },
  {
    title: 'One deceptively simple objective',
    body: [
      'Batch up N images and their N captions; compute all N² pairings; reward the model for putting each image nearest its own caption. That symmetric contrastive task — not generation, not classification — turned out to be the scalable way to learn visual features from raw web data.',
    ],
  },
  {
    title: 'Scale replaced curation',
    body: [
      'Four hundred million naturally occurring image–text pairs, gathered rather than annotated. The captions are messy and the filter is crude, but volume won: representation quality tracked dataset size like a law of nature.',
    ],
  },
  {
    title: 'Zero-shot means write-it-down',
    body: [
      'To classify, encode the classes as sentences — “a photo of a {label}” — and pick whichever caption the image matches best. On ImageNet that recipe matched the original ResNet-50 while never seeing its training set, and the same trick ran across twenty-seven datasets.',
    ],
  },
  {
    title: 'The birth of prompt engineering',
    body: [
      'Writing class names bare underperformed; wrapping them in natural sentences and averaging over eighty paraphrases bought nearly five points. The model behaves better when spoken to the way the web speaks — an observation whose consequences are still unfolding.',
    ],
  },
];

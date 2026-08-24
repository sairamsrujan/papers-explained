'use client';

import { stateFor as stateClass, useChapters } from './Scrolly';

/**
 * The word2vec walkthrough, scroll-driven.
 *
 * Five states: words without geometry, the embedding space with the famous
 * arithmetic landing on queen, the two architectures, the efficiency tricks,
 * and how the paper tested itself.
 */

const SCATTERED: [string, number, number][] = [
  ['king', 120, 100], ['queen', 320, 88], ['man', 180, 210],
  ['woman', 380, 230], ['apple', 520, 130], ['frog', 470, 300],
  ['prince', 90, 300], ['toad', 560, 250],
];

export function Word2vecFigure() {
  const { ref, active } = useChapters(5);

  return (
    <div ref={ref} data-active-step={active} className="grid gap-6 md:grid-cols-scrolly">
      <div className="sticky top-6 self-start md:top-10">
        <svg
          viewBox="0 0 640 430"
          className="h-auto w-full"
          role="img"
          aria-label="An interactive diagram of word2vec: isolated word labels becoming points in space where directions carry meaning, king minus man plus woman landing near queen, the CBOW and skip-gram architectures, a Huffman tree over the vocabulary, and the analogy test set."
        >
          {/* ---- state 0: no geometry ---------------------------------------- */}
          <g className={stateClass(active, 0)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Before: words were just IDs
            </text>
            {SCATTERED.map(([w, x, y]) => (
              <g key={String(w)}>
                <rect x={Number(x) - 30} y={Number(y) - 14} width="60" height="28" rx="3" className="fill-paper-200 stroke-rule-faint" />
                <text x={x} y={y + 5} textAnchor="middle" fontSize="11.5" className="fill-ink-700 font-mono">{w}</text>
              </g>
            ))}
            <text x="320" y="376" textAnchor="middle" fontSize="12" className="fill-ink-500 font-mono">
              one-hot vectors: every word equally far from every other
            </text>
            <text x="320" y="404" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              “frog” is exactly as similar to “toad” as it is to “king”
            </text>
          </g>

          {/* ---- state 1: the space ------------------------------------------- */}
          <g className={stateClass(active, 1)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              After: meaning becomes direction
            </text>

            {/* faint cluster blobs */}
            <ellipse cx="200" cy="140" rx="110" ry="70" className="fill-paper-200 opacity-60" />
            <ellipse cx="450" cy="260" rx="100" ry="60" className="fill-paper-100 opacity-80" />

            {[
              ['king', 150, 110], ['man', 120, 220], ['woman', 280, 240], ['queen', 310, 128],
              ['prince', 190, 96], ['princess', 360, 96],
            ].map(([w, x, y]) => (
              <circle key={String(w)} cx={x} cy={y} r="4" className="fill-ink-900" />
            ))}
            {[
              ['king', 150, 96], ['man', 96, 236], ['woman', 296, 256], ['queen', 322, 114],
              ['prince', 206, 82], ['princess', 388, 82],
            ].map(([w, x, y]) => (
              <text key={`t${w}`} x={x} y={y} fontSize="11.5" className="fill-ink-700 font-mono">{w}</text>
            ))}

            {/* gender direction */}
            <path d="M 150 110 L 310 128" fill="none" strokeDasharray="5 4" strokeWidth="1.75" className="stroke-rule-heavy" />
            <path d="M 120 220 L 280 240" fill="none" strokeDasharray="5 4" strokeWidth="1.75" className="stroke-rule-heavy" />
            <path d="M 150 110 L 120 220" fill="none" strokeWidth="1.5" strokeDasharray="2 3" className="stroke-rule-faint" />

            {/* the arithmetic */}
            <path
              d="M 120 220 L 150 110 M 120 220 L 280 240 M 280 240 L 306 138"
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="stroke-signal-700"
              markerEnd="url(#wv-arrow-signal)"
            />
            <text x="452" y="196" fontSize="12.5" className="fill-ink-900 font-mono">king − man</text>
            <text x="452" y="216" fontSize="12.5" className="fill-ink-900 font-mono">+ woman</text>
            <text x="452" y="240" fontSize="12.5" className="fill-ink-700 font-mono">lands at queen’s</text>
            <text x="452" y="260" fontSize="12.5" className="fill-ink-700 font-mono">neighbourhood</text>

            <text x="320" y="392" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              Section 2.1 — learned from co-occurrence alone; nobody drew these axes
            </text>
          </g>

          {/* ---- state 2: two architectures ------------------------------------- */}
          <g className={stateClass(active, 2)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              Two models, one trick: predict your neighbours
            </text>

            {/* CBOW */}
            <text x="170" y="62" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">CBOW</text>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={60 + i * 56} y={84} width="44" height="34" rx="3" className="fill-paper-200 stroke-rule-hair" />
            ))}
            <text x="82" y={106} textAnchor="middle" fontSize="9.5" className="fill-ink-500 font-mono">the</text>
            <text x="138" y={106} textAnchor="middle" fontSize="9.5" className="fill-ink-500 font-mono">sat</text>
            <text x="194" y={106} textAnchor="middle" fontSize="9.5" className="fill-ink-500 font-mono">on</text>
            <text x="250" y={106} textAnchor="middle" fontSize="9.5" className="fill-ink-500 font-mono">mat</text>
            {([82, 138, 194, 250] as number[]).map((x) => (
              <path key={x} d={`M ${x} 122 C ${x} 160, 170 160, 170 178`} fill="none" className="stroke-rule-hair" strokeWidth="1.75" markerEnd="url(#wv-arrow)" />
            ))}
            <rect x="136" y="182" width="68" height="40" rx="3" strokeWidth="2.5" className="fill-paper-000 stroke-signal-700" />
            <text x="170" y={208} textAnchor="middle" fontSize="10.5" className="fill-ink-900 font-mono">cat</text>
            <text x="170" y="248" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">context → centre</text>

            {/* Skip-gram */}
            <text x="480" y="62" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">Skip-gram</text>
            <rect x="446" y={84} width="68" height="40" rx="3" className="fill-paper-000 stroke-rule-heavy" strokeWidth="2" />
            <text x="480" y={110} textAnchor="middle" fontSize="10.5" className="fill-ink-900 font-mono">cat</text>
            {[366, 422, 538, 594].map((x) => (
              <path key={x} d={`M 480 128 C 480 156, ${x} 156, ${x} 178`} fill="none" className="stroke-rule-hair" strokeWidth="1.75" markerEnd="url(#wv-arrow)" />
            ))}
            {['the', 'sat', 'on', 'mat'].map((w, i) => (
              <g key={w}>
                <rect x={[340, 396, 512, 568][i]} y={182} width="52" height="34" rx="3" className="fill-paper-200 stroke-rule-hair" />
                <text x={[366, 422, 538, 594][i]} y={204} textAnchor="middle" fontSize="9.5" className="fill-ink-500 font-mono">{w}</text>
              </g>
            ))}
            <text x="480" y="248" textAnchor="middle" fontSize="10.5" className="fill-ink-500 font-mono">centre → context</text>

            <text x="320" y="308" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              same objective, read in opposite directions
            </text>
            <text x="320" y="352" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              Sections 3.1–3.2 — both drop the nonlinear hidden layer that made earlier nets slow
            </text>
          </g>

          {/* ---- state 3: efficiency ----------------------------------------------- */}
          <g className={stateClass(active, 3)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              The output layer was the tax collector
            </text>

            {/* Huffman tree */}
            <circle cx="320" cy="80" r="7" className="fill-paper-000 stroke-rule-heavy" strokeWidth="2" />
            {([[220, 150], [420, 150]] as [number, number][]).map(([cx, cy], i) => (
              <g key={i}>
                <line x1="320" y1="87" x2={cx} y2={cy - 7} className="stroke-rule-hair" strokeWidth="1.5" />
                <circle cx={cx} cy={cy} r="6" className="fill-paper-000 stroke-rule-hair" />
              </g>
            ))}
            {([
              { x: 160, parentX: 220, label: '…0', hot: false },
              { x: 270, parentX: 220, label: '“the”', hot: true },
              { x: 370, parentX: 420, label: '…2', hot: false },
              { x: 480, parentX: 420, label: '“zebra”', hot: false },
            ]).map((leaf) => (
              <g key={leaf.x}>
                <line x1={leaf.parentX} y1={157} x2={leaf.x} y2={210} className="stroke-rule-faint" strokeWidth="1.25" />
                <rect
                  x={leaf.x - 26}
                  y={216}
                  width="52"
                  height="26"
                  rx="3"
                  className={leaf.hot ? 'fill-paper-000 stroke-signal-700' : 'fill-paper-200 stroke-rule-faint'}
                />
                <text x={leaf.x} y={233} textAnchor="middle" fontSize="9" className="fill-ink-700 font-mono">
                  {leaf.label}
                </text>
              </g>
            ))}
            <text x="320" y="272" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">
              hierarchical softmax over a Huffman tree
            </text>
            <text x="320" y="296" textAnchor="middle" fontSize="11" className="fill-ink-500 font-mono">
              frequent words sit shallow — “the” costs three comparisons, “zebra” costs twenty
            </text>

            <text x="320" y="344" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              result: 1.6 billion words, high-quality vectors, under a day
            </text>
            <text x="320" y="384" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              abstract p.1 — the previous generation needed far more compute for worse geometry
            </text>
          </g>

          {/* ---- state 4: the test ---------------------------------------------------- */}
          <g className={stateClass(active, 4)}>
            <text x="24" y="28" fontSize="13" className="fill-ink-900 font-mono">
              How do you grade geometry? Ask it questions.
            </text>

            <rect x="70" y="66" width="240" height="120" rx="3" className="fill-paper-000 stroke-rule-heavy" />
            <text x="190" y="94" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">semantic · 5 types</text>
            <text x="190" y="122" textAnchor="middle" fontSize="11" className="fill-ink-500 font-mono">France : Paris :: Germany : ?</text>
            <text x="190" y="148" textAnchor="middle" fontSize="11" className="fill-ink-500 font-mono">king : queen :: prince : ?</text>
            <text x="190" y="172" textAnchor="middle" fontSize="10.5" className="fill-ink-300 font-mono">capital-world · family …</text>

            <rect x="330" y="66" width="240" height="120" rx="3" className="fill-paper-000 stroke-rule-heavy" />
            <text x="450" y="94" textAnchor="middle" fontSize="12" className="fill-ink-900 font-mono">syntactic · 9 types</text>
            <text x="450" y="122" textAnchor="middle" fontSize="11" className="fill-ink-500 font-mono">big : bigger :: small : ?</text>
            <text x="450" y="148" textAnchor="middle" fontSize="11" className="fill-ink-500 font-mono">walk : walking :: swim : ?</text>
            <text x="450" y="172" textAnchor="middle" fontSize="10.5" className="fill-ink-300 font-mono">comparative · tense · plural …</text>

            <path d="M 320 186 C 320 220, 320 220, 320 232" fill="none" className="stroke-rule-hair" strokeWidth="2" markerEnd="url(#wv-arrow)" />
            <text x="320" y="262" textAnchor="middle" fontSize="12.5" className="fill-ink-900 font-mono">
              answer = nearest vector to (a − b + c)
            </text>

            <text x="320" y="310" textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
              state-of-the-art accuracy at a fraction of the training cost
            </text>
            <text x="320" y="356" textAnchor="middle" fontSize="11.5" className="fill-ink-500 font-mono">
              Table 1, p.6 — and the vectors shipped publicly, which is why everyone used them
            </text>
          </g>

          <defs>
            <marker id="wv-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink-500" />
            </marker>
            <marker id="wv-arrow-signal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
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
    title: 'Words with no shape',
    body: [
      'Neural networks before embeddings treated vocabulary as an enumeration: each word a distinct unit vector, orthogonal to all others. Similarity was structurally impossible — every pair of distinct words was exactly as unrelated as every other.',
    ],
  },
  {
    title: 'Directions carry meaning',
    body: [
      'Train a model so words appearing in similar contexts land near each other, and structure appears for free: the displacement from man to woman roughly equals the one from king to queen, so subtracting and adding lands you in the neighbourhood of the answer. Nobody encoded gender or royalty — co-occurrence did.',
    ],
  },
  {
    title: 'Two cheap ways to train it',
    body: [
      'CBOW predicts the centre word from its surrounding bag of context; Skip-gram predicts each context word from the centre. Both are log-linear — projection straight to output — because the expensive non-linear hidden layer of the older NNLM added little for the cost.',
    ],
  },
  {
    title: 'Making the softmax survivable',
    body: [
      'Scoring a word against a million-word vocabulary was the bottleneck, so probabilities are computed along a Huffman tree instead: frequent words live near the root. Combined with the lean architecture, quality vectors came out of 1.6 billion words in less than a day.',
    ],
  },
  {
    title: 'A test built from the idea itself',
    body: [
      'If directions are meaning, then ask analogies and grade nearest-neighbour retrieval — five semantic question families and nine syntactic ones. Word2vec set the state of the art at a fraction of prior compute, published the vectors openly, and embeddings became the default first layer of NLP for half a decade.',
    ],
  },
];

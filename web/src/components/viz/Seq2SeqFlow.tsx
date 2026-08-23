'use client';

import { useId } from 'react';

/**
 * The sequence-to-sequence pipeline, drawn.
 *
 * Figure 1 of 1409.3215 shows `ABC` going in and `WXYZ` coming out, with the
 * whole sentence passing through a single point. That single point is the entire
 * argument of the paper — everything the model knows about the sentence has to
 * squeeze through it — so the drawing makes it the visual bottleneck it actually
 * is, with the reversed input shown as the paper trains it.
 */

const W = 640;
const H = 300;

const SOURCE = ['c', 'b', 'a'] as const; // reversed, as the paper trains it
const TARGET = ['α', 'β', 'γ'] as const;

const CELL = 46;
const GAP = 12;
const ENC_X = 40;
const DEC_X = 400;
const ROW_Y = 120;

export function Seq2SeqFlow() {
  const titleId = useId();

  return (
    <div className="beam-scope flex flex-col">
      <div className="overflow-x-auto px-gutter py-8 md:px-8">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full min-w-min"
          role="img"
          aria-labelledby={titleId}
        >
          <title id={titleId}>
            The source sentence, reversed to c b a, is read one word at a time by the encoder. Its
            final state — 8000 numbers — is the only thing passed to the decoder, which writes the
            translation alpha beta gamma one word at a time. Every word of the output depends on
            that single fixed-size vector.
          </title>

          <defs>
            <marker
              id="s2s-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink-300" />
            </marker>
          </defs>

          {/* Encoder cells, reading left to right. */}
          <text x={ENC_X} y={92} fontSize="12" className="fill-ink-500 font-mono">
            ENCODER — reads (source reversed)
          </text>
          {SOURCE.map((token, i) => {
            const x = ENC_X + i * (CELL + GAP);
            return (
              <g key={`src-${i}`}>
                <rect
                  x={x}
                  y={ROW_Y}
                  width={CELL}
                  height={CELL}
                  rx="3"
                  className="fill-paper-000 stroke-rule-heavy"
                  strokeWidth="1.5"
                />
                <text
                  x={x + CELL / 2}
                  y={ROW_Y + CELL / 2 + 6}
                  textAnchor="middle"
                  fontSize="18"
                  className="fill-ink-900 font-mono"
                >
                  {token}
                </text>
                {i < SOURCE.length - 1 ? (
                  <line
                    x1={x + CELL}
                    y1={ROW_Y + CELL / 2}
                    x2={x + CELL + GAP - 2}
                    y2={ROW_Y + CELL / 2}
                    className="stroke-ink-300"
                    strokeWidth="1.5"
                    markerEnd="url(#s2s-arrow)"
                  />
                ) : null}
              </g>
            );
          })}

          {/* The bottleneck: everything squeezes through one fixed-size vector. */}
          <line
            x1={ENC_X + SOURCE.length * (CELL + GAP) - GAP}
            y1={ROW_Y + CELL / 2}
            x2={244}
            y2={ROW_Y + CELL / 2}
            className="stroke-ink-300"
            strokeWidth="1.5"
            markerEnd="url(#s2s-arrow)"
          />

          <rect
            x={250}
            y={ROW_Y - 12}
            width={104}
            height={CELL + 24}
            rx="3"
            fill="var(--beam-strong)"
          />
          <text
            x={302}
            y={ROW_Y + 14}
            textAnchor="middle"
            fontSize="13"
            className="fill-paper-000 font-mono"
          >
            8000
          </text>
          <text
            x={302}
            y={ROW_Y + 32}
            textAnchor="middle"
            fontSize="11"
            className="fill-paper-000 font-mono"
          >
            numbers
          </text>
          <text x={302} y={ROW_Y + 84} textAnchor="middle" fontSize="12" className="fill-ink-700 font-mono">
            the whole sentence
          </text>

          <line
            x1={356}
            y1={ROW_Y + CELL / 2}
            x2={DEC_X - 6}
            y2={ROW_Y + CELL / 2}
            className="stroke-ink-300"
            strokeWidth="1.5"
            markerEnd="url(#s2s-arrow)"
          />

          {/* Decoder cells. */}
          <text x={DEC_X} y={92} fontSize="12" className="fill-ink-500 font-mono">
            DECODER — writes
          </text>
          {TARGET.map((token, i) => {
            const x = DEC_X + i * (CELL + GAP);
            return (
              <g key={`tgt-${i}`}>
                <rect
                  x={x}
                  y={ROW_Y}
                  width={CELL}
                  height={CELL}
                  rx="3"
                  className="fill-paper-000 stroke-rule-heavy"
                  strokeWidth="1.5"
                />
                <text
                  x={x + CELL / 2}
                  y={ROW_Y + CELL / 2 + 6}
                  textAnchor="middle"
                  fontSize="18"
                  className="fill-ink-900 font-mono"
                >
                  {token}
                </text>
                {i < TARGET.length - 1 ? (
                  <line
                    x1={x + CELL}
                    y1={ROW_Y + CELL / 2}
                    x2={x + CELL + GAP - 2}
                    y2={ROW_Y + CELL / 2}
                    className="stroke-ink-300"
                    strokeWidth="1.5"
                    markerEnd="url(#s2s-arrow)"
                  />
                ) : null}
              </g>
            );
          })}

          {/* The short hop the reversal creates: last word read is first word needed. */}
          <path
            d={`M ${ENC_X + 2 * (CELL + GAP) + CELL / 2} ${ROW_Y + CELL + 10}
                C ${ENC_X + 2 * (CELL + GAP) + CELL / 2} ${ROW_Y + CELL + 70},
                  ${DEC_X + CELL / 2} ${ROW_Y + CELL + 70},
                  ${DEC_X + CELL / 2} ${ROW_Y + CELL + 10}`}
            fill="none"
            className="stroke-rule-heavy"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          <text
            x={(ENC_X + 2 * (CELL + GAP) + DEC_X) / 2 + CELL / 2}
            y={ROW_Y + CELL + 88}
            textAnchor="middle"
            fontSize="12"
            className="fill-ink-700 font-mono"
          >
            reversing puts a next to α
          </text>
        </svg>
      </div>

      <div className="border-t-hair border-t-rule-hair bg-paper-100 px-gutter py-6 md:px-8">
        <p className="footnote-rule max-w-measure text-xs text-ink-500">
          The structure and the a b c → α β γ example are Figure 1 and Section 2 of 1409.3215
          p.2–3; the 8000-number state is Section 3.4 p.5. The source is drawn reversed because
          that is how the paper trains it.
        </p>
      </div>
    </div>
  );
}

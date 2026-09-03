'use client';

import { useId, useState } from 'react';

/**
 * The Transformer, drawn as the machine it is.
 *
 * Figure 1 of the paper is a block diagram with arrows, and a block diagram is
 * the right form — a reader needs to see that something enters at the bottom,
 * flows upward through two stacks, and one word leaves at the top. A list of
 * buttons cannot show that; arrows can.
 *
 * Every box is tappable and every box carries both what it does and why it is
 * there. Coordinates are authored, so the drawing is identical on every load.
 */

interface Block {
  id: string;
  name: string;
  /** Two lines, because these names are long and the boxes are narrow. */
  lines: [string] | [string, string];
  side: 'encoder' | 'decoder' | 'head';
  x: number;
  y: number;
  w: number;
  h: number;
  what: string;
  why: string;
}

const W = 656;
const H = 760;
const COL = 246; // box width
// The encoder column starts inset far enough that its `6×` bracket and label
// have room to the left of it — at x = 26 the label was clipped by the viewBox.
const EX = 62;
const DX = 384; // decoder column x

const BLOCKS: readonly Block[] = [
  /* encoder, bottom to top */
  {
    id: 'input-embed',
    name: 'Input Embedding',
    lines: ['Input Embedding'],
    side: 'encoder',
    x: EX,
    y: 648,
    w: COL,
    h: 46,
    what: 'Turns each word of the source sentence into a list of 512 numbers.',
    why: 'Maths cannot be done on letters. Every word has to become numbers before anything else can happen.',
  },
  {
    id: 'pos-enc-in',
    name: 'Positional Encoding',
    lines: ['+ Positional Encoding'],
    side: 'encoder',
    x: EX,
    y: 578,
    w: COL,
    h: 46,
    what: 'Adds a wave-shaped pattern to each word vector that records its position in the sentence.',
    why: 'Attention looks at every word at once, so on its own it has no idea of order. Without this, "dog bites man" and "man bites dog" are identical to the model.',
  },
  {
    id: 'enc-self-attn',
    name: 'Multi-Head Self-Attention',
    lines: ['Multi-Head', 'Self-Attention'],
    side: 'encoder',
    x: EX,
    y: 478,
    w: COL,
    h: 62,
    what: 'Every word looks at every other word in the same sentence and takes a weighted mixture of them. Eight heads do this in parallel.',
    why: 'This is where "its" finds "Law". Meaning depends on context, and this is the only place context gets mixed in.',
  },
  {
    id: 'enc-ffn',
    name: 'Feed-Forward',
    lines: ['Feed-Forward'],
    side: 'encoder',
    x: EX,
    y: 388,
    w: COL,
    h: 52,
    what: 'A small two-step calculation applied to each position on its own, expanding to 2048 numbers and back to 512.',
    why: 'Attention decides what to mix together; this decides what to make of the mixture. Each position thinks for itself.',
  },

  /* decoder, bottom to top */
  {
    id: 'output-embed',
    name: 'Output Embedding',
    lines: ['Output Embedding'],
    side: 'decoder',
    x: DX,
    y: 648,
    w: COL,
    h: 46,
    what: 'Turns the words produced so far into vectors, shifted one position right.',
    why: 'The decoder writes one word at a time and needs its own output so far as the input for the next step.',
  },
  {
    id: 'pos-enc-out',
    name: 'Positional Encoding',
    lines: ['+ Positional Encoding'],
    side: 'decoder',
    x: DX,
    y: 578,
    w: COL,
    h: 46,
    what: 'The same position-marking as on the encoder side.',
    why: 'The output has an order too, and it matters just as much.',
  },
  {
    id: 'masked-attn',
    name: 'Masked Self-Attention',
    lines: ['Masked', 'Self-Attention'],
    side: 'decoder',
    x: DX,
    y: 478,
    w: COL,
    h: 62,
    what: 'Self-attention over the words written so far, with everything after the current position blocked out.',
    why: 'Without the mask the model could see the word it is about to produce. The mask is what forces it to actually predict.',
  },
  {
    id: 'cross-attn',
    name: 'Encoder-Decoder Attention',
    lines: ['Encoder-Decoder', 'Attention'],
    side: 'decoder',
    x: DX,
    y: 388,
    w: COL,
    h: 62,
    what: 'Attention where the questions come from the decoder but the material comes from the encoder output.',
    why: 'This is the bridge. It is how the translation stays about the source sentence instead of drifting into invention.',
  },
  {
    id: 'dec-ffn',
    name: 'Feed-Forward',
    lines: ['Feed-Forward'],
    side: 'decoder',
    x: DX,
    y: 300,
    w: COL,
    h: 52,
    what: 'The same per-position calculation as on the encoder side.',
    why: 'Same job: think about what attention has just gathered.',
  },

  /* output head */
  {
    id: 'linear-softmax',
    name: 'Linear + Softmax',
    lines: ['Linear + Softmax'],
    side: 'head',
    x: DX,
    y: 196,
    w: COL,
    h: 52,
    what: 'Projects the final vector onto every word in the vocabulary and turns those scores into probabilities.',
    why: 'The output has to become an actual word. This picks it — and these probabilities are what beam search searches over.',
  },
];

/** Straight arrows between stacked boxes, bottom-to-top within a column. */
const FLOW: readonly [string, string][] = [
  ['input-embed', 'pos-enc-in'],
  ['pos-enc-in', 'enc-self-attn'],
  ['enc-self-attn', 'enc-ffn'],
  ['output-embed', 'pos-enc-out'],
  ['pos-enc-out', 'masked-attn'],
  ['masked-attn', 'cross-attn'],
  ['cross-attn', 'dec-ffn'],
  ['dec-ffn', 'linear-softmax'],
];

const byId = (id: string) => BLOCKS.find((b) => b.id === id)!;

export function Architecture() {
  const titleId = useId();
  const [selected, setSelected] = useState('enc-self-attn');
  const [focused, setFocused] = useState<string | null>(null);
  const active = byId(selected);

  return (
    <div className="beam-scope flex flex-col">
      <div className="px-gutter py-6 md:px-8">
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Tap any box. Data flows upward.
        </p>

        <div className="mt-4 overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full min-w-diagram"
            aria-labelledby={titleId}
            role="group"
          >
            <title id={titleId}>
              The Transformer architecture. Two stacks side by side: an encoder on the left reading
              the source sentence, and a decoder on the right writing the translation. Each stack
              repeats six times, and the encoder&rsquo;s output feeds the decoder&rsquo;s
              encoder-decoder attention.
            </title>

            <defs>
              <marker
                id="arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink-300" />
              </marker>
              <marker
                id="arrow-signal"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--beam-strong)" />
              </marker>
            </defs>

            {/* The ×6 repeat brackets — the paper's Nx annotation. */}
            {(
              [
                { x: EX, top: 388, bottom: 540, label: '6×' },
                { x: DX, top: 300, bottom: 540, label: '6×' },
              ] as const
            ).map((b) => (
              <g key={b.x}>
                <path
                  d={`M ${b.x - 12} ${b.top} L ${b.x - 18} ${b.top} L ${b.x - 18} ${b.bottom} L ${b.x - 12} ${b.bottom}`}
                  fill="none"
                  className="stroke-rule-hair"
                  strokeWidth="1.5"
                />
                <text
                  x={b.x - 24}
                  y={(b.top + b.bottom) / 2 + 4}
                  textAnchor="end"
                  fontSize="12"
                  className="fill-ink-500 font-mono"
                >
                  {b.label}
                </text>
              </g>
            ))}

            {/* Vertical flow arrows. */}
            {FLOW.map(([from, to]) => {
              const a = byId(from);
              const b = byId(to);
              return (
                <line
                  key={`${from}-${to}`}
                  x1={a.x + a.w / 2}
                  y1={a.y}
                  x2={b.x + b.w / 2}
                  y2={b.y + b.h + 6}
                  className="stroke-ink-300"
                  strokeWidth="1.5"
                  markerEnd="url(#arrow)"
                />
              );
            })}

            {/* The bridge: encoder output into encoder-decoder attention. */}
            <path
              d={`M ${EX + COL / 2} ${byId('enc-ffn').y - 8}
                  L ${EX + COL / 2} 346
                  L ${DX + COL / 2 - 40} 346
                  L ${DX + COL / 2 - 40} ${byId('cross-attn').y - 6}`}
              fill="none"
              stroke="var(--beam-strong)"
              strokeWidth="2"
              markerEnd="url(#arrow-signal)"
            />
            <text
              x={EX + COL / 2 + 12}
              y={338}
              fontSize="12"
              className="fill-ink-700 font-mono"
            >
              encoder output
            </text>

            {/* Inputs and outputs. */}
            {(
              [
                { x: EX + COL / 2, y: 726, label: 'Source sentence' },
                { x: DX + COL / 2, y: 726, label: 'Words written so far' },
              ] as const
            ).map((t) => (
              <g key={t.label}>
                <text
                  x={t.x}
                  y={t.y}
                  textAnchor="middle"
                  fontSize="12"
                  className="fill-ink-500 font-mono"
                >
                  {t.label}
                </text>
                <line
                  x1={t.x}
                  y1={t.y - 14}
                  x2={t.x}
                  y2={700}
                  className="stroke-ink-300"
                  strokeWidth="1.5"
                  markerEnd="url(#arrow)"
                />
              </g>
            ))}

            <line
              x1={DX + COL / 2}
              y1={byId('linear-softmax').y}
              x2={DX + COL / 2}
              y2={148}
              className="stroke-ink-300"
              strokeWidth="1.5"
              markerEnd="url(#arrow)"
            />
            <text
              x={DX + COL / 2}
              y={136}
              textAnchor="middle"
              fontSize="13"
              className="fill-ink-900 font-mono"
            >
              the next word
            </text>

            {/* Column captions. */}
            <text x={EX} y={168} fontSize="12" className="fill-ink-500 font-mono">
              ENCODER — reads
            </text>
            <text x={DX} y={168} fontSize="12" className="fill-ink-500 font-mono">
              DECODER — writes
            </text>

            {/* The blocks themselves. */}
            {BLOCKS.map((block) => {
              const isActive = block.id === selected;
              return (
                <g
                  key={block.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isActive}
                  aria-label={block.name}
                  onClick={() => setSelected(block.id)}
                  onFocus={() => setFocused(block.id)}
                  onBlur={() => setFocused((f) => (f === block.id ? null : f))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelected(block.id);
                    }
                  }}
                  className="cursor-pointer"
                >
                  {focused === block.id && !isActive ? (
                    <rect
                      x={block.x - 5}
                      y={block.y - 5}
                      width={block.w + 10}
                      height={block.h + 10}
                      rx="5"
                      fill="none"
                      className="stroke-signal-500"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                      aria-hidden="true"
                    />
                  ) : null}
                  <rect
                    x={block.x}
                    y={block.y}
                    width={block.w}
                    height={block.h}
                    rx="3"
                    className={
                      isActive
                        ? 'fill-ink-900 stroke-ink-900'
                        : 'fill-paper-000 stroke-rule-heavy'
                    }
                    strokeWidth="1.5"
                  />
                  {block.lines.map((line, i) => (
                    <text
                      key={line}
                      x={block.x + block.w / 2}
                      y={
                        block.y +
                        block.h / 2 +
                        5 -
                        (block.lines.length - 1) * 9 +
                        i * 18
                      }
                      textAnchor="middle"
                      fontSize="13"
                      className={isActive ? 'fill-paper-000 font-mono' : 'fill-ink-900 font-mono'}
                    >
                      {line}
                    </text>
                  ))}
                </g>
              );
            })}
          </svg>
        </div>

        <div role="status" className="mt-6 border-hair border-rule-heavy bg-paper-100 p-4">
          <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
            {active.side === 'head' ? 'output' : active.side} · {active.name}
          </p>
          <p className="mt-2 text-ink-900">{active.what}</p>
          <p className="mt-2 text-sm text-ink-700">
            <span className="font-medium text-ink-900">Why it is there:</span> {active.why}
          </p>
        </div>
      </div>

      <div className="border-t-hair border-t-rule-hair bg-paper-100 px-gutter py-6 md:px-8">
        <p className="footnote-rule max-w-measure text-xs text-ink-500">
          The blocks, the two stacks and the encoder-to-decoder connection are Figure 1 of
          1706.03762 p.3. Each sub-block is also wrapped in a residual connection and layer
          normalisation, described in Section 3.1 and left out here for legibility. The
          plain-language descriptions are this site&rsquo;s, not the paper&rsquo;s.
        </p>
      </div>
    </div>
  );
}

export const ARCHITECTURE_BLOCKS = BLOCKS;

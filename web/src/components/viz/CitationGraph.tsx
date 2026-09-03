'use client';

import { useId, useMemo, useState } from 'react';
import {
  NODES,
  EDGES,
  cites,
  citedBy,
  citationCount,
  nodeFor,
  type CitationNode,
} from '@/data/citations';

/**
 * Who cites whom, drawn from the papers' own bibliographies.
 *
 * Laid out as a timeline because citation only runs one way: a 2017 paper can
 * cite a 2014 one and never the reverse. Time on the horizontal axis makes every
 * arrow point the same direction, which turns the picture into an argument —
 * ideas flow forward, and the papers on the left are the ones everything else
 * rests on.
 *
 * Node size is how many papers here cite it. That is a measured quantity, not a
 * judgement about importance.
 */

const W = 900;
const H = 520;
const PAD = { left: 56, right: 40, top: 56, bottom: 48 };

interface Placed extends CitationNode {
  x: number;
  y: number;
  r: number;
}

function layout(): Placed[] {
  const years = NODES.map((n) => n.year);
  const minYear = Math.min(...years);
  const maxYear = Math.max(...years);
  const span = Math.max(1, maxYear - minYear);

  // Deterministic vertical slotting: group by year, stack within the group.
  const byYear = new Map<number, CitationNode[]>();
  for (const n of [...NODES].sort((a, b) => a.key.localeCompare(b.key))) {
    byYear.set(n.year, [...(byYear.get(n.year) ?? []), n]);
  }

  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;

  return [...byYear.entries()].flatMap(([year, group]) =>
    group.map((n, i) => {
      const count = citationCount(n.key);
      return {
        ...n,
        x: PAD.left + ((year - minYear) / span) * plotW,
        y: PAD.top + ((i + 0.5) / group.length) * plotH,
        r: 5 + Math.min(count, 6) * 2.2,
      };
    }),
  );
}

export function CitationGraph() {
  const titleId = useId();
  const [selected, setSelected] = useState<string>('transformer');
  const [focused, setFocused] = useState<string | null>(null);

  const placed = useMemo(layout, []);
  const byKey = useMemo(() => new Map(placed.map((p) => [p.key, p])), [placed]);

  const outgoing = useMemo(() => cites(selected), [selected]);
  const incoming = useMemo(() => citedBy(selected), [selected]);
  const active = nodeFor(selected)!;

  const related = useMemo(
    () => new Set([selected, ...outgoing.map((e) => e.to), ...incoming.map((e) => e.from)]),
    [selected, outgoing, incoming],
  );

  const years = [...new Set(placed.map((p) => p.year))].sort((a, b) => a - b);

  return (
    <div className="beam-scope flex flex-col">
      <div className="overflow-x-auto px-gutter py-6 md:px-8">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full min-w-diagram"
          role="group"
          aria-labelledby={titleId}
        >
          <title id={titleId}>
            A citation timeline of {NODES.length} papers with {EDGES.length} citations between
            them, read from their reference lists. Time runs left to right, so every arrow points
            forward. Larger circles are cited by more of the other papers.
          </title>

          <defs>
            <marker
              id="cite-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink-300" />
            </marker>
            <marker
              id="cite-arrow-lit"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--beam-strong)" />
            </marker>
          </defs>

          {years.map((year) => {
            const x = byKey.get(placed.find((p) => p.year === year)!.key)!.x;
            return (
              <g key={year}>
                <line
                  x1={x}
                  y1={PAD.top - 20}
                  x2={x}
                  y2={H - PAD.bottom + 8}
                  className="stroke-rule-faint"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={PAD.top - 28}
                  textAnchor="middle"
                  fontSize="11"
                  className="fill-ink-300 font-mono"
                >
                  {year}
                </text>
              </g>
            );
          })}

          {/* Citations. Drawn before the nodes so arrows pass behind circles. */}
          {EDGES.map((edge) => {
            const a = byKey.get(edge.from);
            const b = byKey.get(edge.to);
            if (!a || !b) return null;
            const lit = edge.from === selected || edge.to === selected;
            const midX = (a.x + b.x) / 2;
            return (
              <path
                key={`${edge.from}-${edge.to}`}
                d={`M ${a.x} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${b.x} ${b.y}`}
                fill="none"
                stroke={lit ? 'var(--beam-strong)' : 'currentColor'}
                className={lit ? undefined : 'text-rule-faint'}
                strokeWidth={lit ? 2 : 1}
                markerEnd={lit ? 'url(#cite-arrow-lit)' : 'url(#cite-arrow)'}
                opacity={lit ? 1 : 0.5}
              />
            );
          })}

          {placed.map((node) => {
            const isSelected = node.key === selected;
            const isRelated = related.has(node.key);
            return (
              <g
                key={node.key}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${node.title}, ${node.year}, cited by ${citationCount(node.key)} papers here`}
                onClick={() => setSelected(node.key)}
                onFocus={() => setFocused(node.key)}
                onBlur={() => setFocused((f) => (f === node.key ? null : f))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelected(node.key);
                  }
                }}
                className="cursor-pointer"
                opacity={isRelated ? 1 : 0.35}
              >
                {/*
                  An invisible hit target. The visible circles are deliberately
                  small — their size encodes citation count — but a 10px circle
                  is not something a finger can hit. Inflating the drawn circle
                  would destroy the encoding, so the touch area is separated from
                  the mark, which is the usual answer for small graph nodes.
                */}
                <circle cx={node.x} cy={node.y} r={33} fill="transparent" />
                {/*
                  A drawn focus ring. The global :focus-visible outline does not
                  render reliably on SVG groups, so keyboard position gets its
                  own dashed circle in the system's focus colour.
                */}
                {focused === node.key ? (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.r + 7}
                    fill="none"
                    className="stroke-signal-500"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                    aria-hidden="true"
                  />
                ) : null}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.r}
                  fill={isSelected ? 'var(--beam-strong)' : undefined}
                  className={
                    isSelected
                      ? 'stroke-paper-000'
                      : node.onSite
                        ? 'fill-ink-900 stroke-paper-000'
                        : 'fill-ink-300 stroke-paper-000'
                  }
                  strokeWidth="2"
                />
                <text
                  x={node.x}
                  y={node.y - node.r - 7}
                  textAnchor="middle"
                  fontSize="11"
                  className={
                    isSelected || node.onSite
                      ? 'fill-ink-900 font-mono'
                      : 'fill-ink-500 font-mono'
                  }
                >
                  {node.key}
                </text>
              </g>
            );
          })}
        </svg>

        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <li className="flex items-center gap-2">
            <svg width="14" height="14" aria-hidden="true">
              <circle cx="7" cy="7" r="5" className="fill-ink-900" />
            </svg>
            <span className="font-mono text-xs text-ink-700">Explained on this site</span>
          </li>
          <li className="flex items-center gap-2">
            <svg width="14" height="14" aria-hidden="true">
              <circle cx="7" cy="7" r="5" className="fill-ink-300" />
            </svg>
            <span className="font-mono text-xs text-ink-700">Cited, not explained</span>
          </li>
          <li className="font-mono text-xs text-ink-500">Circle size = how many cite it</li>
        </ul>
      </div>

      <div aria-live="polite" className="border-t-hair border-t-rule-hair bg-paper-100 px-gutter py-6 md:px-8">
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          {active.year} · {active.role === 'explained' ? 'explained here' : active.role}
        </p>
        <h3 className="mt-1 max-w-measure font-display text-xl text-ink-900">{active.title}</h3>
        {active.arxivId ? (
          <p className="mt-1 font-mono text-xs text-ink-500">arXiv:{active.arxivId}</p>
        ) : null}

        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div>
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              Cites {outgoing.length === 0 ? '— none of these papers' : `${outgoing.length}`}
            </p>
            <ul className="mt-2 flex flex-col gap-2">
              {outgoing.map((edge) => (
                <li key={edge.to}>
                  <button
                    type="button"
                    onClick={() => setSelected(edge.to)}
                    className="text-left text-sm text-ink-700 hover:text-ink-900"
                  >
                    {edge.refNumber ? (
                      <span className="font-mono text-ink-900">[{edge.refNumber}]</span>
                    ) : (
                      <span className="font-mono text-ink-500">—</span>
                    )}{' '}
                    {nodeFor(edge.to)?.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              Cited by {incoming.length === 0 ? '— none of these papers' : `${incoming.length}`}
            </p>
            <ul className="mt-2 flex flex-col gap-2">
              {incoming.map((edge) => (
                <li key={edge.from}>
                  <button
                    type="button"
                    onClick={() => setSelected(edge.from)}
                    className="text-left text-sm text-ink-700 hover:text-ink-900"
                  >
                    <span className="font-mono text-ink-500">{nodeFor(edge.from)?.year}</span>{' '}
                    {nodeFor(edge.from)?.title}
                    {edge.refNumber ? (
                      <span className="font-mono text-ink-500"> as [{edge.refNumber}]</span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {outgoing.length > 0 ? (
          <details className="mt-6">
            <summary className="cursor-pointer font-mono text-2xs uppercase tracking-label text-ink-500">
              Show the reference lines as printed
            </summary>
            <ul className="mt-3 flex flex-col gap-2">
              {outgoing.map((edge) => (
                <li key={edge.to} className="max-w-measure font-mono text-xs text-ink-700">
                  {edge.refNumber ? `[${edge.refNumber}] ` : ''}
                  {edge.entry}…
                </li>
              ))}
            </ul>
          </details>
        ) : null}

        <p className="footnote-rule max-w-measure text-xs text-ink-500">
          Read from each paper&rsquo;s own reference section by{' '}
          <span className="font-mono">scripts/extract_citations.py</span>. A citation is only drawn
          when it resolves by arXiv identifier or exact title match; anything else is left out
          rather than guessed at, so this graph under-reports rather than inventing links. Papers
          citing none of the others here — GNN-RAG, for instance, whose references are
          knowledge-graph work — genuinely cite none of them.
        </p>
      </div>
    </div>
  );
}

import Link from 'next/link';
import { FACTS, formatValue, type FactId } from '@/data/facts';

/**
 * The lineage graph.
 *
 * Deliberately not a force-directed blob. This is a chronology with real
 * dependencies, so it is laid out as one: time runs left to right, and an edge
 * means "this paper's contribution is load-bearing for that one".
 *
 * Bahdanau 2014 appears without a page because the Transformer paper cites it as
 * reference [2] and the site's argument depends on it existing — attention was
 * not invented in 2017. A node with no page is drawn as such rather than linked
 * to a stub.
 */

export interface LineageNode {
  id: string;
  title: string;
  short: string;
  year: number;
  href?: string;
  note: string;
  /** Column and row on the layout grid. */
  col: number;
  row: number;
  tier: 1 | 2 | 3 | 'cited';
}

export const LINEAGE: readonly LineageNode[] = [
  {
    id: 'seq2seq',
    title: 'Sequence to Sequence Learning with Neural Networks',
    short: 'Seq2Seq',
    year: 2014,
    href: '/paper/sequence-to-sequence/',
    note: 'Two LSTMs, and a reversal trick nobody could fully explain.',
    col: 0,
    row: 0,
    tier: 1,
  },
  {
    id: 'bahdanau',
    title: 'Neural Machine Translation by Jointly Learning to Align and Translate',
    short: 'Bahdanau et al.',
    year: 2014,
    note: 'Where attention actually comes from. Cited by the Transformer as reference [2].',
    col: 0,
    row: 1,
    tier: 'cited',
  },
  {
    id: 'transformer',
    title: 'Attention Is All You Need',
    short: 'Transformer',
    year: 2017,
    href: '/paper/attention-is-all-you-need/',
    note: 'Deleted recurrence. Everything downstream inherits that decision.',
    col: 1,
    row: 0.5,
    tier: 1,
  },
  {
    id: 'gnnrag',
    title: 'GNN-RAG: Graph Neural Retrieval for LLM Reasoning',
    short: 'GNN-RAG',
    year: 2024,
    href: '/paper/gnn-rag/',
    note: 'Retrieval is a different problem from reading. Use a graph model for the graph.',
    col: 2,
    row: 0,
    tier: 2,
  },
  {
    id: 'kimi',
    title: 'Kimi K3: Open Frontier Intelligence',
    short: 'Kimi K3',
    year: 2026,
    note: 'A 47-page engineering catalogue. Deliberately a card, not a page.',
    col: 2,
    row: 1,
    tier: 3,
  },
];

const EDGES: readonly [string, string][] = [
  ['seq2seq', 'transformer'],
  ['bahdanau', 'transformer'],
  ['transformer', 'gnnrag'],
  ['transformer', 'kimi'],
];

const VIEW = { w: 720, h: 260, padX: 90, padY: 52 };

/**
 * The Tier 3 card.
 *
 * A card is not a consolation prize — it still has to say something specific, or
 * it is just a name on a graph. So it carries the report's actual headline
 * numbers and then states outright why it gets no narrative page, rather than
 * leaving the omission to look like an oversight.
 */
const KIMI_SPECS: readonly { id: FactId; caption: string }[] = [
  { id: 'kimi.params.total', caption: 'total params' },
  { id: 'kimi.params.active', caption: 'active per token' },
  { id: 'kimi.experts.total', caption: 'routed experts' },
  { id: 'kimi.experts.active', caption: 'active experts' },
  { id: 'kimi.context', caption: 'context' },
  { id: 'kimi.scaling_gain', caption: 'vs K2 scaling' },
];

function KimiSpecs() {
  return (
    <div className="mt-1 flex flex-col gap-3">
      <dl className="grid grid-cols-3 gap-x-3 gap-y-3">
        {KIMI_SPECS.map(({ id, caption }) => (
          <div key={id}>
            <dt className="sr-only">{FACTS[id].label}</dt>
            <dd className="font-mono text-sm tabular-nums text-chalk-000">
              {formatValue(FACTS[id])}
            </dd>
            <dd className="font-mono text-2xs uppercase tracking-label text-chalk-500">{caption}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-chalk-500">
        Kimi Delta Attention, Attention Residuals and Stable LatentMoE, across{' '}
        {formatValue(FACTS['kimi.sections'])} sections and{' '}
        {formatValue(FACTS['kimi.pages'])} pages. There is no single load-bearing insight to build
        an explainer around — so it gets this card instead of a page it would not fit.
      </p>
    </div>
  );
}

export function Lineage() {
  const colX = (col: number) => VIEW.padX + (col / 2) * (VIEW.w - VIEW.padX * 2);
  const rowY = (row: number) => VIEW.padY + row * ((VIEW.h - VIEW.padY * 2) / 1);

  const at = (id: string) => {
    const n = LINEAGE.find((x) => x.id === id)!;
    return { x: colX(n.col), y: rowY(n.row) };
  };

  return (
    <div className="flex flex-col gap-8">
      <svg
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        className="hidden h-auto w-full sm:block"
        role="img"
        aria-label="A chronology of four papers. Sequence to Sequence Learning (2014) and Bahdanau et al. (2014) both feed into Attention Is All You Need (2017), which in turn feeds into GNN-RAG (2024) and the Kimi K3 technical report (2026)."
      >
        {EDGES.map(([from, to]) => {
          const a = at(from);
          const b = at(to);
          const midX = (a.x + b.x) / 2;
          return (
            <path
              key={`${from}-${to}`}
              d={`M ${a.x + 46} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${b.x - 46} ${b.y}`}
              fill="none"
              className="stroke-rule-ondark"
              strokeWidth="1.5"
            />
          );
        })}
        {LINEAGE.map((node) => {
          const { x, y } = at(node.id);
          return (
            <g key={node.id}>
              <circle
                cx={x}
                cy={y}
                r={node.tier === 'cited' ? 5 : 8}
                className={node.href ? 'fill-chalk-000' : 'fill-ground-500'}
              />
              <text
                x={x}
                y={y - 18}
                textAnchor="middle"
                fontSize="12"
                className={node.href ? 'fill-chalk-000 font-mono' : 'fill-chalk-500 font-mono'}
              >
                {node.short}
              </text>
              <text
                x={x}
                y={y + 26}
                textAnchor="middle"
                fontSize="10"
                className="fill-chalk-500 font-mono"
              >
                {node.year}
              </text>
            </g>
          );
        })}
      </svg>

      <ul className="grid gap-4 sm:grid-cols-2">
        {LINEAGE.map((node) => {
          const card = (
            <div
              className={`flex h-full flex-col gap-2 border-hair p-5 transition-colors duration-fast ease-standard ${
                node.href
                  ? 'border-rule-ondark bg-ground-800 hover:bg-ground-700'
                  : 'border-rule-ondark bg-ground-900'
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-2xs uppercase tracking-label text-chalk-500">
                  {node.year}
                </span>
                <span className="font-mono text-2xs uppercase tracking-label text-chalk-500">
                  {node.tier === 'cited'
                    ? 'cited, not explained'
                    : node.tier === 3
                      ? 'card only'
                      : `tier ${node.tier}`}
                </span>
              </div>
              <h3
                className={`font-display text-xl ${node.href ? 'text-chalk-000' : 'text-chalk-300'}`}
              >
                {node.title}
              </h3>
              <p className="text-sm text-chalk-300">{node.note}</p>

              {node.id === 'kimi' ? <KimiSpecs /> : null}

              {node.href ? (
                <span className="mt-auto pt-2 font-mono text-xs text-chalk-000 underline decoration-rule-ondark underline-offset-4">
                  Read the explainer
                </span>
              ) : null}
            </div>
          );

          return (
            <li key={node.id}>
              {node.href ? (
                <Link href={node.href} className="block h-full">
                  {card}
                </Link>
              ) : (
                card
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

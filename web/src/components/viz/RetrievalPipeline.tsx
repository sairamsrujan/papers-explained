'use client';

import { useId, useMemo, useState } from 'react';
import {
  edgeOnPath,
  nodeById,
  shortestPaths,
  verbalise,
  type KnowledgeGraph,
} from '@/lib/graph';

/**
 * The GNN-RAG pipeline, made concrete.
 *
 * Four stages, because the paper has four: retrieve a dense subgraph, let a GNN
 * score answer candidates over it, extract the shortest paths joining the
 * question entity to those candidates, verbalise those paths into the prompt.
 *
 * The graph below is a small illustrative one built around the paper's own
 * example triple — it is not a figure from the paper, and the caption says so.
 */

const QUESTION = 'Which language do Jamaican people speak?';

const GRAPH: KnowledgeGraph = {
  nodes: [
    { id: 'jamaica', label: 'Jamaica', x: 0.12, y: 0.5, kind: 'question' },
    { id: 'english', label: 'English', x: 0.88, y: 0.32, kind: 'answer' },
    { id: 'patois', label: 'Jamaican Patois', x: 0.88, y: 0.68, kind: 'answer' },
    { id: 'caribbean', label: 'Caribbean', x: 0.4, y: 0.16, kind: 'entity' },
    { id: 'kingston', label: 'Kingston', x: 0.4, y: 0.84, kind: 'entity' },
    { id: 'people', label: 'Jamaican people', x: 0.52, y: 0.5, kind: 'entity' },
    { id: 'reggae', label: 'Reggae', x: 0.24, y: 0.88, kind: 'entity' },
    { id: 'commonwealth', label: 'Commonwealth', x: 0.62, y: 0.06, kind: 'entity' },
  ],
  edges: [
    { from: 'jamaica', to: 'people', relation: 'people' },
    { from: 'people', to: 'english', relation: 'language_spoken' },
    { from: 'people', to: 'patois', relation: 'language_spoken' },
    { from: 'jamaica', to: 'caribbean', relation: 'located_in' },
    { from: 'jamaica', to: 'kingston', relation: 'capital' },
    { from: 'jamaica', to: 'reggae', relation: 'music_origin' },
    { from: 'caribbean', to: 'commonwealth', relation: 'member_of' },
    { from: 'kingston', to: 'patois', relation: 'language_spoken' },
  ],
};

const STAGES = [
  {
    key: 'subgraph',
    name: 'Dense subgraph',
    blurb:
      'Entity linking picks out the question entity, and its neighbourhood is pulled from a graph with millions of facts. Most of what comes back is irrelevant.',
  },
  {
    key: 'gnn',
    name: 'GNN scores candidates',
    blurb:
      'A graph neural network passes messages over that subgraph, conditioned on the question, and classifies each entity as answer or non-answer. This is where the graph structure is actually used.',
  },
  {
    key: 'paths',
    name: 'Shortest paths extracted',
    blurb:
      'The shortest paths joining the question entity to each surviving candidate are extracted. These paths, not the whole subgraph, are what the language model will see.',
  },
  {
    key: 'verbalise',
    name: 'Verbalised for the LLM',
    blurb:
      'Each path becomes a line of text and goes into the prompt. The language model never sees a graph — it sees sentences.',
  },
] as const;

type StageKey = (typeof STAGES)[number]['key'];

const VIEW = { w: 640, h: 300, pad: 56 };

export function RetrievalPipeline() {
  const titleId = useId();
  const [stage, setStage] = useState<StageKey>('subgraph');

  const answerPaths = useMemo(
    () => [
      ...shortestPaths(GRAPH, 'jamaica', 'english'),
      ...shortestPaths(GRAPH, 'jamaica', 'patois'),
    ],
    [],
  );

  const onAnyPath = (nodeId: string) => answerPaths.some((p) => p.includes(nodeId));
  const stageIndex = STAGES.findIndex((s) => s.key === stage);

  const px = (x: number) => VIEW.pad + x * (VIEW.w - VIEW.pad * 2);
  const py = (y: number) => VIEW.pad * 0.6 + y * (VIEW.h - VIEW.pad * 1.2);

  return (
    <div className="beam-scope flex flex-col">
      <div className="border-b-hair border-b-rule-hair px-gutter py-4 md:px-8">
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">Question</p>
        <p className="mt-1 text-ink-900">{QUESTION}</p>
      </div>

      <div className="border-b-hair border-b-rule-hair px-gutter py-4 md:px-8">
        <ol className="flex flex-wrap gap-2">
          {STAGES.map((s, i) => {
            const active = s.key === stage;
            return (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => setStage(s.key)}
                  aria-current={active ? 'step' : undefined}
                  className={`flex items-baseline gap-2 border-hair px-3 py-1.5 font-mono text-xs transition-colors duration-fast ease-standard ${
                    active
                      ? 'border-rule-heavy bg-ink-900 text-paper-000'
                      : 'border-rule-hair bg-paper-000 text-ink-700 hover:bg-paper-100'
                  }`}
                >
                  <span className={active ? 'text-paper-000' : 'text-ink-500'}>{i + 1}</span>
                  {s.name}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="px-gutter py-6 md:px-8">
        <svg
          viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
          className="h-auto w-full"
          role="img"
          aria-labelledby={titleId}
          preserveAspectRatio="xMidYMid meet"
        >
          <title id={titleId}>
            {stageIndex === 0
              ? 'A knowledge subgraph around Jamaica: eight entities joined by labelled relations, most of them irrelevant to the question.'
              : stageIndex === 1
                ? 'The same subgraph with English and Jamaican Patois marked as answer candidates by the graph neural network.'
                : 'The same subgraph with the shortest paths from Jamaica to each answer highlighted: Jamaica to Jamaican people to English, and Jamaica to Jamaican people to Jamaican Patois.'}
          </title>

          {GRAPH.edges.map((edge) => {
            const a = nodeById(GRAPH, edge.from)!;
            const b = nodeById(GRAPH, edge.to)!;
            const lit = stageIndex >= 2 && answerPaths.some((p) => edgeOnPath(edge, p));
            return (
              <g key={`${edge.from}-${edge.to}`}>
                <line
                  x1={px(a.x)}
                  y1={py(a.y)}
                  x2={px(b.x)}
                  y2={py(b.y)}
                  stroke={lit ? 'var(--beam-strong)' : 'currentColor'}
                  strokeWidth={lit ? 2.5 : 1}
                  className={lit ? undefined : 'text-rule-hair'}
                  strokeLinecap="round"
                />
                {lit ? (
                  <text
                    x={(px(a.x) + px(b.x)) / 2}
                    y={(py(a.y) + py(b.y)) / 2 - 6}
                    textAnchor="middle"
                    fontSize="9"
                    className="fill-ink-700 font-mono"
                  >
                    {edge.relation}
                  </text>
                ) : null}
              </g>
            );
          })}

          {GRAPH.nodes.map((node) => {
            const isCandidate = node.kind === 'answer';
            const marked = stageIndex >= 1 && isCandidate;
            const kept = stageIndex >= 2 && onAnyPath(node.id);
            const dimmed = stageIndex >= 2 && !kept;
            return (
              <g key={node.id} opacity={dimmed ? 0.35 : 1}>
                <circle
                  cx={px(node.x)}
                  cy={py(node.y)}
                  r={node.kind === 'question' ? 9 : 7}
                  fill={marked ? 'var(--beam-strong)' : 'currentColor'}
                  className={marked ? undefined : node.kind === 'question' ? 'text-ink-900' : 'text-ink-500'}
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <text
                  x={px(node.x)}
                  y={py(node.y) - 14}
                  textAnchor="middle"
                  fontSize="10"
                  className={marked || node.kind === 'question' ? 'fill-ink-900 font-mono' : 'fill-ink-500 font-mono'}
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>

        <p className="mt-5 max-w-measure text-sm text-ink-700">{STAGES[stageIndex]!.blurb}</p>

        {stage === 'verbalise' ? (
          <div className="mt-5 border-hair border-rule-hair bg-paper-100 p-4">
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              What the language model actually receives
            </p>
            <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-ink-900">
{`Knowledge:
${answerPaths.map((p) => `  ${verbalise(GRAPH, p)}`).join('\n')}

Question: ${QUESTION}`}
            </pre>
          </div>
        ) : null}
      </div>
    </div>
  );
}

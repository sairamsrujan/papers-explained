'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SHELF, type ShelfEntry } from '@/data/library';

/**
 * The river.
 *
 * The landing page used to open with a node-and-curves lineage graph of four
 * papers — accurate for 2017, unrepresentative of fifty-five. This draws the
 * same collection another way: time flows left to right in five subject
 * streams, one dot per paper, band width showing how many papers each stream
 * carries each year. Larger dots are papers explained in depth on this site.
 *
 * Every encoding is labelled in the legend, and the readout beneath names the
 * selected paper outright — the figure never asks to be taken on faith.
 */

interface Stream {
  id: string;
  label: string;
  threads: readonly string[];
}

const STREAMS: readonly Stream[] = [
  { id: 'seeing', label: 'Seeing', threads: ['vision'] },
  { id: 'reading', label: 'Reading', threads: ['language'] },
  { id: 'dreaming', label: 'Dreaming', threads: ['generative'] },
  { id: 'learning', label: 'Learning', threads: ['rl-games', 'alignment', 'training', 'retrieval'] },
  { id: 'building', label: 'Building', threads: ['architecture', 'open-models', 'frontier', 'science'] },
];

const VIEW = { w: 980, h: 486, padL: 96, padR: 24, top: 30, bottom: 62 };

function streamOf(entry: ShelfEntry): Stream {
  const first: string = entry.threads[0] ?? 'architecture';
  return STREAMS.find((s) => s.threads.includes(first)) ?? STREAMS[STREAMS.length - 1]!;
}

export function ThreadRiver() {
  const [selectedKey, setSelectedKey] = useState<string>('transformer');
  const selected = SHELF.find((p) => p.key === selectedKey) ?? SHELF[0]!;

  const years = [...new Set(SHELF.map((p) => p.year))].sort((a, b) => a - b);
  const plotW = VIEW.w - VIEW.padL - VIEW.padR;
  const x = (i: number) => VIEW.padL + (years.length <= 1 ? plotW / 2 : (i * plotW) / (years.length - 1));
  const laneY = (j: number) =>
    VIEW.top + (j * (VIEW.h - VIEW.top - VIEW.bottom)) / (STREAMS.length - 1);
  const colStep = years.length <= 1 ? plotW : plotW / (years.length - 1);

  const byStreamYear = new Map<string, Map<number, ShelfEntry[]>>();
  for (const paper of SHELF) {
    const stream = streamOf(paper);
    let years_map = byStreamYear.get(stream.id);
    if (!years_map) {
      years_map = new Map<number, ShelfEntry[]>();
      byStreamYear.set(stream.id, years_map);
    }
    years_map.set(paper.year, [...(years_map.get(paper.year) ?? []), paper]);
  }
  const papersAt = (streamId: string, year: number): ShelfEntry[] =>
    byStreamYear.get(streamId)?.get(year) ?? [];

  return (
    <div>
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
          className="h-auto w-full min-w-diagram"
          role="group"
          aria-label="Fifty-five papers flowing through five subject streams from 2009 to 2026. One dot per paper; wider bands and larger dots explained below."
        >
          {/* stream bands + connectors */}
          {STREAMS.map((stream, j) => {
            const filled = years
              .map((year, i) => ({ year, i, papers: papersAt(stream.id, year) }))
              .filter((c) => c.papers.length > 0);
            return (
              <g key={stream.id}>
                {filled.map(({ i, papers }, k) => {
                  const half = 10 + papers.length * 7;
                  const next = filled[k + 1];
                  return (
                    <g key={years[i]}>
                      <rect
                        x={x(i) - colStep * 0.27}
                        y={laneY(j) - half}
                        width={colStep * 0.54}
                        height={half * 2}
                        rx="7"
                        className="fill-chalk-300 rise-in"
                        opacity="0.13"
                        style={{ animationDelay: `${Math.min(i * 45, 500)}ms` }}
                      />
                      {next ? (
                        <path
                          d={
                            `M ${x(i) + colStep * 0.27} ${laneY(j) - half} ` +
                            `C ${x(i) + colStep * 0.5} ${laneY(j) - half}, ` +
                            `${x(next.i) - colStep * 0.5} ${laneY(j) - (10 + next.papers.length * 7)}, ` +
                            `${x(next.i) - colStep * 0.27} ${laneY(j) - (10 + next.papers.length * 7)} ` +
                            `L ${x(next.i) - colStep * 0.27} ${laneY(j) + (10 + next.papers.length * 7)} ` +
                            `C ${x(next.i) - colStep * 0.5} ${laneY(j) + (10 + next.papers.length * 7)}, ` +
                            `${x(i) + colStep * 0.5} ${laneY(j) + half}, ` +
                            `${x(i) + colStep * 0.27} ${laneY(j) + half} Z`
                          }
                          className="fill-chalk-300 rise-in"
                          opacity="0.13"
                          style={{ animationDelay: `${Math.min(i * 45, 500)}ms` }}
                        />
                      ) : null}
                    </g>
                  );
                })}
                <text
                  x={VIEW.padL - 12}
                  y={laneY(j) + 4}
                  textAnchor="end"
                  fontSize="12"
                  className="fill-chalk-300 font-mono"
                >
                  {stream.label}
                </text>
              </g>
            );
          })}

          {/* year ticks */}
          {years.map((year, i) => (
            <g key={year}>
              <line
                x1={x(i)}
                y1={VIEW.top - 8}
                x2={x(i)}
                y2={VIEW.h - VIEW.bottom + 10}
                className="stroke-rule-ondark"
                strokeWidth="1"
                opacity="0.5"
              />
              <text
                x={x(i)}
                y={VIEW.h - VIEW.bottom + 28}
                textAnchor="middle"
                fontSize="10.5"
                className="fill-chalk-500 font-mono"
              >
                {year}
              </text>
            </g>
          ))}

          {/* papers */}
          {STREAMS.map((stream, j) =>
            years.map((year, i) => {
              const papers = papersAt(stream.id, year);
              return papers.map((paper, k) => {
                const isSelected = paper.key === selected.key;
                const deep = Boolean(paper.href);
                const cy = laneY(j) + (k - (papers.length - 1) / 2) * 15;
                const r = deep ? 7 : 4.5;
                return (
                  <g
                    key={paper.key}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`${paper.title}, ${paper.year}${deep ? ', explained in depth on this site' : ''}`}
                    onClick={() => setSelectedKey(paper.key)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedKey(paper.key);
                      }
                    }}
                    className="rise-in cursor-pointer"
                    style={{ animationDelay: `${Math.min(150 + i * 45 + k * 30, 900)}ms` }}
                  >
                    <circle cx={x(i)} cy={cy} r={r + 9} fill="transparent" />
                    <circle
                      cx={x(i)}
                      cy={cy}
                      r={r}
                      className={isSelected ? 'fill-signal-400' : 'fill-paper-000'}
                      strokeWidth={isSelected ? 0 : 1}
                      stroke={isSelected ? 'none' : '#0E151C'}
                    />
                  </g>
                );
              });
            }),
          )}
        </svg>
      </div>

      <ul aria-hidden="true" className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <li className="flex items-center gap-2">
          <svg width="14" height="14" aria-hidden="true">
            <circle cx="7" cy="7" r="5.5" className="fill-paper-000" />
          </svg>
          <span className="font-mono text-xs text-chalk-500">Paper on the shelf</span>
        </li>
        <li className="flex items-center gap-2">
          <svg width="14" height="14" aria-hidden="true">
            <circle cx="7" cy="7" r="5.5" className="fill-signal-400" />
          </svg>
          <span className="font-mono text-xs text-chalk-500">Selected</span>
        </li>
        <li className="font-mono text-xs text-chalk-500">Band width = papers that year · dot size = explained in depth</li>
      </ul>

      <div aria-live="polite" className="mt-5 border-t-hair border-t-rule-ondark pt-5">
        <p className="font-mono text-2xs uppercase tracking-label text-chalk-500">
          {selected.year} · {selected.venue}
        </p>
        <p className="mt-2 max-w-measure font-display text-xl text-chalk-000">{selected.title}</p>
        <p className="mt-1 font-mono text-xs text-chalk-500">{selected.authors}</p>
        <p className="mt-3 max-w-measure text-chalk-300">{selected.why}</p>
        <p className="mt-4 font-mono text-sm">
          {selected.href ? (
            <Link
              href={selected.href}
              className="text-chalk-000 underline decoration-rule-ondark underline-offset-4 hover:decoration-chalk-300"
            >
              Explained on this site →
            </Link>
          ) : selected.url ? (
            <a
              href={selected.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-chalk-000 underline decoration-rule-ondark underline-offset-4 hover:decoration-chalk-300"
            >
              Read at source ↗
            </a>
          ) : (
            <span className="text-chalk-500">Supplied with the project — no public copy</span>
          )}{' '}
          <Link
            href="/library/"
            className="ml-4 text-chalk-500 underline decoration-rule-ondark underline-offset-4 hover:text-chalk-300"
          >
            All fifty-five in the Library →
          </Link>
        </p>
      </div>
    </div>
  );
}

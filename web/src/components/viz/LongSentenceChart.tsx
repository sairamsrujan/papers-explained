'use client';

import { useId, useState } from 'react';
import { figure3, DEGRADATION_THRESHOLD, type Figure3 } from '@/data/figure3';

/**
 * Figure 3 (left), redrawn from the PDF's own vector data.
 *
 * The chart's job is to kill a myth: that a fixed-size sentence vector makes
 * this model fall apart on long sentences. It does not, and the paper says so.
 * So the LSTM series carries the reserved signal hue and the baseline recedes —
 * emphasis, not two categorical colours, because there is one protagonist.
 *
 * No per-point value is printed anywhere, deliberately. The y-axis carries the
 * scale; the extraction cannot pin per-bucket BLEU to better than about ±0.3,
 * and the paper prints no per-bucket numbers at all.
 */

const VIEW = { w: 640, h: 300, padL: 44, padR: 16, padT: 16, padB: 40 };

export function LongSentenceChart({ data = figure3 }: { data?: Figure3 }) {
  const titleId = useId();
  const [showTable, setShowTable] = useState(false);

  const plotW = VIEW.w - VIEW.padL - VIEW.padR;
  const plotH = VIEW.h - VIEW.padT - VIEW.padB;

  const xAt = (i: number) => VIEW.padL + (i / (data.buckets.length - 1)) * plotW;
  const yAt = (v: number) => VIEW.padT + (1 - v) * plotH;

  const line = (values: number[]) =>
    values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(v).toFixed(1)}`).join(' ');

  const cutoff = data.buckets.findIndex((b) => Number(b) > DEGRADATION_THRESHOLD);
  const cutoffX = cutoff > 0 ? (xAt(cutoff - 1) + xAt(cutoff)) / 2 : null;

  return (
    <div className="beam-scope flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-hair border-b-rule-hair px-gutter py-4 md:px-8">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          <li className="flex items-center gap-2">
            <svg width="30" height="10" aria-hidden="true">
              <line x1="1" y1="5" x2="29" y2="5" stroke="var(--beam-strong)" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <span className="font-mono text-xs text-ink-900">LSTM</span>
          </li>
          <li className="flex items-center gap-2">
            <svg width="30" height="10" aria-hidden="true">
              <line x1="1" y1="5" x2="29" y2="5" stroke="currentColor" strokeWidth="2" strokeDasharray="6 4" className="text-ink-300" />
            </svg>
            <span className="font-mono text-xs text-ink-700">SMT baseline</span>
          </li>
        </ul>
        <button
          type="button"
          onClick={() => setShowTable((v) => !v)}
          aria-expanded={showTable}
          className="border-hair border-rule-hair bg-paper-000 px-3 py-1.5 font-mono text-xs text-ink-700 transition-colors duration-fast ease-standard hover:bg-paper-100"
        >
          {showTable ? 'Hide data' : 'Show data'}
        </button>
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
            BLEU score against sentence length, for the LSTM and the phrase-based baseline. The
            LSTM stays above the baseline across every length bucket and does not fall away as
            sentences get longer; it rises to its highest point at the 35-word bucket and dips only
            slightly at the longest bucket, 79 words.
          </title>

          {/* Hairline grid, one shade off the surface. */}
          {data.axis.y.map((label, i) => {
            const v = i / (data.axis.y.length - 1);
            return (
              <g key={label}>
                <line
                  x1={VIEW.padL}
                  y1={yAt(v)}
                  x2={VIEW.w - VIEW.padR}
                  y2={yAt(v)}
                  className="stroke-rule-faint"
                  strokeWidth="1"
                />
                <text
                  x={VIEW.padL - 8}
                  y={yAt(v) + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  className="fill-ink-300 font-mono"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* The threshold the paper names in its own caption. */}
          {cutoffX !== null ? (
            <>
              <line
                x1={cutoffX}
                y1={VIEW.padT}
                x2={cutoffX}
                y2={VIEW.padT + plotH}
                className="stroke-rule-hair"
                strokeWidth="1"
              />
              <text
                x={cutoffX - 6}
                y={VIEW.padT + 11}
                textAnchor="end"
                fontSize="10"
                className="fill-ink-500 font-mono"
              >
                35 words
              </text>
            </>
          ) : null}

          {/* Baseline recedes; the LSTM is the protagonist. */}
          <path
            d={line(data.series.baseline.normalised)}
            fill="none"
            className="stroke-ink-300"
            strokeWidth="2"
            strokeDasharray="6 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={line(data.series.lstm.normalised)}
            fill="none"
            stroke="var(--beam-strong)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {data.series.lstm.normalised.map((v, i) => (
            <circle
              key={data.buckets[i]}
              cx={xAt(i)}
              cy={yAt(v)}
              r="3.5"
              fill="var(--beam-strong)"
              className="stroke-paper-000"
              strokeWidth="2"
            />
          ))}

          <line
            x1={VIEW.padL}
            y1={VIEW.padT + plotH}
            x2={VIEW.w - VIEW.padR}
            y2={VIEW.padT + plotH}
            className="stroke-rule-hair"
            strokeWidth="1"
          />
          {data.buckets.map((bucket, i) => (
            <text
              key={bucket}
              x={xAt(i)}
              y={VIEW.h - VIEW.padB + 16}
              textAnchor="middle"
              fontSize="10"
              className="fill-ink-300 font-mono"
            >
              {bucket}
            </text>
          ))}
          <text
            x={VIEW.padL + plotW / 2}
            y={VIEW.h - 4}
            textAnchor="middle"
            fontSize="10"
            className="fill-ink-500"
          >
            {data.figure.xLabel}
          </text>
        </svg>
      </div>

      {showTable ? (
        <div className="border-t-hair border-t-rule-hair bg-paper-100 px-gutter py-6 md:px-8">
          <div className="overflow-x-auto">
            <table className="booktabs">
              <caption className="sr-only">
                Recovered curve positions for each sentence-length bucket, normalised against the
                plot area
              </caption>
              <thead>
                <tr>
                  <th scope="col">Bucket (words)</th>
                  <th scope="col">LSTM</th>
                  <th scope="col">Baseline</th>
                  <th scope="col">LSTM ahead by</th>
                </tr>
              </thead>
              <tbody>
                {data.buckets.map((bucket, i) => {
                  const l = data.series.lstm.normalised[i]!;
                  const b = data.series.baseline.normalised[i]!;
                  return (
                    <tr key={bucket}>
                      <td className="num">{bucket}</td>
                      <td className="num">{l.toFixed(3)}</td>
                      <td className="num">{b.toFixed(3)}</td>
                      <td className="num">{(l - b).toFixed(3)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="footnote-rule max-w-measure text-xs text-ink-500">
            Positions are normalised against the plot area — 0 is the axis floor, 1 the ceiling —
            not converted to BLEU. The y-axis tick text in the PDF gives a text baseline rather than
            the tick position, which leaves roughly ±0.3 BLEU of calibration uncertainty, and the
            paper prints no per-bucket values to check against. The shape is the finding. The
            shortest bucket ({data.omitted.bucket} words) is omitted: it is {data.omitted.reason}.
          </p>
        </div>
      ) : null}
    </div>
  );
}

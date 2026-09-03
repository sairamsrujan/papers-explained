'use client';

import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Beam, Figure4 } from '@/data/figure4';
import {
  anchorOf,
  apexHeightFor,
  beamApex,
  beamLift,
  beamPath,
  clampLabelX,
  fanLiftForHead,
  isAtVisibilityFloor,
  lineGapFor,
  requiredHeadroom,
  strokeWidthForWeight,
  type Box,
  type Point,
} from '@/lib/geometry';

type HeadSelection = '5' | '6' | 'both';

interface Resolved {
  beam: Beam;
  from: Point;
  to: Point;
  lift: number;
  path: string;
  apex: Point;
  labelX: number;
  width: number;
  floored: boolean;
}

interface Layout {
  beams: Resolved[];
  headroom: number;
  lineGap: number;
}

const SELECTIONS: ReadonlyArray<{ value: HeadSelection; label: string; hint: string }> = [
  { value: '5', label: 'Head 5', hint: 'Almost all of it goes to one word' },
  { value: '6', label: 'Head 6', hint: 'Splits, and leans the other way' },
  { value: 'both', label: 'Both', hint: 'Where the two heads disagree' },
];

function headsFor(selection: HeadSelection): number[] {
  return selection === 'both' ? [5, 6] : [Number(selection)];
}

export function AttentionBeams({ data }: { data: Figure4 }) {
  const reduceMotion = useReducedMotion();
  const captionId = useId();
  const groupName = useId();

  const [selection, setSelection] = useState<HeadSelection>('5');
  const [engaged, setEngaged] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [layout, setLayout] = useState<Layout>({ beams: [], headroom: 56, lineGap: 28 });

  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeHeads = useMemo(() => headsFor(selection), [selection]);
  const activeBeams = useMemo(
    () => data.beamsFromIts.filter((beam) => activeHeads.includes(beam.head)),
    [data.beamsFromIts, activeHeads],
  );

  /**
   * Geometry is measured from the DOM rather than computed from a text model,
   * because the sentence wraps: at 380px the tokens land on different lines than
   * they do on a desktop, and a beam has to follow them there.
   *
   * Tokens are found by querying `data-token-index` at measure time rather than
   * accumulated through ref callbacks. Ref callbacks looked tidier but coupled
   * this to React's attach/detach timing — under Strict Mode's double-invocation
   * the map could be empty exactly when the layout effect read it, and every beam
   * silently disappeared in the browser while jsdom (no Strict Mode) stayed green.
   */
  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const containerBox = toBox(container.getBoundingClientRect());
    const nodes = new Map<number, HTMLElement>();
    for (const node of container.querySelectorAll<HTMLElement>('[data-token-index]')) {
      const index = Number(node.dataset.tokenIndex);
      if (Number.isInteger(index)) nodes.set(index, node);
    }

    const resolved: Resolved[] = [];

    for (const beam of activeBeams) {
      const sourceNode = nodes.get(beam.source);
      const targetNode = nodes.get(beam.target);
      if (!sourceNode || !targetNode) continue;

      const from = anchorOf(toBox(sourceNode.getBoundingClientRect()), containerBox);
      const to = anchorOf(toBox(targetNode.getBoundingClientRect()), containerBox);
      const lift = fanLiftForHead(beamLift(from, to), beam.head, activeHeads);
      const apexY = apexHeightFor(from, to, lift);

      const apex = beamApex(from, to, apexY);

      resolved.push({
        beam,
        from,
        to,
        lift,
        path: beamPath(from, to, apexY),
        apex,
        labelX: clampLabelX(apex.x, containerBox.width),
        width: strokeWidthForWeight(beam.alpha),
        floored: isAtVisibilityFloor(beam.alpha),
      });
    }

    setLayout({
      beams: resolved,
      headroom: requiredHeadroom(resolved.map((r) => r.lift)) || 56,
      lineGap: lineGapFor(containerBox.width),
    });
  }, [activeBeams, activeHeads]);

  useLayoutEffect(() => {
    measure();
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(measure);
    observer.observe(container);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  const litTokens = useMemo(
    () => new Set(activeBeams.map((beam) => beam.target)),
    [activeBeams],
  );

  return (
    <div className="beam-scope flex flex-col">
      <Controls
        name={groupName}
        selection={selection}
        onSelect={setSelection}
        showTable={showTable}
        onToggleTable={() => setShowTable((v) => !v)}
      />

      <div className="px-gutter pb-8 pt-2 md:px-8">
        <p className="sr-only" id={captionId}>
          {altText(data, activeBeams, selection)}
        </p>

        <div ref={containerRef} className="relative" style={{ paddingTop: layout.headroom }}>
          {/*
            role="img" belongs on the SVG, not on the wrapper. An element with
            role="img" makes its whole subtree presentational, so putting it on
            the container hid the sentence — and the `its` button inside it —
            from assistive technology entirely. The sentence is real text and
            should be read as such; only the beams need describing.
          */}
          {/* Beams sit UNDER the sentence, so words stay legible. */}
          <svg
            role="img"
            aria-labelledby={captionId}
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            {layout.beams.map((resolved) => (
              <BeamMark
                key={`${resolved.beam.head}-${resolved.beam.target}`}
                resolved={resolved}
                reduceMotion={Boolean(reduceMotion)}
              />
            ))}
          </svg>

          <Sentence
            data={data}
            litTokens={litTokens}
            engaged={engaged}
            onEngage={setEngaged}
            lineGap={layout.lineGap}
          />

          {/*
            Labels ride in their own layer ABOVE the sentence. They have to be
            over the text (a value half-hidden behind a word is unreadable) while
            the beams have to be under it — so the two cannot share one SVG.
          */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-tooltip h-full w-full overflow-visible"
          >
            {activeHeads.length === 1
              ? layout.beams.map((resolved) => (
                  <BeamLabel
                    key={`${resolved.beam.head}-${resolved.beam.target}`}
                    resolved={resolved}
                    engaged={engaged}
                    reduceMotion={Boolean(reduceMotion)}
                  />
                ))
              : null}
          </svg>
        </div>

        <Legend beams={activeBeams} selection={selection} />
      </div>

      {showTable ? <TableView data={data} beams={activeBeams} /> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ controls */

function Controls({
  name,
  selection,
  onSelect,
  showTable,
  onToggleTable,
}: {
  name: string;
  selection: HeadSelection;
  onSelect: (value: HeadSelection) => void;
  showTable: boolean;
  onToggleTable: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b-hair border-b-rule-hair px-gutter py-4 md:px-8">
      <fieldset className="flex flex-col gap-2">
        <legend className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Attention head
        </legend>
        {/* Native radios: arrow-key roving focus and group semantics for free. */}
        <div className="flex flex-wrap gap-2">
          {SELECTIONS.map((option) => {
            const checked = selection === option.value;
            return (
              <label
                key={option.value}
                title={option.hint}
                className={`radio-chip cursor-pointer border-hair px-3 py-1.5 font-mono text-xs transition-colors duration-fast ease-standard ${
                  checked
                    ? 'border-rule-heavy bg-ink-900 text-paper-000'
                    : 'border-rule-hair bg-paper-000 text-ink-700 hover:bg-paper-100'
                }`}
              >
                <input
                  type="radio"
                  name={name}
                  value={option.value}
                  checked={checked}
                  onChange={() => onSelect(option.value)}
                  // Browsers restore radio state across a reload. Here that
                  // would drop a returning reader into head 6 while the prose
                  // beside the figure is describing head 5.
                  autoComplete="off"
                  className="sr-only"
                />
                {option.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={onToggleTable}
        aria-expanded={showTable}
        className="border-hair border-rule-hair bg-paper-000 px-3 py-1.5 font-mono text-xs text-ink-700 transition-colors duration-fast ease-standard hover:bg-paper-100"
      >
        {showTable ? 'Hide values' : 'Show values'}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ sentence */

function Sentence({
  data,
  litTokens,
  engaged,
  onEngage,
  lineGap,
}: {
  data: Figure4;
  litTokens: Set<number>;
  engaged: boolean;
  onEngage: (value: boolean) => void;
  lineGap: number;
}) {
  return (
    // `relative` + a stacking step puts the words ABOVE the beams. Without it the
    // absolutely-positioned SVG paints over the sentence and the arcs strike
    // through the very words they are pointing at. Beams passing behind the text
    // is also how the paper's own figure reads.
    <p
      style={{ rowGap: lineGap }}
      className="relative z-beam flex flex-wrap items-baseline gap-x-1.5 font-body text-lg leading-relaxed text-ink-900">
      {data.tokens.map((token, index) => {
        const isSource = index === data.sourceIndex;
        const isLit = litTokens.has(index);
        const isSpecial = token.startsWith('<');

        if (isSource) {
          return (
            <button
              key={index}
              type="button"
              data-token-index={index}
              aria-pressed={engaged}
              aria-label={`The source word “${token}” — activate to ${engaged ? 'hide' : 'show'} its attention values`}
              onMouseEnter={() => onEngage(true)}
              onMouseLeave={() => onEngage(false)}
              onFocus={() => onEngage(true)}
              onBlur={() => onEngage(false)}
              // A phone has no hover. Tapping toggles, so the values are
              // reachable by touch and stay open while the reader looks at them
              // instead of vanishing the moment a finger lifts.
              onClick={() => onEngage(!engaged)}
              // Dotted underline reads as "you can touch this", where a solid
              // rule would read as "this is emphasised" — and the word sits
              // directly beside a highlighted target, so the two must not blur.
              className="relative -mx-1 rounded-sm border-b-heavy border-dotted border-b-ink-500 px-1 font-semibold text-ink-900 transition-colors duration-fast ease-standard hover:border-b-ink-900 hover:bg-paper-100"
            >
              {token}
            </button>
          );
        }

        return (
          <span
            key={index}
            data-token-index={index}
            className={[
              '-mx-0.5 rounded-sm px-0.5 transition-colors duration-fast ease-standard',
              isSpecial ? 'font-mono text-sm text-ink-500' : '',
              isLit ? 'font-medium text-ink-900' : 'text-ink-700',
              isLit && engaged ? 'bg-paper-200' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {token}
          </span>
        );
      })}
    </p>
  );
}

/* ---------------------------------------------------------------------- beam */

function BeamMark({
  resolved,
  reduceMotion,
}: {
  resolved: Resolved;
  reduceMotion: boolean;
}) {
  const { beam, path, apex, width } = resolved;
  const head5 = beam.head === 5;

  // Heads are told apart by lightness step and dash pattern, never by a second
  // hue — the system has exactly one. Thickness is left free to carry weight.
  const stroke = head5 ? 'var(--beam-strong)' : 'var(--beam-soft)';
  const dash = head5 ? undefined : '7 5';

  return (
    <g>
      <motion.path
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={dash}
        // Beams sit at full strength always. Opacity is deliberately NOT used as
        // a hover state here: thickness is the only channel encoding weight, and
        // dimming a data mark to signal "not hovered" both weakens the figure at
        // rest and spends a channel the encoding might later need.
        // Only opacity and transform animate — both stay on the compositor.
        initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 0.32, ease: [0.2, 0, 0, 1], delay: head5 ? 0 : 0.06 }
        }
        style={{ transformOrigin: `${apex.x}px ${apex.y}px` }}
      />
    </g>
  );
}

function BeamLabel({
  resolved,
  engaged,
  reduceMotion,
}: {
  resolved: Resolved;
  engaged: boolean;
  reduceMotion: boolean;
}) {
  const { beam, apex, labelX } = resolved;

  return (
    // Plain <text> with a CSS opacity transition rather than motion.text.
    // framer-motion writes `opacity` as a PRESENTATION ATTRIBUTE on SVG
    // children, which pinned this label at opacity="0" and never animated it up.
    // A class-driven transition is simpler, still opacity-only, and the global
    // prefers-reduced-motion rule already collapses it to 0s.
    <text
      x={labelX}
      y={apex.y - 7}
      textAnchor="middle"
      fontSize={11}
      className={`fill-ink-900 font-mono transition-opacity duration-base ease-standard ${
        engaged || reduceMotion ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {beam.alpha8}/255
    </text>
  );
}

/* -------------------------------------------------------------------- legend */

function Legend({ beams, selection }: { beams: Beam[]; selection: HeadSelection }) {
  const floored = beams.filter((beam) => isAtVisibilityFloor(beam.alpha));

  return (
    <div className="mt-8 flex flex-col gap-3 border-t-hair border-t-rule-hair pt-4">
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {[5, 6]
          .filter((head) => beams.some((beam) => beam.head === head))
          .map((head) => (
            <li key={head} className="flex items-center gap-2">
              <svg width="34" height="10" aria-hidden="true" className="shrink-0">
                <line
                  x1="1"
                  y1="5"
                  x2="33"
                  y2="5"
                  stroke={head === 5 ? 'var(--beam-strong)' : 'var(--beam-soft)'}
                  strokeWidth={head === 5 ? 4 : 3}
                  strokeLinecap="round"
                  strokeDasharray={head === 5 ? undefined : '7 5'}
                />
              </svg>
              <span className="font-mono text-xs text-ink-700">Head {head}</span>
            </li>
          ))}
        <li className="font-mono text-xs text-ink-500">Thickness = weight</li>
      </ul>

      {selection === 'both' ? (
        <p className="max-w-measure text-sm text-ink-700">
          The two heads read the same word differently. Head 5 sends nearly everything to{' '}
          <span className="font-medium text-ink-900">Law</span>; head 6 splits its attention and
          leans toward <span className="font-medium text-ink-900">application</span> instead. Both
          heads attend to the same two words, so their arcs are fanned apart here to keep them
          apart — use <span className="font-medium text-ink-900">Show values</span> for the exact
          numbers.
        </p>
      ) : null}

      {floored.length > 0 ? (
        <p className="max-w-measure text-xs text-ink-500">
          {floored.length === 1 ? 'One beam is' : `${floored.length} beams are`} drawn at a minimum
          width so {floored.length === 1 ? 'it stays' : 'they stay'} visible;{' '}
          {floored.length === 1 ? 'its' : 'their'} true value{floored.length === 1 ? ' is' : 's are'}{' '}
          {floored.map((beam, i) => (
            <span key={`${beam.head}-${beam.target}`}>
              {i > 0 ? ' and ' : ''}
              <span className="font-mono">{beam.alpha8}/255</span>
            </span>
          ))}
          .
        </p>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------- table view */

function TableView({ data, beams }: { data: Figure4; beams: Beam[] }) {
  return (
    <div className="border-t-hair border-t-rule-hair bg-paper-100 px-gutter py-6 md:px-8">
      <div className="overflow-x-auto">
        <table className="booktabs">
          <caption className="sr-only">
            Every beam Figure 4 draws from the word “its”, with its decoded opacity
          </caption>
          <thead>
            <tr>
              <th scope="col">Head</th>
              <th scope="col">From</th>
              <th scope="col">To</th>
              <th scope="col">Opacity</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {beams.map((beam) => (
              <tr key={`${beam.head}-${beam.target}`}>
                <td className="num">{beam.head}</td>
                <td className="font-mono text-xs">{beam.sourceToken}</td>
                <td className="font-mono text-xs">{beam.targetToken}</td>
                <td className="num">{beam.alpha8}/255</td>
                <td className="num">{beam.alpha.toFixed(4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="footnote-rule max-w-measure text-xs text-ink-500">
        Decoded from the vector data of Figure {data.figure.number},{' '}
        {data.paper.arxivId} p.{data.figure.page}. These are the figure&rsquo;s rendering
        opacities, quantised to 8 bits — the paper prints no attention weights. Beams below the
        renderer&rsquo;s threshold were drawn at zero, so a head&rsquo;s values do not sum to one.
      </p>
    </div>
  );
}

/* ----------------------------------------------------------------- utilities */

function toBox(rect: DOMRect): Box {
  return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
}

/**
 * Real alt text: what the visualization shows and what it means, not "a chart".
 */
export function altText(data: Figure4, beams: Beam[], selection: HeadSelection): string {
  const sentence = data.tokens
    .filter((token) => !token.startsWith('<'))
    .join(' ')
    .replace(/ ([,.])/g, '$1');

  const describe = (head: number): string => {
    const forHead = beams
      .filter((beam) => beam.head === head)
      .sort((a, b) => b.alpha8 - a.alpha8)
      .map((beam) => `${beam.targetToken} at ${beam.alpha8} of 255`);
    return forHead.length > 0 ? `Head ${head} points to ${forHead.join(', ')}.` : '';
  };

  const heads = headsFor(selection).map(describe).filter(Boolean).join(' ');

  return (
    `${data.figure.attentionType} in layer ${data.figure.layer} of ${data.figure.layersTotal}, ` +
    `for the sentence “${sentence}”. Arcs rise from the word “its” to the words it attends to, ` +
    `and each arc's thickness is its weight. ${heads} ` +
    `Values are stroke opacities decoded from Figure ${data.figure.number} of the paper, not printed attention weights.`
  );
}

import { FACTS, citationOf, formatValue, type FactId } from '@/data/facts';

/**
 * A number, with its source attached.
 *
 * Numbers are set in mono so a quantity never dissolves into the prose, and each
 * one carries its citation in a native tooltip — so the provenance travels with
 * the number instead of living in a footnote the reader has to hunt for.
 * `/provenance` lists them all.
 */
export function Fact({ id, showUnit = true }: { id: FactId; showUnit?: boolean }) {
  const fact = FACTS[id];
  return (
    <span
      className="whitespace-nowrap font-mono text-ink-900"
      title={`${fact.label} — ${citationOf(fact)}${fact.note ? ` · ${fact.note}` : ''}`}
    >
      {formatValue(fact)}
      {showUnit && fact.unit ? <span className="text-ink-500"> {fact.unit}</span> : null}
    </span>
  );
}

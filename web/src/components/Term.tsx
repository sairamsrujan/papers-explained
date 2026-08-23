'use client';

import { useId, useState } from 'react';
import { getTerm } from '@/data/glossary';

/**
 * A word you can ask about, inline.
 *
 * Deliberately click/tap driven rather than hover: hover does not exist on a
 * phone, and a definition a touch reader cannot open is not a definition. The
 * panel is a real disclosure — button + aria-expanded — so keyboard and screen
 * reader users get the same thing, and the definition text is always in the DOM
 * for search.
 */
export function Term({ id, children }: { id: string; children?: React.ReactNode }) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const term = getTerm(id);

  if (!term) {
    // A missing definition should be loud in development and harmless in
    // production — never a silently unexplained word.
    if (process.env.NODE_ENV !== 'production') {
      throw new Error(`<Term id="${id}"> has no glossary entry`);
    }
    return <>{children}</>;
  }

  return (
    <span className="relative inline">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="inline cursor-help border-b-hair border-dotted border-b-ink-500 text-left font-medium text-ink-900 transition-colors duration-fast ease-standard hover:border-b-ink-900 hover:bg-paper-100"
      >
        {children ?? term.term}
      </button>

      <span id={panelId} role="note" hidden={!open} className="term-panel">
        <span className="flex items-baseline justify-between gap-4">
          <span className="font-mono text-2xs uppercase tracking-label text-ink-500">
            {term.term}
            {term.aka ? <span className="normal-case tracking-normal"> · {term.aka}</span> : null}
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="shrink-0 font-mono text-2xs uppercase tracking-label text-ink-500 hover:text-ink-900"
          >
            Close
          </button>
        </span>
        <span className="mt-2 block text-sm text-ink-900">{term.plain}</span>
        <span className="mt-2 block text-sm italic text-ink-700">{term.analogy}</span>
      </span>
    </span>
  );
}

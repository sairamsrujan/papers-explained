'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { KIND_LABEL, search } from '@/lib/search';

/**
 * Site search.
 *
 * A real dialog: Escape closes, focus moves into the field on open and returns
 * to the trigger on close, and arrow keys walk the results. Everything runs
 * against a static in-memory index — no network, which matters for a site that
 * promises it never calls out.
 */
export function Search() {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const results = useMemo(() => search(query), [query]);

  useEffect(() => setCursor(0), [query]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((v) => !v);
      }
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else triggerRef.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="nav-link font-mono text-2xs uppercase tracking-label text-chalk-500 transition-colors duration-fast ease-standard hover:text-chalk-300"
      >
        Search
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search this site"
          className="fixed inset-0 z-tooltip flex items-start justify-center bg-ground-900 bg-opacity-90 px-gutter pt-16 md:px-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-measure border-hair border-rule-heavy bg-paper-000">
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setCursor((c) => Math.min(c + 1, results.length - 1));
                }
                if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setCursor((c) => Math.max(c - 1, 0));
                }
              }}
              placeholder="Search papers, models, definitions, numbers…"
              aria-controls={listId}
              aria-label="Search this site"
              autoComplete="off"
              className="w-full border-b-hair border-b-rule-hair bg-paper-000 px-4 py-4 font-body text-base text-ink-900 outline-none placeholder:text-ink-300"
            />

            <ul id={listId} className="max-h-96 overflow-y-auto">
              {results.map((r, i) => (
                <li key={`${r.kind}-${r.title}-${i}`}>
                  <Link
                    href={r.href}
                    onClick={() => setOpen(false)}
                    className={`flex flex-col gap-0.5 border-b-hair border-b-rule-faint px-4 py-3 transition-colors duration-fast ease-standard ${
                      i === cursor ? 'bg-paper-100' : 'hover:bg-paper-100'
                    }`}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-medium text-ink-900">{r.title}</span>
                      <span className="shrink-0 font-mono text-2xs uppercase tracking-label text-ink-500">
                        {KIND_LABEL[r.kind]}
                      </span>
                    </span>
                    <span className="line-clamp-2 text-sm text-ink-700">{r.detail}</span>
                  </Link>
                </li>
              ))}

              {query.trim().length >= 2 && results.length === 0 ? (
                <li className="px-4 py-6 text-sm text-ink-500">
                  Nothing matches &ldquo;{query.trim()}&rdquo;. Try a word from a paper, a model
                  name, or a term like &ldquo;softmax&rdquo;.
                </li>
              ) : null}

              {query.trim().length < 2 ? (
                <li className="px-4 py-6 text-sm text-ink-500">
                  Type at least two characters. Searches definitions, models, techniques, cited
                  numbers and every paper on the site.
                </li>
              ) : null}
            </ul>

            <p className="border-t-hair border-t-rule-hair px-4 py-2 font-mono text-2xs uppercase tracking-label text-ink-500">
              Esc to close · runs entirely in your browser
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}

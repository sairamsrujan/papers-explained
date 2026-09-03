'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KIND_LABEL, search } from '@/lib/search';

/**
 * Site search.
 *
 * A real dialog: Escape closes, focus moves into the field on open and returns
 * to the trigger on close, arrow keys walk the results, and Enter follows the
 * highlighted one. Everything runs against a static in-memory index — no
 * network, which matters for a site that promises it never calls out.
 *
 * The results are plain links in a labelled list plus a live-region count, not
 * a fake combobox: a screen reader meets real anchors it can already operate.
 */
export function Search() {
  const listId = useId();
  const statusId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const router = useRouter();

  const results = useMemo(() => search(query), [query]);
  const trimmed = query.trim();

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

  // Focus moves only on transitions: into the field when the dialog opens,
  // back to the trigger when it closes. Never on first mount.
  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    } else if (wasOpen.current) {
      triggerRef.current?.focus({ preventScroll: true });
    }
    wasOpen.current = open;
  }, [open ]);

  function followCursor() {
    const target = results[cursor];
    if (!target) return;
    setOpen(false);
    router.push(target.href);
  }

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
                if (e.key === 'Enter') {
                  e.preventDefault();
                  followCursor();
                }
              }}
              placeholder="Search papers, models, definitions, numbers…"
              aria-controls={listId}
              aria-describedby={statusId}
              aria-label="Search this site"
              autoComplete="off"
              className="w-full border-b-hair border-b-rule-hair bg-paper-000 px-gutter py-4 font-body text-base text-ink-900 placeholder:text-ink-500"
            />

            <p id={statusId} role="status" className="sr-only">
              {trimmed.length < 2
                ? 'Type at least two characters to search.'
                : results.length === 0
                  ? `Nothing matches “${trimmed}”.`
                  : `${results.length} result${results.length === 1 ? '' : 's'} for “${trimmed}”. Enter follows the highlighted one.`}
            </p>

            <ul id={listId} aria-label="Search results" className="max-h-96 overflow-y-auto">
              {results.map((r, i) => (
                <li key={`${r.kind}-${r.title}-${i}`}>
                  <Link
                    href={r.href}
                    onClick={() => setOpen(false)}
                    aria-current={i === cursor ? 'true' : undefined}
                    className={`flex flex-col gap-0.5 border-b-hair border-b-rule-faint px-gutter py-3 transition-colors duration-fast ease-standard ${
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

              {trimmed.length >= 2 && results.length === 0 ? (
                <li className="px-gutter py-6 text-sm text-ink-500">
                  Nothing matches &ldquo;{trimmed}&rdquo;. Try a word from a paper, a model
                  name, or a term like &ldquo;softmax&rdquo;.
                </li>
              ) : null}

              {trimmed.length < 2 ? (
                <li className="px-gutter py-6 text-sm text-ink-500">
                  Type at least two characters. Searches definitions, models, techniques, cited
                  numbers and every paper on the site.
                </li>
              ) : null}
            </ul>

            <p className="flex items-center justify-between gap-4 border-t-hair border-t-rule-hair px-gutter py-2 font-mono text-2xs uppercase tracking-label text-ink-500">
              <span>Esc to close · runs entirely in your browser</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-sm border-hair border-rule-hair px-3 py-1.5 transition-colors duration-fast ease-standard hover:text-ink-900"
              >
                Close
              </button>
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}

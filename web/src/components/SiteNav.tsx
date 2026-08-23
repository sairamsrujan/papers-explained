'use client';

import Link from 'next/link';
import { Search } from './Search';
import { usePathname } from 'next/navigation';

/**
 * A running head.
 *
 * Journals put one at the top of every page: the publication on the left, the
 * current section on the right, separated from the body by a rule. That is the
 * device here, so navigation reads as part of the document rather than as a
 * website chrome bar bolted on top.
 */

const LINKS = [
  { href: '/paper/sequence-to-sequence/', label: 'Seq2Seq', year: '2014' },
  { href: '/paper/attention-is-all-you-need/', label: 'Transformer', year: '2017' },
  { href: '/paper/gnn-rag/', label: 'GNN-RAG', year: '2024' },
  { href: '/library/', label: 'Library', year: '' },
  { href: '/models/', label: 'Models', year: '' },
  { href: '/citations/', label: 'Citations', year: '' },
  { href: '/glossary/', label: 'Glossary', year: '' },
  { href: '/provenance/', label: 'Sources', year: '' },
] as const;

export function SiteNav() {
  const pathname = usePathname();
  const normalised = pathname.endsWith('/') ? pathname : `${pathname}/`;

  return (
    <nav
      aria-label="Papers"
      className="mx-auto w-full max-w-page px-gutter pt-6 md:px-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 border-b-hair border-b-rule-ondark pb-3">
        <Link
          href="/"
          className="nav-link font-mono text-2xs uppercase tracking-label text-chalk-300 transition-colors duration-fast ease-standard hover:text-chalk-000"
        >
          Papers, Explained
        </Link>

        <ul className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
          {LINKS.map((link) => {
            const current = normalised === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={current ? 'page' : undefined}
                  className={`nav-link font-mono text-2xs uppercase tracking-label transition-colors duration-fast ease-standard ${
                    current ? 'text-chalk-000' : 'text-chalk-500 hover:text-chalk-300'
                  }`}
                >
                  {link.label}
                  {link.year ? (
                    <span className="ml-1.5 text-chalk-500">{link.year}</span>
                  ) : null}
                </Link>
              </li>
            );
          })}
          <li>
            <Search />
          </li>
        </ul>
      </div>
    </nav>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useEffect, useId, useRef, useState } from 'react';

/**
 * Search rides apart from the first paint.
 *
 * The search index spans every fact, term, model, technique, citation and
 * profile on the site — embedding it in the nav would bill every page for a
 * dialog the reader may never open. Loaded on demand after hydration instead,
 * with a same-size placeholder keeping the running head steady meanwhile.
 * (Search needs JavaScript regardless; nothing is taken from anyone.)
 */
const Search = dynamic(() => import('./Search').then((m) => m.Search), {
  ssr: false,
  loading: () => (
    <span
      aria-hidden="true"
      className="nav-link font-mono text-2xs uppercase tracking-label text-chalk-500"
    >
      Search
    </span>
  ),
});

/**
 * A running head.
 *
 * Journals put one at the top of every page: the publication on the left, the
 * current section on the right, separated from the body by a rule. That is the
 * device here, so navigation reads as part of the document rather than as a
 * website chrome bar bolted on top.
 *
 * Five sections, nothing more. Individual papers live under the Library — the
 * shelf links every one of them — and in search and contextual links, so no
 * paper route is orphaned by the short top level. On narrow screens the
 * sections collapse into a Menu disclosure: a real button, real links, Escape
 * to close, focus moved in and back out.
 */

export const NAV_LINKS = [
  { href: '/library/', label: 'Library' },
  { href: '/models/', label: 'Models' },
  { href: '/citations/', label: 'Citations' },
  { href: '/glossary/', label: 'Glossary' },
  { href: '/provenance/', label: 'Sources' },
] as const;

const linkClass = (current: boolean) =>
  `nav-link font-mono text-2xs uppercase tracking-label transition-colors duration-fast ease-standard ${
    current ? 'text-chalk-000' : 'text-chalk-500 hover:text-chalk-300'
  }`;

export function SiteNav() {
  const pathname = usePathname();
  const normalised = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const menuId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstItemRef = useRef<HTMLAnchorElement>(null);
  const wasOpen = useRef(false);

  // A disclosure, not a mode: navigating anywhere closes it.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (menuOpen) {
      firstItemRef.current?.focus();
    } else if (wasOpen.current) {
      menuButtonRef.current?.focus({ preventScroll: true });
    }
    wasOpen.current = menuOpen;
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <nav
      aria-label="Papers"
      className="on-ground mx-auto w-full max-w-page px-gutter pt-6 md:px-8"
    >
      <div className="flex items-baseline justify-between gap-x-6 gap-y-3 border-b-hair border-b-rule-ondark pb-3">
        <Link
          href="/"
          className="nav-link shrink-0 font-mono text-2xs uppercase tracking-label text-chalk-300 transition-colors duration-fast ease-standard hover:text-chalk-000"
        >
          Papers, Explained
        </Link>

        <div className="flex items-baseline gap-x-5">
          <ul className="hidden items-baseline gap-x-5 md:flex">
            {NAV_LINKS.map((link) => {
              const current = normalised === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={current ? 'page' : undefined}
                    className={linkClass(current)}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Search />
          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((v) => !v)}
            className={`${linkClass(false)} shrink-0 md:hidden`}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <ul
          id={menuId}
          aria-label="Sections"
          className="flex flex-col border-b-hair border-b-rule-ondark py-2 md:hidden"
        >
          {NAV_LINKS.map((link, i) => {
            const current = normalised === link.href;
            return (
              <li key={link.href}>
                <Link
                  ref={i === 0 ? firstItemRef : undefined}
                  href={link.href}
                  aria-current={current ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`${linkClass(current)} w-full py-1`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </nav>
  );
}

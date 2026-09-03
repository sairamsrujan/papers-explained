import { describe, it, expect, vi } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { SiteNav, NAV_LINKS } from '@/components/SiteNav';
import { PROFILE_SLUGS } from '@/data/profiles';
import { SHELF } from '@/data/library';
import { INDEX } from '@/lib/search';
import { Lineage, LINEAGE } from '@/components/viz/Lineage';
import { FACTS } from '@/data/facts';

const ROOT = process.cwd();

// The nav under test reads the current path for aria-current and offers a
// client-side search with router navigation, so both hooks are mocked.
let mockPath = '/library/';
const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  usePathname: () => mockPath,
  useRouter: () => ({ push: mockPush }),
}));

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const routes = walk(join(ROOT, 'src', 'app'))
  .filter((f) => f.endsWith('page.tsx'))
  .map((f) => {
    const rel = relative(join(ROOT, 'src', 'app'), f).replace(/\/?page\.tsx$/, '');
    return `/${rel}`.replace(/\/$/, '') || '/';
  });

for (const slug of PROFILE_SLUGS) routes.push(`/paper/${slug}`);
routes.sort();

/** Hrefs rendered while the mobile menu is closed: brand + desktop sections. */
function closedMenuHrefs(): string[] {
  render(<SiteNav />);
  const nav = screen.getByRole('navigation', { name: /papers/i });
  return within(nav)
    .getAllByRole('link')
    .map((a) => (a.getAttribute('href') ?? '').replace(/\/$/, '') || '/');
}

describe('site navigation', () => {
  /**
   * Deliberately redesigned: the old running head carried eight links plus
   * search in one wrapping row — three to four wrapped rows on a phone. The
   * top level is now five sections plus search; papers live under the Library
   * (see the reachability test below), so nothing is orphaned by the shorter
   * list.
   */
  it('offers five sections plus search — and nothing else — at the top level', () => {
    expect(NAV_LINKS.map((l) => l.label)).toEqual([
      'Library',
      'Models',
      'Citations',
      'Glossary',
      'Sources',
    ]);
    expect(closedMenuHrefs()).toEqual([
      '/',
      '/library',
      '/models',
      '/citations',
      '/glossary',
      '/provenance',
    ]);
  });

  it('points only at routes that exist', () => {
    for (const href of closedMenuHrefs()) expect(routes).toContain(href);
  });

  it('marks the current page for assistive technology', () => {
    mockPath = '/library/';
    render(<SiteNav />);
    const current = screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('aria-current') === 'page');

    expect(current).toHaveLength(1);
    expect((current[0]!.getAttribute('href') ?? '').replace(/\/$/, '')).toBe('/library');
  });

  /**
   * Papers left the top level on purpose. Each one must still be reachable
   * from anywhere via the Library shelf and via search — both render from
   * here (search) or one tap away (Library). Kimi K3 is the deliberate
   * exception: a card with no page, enforced in site.test.ts.
   */
  it('keeps every paper reachable through the Library and search', () => {
    const shelfHrefs = new Set(
      SHELF.filter((p) => p.href).map((p) => p.href!.replace(/\/$/, '')),
    );
    const searchHrefs = new Set(
      INDEX.filter((e) => e.kind === 'page').map((e) => e.href.replace(/\/$/, '')),
    );
    const walkthroughs = [
      '/paper/sequence-to-sequence',
      '/paper/attention-is-all-you-need',
      '/paper/gnn-rag',
    ];
    for (const slug of [...PROFILE_SLUGS.map((s) => `/paper/${s}`), ...walkthroughs]) {
      expect(shelfHrefs, `${slug} reachable from the Library`).toContain(slug);
      expect(searchHrefs, `${slug} reachable from search`).toContain(slug);
    }
  });

  it('opens the sections menu on narrow screens, and closes it again', () => {
    mockPath = '/models/';
    render(<SiteNav />);
    const nav = screen.getByRole('navigation', { name: /papers/i });
    const menuButton = within(nav).getByRole('button', { name: /menu/i });

    // Closed: five desktop links only, button collapsed.
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(within(nav).getAllByRole('link')).toHaveLength(6);

    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    const menu = within(nav).getByRole('list', { name: /sections/i });
    expect(within(menu).getAllByRole('link')).toHaveLength(5);
    // Focus moves into the menu so keyboard users land on the sections.
    expect(within(menu).getAllByRole('link')[0]).toHaveFocus();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(within(nav).queryByRole('list', { name: /sections/i })).toBeNull();
  });

  it('offers a skip link ahead of the navigation', () => {
    const layout = readFileSync(join(ROOT, 'src', 'app', 'layout.tsx'), 'utf8');
    expect(layout).toContain('Skip to content');
    expect(layout.indexOf('Skip to content')).toBeLessThan(layout.indexOf('<SiteNav'));
  });

  it('gives every page a #main target for that skip link', () => {
    const sheet = readFileSync(join(ROOT, 'src', 'components', 'Sheet.tsx'), 'utf8');
    const home = readFileSync(join(ROOT, 'src', 'app', 'page.tsx'), 'utf8');
    expect(sheet).toContain('id="main"');
    expect(home).toContain('id="main"');
  });
});

describe('the Kimi K3 card', () => {
  it('carries the report’s actual numbers, not just a name', () => {
    render(<Lineage />);
    for (const id of [
      'kimi.params.total',
      'kimi.params.active',
      'kimi.experts.total',
      'kimi.context',
      'kimi.scaling_gain',
    ] as const) {
      const value = String(FACTS[id].value);
      expect(screen.getAllByText(value).length).toBeGreaterThan(0);
    }
  });

  it('states plainly why it has no page', () => {
    render(<Lineage />);
    expect(
      screen.getByText(/no single load-bearing insight to build an explainer around/i),
    ).toBeInTheDocument();
  });

  it('is still not a link, however much it now says', () => {
    render(<Lineage />);
    const kimi = LINEAGE.find((n) => n.id === 'kimi')!;
    expect(kimi.href).toBeUndefined();
    const links = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(links.some((h) => /kimi|k3/i.test(h ?? ''))).toBe(false);
  });
});

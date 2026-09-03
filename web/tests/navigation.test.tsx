import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { SiteNav } from '@/components/SiteNav';
import { PROFILE_SLUGS } from '@/data/profiles';
import { Lineage, LINEAGE } from '@/components/viz/Lineage';
import { FACTS } from '@/data/facts';

const ROOT = process.cwd();

vi.mock('next/navigation', () => ({
  usePathname: () => '/paper/gnn-rag/',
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

describe('site navigation', () => {
  /**
   * Before this existed, a reader who landed on a paper page had no way to reach
   * the home page or any other paper — the only internal links on the whole site
   * pointed outward from `/`. Every page needs a way back.
   */
  it('reaches home and every paper from anywhere', () => {
    render(<SiteNav />);
    const nav = screen.getByRole('navigation', { name: /papers/i });

    // next/link normalises the trailing slash out of the rendered href; the
    // static export adds it back via `trailingSlash: true`. Compare normalised.
    const hrefs = within(nav)
      .getAllByRole('link')
      .map((a) => (a.getAttribute('href') ?? '').replace(/\/$/, '') || '/');

    expect(hrefs).toContain('/');
    expect(hrefs).toContain('/paper/sequence-to-sequence');
    expect(hrefs).toContain('/paper/attention-is-all-you-need');
    expect(hrefs).toContain('/paper/gnn-rag');
    expect(hrefs).toContain('/provenance');
  });

  it('points only at routes that exist', () => {
    render(<SiteNav />);
    const hrefs = within(screen.getByRole('navigation', { name: /papers/i }))
      .getAllByRole('link')
      .map((a) => (a.getAttribute('href') ?? '').replace(/\/$/, '') || '/');

    for (const href of hrefs) expect(routes).toContain(href);
  });

  it('marks the current page for assistive technology', () => {
    render(<SiteNav />);
    const current = screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('aria-current') === 'page');

    expect(current).toHaveLength(1);
    expect((current[0]!.getAttribute('href') ?? '').replace(/\/$/, '')).toBe('/paper/gnn-rag');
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

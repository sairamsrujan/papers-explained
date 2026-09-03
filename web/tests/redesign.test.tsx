import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { FACTS } from '@/data/facts';
import { PROFILES, PROFILE_SLUGS, profileBySlug } from '@/data/profiles';
import { search } from '@/lib/search';
import { Search } from '@/components/Search';
import { SiteNav } from '@/components/SiteNav';
import { ProfileScrolly, type ProfileChapter } from '@/components/viz/ProfileScrolly';
import { LibraryExplorer } from '@/components/viz/LibraryExplorer';
import { meetsFloor } from '@/lib/contrast';

const ROOT = process.cwd();

const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  usePathname: () => '/library/',
  useRouter: () => ({ push: mockPush }),
}));

beforeEach(() => {
  mockPush.mockClear();
});

function barsOf(slug: string): { label: string; display: string; frac: number }[] {
  const profile = profileBySlug(slug)!;
  return profile.chapters.flatMap((c) =>
    c.visual?.kind === 'bars' ? c.visual.items : [],
  );
}

describe('bars never misrepresent their labels', () => {
  /**
   * Every ProfileScrolly bar renders `width: frac * 100%` beside its printed
   * value, so a wrong frac is a wrong picture. These pin the ratios the audit
   * caught — each frac must track display/max(display) for same-unit bars.
   */
  it('pairs AlexNet 2012 numbers with 2012 numbers, never across years', () => {
    // The abstract reports 17.0% on the 2010 test and 15.3%-vs-26.2% for the
    // 2012 competition. Pairing 17.0 against 26.2 compared different test
    // sets; the bars must show the 2012 pair.
    const items = barsOf('alexnet');
    const byDisplay = new Map(items.map((i) => [i.display, i]));
    expect(byDisplay.has('15.3%')).toBe(true);
    expect(byDisplay.has('26.2%')).toBe(true);
    expect(byDisplay.has('17.0%')).toBe(false);
    const alex = byDisplay.get('15.3%')!;
    expect(alex.frac).toBeCloseTo(15.3 / 26.2, 2);
    expect(FACTS['alexnet.top5']!.label).toMatch(/2010/);
    expect(FACTS['alexnet.top5.2012']!.value).toBe('15.3% vs 26.2%');
  });

  it('draws the RoFormer edge at its true ratio', () => {
    const items = barsOf('rope');
    const base = items.find((i) => i.display === '27.3')!;
    expect(base.frac).toBeCloseTo(27.3 / 27.5, 3);
  });

  it('draws the Chinchilla data-ratio at its true ratio', () => {
    const items = barsOf('chinchilla');
    const gopher = items.find((i) => i.label === 'Gopher tokens/param')!;
    // ≈1.07 tokens/param (300B/280B) against Chinchilla's 20 — not 0.2.
    expect(gopher.frac).toBeCloseTo(1.07 / 20, 2);
  });

  it('keeps every bar fraction inside the unit interval', () => {
    for (const profile of PROFILES) {
      for (const chapter of profile.chapters) {
        if (chapter.visual?.kind !== 'bars') continue;
        for (const item of chapter.visual.items) {
          expect(item.frac, `${profile.slug}/${item.label}`).toBeGreaterThanOrEqual(0);
          expect(item.frac, `${profile.slug}/${item.label}`).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('gives every profile stat strip four distinct, resolving facts', () => {
    for (const profile of PROFILES) {
      const ids = profile.stats.map((s) => s.factId);
      expect(new Set(ids).size, `${profile.slug} repeats a fact`).toBe(ids.length);
      for (const id of ids) expect(FACTS[id]).toBeDefined();
    }
  });
});

describe('profile slugs never collide with hand-built routes', () => {
  it('shares no slug with a static paper directory', () => {
    const paperDir = join(ROOT, 'src', 'app', 'paper');
    const staticSlugs = readdirSync(paperDir).filter(
      (e) => statSync(join(paperDir, e)).isDirectory() && !e.startsWith('['),
    );
    const collision = PROFILE_SLUGS.filter((s) => staticSlugs.includes(s));
    expect({ collision, staticSlugs }).toEqual({
      collision: [],
      staticSlugs: expect.any(Array),
    });
  });
});

describe('search follows the highlighted result', () => {
  it('does not steal focus on mount', () => {
    render(<Search />);
    expect(document.activeElement).toBe(document.body);
  });

  it('opens, filters, and follows the highlighted result with Enter', () => {
    render(<Search />);
    fireEvent.click(screen.getByRole('button', { name: /^search$/i }));
    const input = screen.getByRole('searchbox', { name: /search this site/i });
    expect(input).toHaveFocus();

    fireEvent.change(input, { target: { value: 'resnet' } });
    const expected = search('resnet')[0]!;
    expect(expected).toBeDefined();
    const results = screen.getByRole('list', { name: /search results/i });
    expect(
      within(results)
        .getAllByRole('link')
        .filter(
          (a) =>
            (a.getAttribute('href') ?? '').replace(/\/$/, '') ===
            expected.href.replace(/\/$/, ''),
        ).length,
    ).toBeGreaterThan(0);

    fireEvent.keyDown(input, { key: 'Enter' });
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith(expected.href);
  });

  it('announces the result count to screen readers', () => {
    render(<Search />);
    fireEvent.click(screen.getByRole('button', { name: /^search$/i }));
    fireEvent.change(screen.getByRole('searchbox', { name: /search this site/i }), {
      target: { value: 'zzz-no-such-paper' },
    });
    expect(screen.getByRole('status').textContent).toMatch(/nothing matches/i);
  });
});

describe('profile figures expose their numbers', () => {
  const chapters: ProfileChapter[] = [
    {
      title: 'First',
      body: ['Body one.'],
      visual: {
        kind: 'bars',
        items: [
          { label: 'baseline', display: '26.2%', frac: 1.0 },
          { label: 'ours', display: '15.3%', frac: 0.58, hl: true },
        ],
      },
    },
    {
      title: 'Second',
      body: ['Body two.'],
      visual: { kind: 'hero', value: '42', caption: 'the answer' },
    },
  ];

  it('twins every bar chart with a screen-reader table', () => {
    const { container } = render(<ProfileScrolly chapters={chapters} />);
    const table = container.querySelector('table.sr-only')!;
    expect(table.textContent).toContain('First');
    expect(table.textContent).toContain('26.2%');
    expect(table.textContent).toContain('15.3%');
  });

  it('names the figure after its chapter and keeps heading order', () => {
    const { container } = render(<ProfileScrolly chapters={chapters} />);
    // The stubbed observer reports every chapter intersecting, so the last
    // one wins — exactly like a reader scrolled to the end. Either way the
    // label names a real chapter and numbers it within the set.
    const label = container.querySelector('[role="group"]')!.getAttribute('aria-label')!;
    expect(label).toMatch(/^Figure [12] of 2: (First|Second)$/);
    const headings = container.querySelectorAll('h2');
    expect(headings).toHaveLength(2);
    expect(container.querySelector('h3')).toBeNull();
  });

  it('hides inactive chapters from assistive technology', () => {
    const { container } = render(<ProfileScrolly chapters={chapters} />);
    const hidden = container.querySelectorAll('[aria-hidden="true"]');
    // The second chapter's visual is mounted but hidden pre-scroll.
    expect(hidden.length).toBeGreaterThan(0);
  });
});

describe('the shelf wall is honest buttons', () => {
  it('uses pressed buttons, not a fake listbox', () => {
    const { container } = render(<LibraryExplorer />);
    expect(container.querySelector('[role="listbox"]')).toBeNull();
    expect(container.querySelector('[role="option"]')).toBeNull();
    const spines = container.querySelectorAll('button[aria-pressed]');
    expect(spines.length).toBeGreaterThan(55);
  });

  it('selects a paper from its ledger row, as the copy promises', () => {
    render(<LibraryExplorer />);
    const detail = screen.getByRole('heading', { level: 3, name: /attention is all you need/i });
    expect(detail).toBeInTheDocument();
    const rowButtons = screen.getAllByRole('button', { name: /show on the shelf/i });
    fireEvent.click(rowButtons[0]!);
    const pressed = screen
      .getAllByRole('button', { name: /show on the shelf/i })
      .filter((b) => b.getAttribute('aria-pressed') === 'true');
    expect(pressed).toHaveLength(1);
  });
});

describe('source-level guardrails for the redesign', () => {
  const SRC = join(ROOT, 'src');
  function walk(dir: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const full = join(dir, entry);
      return statSync(full).isDirectory() ? walk(full) : [full];
    });
  }
  const files = walk(SRC)
    .filter((f) => /\.(tsx?|css)$/.test(f))
    .map((f) => ({ path: relative(ROOT, f), text: readFileSync(f, 'utf8') }));

  it('never removes a focus ring without drawing one', () => {
    // Architecture and CitationGraph draw their own dashed SVG focus rings
    // (a CSS outline does not render on SVG groups everywhere); anything else
    // removing the global ring would strand keyboard users.
    const offenders = files
      .filter(({ text }) => text.includes('focus:outline-none') || text.includes('outline-none'))
      .map(({ path }) => path);
    expect(offenders).toEqual([]);
  });

  it('sticks figures only where two columns exist', () => {
    // `sticky top-6` on a single phone column pins the figure over its prose;
    // the token is `md:sticky` everywhere it appears.
    const offenders = files
      .filter(({ path }) => path.startsWith('src/components/viz/'))
      .filter(({ text }) => /(^|[^:])sticky top-6/.test(text))
      .map(({ path }) => path);
    expect(offenders).toEqual([]);
  });

  it('the plain bar colour clears the mark floor on its track', () => {
    // The fallback in ProfileScrolly was #828b95: 2.73:1 on the paper-200
    // track. #5c6672 clears 3:1 on every plate in the system.
    expect(meetsFloor('#5c6672', '#E2E5E8', 'mark')).toBe(true);
    expect(meetsFloor('#5c6672', '#ECEEF0', 'mark')).toBe(true);
    expect(meetsFloor('#5c6672', '#F5F6F7', 'mark')).toBe(true);
  });

  it('runs the nav focus ring on the dark treatment', () => {
    render(<SiteNav />);
    expect(screen.getByRole('navigation', { name: /papers/i })).toHaveClass('on-ground');
  });
});

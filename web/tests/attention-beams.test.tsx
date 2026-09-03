import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AttentionBeams, altText } from '@/components/viz/AttentionBeams';
import { figure4 } from '@/data/figure4';

function setReducedMotion(reduce: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: reduce && query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

beforeEach(() => setReducedMotion(false));

describe('the sentence', () => {
  it('renders every token from the paper', () => {
    render(<AttentionBeams data={figure4} />);
    for (const token of figure4.tokens) {
      expect(screen.getAllByText(token).length).toBeGreaterThan(0);
    }
  });

  it('makes “its” the interactive token, as a real button', () => {
    render(<AttentionBeams data={figure4} />);
    const its = screen.getByRole('button', { name: /source word/i });
    expect(its).toBeInTheDocument();
    expect(its.tagName).toBe('BUTTON');
    // The visible word alone says nothing about what the button does; the
    // name must carry the purpose for anyone not seeing the dotted underline.
    expect(its).toHaveAttribute('aria-pressed');
  });

  it('does not make any other token interactive', () => {
    // The paper only gives isolated weights for "its". Making "Law" hoverable
    // would imply data the paper does not provide.
    render(<AttentionBeams data={figure4} />);
    expect(screen.queryByRole('button', { name: 'Law' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'application' })).toBeNull();
  });
});

describe('head selection', () => {
  it('offers heads 5, 6 and both as a radio group', () => {
    render(<AttentionBeams data={figure4} />);
    const group = screen.getByRole('group', { name: /attention head/i });
    expect(within(group).getByRole('radio', { name: 'Head 5' })).toBeInTheDocument();
    expect(within(group).getByRole('radio', { name: 'Head 6' })).toBeInTheDocument();
    expect(within(group).getByRole('radio', { name: 'Both' })).toBeInTheDocument();
  });

  it('starts on head 5', () => {
    render(<AttentionBeams data={figure4} />);
    expect(screen.getByRole('radio', { name: 'Head 5' })).toBeChecked();
  });

  it('switches the drawn beams when the head changes', async () => {
    const user = userEvent.setup();
    const { container } = render(<AttentionBeams data={figure4} />);

    // Head 5 draws two beams from "its"; head 6 draws three.
    expect(container.querySelectorAll('svg path')).toHaveLength(2);

    await user.click(screen.getByRole('radio', { name: 'Head 6' }));
    expect(container.querySelectorAll('svg path')).toHaveLength(3);

    await user.click(screen.getByRole('radio', { name: 'Both' }));
    expect(container.querySelectorAll('svg path')).toHaveLength(5);
  });

  it('is keyboard operable', async () => {
    const user = userEvent.setup();
    render(<AttentionBeams data={figure4} />);

    await user.tab();
    expect(screen.getByRole('radio', { name: 'Head 5' })).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Head 6' })).toBeChecked();
  });
});

describe('reduced motion', () => {
  it('still draws every beam — never a blank frame', () => {
    setReducedMotion(true);
    const { container } = render(<AttentionBeams data={figure4} />);
    const paths = container.querySelectorAll('svg path');
    expect(paths.length).toBe(2);
    for (const path of paths) {
      expect(path.getAttribute('d')).toMatch(/^M .* C /);
    }
  });

  it('shows the values without requiring a hover the reader may not perform', () => {
    setReducedMotion(true);
    render(<AttentionBeams data={figure4} />);
    expect(screen.getByText('233/255')).toBeInTheDocument();
  });
});

describe('beam encoding', () => {
  it('draws thickness in proportion to weight', () => {
    const { container } = render(<AttentionBeams data={figure4} />);
    const widths = [...container.querySelectorAll('svg path')].map((p) =>
      Number(p.getAttribute('stroke-width')),
    );
    // its->Law (233/255) must be drawn far heavier than its->application (9/255).
    expect(Math.max(...widths)).toBeGreaterThan(Math.min(...widths) * 3);
  });

  it('does not stack value labels on top of each other when both heads show', async () => {
    // Four of the five beams share a target, so apex labels would collide.
    const user = userEvent.setup();
    render(<AttentionBeams data={figure4} />);

    expect(screen.getByText('233/255')).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'Both' }));
    expect(screen.queryByText('233/255')).toBeNull();
    expect(screen.queryByText('105/255')).toBeNull();
  });

  it('fans coincident arcs apart so neither head hides the other', async () => {
    const user = userEvent.setup();
    const { container } = render(<AttentionBeams data={figure4} />);
    await user.click(screen.getByRole('radio', { name: 'Both' }));

    // jsdom has no layout engine, so every token measures at the origin and all
    // beams share endpoints. That makes this a sharp test of the fan itself: the
    // lift is the only thing that can separate the two heads' curves here, so if
    // the fan regresses, the two sets become identical and this fails.
    const paths = [...container.querySelectorAll('svg path')];
    const head5 = paths.filter((p) => !p.getAttribute('stroke-dasharray')).map((p) => p.getAttribute('d'));
    const head6 = paths.filter((p) => p.getAttribute('stroke-dasharray')).map((p) => p.getAttribute('d'));

    expect(head5.length).toBeGreaterThan(0);
    expect(head6.length).toBeGreaterThan(0);
    expect(head5.some((d) => head6.includes(d))).toBe(false);
  });

  it('distinguishes the two heads without a second hue', async () => {
    const user = userEvent.setup();
    const { container } = render(<AttentionBeams data={figure4} />);
    await user.click(screen.getByRole('radio', { name: 'Both' }));

    const paths = [...container.querySelectorAll('svg path')];
    const dashed = paths.filter((p) => p.getAttribute('stroke-dasharray'));
    const solid = paths.filter((p) => !p.getAttribute('stroke-dasharray'));

    expect(dashed.length).toBe(3); // head 6
    expect(solid.length).toBe(2); // head 5

    // Both heads draw from the same reserved hue, differing only in step.
    const strokes = new Set(paths.map((p) => p.getAttribute('stroke')));
    expect(strokes).toEqual(new Set(['var(--beam-strong)', 'var(--beam-soft)']));
  });
});

describe('engaging the source word', () => {
  // This is the interaction the whole figure exists for, and it was previously
  // untested — which is how a bug that pinned every value label at opacity 0
  // survived a green suite.
  const opacityOf = (container: HTMLElement, text: string) =>
    [...container.querySelectorAll('svg text')]
      .find((t) => t.textContent === text)
      ?.getAttribute('class') ?? '';

  it('reveals the values on hover', async () => {
    const user = userEvent.setup();
    const { container } = render(<AttentionBeams data={figure4} />);

    expect(opacityOf(container, '233/255')).toContain('opacity-0');
    await user.hover(screen.getByRole('button', { name: /source word/i }));
    expect(opacityOf(container, '233/255')).toContain('opacity-100');
  });

  it('reveals the values on keyboard focus, not just hover', async () => {
    const user = userEvent.setup();
    const { container } = render(<AttentionBeams data={figure4} />);

    await user.tab(); // radio group
    await user.tab(); // show values
    await user.tab(); // its
    expect(screen.getByRole('button', { name: /source word/i })).toHaveFocus();
    expect(opacityOf(container, '233/255')).toContain('opacity-100');
  });

  it('highlights the words being attended to', async () => {
    const user = userEvent.setup();
    render(<AttentionBeams data={figure4} />);

    const law = screen.getAllByText('Law').find((el) => el.tagName === 'SPAN')!;
    expect(law.className).not.toContain('bg-paper-200');
    await user.hover(screen.getByRole('button', { name: /source word/i }));
    expect(law.className).toContain('bg-paper-200');
  });
});

describe('accessibility structure', () => {
  it('keeps the sentence readable by assistive technology', () => {
    // role="img" on the wrapper would make the whole subtree presentational and
    // hide both the sentence and the interactive word from screen readers.
    render(<AttentionBeams data={figure4} />);
    const img = screen.getByRole('img');
    expect(img.tagName.toLowerCase()).toBe('svg');
    expect(img.querySelector('button')).toBeNull();
    expect(screen.getByRole('button', { name: /source word/i })).toBeInTheDocument();
  });
});

describe('the table view', () => {
  it('is available as a twin for every value the figure encodes', async () => {
    const user = userEvent.setup();
    render(<AttentionBeams data={figure4} />);

    await user.click(screen.getByRole('button', { name: /show values/i }));
    const table = screen.getByRole('table');
    expect(within(table).getByText('233/255')).toBeInTheDocument();
    expect(within(table).getByText('0.9137')).toBeInTheDocument();
  });

  it('discloses that these are figure opacities, not printed weights', async () => {
    const user = userEvent.setup();
    render(<AttentionBeams data={figure4} />);
    await user.click(screen.getByRole('button', { name: /show values/i }));
    expect(screen.getByText(/the paper prints no attention weights/i)).toBeInTheDocument();
  });
});

describe('alt text', () => {
  it('describes what the figure shows, not that it is a figure', () => {
    const text = altText(figure4, figure4.beamsFromIts.filter((b) => b.head === 5), '5');
    expect(text).toContain('layer 5 of 6');
    expect(text).toContain('encoder self-attention');
    expect(text).toContain('Law at 233 of 255');
    expect(text).toContain('The Law will never be perfect');
  });

  it('carries the provenance caveat into the accessible description', () => {
    const text = altText(figure4, figure4.beamsFromIts, 'both');
    expect(text).toMatch(/not printed attention weights/i);
  });

  it('is exposed to assistive technology', () => {
    render(<AttentionBeams data={figure4} />);
    const figure = screen.getByRole('img');
    expect(figure).toHaveAccessibleName(/encoder self-attention in layer 5 of 6/i);
  });
});

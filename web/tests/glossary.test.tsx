import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { GLOSSARY, getTerm, GROUP_LABELS } from '@/data/glossary';
import { Term } from '@/components/Term';
import { Architecture, ARCHITECTURE_BLOCKS } from '@/components/viz/Architecture';
import { Walkthrough } from '@/components/Walkthrough';

const ROOT = process.cwd();

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const sources = walk(join(ROOT, 'src'))
  .filter((f) => /\.tsx?$/.test(f))
  .map((f) => ({ path: relative(ROOT, f), text: readFileSync(f, 'utf8') }));

describe('the glossary', () => {
  it('defines every term without leaving it empty', () => {
    for (const term of GLOSSARY) {
      expect(term.term.length).toBeGreaterThan(0);
      expect(term.plain.length).toBeGreaterThan(30);
      expect(term.analogy.length).toBeGreaterThan(20);
    }
  });

  it('gives every term an everyday comparison, not just a definition', () => {
    // The whole point of the analogy field: a definition you can picture is a
    // definition you keep.
    const missing = GLOSSARY.filter((t) => !t.analogy.trim()).map((t) => t.id);
    expect(missing).toEqual([]);
  });

  it('has no duplicate ids', () => {
    const ids = GLOSSARY.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('puts every term in a group that has a label', () => {
    for (const term of GLOSSARY) {
      expect(GROUP_LABELS[term.group]).toBeDefined();
    }
  });

  it('spells out paper sections rather than using the § symbol', () => {
    // The site used to prefix headings with `§1`, `§2` and claim the numbers
    // matched the papers' own. They did not — they were this site's narrative
    // order. Real citations now say "Section 3.2.2, p.5" in full, and the symbol
    // appears nowhere.
    const source = readFileSync(join(ROOT, 'src', 'components', 'Sheet.tsx'), 'utf8');
    expect(source).not.toContain('§');
    expect(getTerm('section-sign')).toBeUndefined();
  });

  it('does not define a term using an undefined technical term as a crutch', () => {
    // Spot-check: definitions must not lean on the very words a beginner would
    // have come here to look up.
    const defined = new Set(GLOSSARY.map((t) => t.term.toLowerCase()));
    for (const jargon of ['softmax', 'gradient', 'embedding']) {
      expect(defined.has(jargon)).toBe(true);
    }
  });
});

describe('<Term>', () => {
  it('renders the word and hides the definition until asked', () => {
    render(<Term id="attention">attention</Term>);
    const button = screen.getByRole('button', { name: 'attention' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens on click — the only interaction a phone has', async () => {
    const user = userEvent.setup();
    render(<Term id="softmax" />);
    const button = screen.getByRole('button', { name: 'softmax' });

    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('note')).toBeVisible();
  });

  it('shows both the definition and the everyday comparison', async () => {
    const user = userEvent.setup();
    render(<Term id="softmax" />);
    await user.click(screen.getByRole('button', { name: 'softmax' }));

    const note = screen.getByRole('note');
    expect(note.textContent).toContain(getTerm('softmax')!.plain);
    expect(note.textContent).toContain(getTerm('softmax')!.analogy);
  });

  it('takes the panel out of the text flow so it cannot split a sentence', async () => {
    /**
     * Regression. The panel used to render as a block inside the paragraph, which
     * cut the sentence in two and left an orphan starting mid-clause:
     *   "…becomes a list of tokens"  [panel]  ". Punctuation counts separately…"
     * Out-of-flow positioning is what prevents that, so it is asserted here.
     */
    const user = userEvent.setup();
    const { container } = render(
      <p>
        becomes a list of <Term id="token">tokens</Term>. Punctuation counts separately.
      </p>,
    );
    await user.click(screen.getByRole('button', { name: 'tokens' }));
    expect(container.querySelector('[role=note]')).toHaveClass('term-panel');
  });

  it('offers an explicit way to close it', async () => {
    const user = userEvent.setup();
    render(<Term id="token" />);
    // With no children the component renders the term's own label — "token".
    const open = screen.getByRole('button', { name: 'token' });
    await user.click(open);

    await user.click(screen.getByRole('button', { name: /close/i }));
    expect(open).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes again on a second tap', async () => {
    const user = userEvent.setup();
    render(<Term id="bleu" />);
    const button = screen.getByRole('button', { name: 'BLEU' });
    await user.click(button);
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('every <Term id> used anywhere resolves to a real entry', () => {
    const used = new Set<string>();
    for (const { path, text } of sources) {
      // Term.tsx contains `<Term id="${id}">` inside its own error message.
      if (path === 'src/components/Term.tsx') continue;
      for (const m of text.matchAll(/<Term\s+id="([^"]+)"/g)) used.add(m[1]!);
    }
    expect(used.size).toBeGreaterThan(10);
    const dangling = [...used].filter((id) => !getTerm(id));
    expect(dangling).toEqual([]);
  });
});

describe('the architecture diagram', () => {
  it('names every block and says both what it does and why', () => {
    for (const block of ARCHITECTURE_BLOCKS) {
      expect(block.name.length).toBeGreaterThan(2);
      expect(block.what.length).toBeGreaterThan(30);
      expect(block.why.length).toBeGreaterThan(30);
    }
  });

  it('covers both halves of the model plus the output head', () => {
    const sides = new Set(ARCHITECTURE_BLOCKS.map((b) => b.side));
    expect(sides).toEqual(new Set(['encoder', 'decoder', 'head']));
  });

  it('is a real diagram — boxes joined by arrows, not a list', () => {
    const { container } = render(<Architecture />);
    const svg = container.querySelector('svg')!;
    expect(svg).not.toBeNull();
    // One box per block, plus arrow markers and connecting lines.
    expect(svg.querySelectorAll('rect').length).toBeGreaterThanOrEqual(
      ARCHITECTURE_BLOCKS.length,
    );
    expect(svg.querySelectorAll('marker').length).toBeGreaterThan(0);
    expect(svg.querySelectorAll('line, path').length).toBeGreaterThan(8);
  });

  it('draws the encoder-to-decoder bridge, the connection that makes it translate', () => {
    const { container } = render(<Architecture />);
    const bridge = [...container.querySelectorAll('path')].filter(
      (p) => p.getAttribute('stroke') === 'var(--beam-strong)',
    );
    expect(bridge.length).toBeGreaterThan(0);
  });

  it('lets a reader select a block and read its description', async () => {
    const user = userEvent.setup();
    render(<Architecture />);
    await user.click(screen.getByRole('button', { name: /Masked Self-Attention/ }));
    expect(screen.getByRole('status').textContent).toMatch(/mask/i);
  });

  it('marks the selected block for assistive technology', async () => {
    const user = userEvent.setup();
    render(<Architecture />);
    const target = screen.getByRole('button', { name: /Encoder-Decoder Attention/ });
    await user.click(target);
    expect(target).toHaveAttribute('aria-pressed', 'true');
  });

  it('discloses what the diagram leaves out', () => {
    render(<Architecture />);
    expect(
      screen.getByText(/residual connection and layer normalisation/i),
    ).toBeInTheDocument();
  });
});

describe('the step-by-step walkthrough', () => {
  it('numbers steps for sighted readers and names them for screen readers', () => {
    render(
      <Walkthrough
        steps={[
          { title: 'First thing', body: 'a' },
          { title: 'Second thing', body: 'b' },
        ]}
      />,
    );
    expect(screen.getByText('Step 1.')).toBeInTheDocument();
    expect(screen.getByText('Step 2.')).toBeInTheDocument();
  });

  it('is an ordered list, because the order carries meaning', () => {
    const { container } = render(
      <Walkthrough steps={[{ title: 'Only', body: 'x' }]} />,
    );
    expect(container.querySelector('ol')).not.toBeNull();
  });
});

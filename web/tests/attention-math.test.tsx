import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TOY, D_K, attend, dot, scale, scores, softmax, weightedSum } from '@/lib/attention';
import { AttentionMechanism } from '@/components/viz/AttentionMechanism';
import { ShapeTracker } from '@/components/viz/ShapeTracker';
import { SentenceVector } from '@/components/viz/SentenceVector';

describe('softmax', () => {
  it('produces a distribution that sums to exactly one', () => {
    const w = softmax([1, 2, 3, 4]);
    expect(w.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
  });

  it('is order-preserving — a bigger score never gets a smaller share', () => {
    const w = softmax([0.5, 3.2, 1.1, -2]);
    const ranked = [...w].sort((a, b) => b - a);
    expect(w[1]).toBe(ranked[0]);
  });

  it('is numerically stable on large inputs', () => {
    // Naive exp() would overflow to Infinity/NaN here. This is exactly the
    // regime the paper's √d_k scaling exists to avoid.
    const w = softmax([1000, 1001, 1002]);
    expect(w.every(Number.isFinite)).toBe(true);
    expect(w.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
  });

  it('is shift-invariant, which is why subtracting the max is safe', () => {
    const a = softmax([1, 2, 3]);
    const b = softmax([101, 102, 103]);
    a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, 12));
  });

  it('handles the empty case without producing NaN', () => {
    expect(softmax([])).toEqual([]);
  });
});

describe('scaled dot-product attention', () => {
  it('computes the dot product the formula asks for', () => {
    expect(dot([1, 2, 3], [4, 5, 6])).toBe(32);
  });

  it('divides by √d_k, not by d_k', () => {
    // Getting this wrong is a classic error and would change every weight.
    expect(scale([8], 4)).toEqual([4]);
    expect(scale([9], 9)).toEqual([3]);
  });

  it('scales every score by the same factor, preserving their order', () => {
    const raw = scores(TOY[1]!.q, TOY);
    const scaled = scale(raw, D_K);
    const ratios = raw.map((r, i) => (r === 0 ? null : scaled[i]! / r)).filter(Boolean);
    expect(new Set(ratios.map((r) => r!.toFixed(10))).size).toBe(1);
  });

  it('gives the query word the largest share, for these vectors', () => {
    const { weights } = attend(1);
    expect(weights.indexOf(Math.max(...weights))).toBe(1);
  });

  it('mixes values in proportion to the weights', () => {
    // A one-hot weighting must return exactly that token's value vector.
    expect(weightedSum([0, 1, 0, 0], TOY)).toEqual([...TOY[1]!.v]);
  });

  it('produces an output inside the convex hull of the value vectors', () => {
    const { output } = attend(0);
    output.forEach((v, d) => {
      const column = TOY.map((t) => t.v[d]!);
      expect(v).toBeGreaterThanOrEqual(Math.min(...column) - 1e-9);
      expect(v).toBeLessThanOrEqual(Math.max(...column) + 1e-9);
    });
  });

  it('keeps every stage consistent end to end', () => {
    const t = attend(2);
    expect(t.scaled).toEqual(scale(t.raw, D_K));
    expect(t.weights).toEqual(softmax(t.scaled));
    expect(t.output).toEqual(weightedSum(t.weights, TOY));
  });
});

describe('the attention walkthrough', () => {
  it('steps through all four operations of the formula', () => {
    render(<AttentionMechanism />);
    for (const label of ['Compare', 'Scale', 'Normalise', 'Mix']) {
      expect(screen.getByRole('button', { name: new RegExp(label) })).toBeInTheDocument();
    }
  });

  it('lets the reader change which word attends', async () => {
    const user = userEvent.setup();
    render(<AttentionMechanism />);
    expect(screen.getByRole('radio', { name: 'Law' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'never' }));
    expect(screen.getByRole('radio', { name: 'never' })).toBeChecked();
  });

  it('shows the weights summing to one at the normalise step', async () => {
    const user = userEvent.setup();
    render(<AttentionMechanism />);
    await user.click(screen.getByRole('button', { name: /Normalise/ }));
    expect(screen.getByText(/sum = 1\.0000/)).toBeInTheDocument();
  });

  it('demonstrates what the scaling actually prevents', async () => {
    const user = userEvent.setup();
    render(<AttentionMechanism />);
    await user.click(screen.getByRole('button', { name: /Scale/ }));
    expect(screen.getByText(/What happens without the ÷ √d_k/)).toBeInTheDocument();
  });

  it('publishes every intermediate in a table twin', () => {
    render(<AttentionMechanism />);
    const table = screen.getByRole('table');
    expect(within(table).getByText('q · k')).toBeInTheDocument();
    expect(within(table).getByText('softmax')).toBeInTheDocument();
  });

  it('says the vectors are illustrative, not from the paper', () => {
    render(<AttentionMechanism />);
    expect(screen.getByText(/vectors are illustrative/i)).toBeInTheDocument();
  });

  it('actually redraws the bars when the stage changes', async () => {
    /**
     * Regression. These bars were driven by framer-motion, which applied the
     * first `animate` value and then ignored every later one: the numbers beside
     * each bar updated on every step while the bars stayed frozen at the compare
     * stage. A figure whose labels and marks disagree is worse than a static one.
     */
    const user = userEvent.setup();
    const { container } = render(<AttentionMechanism />);
    const bars = () =>
      [...container.querySelectorAll<HTMLElement>('.origin-left')].map(
        (el) => el.style.transform,
      );

    const atCompare = bars();
    await user.click(screen.getByRole('button', { name: /Normalise/ }));
    const atNormalise = bars();

    expect(atCompare.every((t) => t.startsWith('scaleX('))).toBe(true);
    expect(atNormalise).not.toEqual(atCompare);
  });

  it('scales every bar against the largest value in the current stage', async () => {
    const user = userEvent.setup();
    const { container } = render(<AttentionMechanism />);
    await user.click(screen.getByRole('button', { name: /Normalise/ }));

    const scales = [...container.querySelectorAll<HTMLElement>('.origin-left')].map((el) =>
      Number(el.style.transform.replace(/[^\d.]/g, '')),
    );
    // The winning word is drawn full width; nothing exceeds it.
    expect(Math.max(...scales)).toBeCloseTo(1, 6);
    expect(scales.every((s) => s >= 0 && s <= 1)).toBe(true);
  });
});

describe('the shape tracker', () => {
  it('shows the paper’s real dimensions at each stage', () => {
    render(<ShapeTracker />);
    expect(screen.getAllByText('[batch, 27, 512]').length).toBeGreaterThan(0);
    expect(screen.getAllByText('[batch, 8, 27, 64]').length).toBeGreaterThan(0);
  });

  it('draws one strip per head, not a suggestion of several', async () => {
    const user = userEvent.setup();
    const { container } = render(<ShapeTracker />);
    await user.click(screen.getByRole('button', { name: /Cut into heads/ }));
    const strips = container.querySelectorAll('[role="img"] > div');
    expect(strips).toHaveLength(8);
  });

  it('returns to the undivided shape after concatenation', async () => {
    const user = userEvent.setup();
    render(<ShapeTracker />);
    await user.click(screen.getByRole('button', { name: /Stitched back/ }));
    expect(screen.getAllByText('[batch, 27, 512]').length).toBeGreaterThan(0);
  });
});

describe('the sentence vector', () => {
  it('draws all 8000 cells, not a sampled impression of them', () => {
    const { container } = render(<SentenceVector />);
    expect(container.querySelectorAll('svg rect')).toHaveLength(8000);
  });

  it('keeps the vector identical whatever the sentence length', async () => {
    // This is the entire point: a 4-word and a 79-word sentence get the same
    // fixed budget. If the grid changed size the visualization would lie.
    const user = userEvent.setup();
    const { container } = render(<SentenceVector />);
    const before = container.querySelectorAll('svg rect').length;
    await user.click(screen.getByRole('radio', { name: '79 words' }));
    expect(container.querySelectorAll('svg rect')).toHaveLength(before);
  });

  it('discloses that the shading carries no data', () => {
    render(<SentenceVector />);
    expect(screen.getByText(/shading is decorative/i)).toBeInTheDocument();
  });
});

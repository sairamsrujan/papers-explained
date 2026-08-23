import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  OVERHEAD,
  PRECISIONS,
  bytesPerParam,
  formatGB,
  totalGB,
  unitsNeeded,
  verdict,
  weightsGB,
  HARDWARE,
} from '@/lib/memory';
import { MODELS } from '@/data/models';
import { HardwareEstimator } from '@/components/viz/HardwareEstimator';

describe('memory arithmetic', () => {
  it('uses two bytes per parameter at 16-bit', () => {
    expect(bytesPerParam('fp16')).toBe(2);
    expect(weightsGB(7, 'fp16')).toBe(14);
  });

  it('halves at 8-bit and quarters at 4-bit', () => {
    expect(weightsGB(100, 'int8')).toBe(100);
    expect(weightsGB(100, 'int4')).toBe(50);
  });

  it('never reports less memory at higher precision', () => {
    const order = PRECISIONS.map((p) => weightsGB(70, p.id));
    expect(order).toEqual([...order].sort((a, b) => b - a));
  });

  it('adds a stated overhead on top of the weights', () => {
    expect(totalGB(10, 'fp16')).toBeCloseTo(20 * OVERHEAD, 6);
    expect(OVERHEAD).toBeGreaterThan(1);
  });

  it('puts a 1.6T model well beyond a single machine even at 4-bit', () => {
    // The claim the models page makes in prose. If the arithmetic ever came out
    // small enough to fit one server, the page would be misleading.
    const gb = totalGB(1600, 'int4');
    expect(gb).toBeGreaterThan(700);
    expect(unitsNeeded(gb, HARDWARE.find((h) => h.name === 'H100 80GB')!)).toBeGreaterThan(8);
  });

  it('rounds GPU counts up — you cannot buy part of one', () => {
    const card = { name: 'test', vramGB: 80 };
    expect(unitsNeeded(81, card)).toBe(2);
    expect(unitsNeeded(80, card)).toBe(1);
    expect(unitsNeeded(1, card)).toBe(1);
  });

  it('describes where a model can run in plain words', () => {
    expect(verdict(20)).toMatch(/single consumer GPU/i);
    expect(verdict(2000)).toMatch(/cluster/i);
  });

  it('formats terabytes once the number stops being readable in GB', () => {
    expect(formatGB(512)).toBe('512 GB');
    expect(formatGB(3840)).toBe('3.84 TB');
  });
});

describe('the point about mixture of experts', () => {
  it('sizes memory from TOTAL parameters, never from active', () => {
    /**
     * The distinction the whole component exists to make. A router can pick any
     * expert for the next token, so every expert must be resident. Sizing from
     * the active count would understate DeepSeek-V3 by roughly eighteen times.
     */
    const deepseek = MODELS.find((m) => m.id === 'deepseek-v3')!;
    const fromTotal = totalGB(deepseek.paramsB!, 'fp16');
    const fromActive = totalGB(deepseek.activeB!, 'fp16');

    expect(deepseek.paramsB).toBe(671);
    expect(deepseek.activeB).toBe(37);
    expect(fromTotal / fromActive).toBeGreaterThan(15);
  });

  it('makes a sparse model cost more memory than a dense one it beats on compute', () => {
    const moe = MODELS.find((m) => m.id === 'deepseek-v3')!;
    const dense = MODELS.find((m) => m.id === 'llama-3-405b')!;
    expect(moe.activeB!).toBeLessThan(dense.activeB!); // cheaper per token
    expect(totalGB(moe.paramsB!, 'int4')).toBeGreaterThan(totalGB(dense.paramsB!, 'int4'));
  });
});

describe('the estimator view', () => {
  it('offers all three precisions', () => {
    render(<HardwareEstimator />);
    for (const p of PRECISIONS) {
      expect(screen.getByRole('button', { name: p.label })).toBeInTheDocument();
    }
  });

  it('lists every model that has a parameter count', () => {
    render(<HardwareEstimator />);
    for (const m of MODELS.filter((x) => x.paramsB !== null)) {
      expect(screen.getByText(m.release)).toBeInTheDocument();
    }
  });

  it('omits models with no stated parameter count rather than guessing one', () => {
    render(<HardwareEstimator />);
    const unknown = MODELS.filter((m) => m.paramsB === null);
    expect(unknown.length).toBeGreaterThan(0);
    for (const m of unknown) {
      expect(screen.queryByText(m.release)).toBeNull();
    }
  });

  it('reports more memory when precision increases', async () => {
    const user = userEvent.setup();
    const { container } = render(<HardwareEstimator />);
    // The first row is the largest model, since rows are sorted by size.
    const largestRowFigure = () =>
      container.querySelector('li span.tabular-nums')?.textContent ?? '';

    await user.click(screen.getByRole('button', { name: '4-bit' }));
    const atInt4 = largestRowFigure();
    await user.click(screen.getByRole('button', { name: '16-bit' }));
    const atFp16 = largestRowFigure();

    expect(atInt4).not.toBe('');
    expect(atFp16).not.toBe(atInt4);
    // 16-bit is four times 4-bit, so the figure must grow.
    const num = (s: string) => Number(s.replace(/[^\d.]/g, ''));
    expect(num(atFp16)).toBeGreaterThan(num(atInt4));
  });

  it('shows the formula rather than asking to be trusted', () => {
    render(<HardwareEstimator />);
    expect(screen.getByText(/bytes ×/)).toBeInTheDocument();
    expect(screen.getByText(/calculation, not a benchmark/i)).toBeInTheDocument();
  });

  it('explains why the active-parameter figure does not reduce memory', () => {
    render(<HardwareEstimator />);
    expect(screen.getByText(/Sparsity buys compute, not\s+memory/i)).toBeInTheDocument();
  });
});

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { figure3, DEGRADATION_THRESHOLD } from '@/data/figure3';
import { LongSentenceChart } from '@/components/viz/LongSentenceChart';
import {
  pairings,
  minimalTimeLag,
  averageTimeLag,
} from '@/components/viz/ReversalTrick';
import { FACTS } from '@/data/facts';

describe('the reversal trick', () => {
  /**
   * The paper's claim is precise and counter-intuitive: reversing the source
   * leaves the AVERAGE distance unchanged and collapses the MINIMUM. If a
   * refactor ever broke that asymmetry the visualization would be teaching
   * something the paper does not say.
   */
  it('leaves the average time lag unchanged', () => {
    expect(averageTimeLag(true)).toBe(averageTimeLag(false));
  });

  it('collapses the minimal time lag', () => {
    expect(minimalTimeLag(true)).toBeLessThan(minimalTimeLag(false));
    expect(minimalTimeLag(true)).toBe(1);
  });

  it('puts the first source word next to the first target word when reversed', () => {
    const first = pairings(true).find((p) => p.distance === minimalTimeLag(true));
    expect(first).toBeDefined();
    expect(first!.targetPos - first!.sourcePos).toBe(1);
  });

  it('keeps every pairing at the same distance when not reversed', () => {
    const distances = new Set(pairings(false).map((p) => p.distance));
    expect(distances.size).toBe(1);
  });
});

describe('Figure 3 data', () => {
  it('keeps the buckets the paper labels its axis with', () => {
    expect(figure3.buckets).toEqual(['7', '8', '12', '17', '22', '28', '35', '79']);
    expect(figure3.axis.x).toEqual(['4', '7', '8', '12', '17', '22', '28', '35', '79']);
    expect(figure3.axis.y).toEqual(['20', '25', '30', '35', '40']);
  });

  it('records why the shortest bucket was dropped rather than silently omitting it', () => {
    expect(figure3.omitted.bucket).toBe('4');
    expect(figure3.omitted.reason.length).toBeGreaterThan(20);
  });

  it('has the LSTM above the baseline in every bucket', () => {
    // The paper's headline comparison. If this inverts, the decode is wrong.
    figure3.series.lstm.normalised.forEach((v, i) => {
      expect(v).toBeGreaterThan(figure3.series.baseline.normalised[i]!);
    });
  });

  it('does NOT collapse on long sentences — the myth this figure refutes', () => {
    const buckets = figure3.buckets.map(Number);
    const lstm = figure3.series.lstm.normalised;
    const under = lstm.filter((_, i) => buckets[i]! <= DEGRADATION_THRESHOLD);
    const longest = lstm[lstm.length - 1]!;

    // Best score under the threshold, and the longest bucket close behind it —
    // "no degradation under 35 words, only minor degradation on the longest".
    const bestUnder = Math.max(...under);
    expect(longest).toBeGreaterThan(bestUnder * 0.8);
    expect(longest).toBeGreaterThan(under[0]!);
  });

  it('rises rather than falls across the mid-range', () => {
    const lstm = figure3.series.lstm.normalised;
    expect(lstm[lstm.length - 2]!).toBeGreaterThan(lstm[2]!);
  });

  it('carries the caption sentence that kills the bottleneck story', () => {
    expect(figure3.figure.caption).toContain('no degradation on sentences with less than 35 words');
  });
});

describe('the long-sentence chart', () => {
  it('draws both series and labels every bucket', () => {
    const { container } = render(<LongSentenceChart data={figure3} />);
    expect(container.querySelectorAll('svg path').length).toBeGreaterThanOrEqual(2);
    for (const bucket of figure3.buckets) {
      expect(screen.getAllByText(bucket).length).toBeGreaterThan(0);
    }
  });

  it('describes the finding in its accessible name, not just "a chart"', () => {
    render(<LongSentenceChart data={figure3} />);
    const chart = screen.getByRole('img');
    expect(chart).toHaveAccessibleName(/does not fall away as sentences get longer/i);
  });

  it('prints no per-point BLEU value, because none is recoverable', () => {
    const { container } = render(<LongSentenceChart data={figure3} />);
    const text = container.textContent ?? '';
    // The y-axis ticks are legitimate; a per-point value like "31.4" is not.
    expect(text).not.toMatch(/\b3[0-9]\.\d\b/);
  });
});

describe('honesty about the result', () => {
  it('records that the LSTM did not beat the state of the art', () => {
    expect(FACTS['seq2seq.bleu.ensemble'].value).toBe(34.81);
    expect(FACTS['seq2seq.bleu.best_wmt14'].value).toBe(37.0);
    expect(
      (FACTS['seq2seq.bleu.ensemble'].value as number) <
        (FACTS['seq2seq.bleu.best_wmt14'].value as number),
    ).toBe(true);
    expect(FACTS['seq2seq.bleu.best_wmt14'].note).toMatch(/did not beat/i);
  });

  it('keeps both reported versions of the reversal BLEU', () => {
    expect(FACTS['seq2seq.bleu.forward'].value).toBe(25.9);
    expect(FACTS['seq2seq.bleu.forward_table1'].value).toBe(26.17);
    expect(FACTS['seq2seq.bleu.forward'].note).toMatch(/26\.17/);
  });
});

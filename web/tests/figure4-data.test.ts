import { describe, it, expect } from 'vitest';
import { figure4, beamsForHeads, renderedMass } from '@/data/figure4';

/**
 * These assertions are the site's factual contract with the PDF. They are
 * deliberately literal: if re-running the extractor ever produces different
 * numbers, that is a decoding regression and the build must fail rather than
 * quietly publishing different values under the same citation.
 */

describe('the sentence', () => {
  it('is Figure 4’s token sequence exactly, special tokens included', () => {
    expect(figure4.tokens).toEqual([
      'The', 'Law', 'will', 'never', 'be', 'perfect', ',', 'but', 'its',
      'application', 'should', 'be', 'just', '-', 'this', 'is', 'what', 'we',
      'are', 'missing', ',', 'in', 'my', 'opinion', '.', '<EOS>', '<pad>',
    ]);
  });

  it('sources the beams from “its”', () => {
    expect(figure4.tokens[figure4.sourceIndex]).toBe('its');
    expect(figure4.sourceIndex).toBe(8);
  });

  it('breaks down exactly as the walkthrough claims', () => {
    // The Transformer page tells the reader "27 tokens: 21 words, 4 punctuation
    // marks, 2 special markers". An earlier draft said 24 words, which was
    // simply wrong — so the prose is pinned to the data here.
    const words = figure4.tokens.filter((t) => !t.startsWith('<') && /[A-Za-z]/.test(t));
    const punctuation = figure4.tokens.filter((t) => !t.startsWith('<') && !/[A-Za-z]/.test(t));
    const special = figure4.tokens.filter((t) => t.startsWith('<'));

    expect(figure4.tokens).toHaveLength(27);
    expect(words).toHaveLength(21);
    expect(punctuation).toHaveLength(4);
    expect(special).toHaveLength(2);
  });
});

describe('the decoded beams', () => {
  it('are exactly the five Figure 4 draws from “its”', () => {
    const actual = figure4.beamsFromIts.map((b) => [b.head, b.targetToken, b.alpha8]);
    expect(actual).toEqual([
      [5, 'Law', 233],
      [5, 'application', 9],
      [6, 'application', 128],
      [6, 'Law', 105],
      [6, 'The', 5],
    ]);
  });

  it('only involves the two heads the caption isolates', () => {
    expect(figure4.headsPresent).toEqual([5, 6]);
  });

  it('keeps alpha consistent with its 8-bit numerator', () => {
    // `alpha` is the raw value stored in the PDF's ExtGState, to ~6 decimals;
    // `alpha8` is its 8-bit numerator. They are close but not bit-identical —
    // e.g. the PDF stores 0.501968 where 128/255 is 0.50196078 — which is itself
    // evidence the figure was quantised to 8 bits before being written out.
    // The exact invariant is the rounding relationship, so assert that.
    for (const beam of figure4.beamsFromIts) {
      expect(Math.round(beam.alpha * 255)).toBe(beam.alpha8);
      expect(Math.abs(beam.alpha - beam.alpha8 / 255)).toBeLessThan(1 / 255 / 2);
    }
  });

  it('always names the token its indices point at', () => {
    for (const beam of figure4.beamsFromIts) {
      expect(figure4.tokens[beam.source]).toBe(beam.sourceToken);
      expect(figure4.tokens[beam.target]).toBe(beam.targetToken);
    }
  });
});

describe('the paper’s actual finding', () => {
  it('has head 5 overwhelmingly on “Law”', () => {
    const [top] = beamsForHeads(figure4, [5]).sort((a, b) => b.alpha8 - a.alpha8);
    expect(top?.targetToken).toBe('Law');
    expect(top!.alpha).toBeGreaterThan(0.9);
  });

  it('has head 6 splitting, and preferring “application” over “Law”', () => {
    // This is the disagreement the page is built around; if it inverts, the
    // page's argument is wrong.
    const head6 = beamsForHeads(figure4, [6]);
    const application = head6.find((b) => b.targetToken === 'application');
    const law = head6.find((b) => b.targetToken === 'Law');
    expect(application!.alpha8).toBeGreaterThan(law!.alpha8);
  });

  it('has the two heads disagreeing about “Law” by a wide margin', () => {
    const h5 = figure4.beamsFromIts.find((b) => b.head === 5 && b.targetToken === 'Law')!;
    const h6 = figure4.beamsFromIts.find((b) => b.head === 6 && b.targetToken === 'Law')!;
    expect(h5.alpha - h6.alpha).toBeGreaterThan(0.4);
  });
});

describe('honesty about provenance', () => {
  it('records the cross-check between Figure 4’s two panels', () => {
    expect(figure4.crossCheck.alpha8).toBe(233);
  });

  it('does not sum to 1, because sub-threshold beams were drawn at zero', () => {
    // If a future change made these sum to 1 it would mean someone normalised
    // the data, which would misrepresent it as a softmax row.
    expect(renderedMass(figure4, 5)).toBeLessThan(1);
    expect(renderedMass(figure4, 6)).toBeLessThan(1);
  });

  it('carries the caption verbatim so the claim can be checked', () => {
    expect(figure4.figure.caption).toContain('anaphora resolution');
    expect(figure4.figure.caption).toContain('very sharp for this word');
  });

  it('cites the right layer, paper and page', () => {
    expect(figure4.figure.layer).toBe(5);
    expect(figure4.figure.layersTotal).toBe(6);
    expect(figure4.figure.page).toBe(14);
    expect(figure4.paper.arxivId).toBe('1706.03762v7');
  });
});

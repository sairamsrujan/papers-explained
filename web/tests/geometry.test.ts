import { describe, it, expect } from 'vitest';
import {
  HEAD_ARC_SEPARATION,
  LABEL_HALF_WIDTH,
  MAX_STROKE,
  MIN_STROKE,
  anchorOf,
  apexHeightFor,
  beamApex,
  beamLift,
  beamPath,
  clamp,
  clampLabelX,
  fanLiftForHead,
  isAtVisibilityFloor,
  lineGapFor,
  requiredHeadroom,
  strokeWidthForWeight,
} from '@/lib/geometry';

describe('strokeWidthForWeight', () => {
  it('is monotonically non-decreasing in weight', () => {
    const widths = Array.from({ length: 51 }, (_, i) => strokeWidthForWeight(i / 50));
    for (let i = 1; i < widths.length; i += 1) {
      expect(widths[i]!).toBeGreaterThanOrEqual(widths[i - 1]!);
    }
  });

  it('is proportional to weight above the visibility floor', () => {
    // The encoding claim on the page is "thickness = weight". Above the floor
    // that has to be literally true, not approximately.
    expect(strokeWidthForWeight(0.5)).toBeCloseTo(0.5 * MAX_STROKE, 10);
    expect(strokeWidthForWeight(1)).toBeCloseTo(MAX_STROKE, 10);
  });

  it('never draws a beam thinner than the visibility floor', () => {
    expect(strokeWidthForWeight(0)).toBe(MIN_STROKE);
    expect(strokeWidthForWeight(0.001)).toBe(MIN_STROKE);
  });

  it('clamps weights outside 0..1 instead of producing absurd widths', () => {
    expect(strokeWidthForWeight(-5)).toBe(MIN_STROKE);
    expect(strokeWidthForWeight(99)).toBe(MAX_STROKE);
  });

  it('reports which beams were widened, so the UI can disclose it', () => {
    // 5/255 and 9/255 are the two real beams that hit the floor.
    expect(isAtVisibilityFloor(5 / 255)).toBe(true);
    expect(isAtVisibilityFloor(9 / 255)).toBe(true);
    expect(isAtVisibilityFloor(105 / 255)).toBe(false);
    expect(isAtVisibilityFloor(233 / 255)).toBe(false);
  });
});

describe('anchorOf', () => {
  it('returns the token top-centre relative to the container', () => {
    const container = { left: 100, top: 50, width: 600, height: 200 };
    const token = { left: 160, top: 90, width: 40, height: 24 };
    expect(anchorOf(token, container)).toEqual({ x: 80, y: 40 });
  });

  it('is unaffected by page scroll, since both rects shift together', () => {
    const a = anchorOf(
      { left: 160, top: 90, width: 40, height: 24 },
      { left: 100, top: 50, width: 600, height: 200 },
    );
    const b = anchorOf(
      { left: 160, top: -410, width: 40, height: 24 },
      { left: 100, top: -450, width: 600, height: 200 },
    );
    expect(a).toEqual(b);
  });
});

describe('beamLift', () => {
  it('grows with horizontal span', () => {
    const near = beamLift({ x: 0, y: 0 }, { x: 60, y: 0 });
    const far = beamLift({ x: 0, y: 0 }, { x: 260, y: 0 });
    expect(far).toBeGreaterThan(near);
  });

  it('is clamped at both ends so an arc cannot leave the plate', () => {
    expect(beamLift({ x: 0, y: 0 }, { x: 1, y: 0 })).toBe(20);
    expect(beamLift({ x: 0, y: 0 }, { x: 100_000, y: 0 })).toBe(76);
  });

  it('accounts for tokens that wrapped onto different lines', () => {
    const sameLine = beamLift({ x: 0, y: 0 }, { x: 100, y: 0 });
    const wrapped = beamLift({ x: 0, y: 0 }, { x: 100, y: 90 });
    expect(wrapped).toBeGreaterThan(sameLine);
  });
});

describe('fanLiftForHead', () => {
  it('leaves a single head unchanged', () => {
    expect(fanLiftForHead(40, 5, [5])).toBe(40);
    expect(fanLiftForHead(40, 6, [6])).toBe(40);
  });

  it('separates heads that share a token pair', () => {
    // Both heads attend its->Law. Without this they are drawn on the identical
    // curve and the thicker one simply hides the thinner.
    const first = fanLiftForHead(40, 5, [5, 6]);
    const second = fanLiftForHead(40, 6, [5, 6]);
    expect(second - first).toBe(HEAD_ARC_SEPARATION);
    expect(second).not.toBe(first);
  });

  it('is stable for a head that is not in the active set', () => {
    expect(fanLiftForHead(40, 3, [5, 6])).toBe(40);
  });
});

describe('apexHeightFor', () => {
  it('measures from the higher of the two tokens', () => {
    // The whole point: a beam between wrapped lines must crest above the UPPER
    // line, not above each end separately, or it cuts diagonally through the
    // words in between.
    const from = { x: 0, y: 300 }; // lower line
    const to = { x: 100, y: 100 }; // upper line
    expect(apexHeightFor(from, to, 40)).toBe(60);
  });

  it('is symmetric in its endpoints', () => {
    const a = { x: 0, y: 300 };
    const b = { x: 100, y: 100 };
    expect(apexHeightFor(a, b, 40)).toBe(apexHeightFor(b, a, 40));
  });
});

describe('beamPath', () => {
  it('starts at the source and ends at the target', () => {
    const path = beamPath({ x: 10, y: 100 }, { x: 210, y: 100 }, 60);
    expect(path.startsWith('M 10 100')).toBe(true);
    expect(path.endsWith('210 100')).toBe(true);
  });

  it('emits a single cubic segment', () => {
    const path = beamPath({ x: 0, y: 0 }, { x: 50, y: 0 }, -20);
    expect(path.match(/C/g)).toHaveLength(1);
  });

  it('puts both control points at the shared apex height', () => {
    // This is what makes the beam leave and enter near-vertically.
    const path = beamPath({ x: 10, y: 200 }, { x: 90, y: 100 }, 40);
    expect(path).toBe('M 10 200 C 10 40, 90 40, 90 100');
  });

  it('produces finite coordinates for degenerate input', () => {
    const path = beamPath({ x: 0, y: 0 }, { x: 0, y: 0 }, 0);
    expect(path).not.toMatch(/NaN|Infinity/);
  });
});

describe('beamApex', () => {
  it('sits above both endpoints when lifted', () => {
    const from = { x: 0, y: 100 };
    const to = { x: 200, y: 100 };
    const apex = beamApex(from, to, apexHeightFor(from, to, 60));
    expect(apex.y).toBeLessThan(from.y);
    expect(apex.x).toBe(100);
  });

  it('collapses onto the line when there is no lift', () => {
    const from = { x: 0, y: 10 };
    const to = { x: 100, y: 10 };
    expect(beamApex(from, to, apexHeightFor(from, to, 0))).toEqual({ x: 50, y: 10 });
  });
});

describe('clampLabelX', () => {
  it('leaves a comfortably-placed label alone', () => {
    expect(clampLabelX(200, 400)).toBe(200);
  });

  it('pulls a label back inside the left edge', () => {
    // Clipping "9/255" to ")/255" reads as a different number, which is worse
    // than moving the label.
    expect(clampLabelX(4, 400)).toBe(LABEL_HALF_WIDTH);
  });

  it('pulls a label back inside the right edge', () => {
    expect(clampLabelX(396, 400)).toBe(400 - LABEL_HALF_WIDTH);
  });

  it('centres rather than inverting when the plate is narrower than the label', () => {
    expect(clampLabelX(10, 40)).toBe(20);
  });
});

describe('lineGapFor', () => {
  it('opens a wider channel on narrow viewports, which wrap more', () => {
    expect(lineGapFor(380)).toBeGreaterThan(lineGapFor(960));
  });
});

describe('requiredHeadroom', () => {
  it('clears the tallest arc', () => {
    expect(requiredHeadroom([20, 76, 44])).toBeGreaterThan(76);
  });

  it('is zero when there is nothing to draw', () => {
    expect(requiredHeadroom([])).toBe(0);
  });
});

describe('clamp', () => {
  it('bounds on both sides', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });
});

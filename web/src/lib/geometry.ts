/**
 * Beam geometry — pure functions.
 *
 * These take already-measured rectangles rather than reading the DOM, for two
 * reasons: the component can recompute cheaply on resize, and jsdom (which has
 * no layout engine, so every getBoundingClientRect is zeroes) can still test the
 * maths that actually decides what a reader sees.
 */

export interface Point {
  x: number;
  y: number;
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** Stroke width in px at the extremes of the weight scale. */
export const MIN_STROKE = 1.5;
export const MAX_STROKE = 11;

/**
 * Beam thickness encodes weight, and nothing else does — colour is held constant
 * within a head precisely so thickness is the only magnitude channel.
 *
 * The floor is a visibility concession: a 5/255 beam would otherwise be a
 * fifth of a pixel and simply vanish, which would misreport "very small" as
 * "absent". Every beam drawn at the floor is labelled with its true value, and
 * the caption says the floor exists.
 */
export function strokeWidthForWeight(alpha: number): number {
  return Math.max(MIN_STROKE, clamp(alpha, 0, 1) * MAX_STROKE);
}

/** True when a beam is drawn wider than its weight, so the UI can say so. */
export function isAtVisibilityFloor(alpha: number): boolean {
  return clamp(alpha, 0, 1) * MAX_STROKE < MIN_STROKE;
}

/** The point a beam attaches to: the top-centre of a token, container-relative. */
export function anchorOf(token: Box, container: Box): Point {
  return {
    x: token.left - container.left + token.width / 2,
    y: token.top - container.top,
  };
}

/**
 * How high the arc rises above the words.
 *
 * Coreference arcs are the convention for exactly this relationship, so the lift
 * grows with horizontal span the way a hand-drawn arc would, and is clamped so a
 * long span cannot fly off the top of the plate. Vertical distance (the tokens
 * landed on different wrapped lines) contributes too, so the curve still reads
 * as a connection rather than a diagonal slash.
 */
export function beamLift(
  from: Point,
  to: Point,
  options: { min?: number; max?: number; span?: number } = {},
): number {
  const { min = 20, max = 76, span = 0.3 } = options;
  const dx = Math.abs(to.x - from.x);
  const dy = Math.abs(to.y - from.y);
  return clamp(dx * span + dy * 0.45, min, max);
}

/** Extra lift given to each successive head so coincident arcs fan apart. */
export const HEAD_ARC_SEPARATION = 18;

/**
 * Both heads attend from "its" to "Law", so their arcs share endpoints and would
 * be drawn on exactly the same curve — the heavier one simply hiding the lighter.
 * Fanning each successive head a little higher keeps both readable and makes the
 * comparison the figure exists to show actually visible.
 */
export function fanLiftForHead(
  baseLift: number,
  head: number,
  activeHeads: readonly number[],
): number {
  const rank = activeHeads.indexOf(head);
  return baseLift + Math.max(0, rank) * HEAD_ARC_SEPARATION;
}

/**
 * The height both control points share.
 *
 * Measuring from the HIGHER of the two tokens is what makes wrapped sentences
 * work. If each end lifted relative to its own line, a beam between two lines
 * would sweep diagonally straight through the words in between. Sharing one apex
 * height instead makes the beam rise almost vertically out of the source, travel
 * in the clear space above the upper line, and drop into the target — so it
 * crosses text in one narrow column rather than slashing across a whole line.
 */
export function apexHeightFor(from: Point, to: Point, lift: number): number {
  return Math.min(from.y, to.y) - lift;
}

/** A cubic arc from one token to another, cresting at `apexY`. */
export function beamPath(from: Point, to: Point, apexY: number): string {
  return `M ${round(from.x)} ${round(from.y)} C ${round(from.x)} ${round(apexY)}, ${round(to.x)} ${round(apexY)}, ${round(to.x)} ${round(to.y)}`;
}

/**
 * The crest of that arc — where a value label sits.
 * Evaluated at t = 0.5, where a cubic reduces to ⅛·P₀ + ⅜·P₁ + ⅜·P₂ + ⅛·P₃.
 */
export function beamApex(from: Point, to: Point, apexY: number): Point {
  return {
    x: 0.5 * from.x + 0.5 * to.x,
    y: 0.125 * from.y + 0.75 * apexY + 0.125 * to.y,
  };
}

const round = (n: number): number => Math.round(n * 100) / 100;

/** Half-width of a value label, used to keep it inside the plate. */
export const LABEL_HALF_WIDTH = 26;

/**
 * Keep a value label inside the plate.
 *
 * A beam whose crest sits near the left edge would otherwise have its label
 * clipped to something like ")/255", which reads as a different number rather
 * than as a truncation — worse than showing nothing.
 */
export function clampLabelX(x: number, containerWidth: number): number {
  if (containerWidth <= LABEL_HALF_WIDTH * 2) return containerWidth / 2;
  return clamp(x, LABEL_HALF_WIDTH, containerWidth - LABEL_HALF_WIDTH);
}

/** Vertical room the plate must reserve above the sentence for the tallest arc. */
export function requiredHeadroom(lifts: readonly number[]): number {
  if (lifts.length === 0) return 0;
  return Math.max(...lifts) + 18;
}

/**
 * Leading inside the sentence.
 *
 * A wrapped sentence needs a clear channel between lines for beams to travel in.
 * Narrow viewports wrap more, so they need more of it — this is the one place
 * where the figure's density is allowed to change with width.
 */
export function lineGapFor(containerWidth: number): number {
  return containerWidth < 560 ? 44 : 28;
}

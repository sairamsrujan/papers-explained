import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import tailwindConfig from '../tailwind.config';
import {
  GROUND,
  PAPER,
  INK,
  CHALK,
  RULE,
  SIGNAL,
  SIGNAL_ON_PAPER,
  SIGNAL_ON_GROUND,
  SURFACE_PAPER,
  SURFACE_GROUND,
} from '../src/lib/tokens';
import { contrast } from '../src/lib/contrast';

// Vitest runs with the package root as cwd; the jsdom environment does not give
// import.meta.url a file: scheme, so resolve from cwd instead.
const ROOT = process.cwd();
const SRC = join(ROOT, 'src');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walk(full);
    return /\.(ts|tsx)$/.test(full) ? [full] : [];
  });
}

const sourceFiles = walk(SRC).map((file) => ({
  path: relative(ROOT, file),
  text: readFileSync(file, 'utf8'),
}));

describe('the reserved hue', () => {
  /**
   * The brief's hardest constraint: exactly one saturated hue, and it appears
   * only inside visualizations. Prose cannot enforce that — this test does.
   *
   * `components/viz/**` is where visualizations live. `app/styleguide/**` and
   * `lib/tokens.ts` are the token *documentation* and the token *values*, so
   * they are allowed to name the hue without using it as chrome.
   */
  const ALLOWED = [/^src\/components\/viz\//, /^src\/app\/styleguide\//, /^src\/lib\/tokens\.ts$/];

  const SIGNAL_CLASS = /\bsignal-(?:200|300|400|500|700|900)\b/;

  it('never appears in UI chrome', () => {
    const offenders = sourceFiles
      .filter(({ path }) => !ALLOWED.some((re) => re.test(path)))
      .filter(({ text }) => SIGNAL_CLASS.test(text))
      .map(({ path }) => path);

    expect(offenders).toEqual([]);
  });

  it('the detector actually detects', () => {
    // A guardrail that cannot fail is decoration. Prove this one bites.
    expect(SIGNAL_CLASS.test('<div className="bg-signal-500" />')).toBe(true);
    expect(SIGNAL_CLASS.test('<div className="border-signal-300" />')).toBe(true);
    expect(SIGNAL_CLASS.test('<div className="bg-ground-900" />')).toBe(false);
    expect(SIGNAL_CLASS.test('// the signal hue is reserved')).toBe(false);
  });

  it('covers every source file under src/', () => {
    // If the walker silently stopped finding files the guardrail above would
    // pass vacuously.
    expect(sourceFiles.length).toBeGreaterThan(5);
    expect(sourceFiles.some(({ path }) => path === 'src/app/styleguide/page.tsx')).toBe(true);
  });
});

describe('no arbitrary values', () => {
  /**
   * "No arbitrary values in components" — if a value is worth using it is worth
   * naming in the config. Catches Tailwind's `p-[13px]` / `text-[#abc]` syntax.
   */
  const ARBITRARY = /\b(?:[a-z-]+)-\[[^\]]+\]/g;

  it('components use named tokens only', () => {
    const offenders = sourceFiles
      .filter(({ path }) => path.startsWith('src/components/') || path.startsWith('src/app/'))
      .flatMap(({ path, text }) => {
        const hits = text.match(ARBITRARY) ?? [];
        return hits.map((hit) => `${path}: ${hit}`);
      });

    expect(offenders).toEqual([]);
  });

  it('the detector actually detects', () => {
    expect('p-[13px]'.match(ARBITRARY)).not.toBeNull();
    expect('text-[#abcdef]'.match(ARBITRARY)).not.toBeNull();
    expect('max-w-measure'.match(ARBITRARY)).toBeNull();
  });
});

describe('the footnote rule', () => {
  /**
   * Regression: `.footnote-rule` originally applied `w-16` to the element
   * itself, which squeezed every footnote on the site into a 4rem column. The
   * SHORT thing is the rule; the text keeps its measure. The rule is therefore a
   * pseudo-element, and the class itself must not constrain width.
   */
  const css = readFileSync(join(SRC, 'app', 'globals.css'), 'utf8');
  const block = css.slice(css.indexOf('.footnote-rule'));
  const ownRules = block.slice(0, block.indexOf('::before'));

  it('does not constrain the paragraph width', () => {
    expect(ownRules).not.toMatch(/\bw-\d/);
    expect(ownRules).not.toMatch(/\bmax-w-/);
  });

  it('draws the short rule as a pseudo-element', () => {
    expect(block).toContain('.footnote-rule::before');
    expect(block.slice(block.indexOf('::before'))).toMatch(/\bw-16\b/);
  });
});

describe('tokens.ts agrees with tailwind.config.ts', () => {
  // The styleguide measures contrast from tokens.ts while components render from
  // the Tailwind config. If the two drift, the styleguide reports numbers for
  // colours nothing on the site actually uses.
  const configColors = tailwindConfig.theme?.colors as Record<
    string,
    Record<string, string>
  >;

  it.each([
    ['ground', GROUND],
    ['paper', PAPER],
    ['ink', INK],
    ['chalk', CHALK],
    ['rule', RULE],
    ['signal', SIGNAL],
  ])('%s matches', (group, mirror) => {
    expect(configColors[group]).toEqual(mirror);
  });
});

describe('contrast floors', () => {
  it('every signal step approved for paper clears the 3:1 mark floor', () => {
    for (const step of SIGNAL_ON_PAPER) {
      expect(contrast(step, SURFACE_PAPER)).toBeGreaterThanOrEqual(3);
    }
  });

  it('every signal step approved for ground clears the 3:1 mark floor', () => {
    for (const step of SIGNAL_ON_GROUND) {
      expect(contrast(step, SURFACE_GROUND)).toBeGreaterThanOrEqual(3);
    }
  });

  it('text inks clear 4.5:1 on paper', () => {
    for (const step of [INK['900'], INK['700'], INK['500']]) {
      expect(contrast(step, SURFACE_PAPER)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('muted ink clears 3:1 on paper', () => {
    expect(contrast(INK['300'], SURFACE_PAPER)).toBeGreaterThanOrEqual(3);
  });

  it('chalk text clears 4.5:1 on ground', () => {
    for (const step of [CHALK['000'], CHALK['300']]) {
      expect(contrast(step, SURFACE_GROUND)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('the signal anchor clears the mark floor on BOTH surfaces', () => {
    // This is the property that made tab10 C4 the right choice and amber the
    // wrong one: a hue reserved for attention weight has to hold wherever a
    // figure plate is placed.
    expect(contrast(SIGNAL['500'], SURFACE_PAPER)).toBeGreaterThanOrEqual(3);
    expect(contrast(SIGNAL['500'], SURFACE_GROUND)).toBeGreaterThanOrEqual(3);
  });
});

describe('the signal ramp is a legal ordinal ramp', () => {
  // One hue, monotone lightness, visible step gaps — the dataviz requirement for
  // encoding magnitude. Guards against someone "brightening one step a bit".
  const luminance = (hex: string) => contrast(hex, '#000000');

  it('is monotone on paper', () => {
    const ls = SIGNAL_ON_PAPER.map(luminance);
    expect(ls).toEqual([...ls].sort((a, b) => a - b));
  });

  it('is monotone on ground', () => {
    const ls = SIGNAL_ON_GROUND.map(luminance);
    expect(ls).toEqual([...ls].sort((a, b) => a - b));
  });
});

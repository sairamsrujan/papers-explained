import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { FACTS, allFacts, citationOf, PAPERS, type FactId } from '@/data/facts';

const ROOT = process.cwd();

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return walk(full);
    return /\.tsx?$/.test(full) ? [full] : [];
  });
}

const sources = walk(join(ROOT, 'src')).map((file) => ({
  path: relative(ROOT, file),
  text: readFileSync(file, 'utf8'),
}));

describe('the facts registry', () => {
  it('is not empty', () => {
    expect(allFacts().length).toBeGreaterThan(5);
  });

  it('gives every fact a locator — this is the whole point of the registry', () => {
    const missing = allFacts().filter((fact) => !fact.locator || fact.locator.length < 3);
    expect(missing).toEqual([]);
  });

  it('points every fact at a paper that exists', () => {
    for (const fact of allFacts()) {
      expect(PAPERS[fact.paper]).toBeDefined();
    }
  });

  it('gives every fact a human label, not just a number', () => {
    for (const fact of allFacts()) {
      expect(fact.label.length).toBeGreaterThan(3);
    }
  });

  it('builds a citation that names both the paper and the place in it', () => {
    const citation = citationOf(FACTS['transformer.bleu.enfr_table2']);
    expect(citation).toContain('1706.03762v7');
    expect(citation).toContain('Table 2');
  });
});

describe('every <Fact id> in the codebase resolves', () => {
  it('has no dangling ids', () => {
    const used = new Set<string>();
    for (const { text } of sources) {
      for (const match of text.matchAll(/<Fact\s+id="([^"]+)"/g)) {
        used.add(match[1]!);
      }
    }

    expect(used.size).toBeGreaterThan(0);
    const dangling = [...used].filter((id) => !(id in FACTS));
    expect(dangling).toEqual([]);
  });
});

describe('the recorded contradiction', () => {
  // The brief's hardest editorial requirement: flag the paper's internal
  // inconsistency rather than silently picking a number.
  it('keeps both English→French figures, each with its own citation', () => {
    const table2 = FACTS['transformer.bleu.enfr_table2' as FactId];
    const body = FACTS['transformer.bleu.enfr_body' as FactId];

    expect(table2.value).toBe(41.8);
    expect(body.value).toBe(41.0);
    expect(table2.locator).not.toBe(body.locator);
    expect(table2.note).toMatch(/41\.0/);
    expect(body.note).toMatch(/41\.8/);
  });

  it('says out loud on the page that the paper disagrees with itself', () => {
    const page = sources.find((s) =>
      s.path.endsWith('paper/attention-is-all-you-need/page.tsx'),
    );
    expect(page).toBeDefined();
    expect(page!.text).toMatch(/contradicts itself/i);
    // and shows both, not one
    expect(page!.text).toContain('transformer.bleu.enfr_table2');
    expect(page!.text).toContain('transformer.bleu.enfr_body');
  });
});

describe('attention was not invented here', () => {
  it('records Bahdanau et al. as the paper’s own reference [2]', () => {
    const fact = FACTS['transformer.bahdanau_ref'];
    expect(fact.value).toBe('[2]');
    expect(fact.note).toMatch(/removed was recurrence/i);
  });
});

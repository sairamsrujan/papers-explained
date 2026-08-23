import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { MODELS, modelsUsing, MODEL_SOURCES } from '@/data/models';

const PAPERS_DIR = join(process.cwd(), '..', 'Research Papers');
import { TECHNIQUES, getTechnique } from '@/data/techniques';
import { ModelLandscape } from '@/components/viz/ModelLandscape';

describe('the technique registry', () => {
  it('cites a primary paper for every technique', () => {
    for (const t of TECHNIQUES) {
      expect(t.paper.arxivId).toMatch(/^\d{4}\.\d{4,5}$/);
      expect(t.paper.title.length).toBeGreaterThan(4);
    }
  });

  it('explains each one without jargon, with an everyday comparison', () => {
    for (const t of TECHNIQUES) {
      expect(t.plain.length).toBeGreaterThan(40);
      expect(t.analogy.length).toBeGreaterThan(20);
    }
  });

  it('has no duplicate ids', () => {
    const ids = TECHNIQUES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('the model registry', () => {
  it('points every model at techniques that exist', () => {
    const dangling = MODELS.flatMap((m) =>
      m.uses.filter((u) => !getTechnique(u)).map((u) => `${m.id} → ${u}`),
    );
    expect(dangling).toEqual([]);
  });

  it('names a source for every single model', () => {
    // This page is secondary-sourced, so an unsourced row is not acceptable.
    for (const m of MODELS) {
      expect(m.source.length).toBeGreaterThan(4);
    }
  });

  it('marks each model as primary- or secondary-sourced', () => {
    for (const m of MODELS) {
      expect(['primary', 'secondary']).toContain(m.tier);
    }
  });

  it('claims primary sourcing only where the report is actually on disk', () => {
    // The rule that matters, now that papers have been downloaded: every model
    // claiming the stronger tier must point at a real PDF in this repository.
    // Kimi K3 is the exception — it came with the project and has no arXiv id.
    const primary = MODELS.filter((m) => m.tier === 'primary');
    expect(primary.length).toBeGreaterThan(5);

    for (const m of primary) {
      if (m.id === 'kimi-k3') continue;
      expect(m.paperId, `${m.id} claims primary but names no paper`).toBeDefined();
      expect(existsSync(join(PAPERS_DIR, 'downloaded', `${m.paperId}.pdf`))).toBe(true);
    }
  });

  it('never lets a secondary model claim a paper it does not have', () => {
    for (const m of MODELS.filter((x) => x.tier === 'secondary')) {
      expect(m.paperId).toBeUndefined();
    }
  });

  it('uses null rather than a guess when a figure is not stated', () => {
    // Inventing a plausible number is the failure mode this guards against.
    const suspicious = MODELS.filter(
      (m) =>
        (typeof m.totalParams === 'string' && m.totalParams.trim() === '') ||
        (typeof m.activeParams === 'string' && m.activeParams.trim() === ''),
    );
    expect(suspicious).toEqual([]);
  });

  it('records disagreement between sources rather than resolving it', () => {
    // GLM's total parameter count is reported differently by different trackers.
    const glm = MODELS.find((m) => m.id === 'glm-5-2')!;
    expect(glm.disputed).toBeDefined();
    expect(glm.totalParams).toMatch(/–|-/); // a range, not a single invented figure
  });

  it('distinguishes open weight from open source', () => {
    // Only Olmo publishes data and code as well as weights.
    const fullyOpen = MODELS.filter((m) => m.fullyOpen).map((m) => m.family);
    expect(fullyOpen).toEqual(['Olmo']);
  });

  it('exposes its web sources for the provenance page', () => {
    expect(MODEL_SOURCES.length).toBeGreaterThan(0);
    for (const url of MODEL_SOURCES) expect(url).toMatch(/^https:\/\//);
  });
});

describe('modelsUsing', () => {
  it('finds the families that share a technique', () => {
    const moe = modelsUsing('moe');
    expect(moe.length).toBeGreaterThan(4);
    expect(moe.every((m) => m.uses.includes('moe'))).toBe(true);
  });

  it('returns nothing for an unknown technique', () => {
    expect(modelsUsing('does-not-exist')).toEqual([]);
  });
});

describe('the landscape view', () => {
  it('lists every model by default', () => {
    render(<ModelLandscape />);
    for (const m of MODELS) {
      expect(screen.getByText(m.release)).toBeInTheDocument();
    }
  });

  it('filters to the models sharing a technique', async () => {
    const user = userEvent.setup();
    render(<ModelLandscape />);

    const dense = MODELS.filter((m) => !m.uses.includes('moe'));
    expect(dense.length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /^MoE/ }));
    for (const m of modelsUsing('moe')) {
      expect(screen.getByText(m.release)).toBeInTheDocument();
    }
    for (const m of dense) {
      expect(screen.queryByText(m.release)).toBeNull();
    }
  });

  it('explains the technique it is filtering by', async () => {
    const user = userEvent.setup();
    render(<ModelLandscape />);
    await user.click(screen.getByRole('button', { name: /^GQA/ }));
    expect(screen.getByText(getTechnique('gqa')!.plain)).toBeInTheDocument();
  });

  it('shows the sourcing tier on every card', () => {
    render(<ModelLandscape />);
    const primary = MODELS.filter((m) => m.tier === 'primary').length;
    const secondary = MODELS.length - primary;
    expect(screen.getAllByText(/primary source/i).length).toBe(primary);
    expect(screen.getAllByText(/secondary source/i).length).toBe(secondary);
  });

  it('says out loud that the figures are not PDF-decoded', () => {
    render(<ModelLandscape />);
    expect(
      screen.getByText(/community release trackers, which is why each card names its source/i),
    ).toBeInTheDocument();
  });

  it('surfaces the disputed figure instead of hiding it', () => {
    render(<ModelLandscape />);
    expect(screen.getByText(/Sources disagree\./)).toBeInTheDocument();
  });
});

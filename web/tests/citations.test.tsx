import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import {
  NODES,
  EDGES,
  cites,
  citedBy,
  nodeFor,
  mostCited,
  longestThread,
} from '@/data/citations';
import papers from '@/data/generated/papers.json';
import { CitationGraph } from '@/components/viz/CitationGraph';

const PAPERS_DIR = join(process.cwd(), '..', 'Research Papers');

describe('the downloaded papers', () => {
  it('are all really on disk', () => {
    // The whole point of downloading them: a claim can point at a file.
    const missing = papers.papers.filter((p) => !existsSync(join(PAPERS_DIR, p.file)));
    expect(missing.map((p) => p.file)).toEqual([]);
  });

  it('each record a checksum so anyone can verify the same bytes', () => {
    for (const p of papers.papers) {
      expect(p.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(p.pages).toBeGreaterThan(3);
    }
  });

  it('cover both techniques and shipped models', () => {
    const roles = new Set(papers.papers.map((p) => p.role));
    expect(roles).toEqual(new Set(['technique', 'model']));
  });
});

describe('the citation graph', () => {
  it('points every edge at a paper that exists', () => {
    const keys = new Set(NODES.map((n) => n.key));
    const dangling = EDGES.filter((e) => !keys.has(e.from) || !keys.has(e.to));
    expect(dangling).toEqual([]);
  });

  it('never lets a paper cite itself', () => {
    expect(EDGES.filter((e) => e.from === e.to)).toEqual([]);
  });

  it('only ever points backwards in time', () => {
    // Citation runs one way. A forward edge would mean the extractor matched
    // the wrong paper, which is the failure mode worth catching.
    for (const edge of EDGES) {
      const from = nodeFor(edge.from)!;
      const to = nodeFor(edge.to)!;
      expect(to.year).toBeLessThanOrEqual(from.year);
    }
  });

  it('has no duplicate edges', () => {
    const seen = EDGES.map((e) => `${e.from}->${e.to}`);
    expect(new Set(seen).size).toBe(seen.length);
  });
});

describe('what the Transformer actually cites', () => {
  /**
   * These reference numbers are printed in 1706.03762 and were read out of the
   * PDF. They are the evidence behind the site's central editorial claim — that
   * attention was cited, not invented — so they are pinned exactly.
   */
  const refTo = (key: string) => cites('transformer').find((e) => e.to === key)?.refNumber;

  it('cites Bahdanau attention as reference [2]', () => {
    expect(refTo('bahdanau')).toBe('2');
  });

  it('cites layer normalisation as reference [1]', () => {
    expect(refTo('layernorm')).toBe('1');
  });

  it('cites mixture of experts as reference [32]', () => {
    expect(refTo('moe')).toBe('32');
  });

  it('cites Seq2Seq — the other paper on this site — as reference [35]', () => {
    expect(refTo('seq2seq')).toBe('35');
  });

  it('proves attention predates it', () => {
    const bahdanau = nodeFor('bahdanau')!;
    const transformer = nodeFor('transformer')!;
    expect(bahdanau.year).toBeLessThan(transformer.year);
    expect(cites('transformer').some((e) => e.to === 'bahdanau')).toBe(true);
  });
});

describe('the long thread', () => {
  it('runs from a 2014 paper to a 2026 one', () => {
    const thread = longestThread();
    expect(thread).not.toBeNull();
    expect(thread!.span).toBeGreaterThanOrEqual(10);
  });

  it('has Bahdanau cited across more than a decade', () => {
    // Cited by Seq2Seq (2014), the Transformer (2017) and Kimi K3 (2026).
    const citers = citedBy('bahdanau').map((e) => e.from);
    expect(citers).toContain('transformer');
    expect(citers).toContain('kimi-k3');
  });

  it('has a 2026 model report citing a 2014 paper', () => {
    const kimi = cites('kimi-k3');
    expect(kimi.some((e) => e.to === 'bahdanau')).toBe(true);
  });
});

describe('cross-lab citation', () => {
  it('shows labs building on each other’s published work', () => {
    // GLM citing DeepSeek and Qwen is the concrete answer to "how do these
    // models relate" — not an assertion, a reference number.
    const glm = cites('glm45').map((e) => e.to);
    expect(glm).toContain('deepseek-v3');
    expect(glm).toContain('qwen3');
  });

  it('surfaces the most-shared ancestors', () => {
    const top = mostCited(3).map((r) => r.node.key);
    expect(top).toContain('moe');
    expect(top).toContain('gqa');
  });
});

describe('honesty about gaps', () => {
  it('leaves GNN-RAG citing nothing here, because it genuinely does not', () => {
    // Its bibliography is knowledge-graph QA — a different literature. An
    // extractor that invented an edge to make the picture tidier would be worse.
    expect(cites('gnnrag')).toEqual([]);
  });

  it('keeps the reference line for every edge, so a reader can check it', () => {
    for (const edge of EDGES) {
      expect(edge.entry.length).toBeGreaterThan(10);
    }
  });
});

describe('the graph view', () => {
  it('renders one node per paper', () => {
    const { container } = render(<CitationGraph />);
    expect(container.querySelectorAll('svg circle').length).toBeGreaterThanOrEqual(NODES.length);
  });

  it('lets a reader select a paper and see what it cites', async () => {
    const user = userEvent.setup();
    render(<CitationGraph />);
    await user.click(screen.getByRole('button', { name: /Attention Is All You Need/ }));
    expect(screen.getAllByText(/Sequence to Sequence Learning/).length).toBeGreaterThan(0);
  });

  it('shows the printed reference numbers, not just arrows', () => {
    render(<CitationGraph />);
    expect(screen.getByText('[32]')).toBeInTheDocument();
  });

  it('says out loud that it under-reports rather than guessing', () => {
    render(<CitationGraph />);
    expect(screen.getByText(/left out\s+rather than guessed at/i)).toBeInTheDocument();
  });
});

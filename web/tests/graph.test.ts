import { describe, it, expect } from 'vitest';
import {
  edgeOnPath,
  nodeById,
  pathTriples,
  shortestPaths,
  verbalise,
  type KnowledgeGraph,
} from '@/lib/graph';

const G: KnowledgeGraph = {
  nodes: [
    { id: 'a', label: 'Jamaica', x: 0, y: 0, kind: 'question' },
    { id: 'b', label: 'Jamaican people', x: 0.5, y: 0, kind: 'entity' },
    { id: 'c', label: 'English', x: 1, y: 0, kind: 'answer' },
    { id: 'd', label: 'Kingston', x: 0.5, y: 1, kind: 'entity' },
    { id: 'e', label: 'Reggae', x: 0, y: 1, kind: 'entity' },
  ],
  edges: [
    { from: 'a', to: 'b', relation: 'people' },
    { from: 'b', to: 'c', relation: 'language_spoken' },
    { from: 'a', to: 'd', relation: 'capital' },
    { from: 'd', to: 'c', relation: 'language_spoken' },
    { from: 'a', to: 'e', relation: 'music_origin' },
  ],
};

describe('shortestPaths', () => {
  it('finds the hop count the graph actually supports', () => {
    const paths = shortestPaths(G, 'a', 'c');
    expect(paths.every((p) => p.length === 3)).toBe(true);
  });

  it('returns ALL shortest paths, not just the first', () => {
    // Both a→b→c and a→d→c are two hops. Retrieval that silently kept only one
    // would hand the language model half the evidence.
    const paths = shortestPaths(G, 'a', 'c');
    expect(paths).toHaveLength(2);
    expect(paths.map((p) => p.join('-')).sort()).toEqual(['a-b-c', 'a-d-c']);
  });

  it('never returns a longer path when a shorter one exists', () => {
    const paths = shortestPaths(G, 'a', 'b');
    expect(paths).toEqual([['a', 'b']]);
  });

  it('handles the degenerate same-node case', () => {
    expect(shortestPaths(G, 'a', 'a')).toEqual([['a']]);
  });

  it('returns nothing for an unreachable node', () => {
    const disconnected: KnowledgeGraph = {
      nodes: [...G.nodes, { id: 'z', label: 'Orphan', x: 0, y: 0, kind: 'entity' }],
      edges: G.edges,
    };
    expect(shortestPaths(disconnected, 'a', 'z')).toEqual([]);
  });

  it('traverses edges in both directions, as an undirected KG walk', () => {
    expect(shortestPaths(G, 'c', 'a')).toHaveLength(2);
  });
});

describe('verbalise', () => {
  it('produces the paper’s own triple notation', () => {
    const [path] = shortestPaths(G, 'a', 'c');
    expect(verbalise(G, path!)).toBe('Jamaica → people → Jamaican people → language_spoken → English');
  });

  it('is empty for a path with no edges', () => {
    expect(verbalise(G, ['a'])).toBe('');
  });
});

describe('pathTriples', () => {
  it('yields one triple per hop', () => {
    expect(pathTriples(G, ['a', 'b', 'c'])).toEqual([
      { head: 'Jamaica', relation: 'people', tail: 'Jamaican people' },
      { head: 'Jamaican people', relation: 'language_spoken', tail: 'English' },
    ]);
  });
});

describe('edgeOnPath', () => {
  it('matches regardless of edge direction', () => {
    expect(edgeOnPath({ from: 'b', to: 'c', relation: 'x' }, ['a', 'b', 'c'])).toBe(true);
    expect(edgeOnPath({ from: 'c', to: 'b', relation: 'x' }, ['a', 'b', 'c'])).toBe(true);
  });

  it('rejects an edge that is not on the path', () => {
    expect(edgeOnPath({ from: 'a', to: 'e', relation: 'x' }, ['a', 'b', 'c'])).toBe(false);
  });
});

describe('layout determinism', () => {
  it('gives every node authored coordinates rather than a simulated position', () => {
    // A force layout would settle differently on each load, so any prose
    // describing the diagram would drift out of sync with it.
    for (const node of G.nodes) {
      expect(Number.isFinite(node.x)).toBe(true);
      expect(Number.isFinite(node.y)).toBe(true);
      expect(node.x).toBeGreaterThanOrEqual(0);
      expect(node.x).toBeLessThanOrEqual(1);
    }
  });

  it('resolves nodes by id', () => {
    expect(nodeById(G, 'c')?.label).toBe('English');
    expect(nodeById(G, 'nope')).toBeUndefined();
  });
});

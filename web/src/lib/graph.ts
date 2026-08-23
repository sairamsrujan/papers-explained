/**
 * Knowledge-graph primitives.
 *
 * Layout is DETERMINISTIC — authored coordinates on a unit grid, never a force
 * simulation. A force layout would settle differently on every load, so a reader
 * returning to the page would find the diagram rearranged and any description of
 * it ("the node on the left") wrong. It would also animate on arrival, which is
 * motion that carries no information.
 */

export interface GraphNode {
  id: string;
  label: string;
  /** Unit coordinates in [0,1]; scaled to the viewport at render time. */
  x: number;
  y: number;
  kind: 'question' | 'entity' | 'answer';
}

export interface GraphEdge {
  from: string;
  to: string;
  relation: string;
}

export interface KnowledgeGraph {
  nodes: readonly GraphNode[];
  edges: readonly GraphEdge[];
}

export function nodeById(graph: KnowledgeGraph, id: string): GraphNode | undefined {
  return graph.nodes.find((n) => n.id === id);
}

/**
 * Every shortest path between two entities, by breadth-first search.
 *
 * This is the operation at the centre of GNN-RAG: once the GNN has scored answer
 * candidates, the shortest paths connecting the question entity to those
 * candidates are what actually get verbalised and handed to the language model.
 */
export function shortestPaths(
  graph: KnowledgeGraph,
  fromId: string,
  toId: string,
): string[][] {
  if (fromId === toId) return [[fromId]];

  const neighbours = new Map<string, string[]>();
  for (const node of graph.nodes) neighbours.set(node.id, []);
  for (const edge of graph.edges) {
    neighbours.get(edge.from)?.push(edge.to);
    neighbours.get(edge.to)?.push(edge.from);
  }

  let frontier: string[][] = [[fromId]];
  const settled = new Set<string>([fromId]);

  while (frontier.length > 0) {
    const found = frontier.filter((path) => path[path.length - 1] === toId);
    if (found.length > 0) return found;

    const nextFrontier: string[][] = [];
    const reachedThisRound = new Set<string>();

    for (const path of frontier) {
      const tail = path[path.length - 1]!;
      for (const next of neighbours.get(tail) ?? []) {
        if (settled.has(next)) continue;
        reachedThisRound.add(next);
        nextFrontier.push([...path, next]);
      }
    }

    for (const id of reachedThisRound) settled.add(id);
    frontier = nextFrontier;
  }

  return [];
}

/** Turns a path of node ids into the triples along it. */
export function pathTriples(graph: KnowledgeGraph, path: readonly string[]) {
  const triples: { head: string; relation: string; tail: string }[] = [];
  for (let i = 0; i < path.length - 1; i += 1) {
    const a = path[i]!;
    const b = path[i + 1]!;
    const edge = graph.edges.find(
      (e) => (e.from === a && e.to === b) || (e.from === b && e.to === a),
    );
    if (!edge) continue;
    triples.push({
      head: nodeById(graph, a)?.label ?? a,
      relation: edge.relation,
      tail: nodeById(graph, b)?.label ?? b,
    });
  }
  return triples;
}

/**
 * The verbalisation step: a path becomes a line of text the language model reads.
 * The paper's own example is `Jamaica → language_spoken → English`.
 */
export function verbalise(graph: KnowledgeGraph, path: readonly string[]): string {
  const triples = pathTriples(graph, path);
  if (triples.length === 0) return '';
  return [triples[0]!.head, ...triples.flatMap((t) => [t.relation, t.tail])].join(' → ');
}

export function edgeKey(edge: GraphEdge): string {
  return `${edge.from}|${edge.relation}|${edge.to}`;
}

/** True when the edge lies along the given path, in either direction. */
export function edgeOnPath(edge: GraphEdge, path: readonly string[]): boolean {
  for (let i = 0; i < path.length - 1; i += 1) {
    const a = path[i]!;
    const b = path[i + 1]!;
    if ((edge.from === a && edge.to === b) || (edge.from === b && edge.to === a)) return true;
  }
  return false;
}

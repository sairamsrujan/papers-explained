import { transformerFacts } from './transformer';
import { seq2seqFacts } from './seq2seq';
import { gnnragFacts } from './gnnrag';
import { kimiFacts } from './kimi';
import { type Fact, PAPERS, citationOf, formatValue } from './schema';

export { PAPERS, citationOf, formatValue };
export type { Fact };
export type { PaperId } from './schema';

/** Every fact on the site, in one place. `/provenance` is generated from this. */
export const FACTS = {
  ...transformerFacts,
  ...seq2seqFacts,
  ...gnnragFacts,
  ...kimiFacts,
} as const;

export type FactId = keyof typeof FACTS;

export function getFact(id: FactId): Fact {
  return FACTS[id];
}

export function allFacts(): Fact[] {
  return Object.values(FACTS);
}

export function factsForPaper(paper: string): Fact[] {
  return allFacts().filter((fact) => fact.paper === paper);
}

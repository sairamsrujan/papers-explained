import { transformerFacts } from './transformer';
import { seq2seqFacts } from './seq2seq';
import { gnnragFacts } from './gnnrag';
import { kimiFacts } from './kimi';
import { resnetFacts } from './resnet';
import { bertFacts } from './bert';
import { ganFacts } from './gan';
import { ddpmFacts } from './ddpm';
import { agzFacts } from './agz';
import { instructgptFacts } from './instructgpt';
import { clipFacts } from './clip';
import { mambaFacts } from './mamba';
import { word2vecFacts } from './word2vec';
import { moeFacts } from './moe';
import { scalingLawsFacts } from './scaling-laws';
import { profileFoundationsFacts } from './profiles-foundations';
import { profileLanguageFacts } from './profiles-language';
import { profileFrontierFacts, profileModelsFacts } from './profiles-frontier-models';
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
  ...resnetFacts,
  ...bertFacts,
  ...ganFacts,
  ...ddpmFacts,
  ...agzFacts,
  ...instructgptFacts,
  ...clipFacts,
  ...mambaFacts,
  ...word2vecFacts,
  ...moeFacts,
  ...scalingLawsFacts,
  ...profileFoundationsFacts,
  ...profileLanguageFacts,
  ...profileFrontierFacts,
  ...profileModelsFacts,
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

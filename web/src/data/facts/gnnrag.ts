import { defineFacts } from './schema';

/**
 * GNN-RAG (2405.20139v1).
 *
 * Table 3 prints per-benchmark F1 explicitly, so those are the primary facts.
 * Figure 1's headline bars are NOT printed anywhere as numbers — they are the
 * mean of the two benchmarks using the +RA variant, which the caption does not
 * say. That derivation is recorded here and disclosed on the page rather than
 * passed off as a printed result.
 */
export const gnnragFacts = defineFacts({
  'gnnrag.webqsp.multihop.norag': {
    id: 'gnnrag.webqsp.multihop.norag',
    value: 48.4,
    unit: 'F1',
    label: 'WebQSP multi-hop, LLM with no retrieval',
    paper: '2405.20139v1',
    locator: 'Table 3, p.7',
  },
  'gnnrag.webqsp.multihop.rog': {
    id: 'gnnrag.webqsp.multihop.rog',
    value: 63.3,
    unit: 'F1',
    label: 'WebQSP multi-hop, LLM-based retrieval (RoG)',
    paper: '2405.20139v1',
    locator: 'Table 3, p.7',
  },
  'gnnrag.webqsp.multihop.gnnrag': {
    id: 'gnnrag.webqsp.multihop.gnnrag',
    value: 69.8,
    unit: 'F1',
    label: 'WebQSP multi-hop, GNN-RAG',
    paper: '2405.20139v1',
    locator: 'Table 3, p.7',
  },
  'gnnrag.webqsp.multientity.norag': {
    id: 'gnnrag.webqsp.multientity.norag',
    value: 61.5,
    unit: 'F1',
    label: 'WebQSP multi-entity, LLM with no retrieval',
    paper: '2405.20139v1',
    locator: 'Table 3, p.7',
  },
  'gnnrag.webqsp.multientity.gnnrag': {
    id: 'gnnrag.webqsp.multientity.gnnrag',
    value: 82.3,
    unit: 'F1',
    label: 'WebQSP multi-entity, GNN-RAG',
    paper: '2405.20139v1',
    locator: 'Table 3, p.7',
  },
  'gnnrag.cwq.multihop.gnnrag': {
    id: 'gnnrag.cwq.multihop.gnnrag',
    value: 68.2,
    unit: 'F1',
    label: 'CWQ multi-hop, GNN-RAG',
    paper: '2405.20139v1',
    locator: 'Table 3, p.7',
  },
  'gnnrag.webqsp.hit': {
    id: 'gnnrag.webqsp.hit',
    value: 85.7,
    unit: 'Hit',
    label: 'WebQSP, GNN-RAG',
    paper: '2405.20139v1',
    locator: 'Table 2, p.7',
    note: 'Exactly matches RoG at 85.7 Hit; GNN-RAG pulls ahead on H@1 and F1.',
  },
  'gnnrag.webqsp.hit_ra': {
    id: 'gnnrag.webqsp.hit_ra',
    value: 90.7,
    unit: 'Hit',
    label: 'WebQSP, GNN-RAG+RA',
    paper: '2405.20139v1',
    locator: 'Table 2, p.7',
  },
  'gnnrag.cwq.hit_ra': {
    id: 'gnnrag.cwq.hit_ra',
    value: 68.7,
    unit: 'Hit',
    label: 'CWQ, GNN-RAG+RA',
    paper: '2405.20139v1',
    locator: 'Table 2, p.7',
  },
  'gnnrag.tog_gpt4.webqsp': {
    id: 'gnnrag.tog_gpt4.webqsp',
    value: 82.6,
    unit: 'Hit',
    label: 'WebQSP, ToG with GPT-4',
    paper: '2405.20139v1',
    locator: 'Table 2, p.7',
    note: 'GNN-RAG matches or beats this with a 7B tuned LLaMA2.',
  },
  'gnnrag.llm_params': {
    id: 'gnnrag.llm_params',
    value: '7B',
    label: 'Size of the tuned LLaMA2 GNN-RAG uses',
    paper: '2405.20139v1',
    locator: 'Table 2 footnote, p.7',
  },
  'gnnrag.gnn_layers': {
    id: 'gnnrag.gnn_layers',
    value: 3,
    label: 'GNN layers in the deep retriever that handles multi-hop questions',
    paper: '2405.20139v1',
    locator: 'Section 4.3 and Table 1, p.6',
  },
  'gnnrag.tokens_2hop_gnn': {
    id: 'gnnrag.tokens_2hop_gnn',
    value: 357,
    unit: 'tokens',
    label: 'Median input tokens retrieved for 2-hop questions, deep GNN',
    paper: '2405.20139v1',
    locator: 'Table 1, p.6',
  },
  'gnnrag.coverage_2hop_gnn': {
    id: 'gnnrag.coverage_2hop_gnn',
    value: 88.5,
    unit: '%',
    label: 'Answer coverage on 2-hop questions, deep GNN',
    paper: '2405.20139v1',
    locator: 'Table 1, p.6',
  },
  'gnnrag.coverage_2hop_rog': {
    id: 'gnnrag.coverage_2hop_rog',
    value: 82.1,
    unit: '%',
    label: 'Answer coverage on 2-hop questions, LLM-based retrieval (RoG)',
    paper: '2405.20139v1',
    locator: 'Table 1, p.6',
  },
  'gnnrag.coverage_1hop_gnn': {
    id: 'gnnrag.coverage_1hop_gnn',
    value: 82.4,
    unit: '%',
    label: 'Answer coverage on 1-hop questions, deep GNN',
    paper: '2405.20139v1',
    locator: 'Table 1, p.6',
    note: 'Lower than RoG at 87.1 — the paper states this GNN limitation plainly.',
  },
  'gnnrag.coverage_1hop_rog': {
    id: 'gnnrag.coverage_1hop_rog',
    value: 87.1,
    unit: '%',
    label: 'Answer coverage on 1-hop questions, LLM-based retrieval (RoG)',
    paper: '2405.20139v1',
    locator: 'Table 1, p.6',
  },
  'gnnrag.headline_range': {
    id: 'gnnrag.headline_range',
    value: '8.9–15.5',
    unit: 'F1 points',
    label: 'Headline improvement over competing KG-RAG methods',
    paper: '2405.20139v1',
    locator: 'Abstract p.1 and Figure 1, p.2',
    note:
      'Figure 1 prints no table. Its bars are the mean of WebQSP and CWQ using the +RA variant: multi-hop (71.1+69.3)/2 = 70.2 against (63.3+59.3)/2 = 61.3, a gap of 8.9; multi-entity (88.8+65.6)/2 = 77.2 against (65.1+58.3)/2 = 61.7, a gap of 15.5.',
  },
  'gnnrag.webqsp.questions': {
    id: 'gnnrag.webqsp.questions',
    value: '4,737',
    label: 'Questions in WebQSP',
    paper: '2405.20139v1',
    locator: 'Section 5, p.6',
  },
  'gnnrag.cwq.questions': {
    id: 'gnnrag.cwq.questions',
    value: '34,699',
    label: 'Questions in CWQ',
    paper: '2405.20139v1',
    locator: 'Section 5, p.6',
  },
} as const);

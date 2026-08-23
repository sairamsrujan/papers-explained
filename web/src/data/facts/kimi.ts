import { defineFacts } from './schema';

/**
 * Kimi K3 (technical report).
 *
 * Tier 3 by design: this gets a card in the lineage graph, not a narrative page.
 * A 47-page engineering catalogue — 8 top-level sections and 65 headings across
 * architecture, pre-training, post-training, infrastructure, evaluations and case
 * studies — has no single load-bearing insight to build an explainer around, and
 * forcing one would misrepresent it.
 *
 * These facts exist so the card can say something specific rather than vague.
 */
export const kimiFacts = defineFacts({
  'kimi.params.total': {
    id: 'kimi.params.total',
    value: '2.8T',
    label: 'Total parameters',
    paper: 'k3-tech-report',
    locator: 'Abstract, p.1',
  },
  'kimi.params.active': {
    id: 'kimi.params.active',
    value: '104B',
    label: 'Activated parameters per token',
    paper: 'k3-tech-report',
    locator: 'Abstract, p.1',
  },
  'kimi.experts.total': {
    id: 'kimi.experts.total',
    value: 896,
    label: 'Routed experts',
    paper: 'k3-tech-report',
    locator: 'Abstract and Section 1, p.1–2',
  },
  'kimi.experts.active': {
    id: 'kimi.experts.active',
    value: 16,
    label: 'Experts activated per token',
    paper: 'k3-tech-report',
    locator: 'Abstract and Section 1, p.1–2',
  },
  'kimi.context': {
    id: 'kimi.context',
    value: '1M',
    unit: 'tokens',
    label: 'Context window',
    paper: 'k3-tech-report',
    locator: 'Abstract, p.1',
  },
  'kimi.scaling_gain': {
    id: 'kimi.scaling_gain',
    value: '2.5×',
    label: 'Reported improvement in overall scaling efficiency over Kimi K2',
    paper: 'k3-tech-report',
    locator: 'Abstract and Section 1, p.1–2',
  },
  'kimi.sections': {
    id: 'kimi.sections',
    value: 8,
    label: 'Top-level sections in the report',
    paper: 'k3-tech-report',
    locator: 'Contents, pp.2–34',
    note: '65 headings in total, across architecture, pre-training, post-training, infrastructure, evaluations and case studies.',
  },
  'kimi.pages': {
    id: 'kimi.pages',
    value: 47,
    unit: 'pages',
    label: 'Length of the technical report',
    paper: 'k3-tech-report',
    locator: 'whole document',
  },
} as const);

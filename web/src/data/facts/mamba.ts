import { defineFacts } from './schema';

/** Numbers read out of "Mamba" (arXiv:2312.00752). */

export const mambaFacts = defineFacts({
  'mamba.matches.twice': {
    id: 'mamba.matches.twice',
    value: 'matches Transformers 2× its size',
    paper: '2312.00752',
    locator: 'Abstract, p.1',
    label: 'Mamba-3B matches Transformer quality at double the parameters',
    note: 'In both pretraining and downstream evaluation.',
  },
  'mamba.throughput': {
    id: 'mamba.throughput',
    value: '4–5× higher throughput',
    paper: '2312.00752',
    locator: 'p.15, Figure 8 discussion',
    label: 'Inference throughput vs a similar-size Transformer',
    note: 'No KV cache, no quadratic attention — batch size can keep growing.',
  },
  'mamba.scan.speedup': {
    id: 'mamba.scan.speedup',
    value: '20–40× faster than a standard scan in PyTorch',
    paper: '2312.00752',
    locator: 'p.15',
    label: 'Speed of the hardware-aware selective scan kernel',
  },
  'mamba.selection': {
    id: 'mamba.selection',
    value: 'input-dependent B, C, Δ',
    paper: '2312.00752',
    locator: 'Section 3.1–3.2, p.4–6',
    label: 'The selection mechanism that lets the SSM choose what to remember',
  },
});

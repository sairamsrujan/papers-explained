import { GLOSSARY } from '@/data/glossary';
import { MODELS } from '@/data/models';
import { TECHNIQUES } from '@/data/techniques';
import { allFacts } from '@/data/facts';
import { NODES } from '@/data/citations';
import { PROFILES } from '@/data/profiles';

/**
 * A static search index, built at module scope.
 *
 * The site is a static export with no backend, so search has to work entirely in
 * the browser. The index is small enough — a few hundred entries — that a linear
 * scan with sensible scoring beats pulling in a search library and its bundle.
 *
 * No network call, consistent with the rest of the site.
 */

export type ResultKind = 'page' | 'term' | 'model' | 'technique' | 'fact' | 'paper';

export interface SearchEntry {
  kind: ResultKind;
  title: string;
  detail: string;
  href: string;
  /** Extra words that should match but need not be shown. */
  keywords?: string;
}

const PAGES: SearchEntry[] = [
  { kind: 'page', title: 'The Library', detail: 'All 55 papers on disk, drawn as spines in publication order', href: '/library/' },
  { kind: 'page', title: 'ResNet', detail: 'Deep Residual Learning — the shortcut that made depth trainable', href: '/paper/resnet/' },
  { kind: 'page', title: 'BERT', detail: 'Masked language modelling and the fine-tuning recipe', href: '/paper/bert/' },
  { kind: 'page', title: 'GANs', detail: 'Generative Adversarial Networks — the forger and the detective', href: '/paper/gan/' },
  { kind: 'page', title: 'DDPM', detail: 'Diffusion — destroy gently, learn to walk back', href: '/paper/ddpm/' },
  { kind: 'page', title: 'AlphaGo Zero', detail: 'Tabula rasa to superhuman Go in forty days', href: '/paper/alphago-zero/' },
  { kind: 'page', title: 'InstructGPT · RLHF', detail: 'The three-step recipe that made assistants', href: '/paper/instructgpt/' },
  { kind: 'page', title: 'CLIP', detail: 'Zero-shot vision from 400M image–text pairs', href: '/paper/clip/' },
  { kind: 'page', title: 'Mamba', detail: 'Linear-time sequence modeling, the Transformer challenger', href: '/paper/mamba/' },
  { kind: 'page', title: 'Word2Vec', detail: 'king − man + woman ≈ queen — meaning as geometry', href: '/paper/word2vec/' },
  { kind: 'page', title: 'Mixture-of-Experts', detail: 'A learned gate routes each token to two experts among thousands', href: '/paper/moe/' },
  { kind: 'page', title: 'Scaling Laws', detail: 'Loss as arithmetic — power laws in N, D and C', href: '/paper/scaling-laws/' },
  ...PROFILES.map((p) => ({
    kind: 'page' as const,
    title: p.title,
    detail: p.description,
    href: `/paper/${p.slug}/`,
    keywords: `${p.venue} ${p.slug}`,
  })),
  { kind: 'page', title: 'Attention Is All You Need', detail: 'The Transformer, explained from zero', href: '/paper/attention-is-all-you-need/' },
  { kind: 'page', title: 'Sequence to Sequence Learning', detail: 'Two LSTMs and the reversal trick', href: '/paper/sequence-to-sequence/' },
  { kind: 'page', title: 'GNN-RAG', detail: 'Graph retrieval for language models', href: '/paper/gnn-rag/' },
  { kind: 'page', title: 'Attention Beams', detail: 'Figure 4, decoded from the PDF', href: '/viz/attention-beams/' },
  { kind: 'page', title: 'Open-Weight Models', detail: 'What you can download, and what it costs to run', href: '/models/' },
  { kind: 'page', title: 'Who Cites Whom', detail: 'The citation graph, from the reference lists', href: '/citations/' },
  { kind: 'page', title: 'Glossary', detail: 'Every technical word, in plain language', href: '/glossary/' },
  { kind: 'page', title: 'Provenance', detail: 'Every number, with its source', href: '/provenance/' },
  { kind: 'page', title: 'Design Tokens', detail: 'The type, colour and rule system', href: '/styleguide/' },
];

export const INDEX: SearchEntry[] = [
  ...PAGES,
  ...GLOSSARY.map((t) => ({
    kind: 'term' as const,
    title: t.term,
    detail: t.plain,
    href: `/glossary/#${t.id}`,
    keywords: `${t.aka ?? ''} ${t.analogy}`,
  })),
  ...MODELS.map((m) => ({
    kind: 'model' as const,
    title: m.release,
    detail: `${m.lab} · ${m.totalParams ?? 'size not stated'} · ${m.license}`,
    href: '/models/',
    keywords: `${m.family} ${m.lab} ${m.architecture} ${m.uses.join(' ')}`,
  })),
  ...TECHNIQUES.map((t) => ({
    kind: 'technique' as const,
    title: t.name,
    detail: t.plain,
    href: '/models/',
    keywords: `${t.short} ${t.paper.title} ${t.paper.arxivId}`,
  })),
  ...NODES.map((n) => ({
    kind: 'paper' as const,
    title: n.title,
    detail: `${n.year}${n.arxivId ? ` · arXiv:${n.arxivId}` : ''}`,
    href: '/citations/',
    keywords: n.key,
  })),
  ...allFacts().map((f) => ({
    kind: 'fact' as const,
    title: `${f.value}${f.unit ? ` ${f.unit}` : ''}`,
    detail: `${f.label} — ${f.locator}`,
    href: '/provenance/',
    keywords: `${f.paper} ${f.note ?? ''}`,
  })),
];

const norm = (s: string) => s.toLowerCase();

/**
 * Scores a match. Earlier and more exact matches rank higher; a title hit always
 * beats a body hit, so typing "softmax" surfaces the definition rather than
 * every page that happens to mention it.
 */
function score(entry: SearchEntry, query: string): number {
  const q = norm(query);
  const title = norm(entry.title);
  const detail = norm(entry.detail);
  const keywords = norm(entry.keywords ?? '');

  if (title === q) return 1000;
  if (title.startsWith(q)) return 500 - title.length;
  if (title.includes(q)) return 300 - title.indexOf(q);
  if (keywords.includes(q)) return 150;
  if (detail.includes(q)) return 100 - Math.min(detail.indexOf(q), 90);
  return 0;
}

export function search(query: string, limit = 12): SearchEntry[] {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  return INDEX.map((entry) => ({ entry, s: score(entry, trimmed) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((r) => r.entry);
}

export const KIND_LABEL: Record<ResultKind, string> = {
  page: 'page',
  term: 'definition',
  model: 'model',
  technique: 'technique',
  fact: 'cited number',
  paper: 'paper',
};

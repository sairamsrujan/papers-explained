import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { LINEAGE } from '@/components/viz/Lineage';
import { allFacts, PAPERS } from '@/data/facts';
import { PROFILE_SLUGS } from '@/data/profiles';

const ROOT = process.cwd();
const APP = join(ROOT, 'src', 'app');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

/** Every route the app actually defines, as a URL path. */
const routes = walk(APP)
  .filter((f) => f.endsWith(`${'page'}.tsx`) && !f.includes('[slug]'))
  .map((f) => {
    const rel = relative(APP, f).replace(/\/?page\.tsx$/, '');
    return `/${rel}`.replace(/\/$/, '') || '/';
  })
  .sort();

// The dynamic /paper/[slug] route expands into one URL per profiled paper —
// each slug backed by a full profile, so each is a built route, not a stub.
for (const slug of PROFILE_SLUGS) routes.push(`/paper/${slug}`);
routes.sort();

const sources = walk(join(ROOT, 'src'))
  .filter((f) => /\.tsx?$/.test(f))
  .map((f) => ({ path: relative(ROOT, f), text: readFileSync(f, 'utf8') }));

describe('routes', () => {
  it('are exactly the ones that have been built — no stubs, no placeholders', () => {
    expect(routes).toEqual([
      '/',
      '/citations',
      '/glossary',
      '/library',
      '/models',
      '/paper/adam',
      '/paper/alexnet',
      '/paper/alphafold2',
      '/paper/alphago',
      '/paper/alphago-zero',
      '/paper/alphazero',
      '/paper/attention-is-all-you-need',
      '/paper/bahdanau',
      '/paper/batchnorm',
      '/paper/bert',
      '/paper/chain-of-thought',
      '/paper/chinchilla',
      '/paper/clip',
      '/paper/ddpm',
      '/paper/deepseek-r1',
      '/paper/deepseek-v3',
      '/paper/dpo',
      '/paper/dqn',
      '/paper/flash-attention',
      '/paper/gan',
      '/paper/gemini1',
      '/paper/gemma3',
      '/paper/glm45',
      '/paper/gnn-rag',
      '/paper/gpt-oss',
      '/paper/gpt2',
      '/paper/gpt3',
      '/paper/gpt4',
      '/paper/gqa',
      '/paper/grpo',
      '/paper/imagenet',
      '/paper/instructgpt',
      '/paper/layernorm',
      '/paper/llama1',
      '/paper/llama2',
      '/paper/llama3',
      '/paper/lora',
      '/paper/mamba',
      '/paper/mistral7b',
      '/paper/mixtral',
      '/paper/moe',
      '/paper/olmo2',
      '/paper/ppo',
      '/paper/qwen3',
      '/paper/rag',
      '/paper/resnet',
      '/paper/rope',
      '/paper/scaling-laws',
      '/paper/sequence-to-sequence',
      '/paper/t5',
      '/paper/unet',
      '/paper/vae',
      '/paper/vit',
      '/paper/word2vec',
      '/provenance',
      '/styleguide',
      '/viz/attention-beams',
    ]);
  });

  it('uses no § symbol anywhere', () => {
    /**
     * Removed on request, and for a good reason underneath it: the headings it
     * prefixed were numbered 1, 2, 3 in this site's own narrative order while
     * the copy claimed those numbers "match the paper's own". They did not. A
     * structural marker that encodes nothing true is decoration.
     *
     * Real paper sections are now written out — "Section 3.2.2, p.5" — where a
     * reader can actually follow them.
     */
    const offenders = sources.filter(({ text }) => text.includes('§')).map(({ path }) => path);
    expect(offenders).toEqual([]);
  });

  it('gives section headings no invented number', () => {
    const sheet = readFileSync(join(ROOT, 'src', 'components', 'Sheet.tsx'), 'utf8');
    expect(sheet).not.toMatch(/number:\s*string/);
    const callSites = sources.filter(({ text }) => /<Section\s+[^>]*number=/.test(text));
    expect(callSites.map((s) => s.path)).toEqual([]);
  });

  it('contains no TODO or placeholder markers', () => {
    // Case-sensitive on the markers themselves: the glossary legitimately uses
    // the word "placeholder" in prose (defining what happens to a word outside
    // the vocabulary), and a detector that cannot tell a defined term from an
    // unfinished note is a detector that gets switched off.
    const MARKERS = /\b(TODO|FIXME|PLACEHOLDER|XXX)\b|coming soon|lorem ipsum/;
    const offenders = sources.filter(({ text }) => MARKERS.test(text)).map(({ path }) => path);
    expect(offenders).toEqual([]);
  });

  it('links only to routes that exist', () => {
    const internal = new Set<string>();
    for (const { text } of sources) {
      // Both JSX (double-quoted) and data-file (single-quoted) hrefs: the
      // library's per-paper links live in a .ts module, and a scanner that
      // only sees one quote style passes vacuously over the other.
      for (const m of text.matchAll(/href="(\/[^"#?]*)"/g)) internal.add(m[1]!);
      for (const m of text.matchAll(/href='(\/[^'#?]*)'/g)) internal.add(m[1]!);
    }
    const missing = [...internal]
      .map((href) => href.replace(/\/$/, '') || '/')
      .filter((href) => !routes.includes(href));
    expect(missing).toEqual([]);
  });
});

describe('the tiering the brief asked for', () => {
  it('gives Kimi K3 a card and NOT a page', () => {
    // Tier 3: a 47-page engineering catalogue with no single core insight does
    // not get forced into a narrative explainer template.
    expect(routes.some((r) => /kimi|k3/i.test(r))).toBe(false);
    const kimi = LINEAGE.find((n) => n.id === 'kimi');
    expect(kimi).toBeDefined();
    expect(kimi!.href).toBeUndefined();
    expect(kimi!.tier).toBe(3);
  });

  it('shows Bahdanau as cited rather than explained', () => {
    const b = LINEAGE.find((n) => n.id === 'bahdanau');
    expect(b!.href).toBeUndefined();
    expect(b!.tier).toBe('cited');
  });

  it('gives both Tier 1 papers a full page', () => {
    for (const id of ['seq2seq', 'transformer']) {
      const node = LINEAGE.find((n) => n.id === id)!;
      expect(node.tier).toBe(1);
      expect(node.href).toBeDefined();
      expect(routes).toContain(node.href!.replace(/\/$/, ''));
    }
  });

  it('points every lineage href at a real route', () => {
    for (const node of LINEAGE) {
      if (!node.href) continue;
      expect(existsSync(join(APP, node.href.replace(/^\/|\/$/g, ''), 'page.tsx'))).toBe(true);
    }
  });
});

describe('site-wide provenance', () => {
  it('cites all four papers', () => {
    const cited = new Set(allFacts().map((f) => f.paper));
    expect([...cited].sort()).toEqual(Object.keys(PAPERS).sort());
  });

  it('never ships a fact without a locator', () => {
    expect(allFacts().filter((f) => !f.locator?.trim()).length).toBe(0);
  });
});

describe('no client-side model calls', () => {
  it('never calls out to a network endpoint from the client', () => {
    // The brief's hard rule: no LLM calls from the browser, ever, and no keys in
    // client code. The site is a static export with no fetch of any kind.
    const offenders = sources
      .filter(({ text }) => /\bfetch\(|XMLHttpRequest|new WebSocket|api[._-]?key/i.test(text))
      .map(({ path }) => path);
    expect(offenders).toEqual([]);
  });
});

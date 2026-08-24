import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column } from '@/components/Sheet';
import { Fact } from '@/components/Fact';
import { Word2vecFigure } from '@/components/viz/Word2vecFigure';

export const metadata: Metadata = {
  title: 'Word2Vec — Meaning as geometry',
  description:
    'King minus man plus woman lands near queen — how predicting neighbours turned words into vectors, animated from the source PDF.',
};

export default function Word2vecPage() {
  return (
    <Sheet stamp="arXiv:1301.3781 · word representations">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Mikolov, Chen, Corrado &amp; Dean · Google · 2013
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          Words became points, and meaning became a direction.
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          This little paper did one thing: predict a word from its neighbours, cheaply, at scale.
          The surprise was the side effect — the resulting vectors carried structure nobody put
          in, including the most famous equation in NLP:{' '}
          <Fact id="w2v.king.queen" />. Every embedding layer since is this paper&rsquo;s grandchild.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y-heavy border-y-rule-heavy py-6 md:grid-cols-4">
          {[
            { dt: 'The two models', dd: <Fact id="w2v.two.models" /> },
            { dt: 'Training corpus', dd: <Fact id="w2v.corpus" /> },
            { dt: 'Softmax shortcut', dd: <Fact id="w2v.huffman" /> },
            { dt: 'Test design', dd: <Fact id="w2v.question.types" /> },
          ].map((item) => (
            <div key={item.dt}>
              <dt className="font-mono text-2xs uppercase tracking-label text-ink-500">{item.dt}</dt>
              <dd className="mt-1 text-sm text-ink-900">{item.dd}</dd>
            </div>
          ))}
        </dl>
      </Column>

      <section aria-labelledby="wv-walkthrough" className="mt-14">
        <h2 id="wv-walkthrough" className="sr-only">
          The architecture and workflow, chapter by chapter
        </h2>
        <div className="rounded-sm border-hair border-rule-hair bg-paper-100 p-3 md:p-5">
          <Word2vecFigure />
        </div>
      </section>

      <div className="mt-16 max-w-measure">
        <p className="footnote-rule text-xs text-ink-500">
          Sources: vector arithmetic Section 2.1, p.2; hierarchical softmax Section 2.2, p.3; both
          architectures Sections 3.1–3.2, p.4; corpus and training time abstract, p.1; question
          taxonomy Table 1, p.6. The checksummed PDF:{' '}
          <Link
            href="https://arxiv.org/abs/1301.3781"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-rule-hair underline-offset-2"
          >
            arXiv:1301.3781 ↗
          </Link>
          .
        </p>
      </div>
    </Sheet>
  );
}

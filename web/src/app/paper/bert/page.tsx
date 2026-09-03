import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column } from '@/components/Sheet';
import { Fact } from '@/components/Fact';
import { BertFigure } from '@/components/viz/BertFigure';

export const metadata: Metadata = {
  title: 'BERT — Pre-training of Deep Bidirectional Transformers',
  description:
    'Masked language modelling, next-sentence prediction, and the fine-tuning recipe that transferred to eleven NLP tasks — animated from the source PDF.',
};

export default function BertPage() {
  return (
    <Sheet stamp="arXiv:1810.04805 · BERT">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          Devlin, Chang, Lee &amp; Toutanova · Google AI Language · NAACL 2019
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          Read a sentence from both ends at once — and pre-train on nothing but plain text.
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          Before BERT, language models read in one direction, because generating left-to-right made
          training easy. BERT instead learns from a cloze test: cover{' '}
          <Fact id="bert.mlm.rate" /> of the words and make the model guess them with the full
          sentence in view. Add a second, almost embarrassingly simple task — decide whether two
          sentences really follow each other — and the same weights transfer to eleven benchmarks
          by changing only a small output layer.
        </p>
        <p className="mt-4 text-ink-700">
          Scroll through: the two model sizes, the corpus, the masking recipe (the paper&rsquo;s own
          example), the pairing task, the fine-tuning fan-out, and what the ablations proved.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-y-heavy border-y-rule-heavy py-6 md:grid-cols-4">
          {[
            {
              dt: 'GLUE score',
              dd: (
                <>
                  <Fact id="bert.glue.score" /> vs GPT&rsquo;s <Fact id="bert.glue.gpt" />
                </>
              ),
            },
            {
              dt: 'SQuAD v1.1 F1',
              dd: (
                <>
                  <Fact id="bert.squad.f1" /> ensemble
                </>
              ),
            },
            {
              dt: 'Pre-training corpus',
              dd: (
                <>
                  <Fact id="bert.corpus.books" showUnit={false} />M +{' '}
                  <Fact id="bert.corpus.wiki" showUnit={false} />M words
                </>
              ),
            },
            {
              dt: 'Optimisation',
              dd: (
                <>
                  <Fact id="bert.pretrain.steps" />
                </>
              ),
            },
          ].map((item) => (
            <div key={item.dt}>
              <dt className="font-mono text-2xs uppercase tracking-label text-ink-500">{item.dt}</dt>
              <dd className="mt-1 text-sm text-ink-900">{item.dd}</dd>
            </div>
          ))}
        </dl>
      </Column>

      <section aria-labelledby="bt-walkthrough" className="mt-16">
        <h2 id="bt-walkthrough" className="sr-only">
          The architecture and workflow, chapter by chapter
        </h2>
        <div className="rounded-sm border-hair border-rule-hair bg-paper-100 p-3 md:p-5">
          <BertFigure />
        </div>
      </section>

      <div className="mt-16 max-w-measure">
        <p className="footnote-rule text-xs text-ink-500">
          Sources: model sizes p.3 (<Fact id="bert.base.params" showUnit={false} />M Base,{' '}
          <Fact id="bert.large.params" showUnit={false} />M Large); masking recipe Section 3.1,
          p.4; corpus p.5; GLUE results Table 1 and Section 4.1, p.6; SQuAD Table 2, p.7;
          ablations p.8; pre-training schedule Appendix A.1, p.13. The checksummed PDF:{' '}
          <Link
            href="https://arxiv.org/abs/1810.04805"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-rule-hair underline-offset-2"
          >
            arXiv:1810.04805 ↗
          </Link>
          .
        </p>
      </div>
    </Sheet>
  );
}

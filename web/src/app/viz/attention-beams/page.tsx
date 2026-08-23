import type { Metadata } from 'next';
import { Sheet, Column, Section } from '@/components/Sheet';
import { Plate } from '@/components/viz/Plate';
import { AttentionBeams } from '@/components/viz/AttentionBeams';
import { figure4, renderedMass } from '@/data/figure4';

export const metadata: Metadata = {
  title: 'Attention Beams',
  description:
    'The word “its” and the two attention heads that disagree about what it refers to, drawn from Figure 4 of Attention Is All You Need.',
};

export default function AttentionBeamsPage() {
  const head5 = figure4.beamsFromIts.filter((b) => b.head === 5);
  const head6 = figure4.beamsFromIts.filter((b) => b.head === 6);
  const strongest = [...head5].sort((a, b) => b.alpha8 - a.alpha8)[0];

  return (
    <Sheet stamp={figure4.paper.stamp}>
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          {figure4.paper.arxivId} · Figure {figure4.figure.number}
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          What does &ldquo;its&rdquo; refer to?
        </h1>
        <p className="mt-5 text-ink-700">
          When you read the sentence below, you resolved one word without noticing. In{' '}
          <em>but its application should be just</em>, the word{' '}
          <strong className="font-medium text-ink-900">its</strong> has to point back at something.
          You knew instantly that it means <em>the Law&rsquo;s</em> application. Nothing in the word{' '}
          <em>its</em> says so — you used the rest of the sentence.
        </p>
        <p className="mt-4 text-ink-700">
          Linguists call this anaphora. The interesting part is that a translation model, trained
          only to predict words, appears to do the same thing — and you can watch it happen.
        </p>
      </Column>

      <Plate
        label={`Figure ${figure4.figure.number}.`}
        caption={
          <>
            {figure4.figure.attentionType} in layer {figure4.figure.layer} of{' '}
            {figure4.figure.layersTotal}. Arcs rise from <span className="font-mono">its</span> to
            the words it attends to; thickness is weight. Hover or focus{' '}
            <span className="font-mono">its</span> to read the values.
          </>
        }
        source={
          <>
            Decoded from the vector data of Figure {figure4.figure.number},{' '}
            {figure4.paper.arxivId} p.{figure4.figure.page}. Values are the figure&rsquo;s stroke
            opacities, quantised to 8 bits — the paper prints no attention weights.
          </>
        }
      >
        <AttentionBeams data={figure4} />
      </Plate>

      <Section title="Two heads, one word, different answers">
        <Column>
          <p className="text-ink-700">
            The model does not look at a word once. It looks many times in parallel, and each look
            is called a head. Figure {figure4.figure.number} isolates two of them, and they
            disagree.
          </p>
          <p className="mt-4 text-ink-700">
            <strong className="font-medium text-ink-900">Head {head5[0]?.head}</strong> is almost
            entirely decided: <span className="font-mono text-sm">{strongest?.alpha8}/255</span> of
            its visible weight goes to{' '}
            <span className="font-mono text-sm">{strongest?.targetToken}</span> and almost nothing
            anywhere else. The paper notes this itself — the attentions are, in its words, very
            sharp for this word.
          </p>
          <p className="mt-4 text-ink-700">
            <strong className="font-medium text-ink-900">Head 6</strong> does something else
            entirely. It splits, and it leans the other way: more weight on{' '}
            <span className="font-mono text-sm">application</span> than on{' '}
            <span className="font-mono text-sm">Law</span>. One head resolves the pronoun; the other
            tracks the phrase the pronoun sits inside. Neither is wrong, and the model keeps both.
          </p>
        </Column>
      </Section>

      <Section title="Where these numbers come from">
        <Column>
          <p className="text-ink-700">
            This matters more than it sounds. The paper reports no attention weights — not in a
            table, not in the text. Figure {figure4.figure.number} is a picture.
          </p>
          <p className="mt-4 text-ink-700">
            But it is a <em>vector</em> picture. The beams survive in the PDF as real geometry, and
            whoever generated the figure encoded each beam&rsquo;s weight as its stroke opacity,
            quantised to 8 bits. That is why every value here lands on an exact 255th. A script in
            this repository decodes them straight out of the published file, so the numbers are
            reproducible rather than remembered.
          </p>
          <p className="mt-4 text-ink-700">
            Two honest limits come with that. These are the figure&rsquo;s{' '}
            <em>rendering opacities</em>, which are a faithful proxy for the weights the authors
            plotted but are not the same object as a softmax row. And beams too faint to see were
            drawn at zero, so what remains sums to{' '}
            <span className="font-mono text-sm">{renderedMass(figure4, 5).toFixed(3)}</span> for
            head 5 and <span className="font-mono text-sm">{renderedMass(figure4, 6).toFixed(3)}</span>{' '}
            for head 6, not to 1.
          </p>
          <p className="mt-4 text-ink-700">
            One thing does corroborate the decode. Head 5&rsquo;s beam to{' '}
            <span className="font-mono text-sm">Law</span> is drawn twice in the paper — once in the
            upper panel and once in the lower — and both encode the identical value,{' '}
            <span className="font-mono text-sm">{figure4.crossCheck.alpha8}/255</span>. The
            extraction script checks this and refuses to emit data if the two ever disagree.
          </p>
          <p className="footnote-rule text-sm text-ink-500">
            Figure {figure4.figure.number} caption, verbatim: &ldquo;{figure4.figure.caption}&rdquo;
          </p>
        </Column>
      </Section>

      <Section title="What this is not">
        <Column>
          <p className="text-ink-700">
            It is tempting to read this as the model &ldquo;understanding&rdquo; the sentence. The
            paper is careful here and so is this page: it says these heads{' '}
            <em>appear</em> to be involved in anaphora resolution. Head {head6[0]?.head} attending
            to <span className="font-mono text-sm">application</span> is equally consistent with it
            tracking the noun phrase rather than resolving the pronoun.
          </p>
          <p className="mt-4 text-ink-700">
            What you can say without stretching: two heads at the same layer learned visibly
            different jobs, without ever being told to.
          </p>
        </Column>
      </Section>
    </Sheet>
  );
}

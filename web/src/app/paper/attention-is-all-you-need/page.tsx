import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column, Section } from '@/components/Sheet';
import { Plate } from '@/components/viz/Plate';
import { AttentionBeams } from '@/components/viz/AttentionBeams';
import { PathLengthExplorer } from '@/components/viz/PathLengthExplorer';
import { AttentionMechanism } from '@/components/viz/AttentionMechanism';
import { ShapeTracker } from '@/components/viz/ShapeTracker';
import { Architecture } from '@/components/viz/Architecture';
import { Equation } from '@/components/Equation';
import { Fact } from '@/components/Fact';
import { Term } from '@/components/Term';
import { Walkthrough } from '@/components/Walkthrough';
import { Lineage } from '@/components/viz/Lineage';
import { figure4 } from '@/data/figure4';
import { PAPERS } from '@/data/facts';

export const metadata: Metadata = {
  title: 'Attention Is All You Need',
  description:
    'The 2017 paper that removed recurrence from translation models — what it actually changed, and what it did not invent.',
};

const paper = PAPERS['1706.03762v7'];

export default function TransformerPage() {
  return (
    <Sheet stamp={paper.stamp}>
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          {paper.arxivId} · {paper.year}
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">{paper.title}</h1>
        <p className="mt-5 text-lg text-ink-700">
          The most-cited machine learning paper of the last decade is usually described as the one
          that invented <Term id="attention">attention</Term>. It did not. Attention already
          existed — this paper cites it as reference <Fact id="transformer.bahdanau_ref" />. What
          this paper did was take everything else away.
        </p>
        <p className="mt-4 text-sm text-ink-500">
          Words with a dotted underline, like the one above, open a plain-language definition when
          you tap them. Nothing here assumes you have read a paper before.
        </p>
      </Column>

      <Section title="What was there before">
        <Column>
          <p className="text-ink-700">
            Until 2017, a translation model read a sentence the way you read a ticker tape: one word
            at a time, left to right, carrying a running summary forward. Word 50 could not be
            processed until words 1 through 49 had been. That is what &ldquo;recurrent&rdquo; means,
            and it has one unavoidable consequence — the work cannot be split across machines,
            because each step needs the answer from the step before it.
          </p>
          <p className="mt-4 text-ink-700">
            Attention had already been bolted onto these models to help them reach back to distant
            words. It worked. But it sat on top of the tape-reading machinery, not instead of it.
          </p>
        </Column>
      </Section>

      <Section title="The move">
        <Column>
          <p className="text-ink-700">
            The paper&rsquo;s actual argument is a table — Table 1 — and it is about three
            quantities. How much work a layer does. How many of those steps must happen in
            sequence. And how far a signal has to travel to connect two positions in a sentence.
          </p>
          <p className="mt-4 text-ink-700">
            On the last two, the difference is not incremental. A recurrent layer needs{' '}
            <span className="font-mono text-sm">O(n)</span> sequential steps and has a maximum path
            length of <span className="font-mono text-sm">O(n)</span>. Self-attention needs{' '}
            <span className="font-mono text-sm">O(1)</span> of each. Not fewer steps —{' '}
            <em>a constant number</em>, no matter how long the sentence is. Every word can see every
            other word in one hop.
          </p>
        </Column>
      </Section>

      <Plate
        label="Table 1."
        caption={
          <>
            Per-layer complexity, sequential operations and maximum path length. Drag the sequence
            length to see where each layer type wins. Self-attention is emphasised; the others are
            drawn in neutral ink.
          </>
        }
        source={
          <>
            Complexity columns verbatim from Table 1, {paper.arxivId} p.6. The evaluated column
            applies those formulas at the chosen n.
          </>
        }
      >
        <PathLengthExplorer />
      </Plate>

      <Section title="How attention works, in one line">
        <Column>
          <p className="text-ink-700">
            Every word produces three vectors: a <strong className="font-medium">query</strong> (what
            am I looking for), a <strong className="font-medium">key</strong> (what do I offer), and
            a <strong className="font-medium">value</strong> (what I actually contribute). Compare
            every query against every key, turn the scores into proportions that sum to one, and mix
            the values in those proportions. That is the whole mechanism.
          </p>
        </Column>

        <div className="max-w-measure">
          <Equation
            tex="\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\!\left(\frac{QK^{T}}{\sqrt{d_k}}\right)V"
            number="1"
            label="Attention of Q, K and V equals softmax of Q times K transpose divided by the square root of d k, times V"
          />
        </div>

        <Column>
          <p className="text-ink-700">
            Written out it looks like notation. Run it on four words and it is arithmetic you can
            check by hand:
          </p>
        </Column>
      </Section>

      <Plate
        label="Equation (1), step by step."
        caption={
          <>
            Pick a word to attend from, then walk the four operations. Every number is computed
            live — compare, scale, normalise, mix.
          </>
        }
        source={
          <>
            The mechanism is equation (1), {paper.arxivId} p.4, and the √d_k rationale is its
            footnote 4. The vectors are illustrative, sized for reading at{' '}
            <span className="font-mono">d_k = 4</span> where the paper uses 64.
          </>
        }
      >
        <AttentionMechanism />
      </Plate>

      <Section title="Why divide by √d_k">
        <Column>
          <p className="text-ink-700">
            The one part that looks arbitrary is the{' '}
            <span className="font-mono text-sm">√d_k</span>. The paper explains it in a footnote: if
            the components of two vectors are independent with mean 0 and variance 1, their dot
            product has variance <span className="font-mono text-sm">d_k</span>. So the larger the
            key dimension, the larger the scores get, and the harder softmax pushes toward a single
            winner — into a region where it has, in the paper&rsquo;s words, extremely small
            gradients. Dividing by <span className="font-mono text-sm">√d_k</span> undoes that
            growth.
          </p>
        </Column>

        <div className="mt-6 max-w-measure overflow-x-auto">
          <table className="booktabs">
            <caption className="sr-only">Base model dimensions</caption>
            <thead>
              <tr>
                <th scope="col">Quantity</th>
                <th scope="col">Symbol</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Model dimension</td>
                <td className="font-mono text-xs">d_model</td>
                <td className="num"><Fact id="transformer.d_model" /></td>
              </tr>
              <tr>
                <td>Attention heads</td>
                <td className="font-mono text-xs">h</td>
                <td className="num"><Fact id="transformer.heads" /></td>
              </tr>
              <tr>
                <td>Key / value dimension</td>
                <td className="font-mono text-xs">d_k = d_v</td>
                <td className="num"><Fact id="transformer.d_k" /></td>
              </tr>
              <tr>
                <td>Feed-forward inner</td>
                <td className="font-mono text-xs">d_ff</td>
                <td className="num"><Fact id="transformer.d_ff" /></td>
              </tr>
              <tr>
                <td>Layers</td>
                <td className="font-mono text-xs">N</td>
                <td className="num"><Fact id="transformer.layers" /></td>
              </tr>
            </tbody>
          </table>
        </div>

        <Column>
          <p className="mt-6 text-ink-700">
            Those numbers fit together: <span className="font-mono text-sm">d_k = d_model / h</span>
            , so <span className="font-mono text-sm">512 / 8 = 64</span>. Eight heads each working
            in 64 dimensions cost about the same as one head working in 512 — which is why the model
            can afford to look eight times at once.
          </p>
        </Column>
      </Section>

      <Section title="Eight looks, not one">
        <Column>
          <p className="text-ink-700">
            The model does not run that computation once per word. It runs it{' '}
            <Fact id="transformer.heads" /> times in parallel, on{' '}
            <Fact id="transformer.heads" /> different slices of the same vector. Watching the shape
            change is the clearest way to see what &ldquo;eight heads&rdquo; actually means.
          </p>
        </Column>
      </Section>

      <Plate
        label="Multi-head attention, by shape."
        caption={
          <>
            What happens to <span className="font-mono">512</span> numbers per word when they are
            cut into <span className="font-mono">8</span> heads of <span className="font-mono">64</span>,
            attended separately, and stitched back.
          </>
        }
        source={<>Dimensions from Section 3.2.2, {paper.arxivId} p.5.</>}
      >
        <ShapeTracker />
      </Plate>

      <Column>
        <p className="text-ink-700">
          Splitting this way is not just a speed trick. The heads learn different jobs, and you can
          see it happen. Below is Figure 4 of the paper: the same word, read by two of those heads,
          which disagree about what it refers to.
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
            Decoded from the vector data of Figure {figure4.figure.number}, {paper.arxivId} p.
            {figure4.figure.page}. These are the figure&rsquo;s stroke opacities, quantised to 8
            bits — the paper prints no attention weights.{' '}
            <Link
              href="/viz/attention-beams/"
              className="underline decoration-rule-heavy underline-offset-2 hover:text-ink-900"
            >
              How this was extracted
            </Link>
            .
          </>
        }
      >
        <AttentionBeams data={figure4} />
      </Plate>

      <Section title="What it cost, and what it bought">
        <Column>
          <p className="text-ink-700">
            The base model trained for <Fact id="transformer.steps.base" /> steps in about{' '}
            <Fact id="transformer.hours.base" /> on <Fact id="transformer.gpus" /> P100 GPUs. The
            big model took <Fact id="transformer.steps.big" /> steps and{' '}
            <Fact id="transformer.days.big" />. For 2017 that was cheap — a fraction of what the
            models it beat had cost.
          </p>
          <p className="mt-4 text-ink-700">
            On English→German it reached <Fact id="transformer.bleu.ende" />, more than two points
            above the previous best, ensembles included.
          </p>
        </Column>

        <div className="mt-8 max-w-measure border-hair border-rule-heavy bg-paper-100 p-5">
          <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
            The paper contradicts itself here
          </p>
          <p className="mt-3 text-ink-700">
            On English→French, the abstract and Table 2 both report{' '}
            <Fact id="transformer.bleu.enfr_table2" />. The body text in Section 6.1 reports{' '}
            <Fact id="transformer.bleu.enfr_body" /> for the same model. Both numbers are in the
            published PDF. This page shows both rather than picking one, because there is no basis
            in the paper for preferring either.
          </p>
          <p className="footnote-rule text-xs text-ink-500">
            Abstract p.1 and Table 2 p.8 give 41.8. Section 6.1 p.8 gives 41.0.
          </p>
        </div>
      </Section>

      <Section title="What is actually inside the machine">
        <Column>
          <p className="text-ink-700">
            Everything above describes pieces. This is how they are assembled. The model has two
            halves: an <Term id="encoder">encoder</Term> that reads the source sentence, and a{' '}
            <Term id="decoder">decoder</Term> that writes the translation. Each half is the same
            small stack of blocks repeated <Fact id="transformer.layers" /> times.
          </p>
        </Column>
      </Section>

      <Plate
        label="Figure 1."
        caption={
          <>
            The full architecture. Tap any block to read what it does and why it is there. Data
            flows upward: words in at the bottom, one new word out at the top.
          </>
        }
        source={
          <>
            Blocks and arrangement from Figure 1, {paper.arxivId} p.3. Residual connections and
            layer normalisation wrap every sub-block (Section 3.1) and are omitted here for legibility.
          </>
        }
      >
        <Architecture />
      </Plate>

      <Section title="The whole thing, step by step">
        <Column>
          <p className="text-ink-700">
            Start with an English sentence and follow it all the way to one French word. Every step
            below is something described above.
          </p>
        </Column>

        <Walkthrough
          steps={[
            {
              title: 'The sentence is cut into tokens',
              body: (
                <>
                  <em>The Law will never be perfect</em> becomes a list of{' '}
                  <Term id="token">tokens</Term>. Punctuation counts separately, so the example
                  sentence on this page is 27 tokens: 21 words, 4 punctuation marks, and 2 special
                  markers the model uses to know where the sentence ends.
                </>
              ),
            },
            {
              title: 'Each token becomes 512 numbers',
              body: (
                <>
                  A lookup table turns every token into an <Term id="embedding">embedding</Term> —
                  a <Term id="vector">vector</Term> of <Fact id="transformer.d_model" /> numbers.
                  Similar words start out with similar vectors.
                </>
              ),
            },
            {
              title: 'Position is added in',
              body: (
                <>
                  A <Term id="positional-encoding">positional encoding</Term> is added to each
                  vector. Attention sees all words simultaneously, so without this the model would
                  have no idea which word came first.
                </>
              ),
            },
            {
              title: 'Every word looks at every other word',
              body: (
                <>
                  <Term id="self-attention">Self-attention</Term> runs: each word forms a{' '}
                  <Term id="qkv">query, key and value</Term>, queries are compared against keys with
                  a <Term id="dot-product">dot product</Term>, the scores are divided by{' '}
                  <span className="font-mono text-sm">√d_k</span> and passed through{' '}
                  <Term id="softmax">softmax</Term>, and each word takes a weighted mixture of the
                  values. This happens in <Fact id="transformer.heads" /> heads at once.
                </>
              ),
            },
            {
              title: 'Each position thinks on its own',
              body: (
                <>
                  A <Term id="feed-forward">feed-forward network</Term> expands each position to{' '}
                  <Fact id="transformer.d_ff" /> numbers and back down to{' '}
                  <Fact id="transformer.d_model" />. Attention gathered the context; this decides
                  what to do with it.
                </>
              ),
            },
            {
              title: 'Repeat six times',
              body: (
                <>
                  Steps 4 and 5 are one layer, and the encoder stacks{' '}
                  <Fact id="transformer.layers" /> of them. Later layers work on the output of
                  earlier ones — which is why the anaphora behaviour shows up at layer 5, not layer
                  1.
                </>
              ),
            },
            {
              title: 'The decoder starts writing',
              body: (
                <>
                  The decoder runs its own masked self-attention over what it has written so far —
                  masked so it cannot see the word it is about to predict — then attends to the
                  encoder&rsquo;s output. That second step is the bridge between the two languages.
                </>
              ),
            },
            {
              title: 'One word comes out',
              body: (
                <>
                  A final projection scores every word in the vocabulary, softmax turns those scores
                  into probabilities, and one word is chosen. Then the whole decoder half runs
                  again for the next word, and again, until it emits an end-of-sentence marker.
                </>
              ),
            },
          ]}
        />
      </Section>

      <Section title="Where it came from, where it led">
        <Column>
          <p className="text-ink-700">
            The dependency this whole page argues for, drawn once: sequence-to-sequence translation
            and Bahdanau attention feed in from 2014; retrieval-augmented generation and the
            open-weight giants carry it forward. Cards without links are deliberate — a paper gets
            a page only when this site can explain it, not merely name it.
          </p>
        </Column>
        <div className="mt-6">
          <Lineage />
        </div>
      </Section>

      <Section title="What to take from it">
        <Column>
          <p className="text-ink-700">
            The lasting contribution is not the attention formula. It is the demonstration that you
            could delete <Term id="recurrence">recurrence</Term> entirely and lose nothing — that a
            model built only from attention and feed-forward layers could match and beat the
            sequential machinery everyone had assumed was necessary.
          </p>
          <p className="mt-4 text-ink-700">
            That mattered less for translation quality than for what it made possible. A model with{' '}
            <span className="font-mono text-sm">O(1)</span> sequential steps can be scaled across
            thousands of chips at once. Nearly every large language model since is a descendant of
            this decision.
          </p>
        </Column>
      </Section>
    </Sheet>
  );
}

import type { Metadata } from 'next';
import { Sheet, Column, Section } from '@/components/Sheet';
import { Plate } from '@/components/viz/Plate';
import { LongSentenceChart } from '@/components/viz/LongSentenceChart';
import { ReversalTrick } from '@/components/viz/ReversalTrick';
import { SentenceVector } from '@/components/viz/SentenceVector';
import { Seq2SeqFlow } from '@/components/viz/Seq2SeqFlow';
import { Fact } from '@/components/Fact';
import { Term } from '@/components/Term';
import { Walkthrough } from '@/components/Walkthrough';
import { figure3 } from '@/data/figure3';
import { PAPERS } from '@/data/facts';

export const metadata: Metadata = {
  title: 'Sequence to Sequence Learning',
  description:
    'The 2014 paper that translated with two LSTMs — and the one-line trick its authors could not fully explain.',
};

const paper = PAPERS['1409.3215v3'];

export default function Seq2SeqPage() {
  return (
    <Sheet stamp={paper.stamp}>
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          {paper.arxivId} · {paper.year}
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">{paper.title}</h1>
        <p className="mt-5 text-lg text-ink-700">
          This paper&rsquo;s headline result is that two stacked <Term id="lstm">LSTMs</Term> could
          translate. Its most interesting result is a one-line change to the training data that the
          authors admit they could not fully explain — and which bought them almost five{' '}
          <Term id="bleu">BLEU</Term> points.
        </p>
        <p className="mt-4 text-sm text-ink-500">
          Words with a dotted underline, like the ones above, open a plain-language definition
          when you tap them. Nothing here assumes you have read a paper before.
        </p>
      </Column>

      <Section title="The whole sentence, in 8000 numbers">
        <Column>
          <p className="text-ink-700">
            The setup is two networks. The first reads an English sentence, one word at a time, and
            when it reaches the end its internal state is taken as a summary of everything it read.
            The second network starts from that summary and writes French.
          </p>
          <p className="mt-4 text-ink-700">
            That summary is not a sentence, or a tree, or a set of rules. It is{' '}
            <Fact id="seq2seq.sentence_vector" /> floating-point numbers —{' '}
            <Fact id="seq2seq.layers" /> layers of <Fact id="seq2seq.cells" /> cells, each holding a
            cell state and a hidden state. Whatever the model knows about a sentence has to fit
            there, whether the sentence is four words or seventy-nine.
          </p>
        </Column>

      </Section>

      <Plate
        label="Figure 1."
        caption={
          <>
            The whole architecture. The source is read in reverse, squeezed into one fixed-size
            vector, and the translation is written from that vector alone.
          </>
        }
        source={
          <>
            Structure and the a b c → α β γ example from Figure 1 and Section 2, {paper.arxivId}
            {' '}p.2–3.
          </>
        }
      >
        <Seq2SeqFlow />
      </Plate>

      <Plate
        label="8000 numbers."
        caption={
          <>
            Every number the model has to describe a sentence with, drawn at actual count. Switch
            the sentence length — the grid does not change.
          </>
        }
        source={
          <>
            {' '}
            4 layers × 1000 cells × 2 states per cell, from Section 3.4 of {paper.arxivId} p.5. Cell
            shading is decorative; the paper publishes no activation values.
          </>
        }
      >
        <SentenceVector />
      </Plate>

      <Section title="The configuration">
        <div className="max-w-measure overflow-x-auto">
          <table className="booktabs">
            <caption className="sr-only">Model configuration</caption>
            <thead>
              <tr>
                <th scope="col">Quantity</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>LSTM layers</td><td className="num"><Fact id="seq2seq.layers" /></td></tr>
              <tr><td>Cells per layer</td><td className="num"><Fact id="seq2seq.cells" /></td></tr>
              <tr><td>Word embedding dimensions</td><td className="num"><Fact id="seq2seq.embedding" /></td></tr>
              <tr><td>Numbers per sentence</td><td className="num"><Fact id="seq2seq.sentence_vector" /></td></tr>
              <tr><td>Total parameters</td><td className="num"><Fact id="seq2seq.params" /></td></tr>
              <tr><td>Source vocabulary</td><td className="num"><Fact id="seq2seq.vocab.source" /></td></tr>
              <tr><td>Target vocabulary</td><td className="num"><Fact id="seq2seq.vocab.target" /></td></tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="The trick">
        <Column>
          <p className="text-ink-700">
            Here is the change. Instead of training on <span className="font-mono text-sm">a b c</span>{' '}
            → <span className="font-mono text-sm">α β γ</span>, train on{' '}
            <span className="font-mono text-sm">c b a</span> →{' '}
            <span className="font-mono text-sm">α β γ</span>. Reverse the source sentence. Leave the
            target alone.
          </p>
          <p className="mt-4 text-ink-700">
            That is the entire modification. It is not a change to the architecture, the loss, or
            the optimiser — it is a change to the order of the input words. The paper calls it{' '}
            &ldquo;one of the key technical contributions of this work&rdquo;.
          </p>
        </Column>
      </Section>

      <Plate
        label="Why reversing helps."
        caption={
          <>
            Distance from each source word to the target word it corresponds to. Toggle the reversal
            and watch the <em>minimum</em> collapse while the <em>average</em> stays exactly where it
            was.
          </>
        }
        source={
          <>
            The mechanism is the paper&rsquo;s own, from Section 2 and Section 3.3, {paper.arxivId} p.3–4. The
            five-word example is illustrative; the paper gives{' '}
            <span className="font-mono">a b c</span> → <span className="font-mono">α β γ</span>.
          </>
        }
      >
        <ReversalTrick />
      </Plate>

      <Section title="What it bought">
        <Column>
          <p className="text-ink-700">
            Test perplexity dropped from <Fact id="seq2seq.ppl.forward" /> to{' '}
            <Fact id="seq2seq.ppl.reversed" />. BLEU rose from{' '}
            <Fact id="seq2seq.bleu.forward" /> to <Fact id="seq2seq.bleu.reversed" />. For a change
            that costs one line of preprocessing, that is an enormous return.
          </p>
          <p className="mt-4 text-ink-700">
            The paper&rsquo;s explanation is about distance. Normally, when you glue a source
            sentence to its translation, every source word is far from the word it produces —
            the &ldquo;minimal time lag&rdquo; is large. Reversing the source does not change the{' '}
            <em>average</em> distance at all. What it changes is the <em>minimum</em>: the first few
            source words end up right next to the first few target words, so gradients have a short
            path to travel early in training.
          </p>
          <div className="mt-6 border-hair border-rule-heavy bg-paper-100 p-5">
            <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
              The authors are explicit about not knowing
            </p>
            <p className="mt-3 text-ink-700">
              &ldquo;While we do not have a complete explanation to this phenomenon, we believe that
              it is caused by the introduction of many short term dependencies to the dataset.&rdquo;
            </p>
            <p className="footnote-rule text-xs text-ink-500">Section 3.3, {paper.arxivId} p.4.</p>
          </div>
        </Column>
      </Section>

      <Section title="The long-sentence question">
        <Column>
          <p className="text-ink-700">
            There is a story people tell about this architecture: that squeezing a whole sentence
            into one fixed-size vector must break down as sentences get longer. It is a reasonable
            guess. It is also not what this paper found, and the authors were surprised too —
            &ldquo;We were surprised to discover that the LSTM did well on long sentences.&rdquo;
          </p>
        </Column>
      </Section>

      <Plate
        label={`Figure ${figure3.figure.number}.`}
        caption={
          <>
            BLEU against sentence length. The LSTM stays above the phrase-based baseline at every
            length, climbs to its best at the 35-word bucket, and gives back only a little at the
            longest. No collapse.
          </>
        }
        source={
          <>
            Redrawn from the vector data of Figure {figure3.figure.number} ({figure3.figure.panel}{' '}
            panel), {paper.arxivId} p.{figure3.figure.page}. Positions are normalised against the
            plot area rather than converted to BLEU — see the data table for why.
          </>
        }
      >
        <LongSentenceChart data={figure3} />
      </Plate>

      <Column>
        <p className="text-ink-700">
          The caption states it plainly: there is no degradation below{' '}
          <Fact id="seq2seq.no_degradation_under" />, and only minor degradation on the longest
          sentences. An explainer that animates this model collapsing under long inputs would be
          contradicting the paper it claims to explain.
        </p>
      </Column>

      <Section title="What it did not do">
        <Column>
          <p className="text-ink-700">
            The best direct translation result was <Fact id="seq2seq.bleu.ensemble" />, from an
            ensemble of five reversed LSTMs with a beam of 12. That beat the phrase-based baseline
            at <Fact id="seq2seq.bleu.smt_baseline" />, and it was the first time a pure neural
            system had done so on a task this size.
          </p>
          <p className="mt-4 text-ink-700">
            It did not beat the state of the art. The best WMT&rsquo;14 system scored{' '}
            <Fact id="seq2seq.bleu.best_wmt14" />. Using the LSTM to rescore that baseline&rsquo;s
            1000-best list reached <Fact id="seq2seq.bleu.rescoring" /> — close, but still short.
            The paper says so itself: the decoded translations &ldquo;do not outperform the best
            WMT&rsquo;14 system&rdquo;.
          </p>
        </Column>

        <div className="mt-6 max-w-measure overflow-x-auto">
          <table className="booktabs">
            <caption className="sr-only">
              WMT&rsquo;14 English to French results, from Tables 1 and 2
            </caption>
            <thead>
              <tr>
                <th scope="col">System</th>
                <th scope="col">BLEU</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Single forward LSTM, beam 12</td>
                <td className="num"><Fact id="seq2seq.bleu.forward_table1" showUnit={false} /></td>
              </tr>
              <tr>
                <td>Single reversed LSTM, beam 12</td>
                <td className="num"><Fact id="seq2seq.bleu.reversed_table1" showUnit={false} /></td>
              </tr>
              <tr>
                <td>Phrase-based SMT baseline</td>
                <td className="num"><Fact id="seq2seq.bleu.smt_baseline" showUnit={false} /></td>
              </tr>
              <tr>
                <td>Ensemble of 5 reversed LSTMs, beam 12</td>
                <td className="num"><Fact id="seq2seq.bleu.ensemble" showUnit={false} /></td>
              </tr>
              <tr>
                <td>Rescoring the baseline&rsquo;s 1000-best</td>
                <td className="num"><Fact id="seq2seq.bleu.rescoring" showUnit={false} /></td>
              </tr>
              <tr>
                <td>Best WMT&rsquo;14 system</td>
                <td className="num"><Fact id="seq2seq.bleu.best_wmt14" showUnit={false} /></td>
              </tr>
            </tbody>
          </table>
          <p className="footnote-rule text-xs text-ink-500">
            Section 3.3 reports the reversal effect as {' '}
            <Fact id="seq2seq.bleu.forward" showUnit={false} /> →{' '}
            <Fact id="seq2seq.bleu.reversed" showUnit={false} />, while Table 1 lists the same two
            systems at <Fact id="seq2seq.bleu.forward_table1" showUnit={false} /> and{' '}
            <Fact id="seq2seq.bleu.reversed_table1" showUnit={false} />. Both are in the paper; this
            page shows both rather than choosing.
          </p>
        </div>
      </Section>

      <Section title="The whole thing, step by step">
        <Column>
          <p className="text-ink-700">
            One English sentence, from input to French output.
          </p>
        </Column>

        <Walkthrough
          steps={[
            {
              title: 'The source sentence is reversed',
              body: (
                <>
                  Before training even starts, the English words are put in backwards.{' '}
                  <span className="font-mono text-sm">a b c</span> becomes{' '}
                  <span className="font-mono text-sm">c b a</span>. The French target is left
                  alone. This one line is worth almost five BLEU points.
                </>
              ),
            },
            {
              title: 'The encoder reads it one word at a time',
              body: (
                <>
                  A 4-layer <Term id="lstm">LSTM</Term> takes one word per step, updating its{' '}
                  <Term id="hidden-state">hidden state</Term> as it goes. It produces no output
                  words at all — it is only reading.
                </>
              ),
            },
            {
              title: 'The whole sentence becomes 8000 numbers',
              body: (
                <>
                  When the last word is read, the encoder&rsquo;s internal state <em>is</em> the
                  sentence: <Fact id="seq2seq.sentence_vector" /> numbers, the same count whether
                  the sentence was four words or seventy-nine.
                </>
              ),
            },
            {
              title: 'A second LSTM starts from that state',
              body: (
                <>
                  The <Term id="decoder">decoder</Term> is a separate network with its own
                  parameters. Its starting memory is the encoder&rsquo;s final state, and it has
                  nothing else to go on.
                </>
              ),
            },
            {
              title: 'It writes one French word at a time',
              body: (
                <>
                  Each step produces a probability for every word in the{' '}
                  <Term id="vocabulary">vocabulary</Term> — 80,000 of them — and the chosen word is
                  fed back in as the next input.
                </>
              ),
            },
            {
              title: 'Beam search keeps its options open',
              body: (
                <>
                  Rather than committing to the single best word each step,{' '}
                  <Term id="beam-search">beam search</Term> carries the best 12 partial sentences
                  forward and picks the best complete one at the end.
                </>
              ),
            },
            {
              title: 'Five models vote',
              body: (
                <>
                  The headline <Fact id="seq2seq.bleu.ensemble" /> came from an{' '}
                  <Term id="ensemble">ensemble</Term> of five separately trained models — better
                  than any one of them, at five times the cost.
                </>
              ),
            },
          ]}
        />
      </Section>

      <Section title="What to take from it">
        <Column>
          <p className="text-ink-700">
            Three years before the Transformer, this paper established that a general-purpose
            sequence model could be pointed at translation and beat a hand-built system. It also
            left behind the more uncomfortable lesson: a change to the <em>order of the input</em>{' '}
            was worth nearly five BLEU points, and the people who found it could not say exactly
            why.
          </p>
        </Column>
      </Section>
    </Sheet>
  );
}

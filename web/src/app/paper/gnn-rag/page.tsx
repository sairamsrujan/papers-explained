import type { Metadata } from 'next';
import { Sheet, Column, Section } from '@/components/Sheet';
import { Plate } from '@/components/viz/Plate';
import { RetrievalPipeline } from '@/components/viz/RetrievalPipeline';
import { Fact } from '@/components/Fact';
import { Term } from '@/components/Term';
import { Walkthrough } from '@/components/Walkthrough';
import { PAPERS, FACTS } from '@/data/facts';

export const metadata: Metadata = {
  title: 'GNN-RAG',
  description:
    'Using a graph neural network to decide what a language model should read — and where that beats letting the model choose for itself.',
};

const paper = PAPERS['2405.20139v1'];

export default function GnnRagPage() {
  return (
    <Sheet stamp={paper.stamp}>
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          {paper.arxivId} · {paper.year}
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">
          GNN-RAG: Graph Neural Retrieval
        </h1>
        <p className="mt-5 text-lg text-ink-700">
          A language model asked a factual question has two ways to fail: it can invent an answer,
          or it can be handed the wrong evidence. This paper is about the second problem, and its
          answer is unfashionable — for finding evidence in a graph, don&rsquo;t use the language
          model at all.
        </p>
        <p className="mt-4 text-sm text-ink-500">
          Words with a dotted underline open a plain-language definition when you tap them.
          Nothing here assumes you have read a paper before.
        </p>
      </Column>

      <Section title="The problem with asking the model to search">
        <Column>
          <p className="text-ink-700">
            A knowledge graph stores facts as triples: a head, a relation, a tail.{' '}
            <span className="font-mono text-sm">Jamaica → language_spoken → English</span>. Millions
            of them, forming a graph. To answer a question from it you must first find the handful
            of facts that matter, then read them.
          </p>
          <p className="mt-4 text-ink-700">
            The obvious move is to let the language model do both — ask it which relations look
            relevant, follow those, repeat. That works when the answer is one hop away. It degrades
            when the answer is several hops away and the model has to hold a growing branching
            structure in its head, which is not what language models are good at.
          </p>
        </Column>
      </Section>

      <Section title="Use the right tool for the graph">
        <Column>
          <p className="text-ink-700">
            The proposal is a division of labour. A graph neural network — a model that works by
            passing messages between connected nodes — reasons over a dense subgraph and marks
            which entities look like answers. Then the shortest paths connecting the question
            entity to those candidates are extracted, turned into sentences, and handed to the
            language model, which does the part it is actually good at: reading.
          </p>
          <p className="mt-4 text-ink-700">
            The GNN never produces text. The language model never touches the graph.
          </p>
        </Column>
      </Section>

      <Plate
        label="The pipeline."
        caption={
          <>
            Step through the four stages. The graph shrinks from a neighbourhood to two paths, and
            those paths become the prompt.
          </>
        }
        source={
          <>
            The pipeline is the paper&rsquo;s, from Section 4, {paper.arxivId} p.4–5, and the triple{' '}
            <span className="font-mono">Jamaica → language_spoken → English</span> is its own
            example (Section 1, p.2). The small graph shown here is illustrative — it is not a figure from
            the paper.
          </>
        }
      >
        <RetrievalPipeline />
      </Plate>

      <Section title="Where it wins, and where it loses">
        <Column>
          <p className="text-ink-700">
            The honest version of this result is that the GNN is not better at everything. On
            one-hop questions the LLM retriever is better — it reaches{' '}
            <Fact id="gnnrag.coverage_1hop_rog" /> answer coverage against the deep GNN&rsquo;s{' '}
            <Fact id="gnnrag.coverage_1hop_gnn" />, because a single-hop question is mostly a
            language-matching problem, and language is the LLM&rsquo;s home turf.
          </p>
          <p className="mt-4 text-ink-700">
            On two-hop questions it reverses: <Fact id="gnnrag.coverage_2hop_gnn" /> against{' '}
            <Fact id="gnnrag.coverage_2hop_rog" />, and the GNN gets there on a median of{' '}
            <Fact id="gnnrag.tokens_2hop_gnn" /> of retrieved context. The paper states its own
            limitation rather than burying it, and its combined method exists precisely because
            neither retriever wins outright.
          </p>
        </Column>

        <div className="mt-6 max-w-measure overflow-x-auto">
          <table className="booktabs">
            <caption className="sr-only">
              Retrieval results for WebQSP, answer coverage by question depth
            </caption>
            <thead>
              <tr>
                <th scope="col">Retriever</th>
                <th scope="col">1-hop coverage</th>
                <th scope="col">2-hop coverage</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>RoG (LLM-based)</td>
                <td className="num"><Fact id="gnnrag.coverage_1hop_rog" showUnit={false} /></td>
                <td className="num"><Fact id="gnnrag.coverage_2hop_rog" showUnit={false} /></td>
              </tr>
              <tr>
                <td>GNN, {String(FACTS['gnnrag.gnn_layers'].value)} layers</td>
                <td className="num"><Fact id="gnnrag.coverage_1hop_gnn" showUnit={false} /></td>
                <td className="num"><Fact id="gnnrag.coverage_2hop_gnn" showUnit={false} /></td>
              </tr>
            </tbody>
          </table>
          <p className="footnote-rule text-xs text-ink-500">Table 1, {paper.arxivId} p.6.</p>
        </div>
      </Section>

      <Section title="The headline number, and where it comes from">
        <Column>
          <p className="text-ink-700">
            The abstract claims an improvement of <Fact id="gnnrag.headline_range" /> on multi-hop
            and multi-entity questions. That range is real, but it is worth knowing how it is
            constructed, because the paper does not say.
          </p>
          <p className="mt-4 text-ink-700">
            Figure 1 prints bars, not a table. Those bars are the <em>mean of the two benchmarks</em>{' '}
            and they use the augmented <span className="font-mono text-sm">+RA</span> variant rather
            than plain GNN-RAG. Averaging Table 3&rsquo;s multi-hop figures gives 70.2 against 61.3
            — a gap of 8.9. The multi-entity figures give 77.2 against 61.7 — a gap of 15.5. That is
            exactly the claimed range, and it checks out; it is simply two steps removed from
            anything printed as a number.
          </p>
        </Column>

        <div className="mt-6 max-w-measure overflow-x-auto">
          <table className="booktabs">
            <caption className="sr-only">
              F1 on multi-hop and multi-entity questions, from Table 3
            </caption>
            <thead>
              <tr>
                <th scope="col">Method</th>
                <th scope="col">WebQSP multi-hop</th>
                <th scope="col">WebQSP multi-entity</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>LLM, no retrieval</td>
                <td className="num"><Fact id="gnnrag.webqsp.multihop.norag" showUnit={false} /></td>
                <td className="num"><Fact id="gnnrag.webqsp.multientity.norag" showUnit={false} /></td>
              </tr>
              <tr>
                <td>RoG (LLM-based retrieval)</td>
                <td className="num"><Fact id="gnnrag.webqsp.multihop.rog" showUnit={false} /></td>
                <td className="num">65.1</td>
              </tr>
              <tr>
                <td>GNN-RAG</td>
                <td className="num"><Fact id="gnnrag.webqsp.multihop.gnnrag" showUnit={false} /></td>
                <td className="num"><Fact id="gnnrag.webqsp.multientity.gnnrag" showUnit={false} /></td>
              </tr>
            </tbody>
          </table>
          <p className="footnote-rule text-xs text-ink-500">
            Table 3, {paper.arxivId} p.7. The 65.1 in the second row is printed in that table but is
            not otherwise cited on this page.
          </p>
        </div>
      </Section>

      <Section title="Why the efficiency claim matters">
        <Column>
          <p className="text-ink-700">
            On WebQSP, GNN-RAG reaches <Fact id="gnnrag.webqsp.hit" /> — the same Hit score as the
            LLM-based retriever it is compared against — and pulls ahead on the stricter metrics.
            With retrieval augmentation it reaches <Fact id="gnnrag.webqsp.hit_ra" />, above{' '}
            <Fact id="gnnrag.tog_gpt4.webqsp" /> for a method built on GPT-4.
          </p>
          <p className="mt-4 text-ink-700">
            It does that with a tuned <Fact id="gnnrag.llm_params" /> LLaMA2 and no extra language
            model calls during retrieval, because a graph neural network forward pass is not a
            language model call. The paper estimates the GPT-4 comparison at over $800 in inference
            cost and notes its own method runs on a single 24GB GPU.
          </p>
        </Column>
      </Section>

      <Section title="The whole thing, step by step">
        <Column>
          <p className="text-ink-700">
            One question, from typing it to reading the answer.
          </p>
        </Column>

        <Walkthrough
          steps={[
            {
              title: 'The question names something',
              body: (
                <>
                  &ldquo;Which language do Jamaican people speak?&rdquo; mentions Jamaica. Entity
                  linking matches that word to a specific <Term id="entity">entity</Term> in the{' '}
                  <Term id="knowledge-graph">knowledge graph</Term>.
                </>
              ),
            },
            {
              title: 'A neighbourhood is pulled out',
              body: (
                <>
                  The graph has millions of <Term id="triple">triples</Term>. Only the region around
                  that entity is retrieved — still far more than is relevant.
                </>
              ),
            },
            {
              title: 'A graph network scores every candidate',
              body: (
                <>
                  A <Term id="gnn">graph neural network</Term> passes messages between connected
                  entities, conditioned on the question, and marks each one as answer or not. Going{' '}
                  <Fact id="gnnrag.gnn_layers" /> layers deep is what lets it follow chains of
                  reasoning more than one <Term id="hop">hop</Term> long.
                </>
              ),
            },
            {
              title: 'The shortest paths are extracted',
              body: (
                <>
                  For each surviving candidate, the shortest route from the question entity to it is
                  kept. Everything else is discarded — that is the compression that keeps the prompt
                  short.
                </>
              ),
            },
            {
              title: 'Paths become sentences',
              body: (
                <>
                  Each path is written out as text:{' '}
                  <span className="font-mono text-sm">
                    Jamaica → people → Jamaican people → language_spoken → English
                  </span>
                  . The language model never sees a graph.
                </>
              ),
            },
            {
              title: 'The language model reads and answers',
              body: (
                <>
                  Those lines go into the prompt above the question. This is{' '}
                  <Term id="rag">RAG</Term>: the model answers from supplied evidence rather than
                  from memory, so the answer can be traced.
                </>
              ),
            },
          ]}
        />
      </Section>

      <Section title="What to take from it">
        <Column>
          <p className="text-ink-700">
            The transferable idea is not the architecture. It is that &ldquo;retrieval&rdquo; and
            &ldquo;reasoning about language&rdquo; are different problems, and the fact that a
            language model <em>can</em> do both is not an argument that it should. Structure in the
            data is worth exploiting with a tool that understands structure.
          </p>
        </Column>
      </Section>
    </Sheet>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column, Section } from '@/components/Sheet';
import { Plate } from '@/components/viz/Plate';
import { CitationGraph } from '@/components/viz/CitationGraph';
import { NODES, EDGES, mostCited, longestThread, cites, nodeFor } from '@/data/citations';
import papers from '@/data/generated/papers.json';

export const metadata: Metadata = {
  title: 'Who Cites Whom',
  description:
    'The citation graph of these papers, read out of their own reference lists — with the reference numbers they actually printed.',
};

export default function CitationsPage() {
  const thread = longestThread();
  const top = mostCited(5);
  const transformerCites = cites('transformer');
  const ref = (to: string) => transformerCites.find((e) => e.to === to)?.refNumber ?? '—';

  return (
    <Sheet stamp="citation graph · read from the reference sections">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          {NODES.length} papers · {EDGES.length} citations · {papers.papers.length} PDFs downloaded
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">Who cites whom</h1>
        <p className="mt-5 text-lg text-ink-700">
          Every explainer tells you these papers are connected. This one shows the receipts — the
          connections here are read out of the reference lists printed in the PDFs, with the
          numbers each paper actually assigned.
        </p>
        <p className="mt-4 text-ink-700">
          It settles an argument the rest of this site makes in prose. The Transformer is routinely
          described as the paper that invented attention. Its own bibliography lists attention as
          reference <span className="font-mono text-sm">[{ref('bahdanau')}]</span>.
        </p>
      </Column>

      <Section title="What the Transformer's bibliography actually says">
        <Column>
          <p className="text-ink-700">
            Four entries from one reference list, with the numbers as printed:
          </p>
        </Column>
        <div className="mt-5 max-w-measure overflow-x-auto">
          <table className="booktabs">
            <caption className="sr-only">
              Selected references from Attention Is All You Need, with printed numbers
            </caption>
            <thead>
              <tr>
                <th scope="col">Ref</th>
                <th scope="col">Paper</th>
                <th scope="col">Why it matters</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="num">[{ref('bahdanau')}]</td>
                <td>Bahdanau et al. — attention</td>
                <td>Attention already existed. This paper cites it.</td>
              </tr>
              <tr>
                <td className="num">[{ref('layernorm')}]</td>
                <td>Layer Normalization</td>
                <td>One of the two things wrapped around every sub-block.</td>
              </tr>
              <tr>
                <td className="num">[{ref('moe')}]</td>
                <td>Sparsely-Gated Mixture-of-Experts</td>
                <td>
                  The idea every trillion-parameter model now runs on, published the same year.
                </td>
              </tr>
              <tr>
                <td className="num">[{ref('seq2seq')}]</td>
                <td>Sequence to Sequence Learning</td>
                <td>The other paper explained on this site.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      {thread ? (
        <Section title={`One paper, ${thread.span} years of descendants`}>
          <Column>
            <p className="text-ink-700">
              The longest thread in this collection runs from{' '}
              <span className="font-medium text-ink-900">{thread.node.title}</span> (
              {thread.node.year}). It is cited by{' '}
              {thread.citers.map((c, i) => (
                <span key={c.key}>
                  {i > 0 ? (i === thread.citers.length - 1 ? ' and ' : ', ') : ''}
                  <span className="font-medium text-ink-900">{c.title}</span> ({c.year})
                </span>
              ))}
              .
            </p>
            <p className="mt-4 text-ink-700">
              That span is the point. The mechanism a frontier model reaches for in {
                Math.max(...thread.citers.map((c) => c.year))
              }{' '}
              was published in {thread.node.year}, and both citing papers are PDFs sitting in this
              repository — you can open them and find the reference yourself.
            </p>
          </Column>
        </Section>
      ) : null}

      <Plate
        label="The graph."
        caption={
          <>
            Time runs left to right, so every arrow points forward — citation only runs one way.
            Circle size is how many of the other papers cite it. Tap any paper to see what it cites
            and what cites it.
          </>
        }
        source={
          <>
            Read from the reference sections of {papers.papers.length + 4} PDFs by{' '}
            <span className="font-mono">scripts/extract_citations.py</span>.
          </>
        }
      >
        <CitationGraph />
      </Plate>

      <Section title="The ideas everything rests on">
        <Column>
          <p className="text-ink-700">
            Rank the papers by how many others here cite them and the shared foundations surface
            without anyone having to nominate them:
          </p>
        </Column>
        <div className="mt-5 max-w-measure overflow-x-auto">
          <table className="booktabs">
            <caption className="sr-only">Most-cited papers within this collection</caption>
            <thead>
              <tr>
                <th scope="col">Paper</th>
                <th scope="col">Year</th>
                <th scope="col">Cited by</th>
              </tr>
            </thead>
            <tbody>
              {top.map(({ node, count }) => (
                <tr key={node.key}>
                  <td>{node.title}</td>
                  <td className="num">{node.year}</td>
                  <td className="num">{count}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="footnote-rule max-w-measure text-xs text-ink-500">
            &ldquo;Cited by&rdquo; counts only the papers in this collection, so it is a measure of
            what these particular papers share — not a citation count in the wider literature,
            which would be orders of magnitude larger.
          </p>
        </div>
      </Section>

      <Section title="What this graph does not show">
        <Column>
          <p className="text-ink-700">
            It under-reports, deliberately. A citation is drawn only when the reference resolves by
            arXiv identifier or by an exact title match against a paper in this collection.
            Everything else is left out rather than guessed at, because one wrong arrow would make
            the whole picture untrustworthy.
          </p>
          <p className="mt-4 text-ink-700">
            So the absence of an arrow means &ldquo;not resolved here&rdquo;, not &ldquo;no
            relationship&rdquo;. The Transformer has around forty references; four of them point at
            papers in this collection. GNN-RAG resolves to none at all — its bibliography is
            knowledge-graph question answering, a different literature entirely.
          </p>
          <p className="mt-4 text-ink-700">
            Every paper here is also a real file you can open. The four originals came with the
            project; the other {papers.papers.length} were fetched from arXiv and, for the handful
            never posted there, from their publishers&rsquo; own archives — their checksums are
            recorded on the{' '}
            <Link href="/provenance/" className="underline decoration-rule-heavy underline-offset-2">
              provenance page
            </Link>
            .
          </p>
        </Column>
      </Section>
    </Sheet>
  );
}

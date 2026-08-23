import type { Metadata } from 'next';
import Link from 'next/link';
import { Sheet, Column, Section } from '@/components/Sheet';
import { PAPERS, allFacts, factsForPaper, formatValue, type PaperId } from '@/data/facts';
import { MODEL_SOURCES } from '@/data/models';
import papers from '@/data/generated/papers.json';

export const metadata: Metadata = {
  title: 'Provenance',
  description:
    'Every number on this site, with the paper and the exact place in it that each one came from.',
};

const ORDER: PaperId[] = ['1706.03762v7', '1409.3215v3', '2405.20139v1', 'k3-tech-report'];

export default function ProvenancePage() {
  const facts = allFacts();

  return (
    <Sheet stamp="provenance · every number, with its source">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          {facts.length} quantities · 4 papers
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">Provenance</h1>
        <p className="mt-5 text-ink-700">
          Every number on the four explainer pages is listed below with the paper it came from and
          where in that paper to find it. This page is generated from the same registry those pages
          read, so it cannot drift out of sync with them — and a test fails the build if any entry
          lacks a citation.
        </p>
        <p className="mt-4 text-ink-700">
          Two figures were recovered by decoding the vector data of the published PDFs, because the
          values were never printed as text. Those are marked, and the scripts that decode them are
          in the repository so the decode can be repeated.
        </p>

        <div className="mt-6 border-hair border-rule-heavy bg-paper-100 p-5">
          <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
            One part of this site is sourced differently
          </p>
          <p className="mt-3 text-ink-700">
            Most models on the{' '}
            <Link href="/models/" className="underline decoration-rule-heavy underline-offset-2">
              open-weight map
            </Link>{' '}
            now have their technical report in this repository, and their figures were read out of
            it. A few releases are too recent to have published one; those are compiled from vendor
            announcements and community trackers gathered in August 2026, and are marked{' '}
            <em>secondary</em> on their cards.
          </p>
          <p className="mt-3 text-ink-700">
            Downloading the reports also corrected things. Trackers put GLM at 744–753B total
            parameters; the GLM-4.5 paper states 355B with 32B activated. Where sources still
            conflict, the conflict is printed rather than resolved.
          </p>
          <p className="mt-3 text-ink-700">
            The remaining secondary sources, in full:
          </p>
          <ul className="mt-4 flex flex-col gap-1">
            {MODEL_SOURCES.map((url) => (
              <li key={url}>
                <a
                  href={url}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="break-all font-mono text-xs text-ink-700 underline decoration-rule-hair underline-offset-2 hover:text-ink-900"
                >
                  {url}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Column>

      {ORDER.map((paperId) => {
        const paper = PAPERS[paperId];
        const rows = factsForPaper(paperId);
        if (rows.length === 0) return null;

        return (
          <Section key={paperId} title={paper.title}>
            <Column>
              <p className="font-mono text-sm text-ink-500">{paper.stamp}</p>
            </Column>
            <div className="mt-5 overflow-x-auto">
              <table className="booktabs">
                <caption className="sr-only">
                  Every quantity cited from {paper.title}, with its location in the paper
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Quantity</th>
                    <th scope="col">Value</th>
                    <th scope="col">Where in the paper</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((fact) => (
                    <tr key={fact.id}>
                      <td>
                        {fact.label}
                        {fact.note ? (
                          <span className="mt-1 block text-xs text-ink-500">{fact.note}</span>
                        ) : null}
                      </td>
                      <td className="num whitespace-nowrap">
                        {formatValue(fact)}
                        {fact.unit ? <span className="text-ink-500"> {fact.unit}</span> : null}
                      </td>
                      <td className="font-mono text-xs text-ink-700">{fact.locator}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        );
      })}

      <Section title="Papers downloaded into this repository">
        <Column>
          <p className="text-ink-700">
            {papers.papers.length} papers were fetched so that every claim here can cite a paper
            rather than a blog post — most from arXiv, and the handful that were never posted there
            from their publisher&rsquo;s or authors&rsquo; own archive. Each is stored with a SHA-256
            checksum, so anyone can confirm they have the same bytes.
          </p>
        </Column>
        <div className="mt-5 overflow-x-auto">
          <table className="booktabs">
            <caption className="sr-only">Papers downloaded from arXiv and publisher archives, with checksums</caption>
            <thead>
              <tr>
                <th scope="col">Paper</th>
                <th scope="col">Source</th>
                <th scope="col">Pages</th>
                <th scope="col">SHA-256</th>
              </tr>
            </thead>
            <tbody>
              {papers.papers.map((p) => (
                <tr key={p.arxivId ?? p.key}>
                  <td>{p.title}</td>
                  <td className="num whitespace-nowrap">
                    <a
                      href={p.url}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="underline decoration-rule-hair underline-offset-2"
                    >
                      {p.arxivId ?? p.sourceLabel}
                    </a>
                  </td>
                  <td className="num">{p.pages}</td>
                  <td className="font-mono text-xs text-ink-500">{p.sha256.slice(0, 12)}…</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="footnote-rule max-w-measure text-xs text-ink-500">
            Retrieved {papers.retrieved} by <span className="font-mono">scripts/download_papers.py</span>,
            into <span className="font-mono">Research Papers/downloaded/</span> — kept separate from
            the four papers supplied with the project, which are never modified.
          </p>
        </div>
      </Section>

      <Section title="Figures decoded from vector data">
        <Column>
          <p className="text-ink-700">
            Two of the figures on this site could not be redrawn from printed numbers, because
            neither paper prints them. Both survive in their PDFs as real vector geometry, so the
            values were decoded out of the published files instead.
          </p>

          <div className="mt-6 flex flex-col gap-6">
            <div className="border-hair border-rule-heavy bg-paper-100 p-5">
              <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
                Figure 4 · 1706.03762v7 p.14
              </p>
              <p className="mt-2 text-ink-700">
                Each attention beam&rsquo;s weight is stored as its stroke opacity, quantised to 8
                bits — which is why every recovered value lands on an exact 255th. The decode is
                cross-checked: head 5&rsquo;s beam to <span className="font-mono text-sm">Law</span>{' '}
                is drawn in both panels of the figure and both encode{' '}
                <span className="font-mono text-sm">233/255</span>. The script refuses to emit data
                if they ever disagree.
              </p>
              <p className="mt-2 text-sm text-ink-500">
                These are the figure&rsquo;s rendering opacities, not printed softmax weights. Beams
                below the renderer&rsquo;s threshold were drawn at zero, so a head&rsquo;s values do
                not sum to one.
              </p>
              <p className="mt-3 font-mono text-xs text-ink-500">scripts/extract_figure4.py</p>
            </div>

            <div className="border-hair border-rule-heavy bg-paper-100 p-5">
              <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
                Figure 3 · 1409.3215v3 p.7
              </p>
              <p className="mt-2 text-ink-700">
                Both series survive as polylines, and the axis tick labels survive as positioned
                text, which together calibrate the plot. The eight vertices align with the tick
                centres for 7 through 79 words.
              </p>
              <p className="mt-2 text-sm text-ink-500">
                No per-point BLEU value is published on this site. The y-tick text gives a text
                baseline rather than the tick position, leaving roughly ±0.3 BLEU of calibration
                uncertainty, and the paper prints no per-bucket numbers to check against — so the
                chart shows the shape against the real axis and claims nothing more. The shortest
                bucket is omitted because it is drawn outside the plot&rsquo;s clip rectangle.
              </p>
              <p className="mt-3 font-mono text-xs text-ink-500">scripts/extract_figure3.py</p>
            </div>
          </div>
        </Column>
      </Section>

      <Section title="Where this site disagrees with common summaries">
        <Column>
          <ul className="flex flex-col gap-4 text-ink-700">
            <li>
              <strong className="font-medium text-ink-900">
                The Transformer did not invent attention.
              </strong>{' '}
              It cites Bahdanau et al. 2014 as reference [2]. What it removed was recurrence.
            </li>
            <li>
              <strong className="font-medium text-ink-900">
                Seq2Seq did not collapse on long sentences.
              </strong>{' '}
              Its own Figure 3 caption reports no degradation below 35 words and only minor
              degradation on the longest.
            </li>
            <li>
              <strong className="font-medium text-ink-900">
                Seq2Seq did not beat the state of the art by direct translation.
              </strong>{' '}
              34.81 BLEU against the best WMT&rsquo;14 system&rsquo;s 37.0.
            </li>
            <li>
              <strong className="font-medium text-ink-900">
                The Transformer paper contradicts itself on EN-FR BLEU.
              </strong>{' '}
              41.8 in the abstract and Table 2; 41.0 in Section 6.1. Both appear on{' '}
              <Link
                href="/paper/attention-is-all-you-need/"
                className="underline decoration-rule-heavy underline-offset-2"
              >
                its page
              </Link>
              .
            </li>
            <li>
              <strong className="font-medium text-ink-900">
                GNN-RAG&rsquo;s headline range is derived, not printed.
              </strong>{' '}
              Figure 1&rsquo;s bars average the two benchmarks and use the +RA variant.
            </li>
          </ul>
        </Column>
      </Section>
    </Sheet>
  );
}

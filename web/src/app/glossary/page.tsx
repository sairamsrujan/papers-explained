import type { Metadata } from 'next';
import { Sheet, Column, Section } from '@/components/Sheet';
import { GLOSSARY, GROUP_LABELS, termsInGroup, type Term } from '@/data/glossary';

export const metadata: Metadata = {
  title: 'Glossary',
  description:
    'Every technical word used on this site, defined in plain language with an everyday comparison.',
};

const GROUPS: Term['group'][] = [
  'reading',
  'basics',
  'transformer',
  'seq2seq',
  'graph',
  'measurement',
];

export default function GlossaryPage() {
  return (
    <Sheet stamp="glossary · plain language · everyday comparisons">
      <Column>
        <p className="font-mono text-2xs uppercase tracking-label text-ink-500">
          {GLOSSARY.length} terms
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink-900">Glossary</h1>
        <p className="mt-5 text-ink-700">
          Every technical word this site uses, defined without using other technical words. Each one
          also gets a comparison to something ordinary — because a definition you can picture is a
          definition you keep.
        </p>
        <p className="mt-4 text-ink-700">
          Throughout the site these words appear with a dotted underline. Tap one and the definition
          opens where you are, so you never lose your place.
        </p>
      </Column>

      {GROUPS.map((group) => (
        <Section key={group} title={GROUP_LABELS[group]}>
          <dl className="flex flex-col">
            {termsInGroup(group).map((term) => (
              <div
                key={term.id}
                id={term.id}
                className="grid gap-x-6 gap-y-2 border-t-hair border-t-rule-hair py-5 first:border-t-heavy first:border-t-rule-heavy last:border-b-heavy last:border-b-rule-heavy md:grid-cols-glossary"
              >
                <dt>
                  <span className="font-display text-lg text-ink-900">{term.term}</span>
                  {term.aka ? (
                    <span className="mt-0.5 block text-xs text-ink-500">{term.aka}</span>
                  ) : null}
                </dt>
                <dd className="max-w-measure">
                  <p className="text-ink-900">{term.plain}</p>
                  <p className="mt-2 text-sm italic text-ink-700">{term.analogy}</p>
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      ))}
    </Sheet>
  );
}

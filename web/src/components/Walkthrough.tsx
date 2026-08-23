/**
 * The end-of-page walkthrough.
 *
 * Numbering here is not decoration: these are genuinely ordered steps, each one
 * depending on the one before, so the numbers carry real information. Anywhere
 * the content is not a sequence, it does not get numbered.
 */

export interface Step {
  title: string;
  body: React.ReactNode;
}

export function Walkthrough({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="mt-6 flex flex-col gap-0">
      {steps.map((step, i) => (
        <li
          key={step.title}
          className="grid grid-cols-step gap-x-3 border-t-hair border-t-rule-hair py-5 first:border-t-heavy first:border-t-rule-heavy last:border-b-heavy last:border-b-rule-heavy sm:grid-cols-step-wide sm:gap-x-5"
        >
          <span
            aria-hidden="true"
            className="pt-0.5 font-mono text-sm tabular-nums text-ink-300"
          >
            {String(i + 1).padStart(2, '0')}
          </span>
          <div>
            <h3 className="font-display text-lg text-ink-900">
              <span className="sr-only">Step {i + 1}. </span>
              {step.title}
            </h3>
            <div className="mt-2 text-ink-700">{step.body}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}

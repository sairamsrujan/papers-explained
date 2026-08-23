import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * A numbered display equation, set the way the papers set them: centred on the
 * measure with the equation number flush right in parentheses. The number is the
 * paper's own, so a reader can cite it.
 *
 * Rendered to a string at build time — KaTeX never runs in the browser.
 */
export function Equation({
  tex,
  number,
  label,
}: {
  tex: string;
  number?: string;
  label: string;
}) {
  const html = katex.renderToString(tex, {
    displayMode: true,
    throwOnError: true,
    strict: 'ignore',
  });

  return (
    <div className="my-8 flex items-center gap-4">
      <div
        className="min-w-0 flex-1 overflow-x-auto"
        role="math"
        aria-label={label}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {number ? (
        <span aria-hidden="true" className="shrink-0 font-mono text-sm text-ink-500">
          ({number})
        </span>
      ) : null}
    </div>
  );
}

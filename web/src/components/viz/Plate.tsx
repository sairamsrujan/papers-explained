/**
 * A figure plate.
 *
 * Plates are the only element permitted to break out of the 68ch prose column,
 * and the only place the reserved signal hue may appear. The caption sits BELOW
 * the plate with a bold `Figure n:` prefix, set a step smaller than running
 * text — the way these papers set their own captions.
 */
export function Plate({
  label,
  caption,
  source,
  children,
}: {
  label: string;
  caption: React.ReactNode;
  source?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <figure className="my-10">
      <div className="border-hair border-rule-hair bg-paper-000">{children}</div>
      <figcaption className="mt-3 max-w-measure text-sm text-ink-700">
        <span className="font-semibold text-ink-900">{label}</span> {caption}
        {source ? <span className="mt-2 block text-xs text-ink-500">{source}</span> : null}
      </figcaption>
    </figure>
  );
}

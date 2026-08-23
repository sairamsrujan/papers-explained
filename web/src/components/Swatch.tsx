import { contrastRatio, meetsFloor, type ContrastJob } from '@/lib/contrast';

/**
 * A swatch that reports its own measured contrast against the surface it is
 * meant to sit on. The ratio is computed from the hex at build time rather than
 * written into prose, so it cannot drift out of date when a token changes.
 */
export function Swatch({
  name,
  hex,
  swatchClass,
  role,
  against,
  job,
}: {
  name: string;
  hex: string;
  swatchClass: string;
  role?: string;
  against?: { label: string; hex: string };
  job?: ContrastJob;
}) {
  const passes = against && job ? meetsFloor(hex, against.hex, job) : undefined;

  return (
    <div className="flex flex-col gap-2">
      <div className={`h-14 w-full rounded-sm border-hair border-rule-faint ${swatchClass}`} />
      <div className="flex flex-col gap-0.5">
        <span className="font-mono text-xs font-medium text-ink-900">{name}</span>
        <span className="font-mono text-2xs uppercase tracking-label text-ink-500">{hex}</span>
        {role ? <span className="text-xs text-ink-500">{role}</span> : null}
        {against ? (
          <span className="font-mono text-2xs text-ink-500">
            {contrastRatio(hex, against.hex)} on {against.label}
            {passes === false ? (
              <span className="font-medium text-ink-900"> · below floor</span>
            ) : null}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function SwatchGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">{children}</div>;
}

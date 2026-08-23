/**
 * The arXiv identifier, set rotated in the left margin the way arXiv stamps
 * page 1 of every preprint. Decorative in the sense that it carries no
 * interaction — but it carries real identity, so it is a real string from the
 * real paper, never a made-up label.
 */
export function MarginStamp({ children }: { children: string }) {
  return (
    <div
      aria-hidden="true"
      className="margin-stamp select-none whitespace-nowrap font-mono text-2xs uppercase tracking-stamp text-chalk-500"
    >
      {children}
    </div>
  );
}

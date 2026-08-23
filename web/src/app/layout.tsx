import type { Metadata, Viewport } from 'next';
import { fontVariables } from '@/lib/fonts';
import { SiteNav } from '@/components/SiteNav';
import './globals.css';

export const metadata: Metadata = {
  title: 'Papers, Explained',
  description:
    'Four machine-learning papers explained from zero background, with interactive figures built from the papers’ own data.',
};

/**
 * iPhone specifics.
 *
 * `viewportFit: 'cover'` lets the page paint under the rounded corners and the
 * home indicator, which is only safe because the layout pads itself back out
 * with env(safe-area-inset-*) — see globals.css.
 *
 * `maximumScale` is deliberately NOT set: capping zoom is a common way to make a
 * page feel "app-like" and it takes pinch-zoom away from anyone who needs it.
 * The dark ground is declared as the theme colour so the iOS status bar matches
 * the page instead of flashing white.
 */
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0E151C',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-screen bg-ground-900">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-chrome focus:bg-paper-000 focus:px-4 focus:py-2 focus:font-mono focus:text-sm focus:text-ink-900"
        >
          Skip to content
        </a>
        <SiteNav />
        {children}
      </body>
    </html>
  );
}

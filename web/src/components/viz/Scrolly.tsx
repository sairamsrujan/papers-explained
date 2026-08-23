'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Scroll-driven chapters.
 *
 * The explainer pattern: a figure holds still while the reader scrolls past
 * chapters of prose, and the chapter nearest the middle of the viewport is the
 * state the figure shows. One IntersectionObserver with a narrow horizontal
 * band — no scroll listeners, no layout thrash — and the active index drives
 * plain class/attribute changes on SVG, so everything renders correctly even
 * before hydration and degrades to a readable document without JavaScript.
 *
 * Reduced motion needs nothing here: states change, nothing animates between
 * them beyond the CSS transitions the global media query already neutralises.
 */
export function useChapters(count: number): {
  ref: React.RefObject<HTMLDivElement | null>;
  active: number;
} {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter]'));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const idx = Number(entry.target.getAttribute('data-chapter'));
          if (Number.isInteger(idx)) setActive(idx);
        }
      },
      // A band across the middle third: a chapter "arrives" when its prose
      // reaches where the eye already is, not when its top edge enters.
      { rootMargin: '-33% 0px -33% 0px', threshold: 0 },
    );

    for (const chapter of chapters.slice(0, count)) observer.observe(chapter);
    return () => observer.disconnect();
  }, [count]);

  return { ref, active };
}

/** The sticky figure column, shared by both animated explainers. */
export function ScrollyFigure({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky top-6 self-start rounded-sm border-hair border-rule-hair bg-paper-000 p-2 shadow-sm md:top-10">
      {children}
    </div>
  );
}

/**
 * Visibility for a figure state: fully drawn when its chapter is active,
 * otherwise faded out but still occupying its place in the scene.
 */
export function stateFor(active: number, index: number): string {
  return `transition-opacity duration-slower ease-standard ${
    active === index ? 'opacity-100' : 'opacity-0'
  }`;
}

import type { PaperProfile } from '@/components/viz/ProfileScrolly';
import { FOUNDATION_PROFILES } from './foundations';
import { LANGUAGE_PROFILES } from './language-scale';
import { GAMES_PROFILES } from './games-science';
import { MODEL_PROFILES } from './models-frontier';

/**
 * Every paper that gets an interactive profile instead of a bespoke
 * walkthrough: forty entries, each with lede, cited stats, scroll-driven
 * chapters, and sourcing. Rendered by the dynamic /paper/[slug] route.
 */
export const PROFILES: PaperProfile[] = [
  ...FOUNDATION_PROFILES,
  ...LANGUAGE_PROFILES,
  ...GAMES_PROFILES,
  ...MODEL_PROFILES,
];

export const PROFILE_SLUGS = PROFILES.map((p) => p.slug);

export function profileBySlug(slug: string): PaperProfile | undefined {
  return PROFILES.find((p) => p.slug === slug);
}

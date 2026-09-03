import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProfilePage } from '@/components/ProfilePage';
import { PROFILES, PROFILE_SLUGS, profileBySlug } from '@/data/profiles';

/**
 * One route per profiled paper, all sharing the same rendering path.
 *
 * The deep walkthroughs earned hand-built figures; the remaining forty papers
 * get this data-driven twin: identical page grammar, figures declared as data,
 * numbers resolved through the same facts registry. `dynamicParams: false`
 * keeps the static export honest — a slug renders only if a profile exists.
 */
export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return PROFILE_SLUGS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const profile = profileBySlug(params.slug);
  if (!profile) return { title: 'Not found' };
  return { title: profile.title, description: profile.description };
}

export default function ProfileRoute({ params }: { params: { slug: string } }) {
  const profile = profileBySlug(params.slug);
  if (!profile) notFound();
  return <ProfilePage profile={profile} />;
}

export { PROFILES };

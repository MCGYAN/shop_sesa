import { getHomepageHeroConfig, resolveStorefrontSlides } from '@/lib/homepage-hero';
import HomePageClient from './HomePageClient';

export const revalidate = 60;

export default async function Home() {
  const config = await getHomepageHeroConfig();
  const heroSlides = resolveStorefrontSlides(config);
  const firstSlide = heroSlides[0];

  return (
    <>
      {firstSlide ? (
        <>
          <link rel="preload" as="image" href={firstSlide.mobile} media="(max-width: 767px)" />
          <link rel="preload" as="image" href={firstSlide.desktop} media="(min-width: 768px)" />
        </>
      ) : null}
      <HomePageClient heroSlides={heroSlides} />
    </>
  );
}

import Link from 'next/link';
import { DESTINATIONS } from '@/lib/data';
import {
  ensureMarketplaceHydrated,
  getPublicCatalogSnapshot,
} from '@/lib/admin/marketplaceStore';
import CinematicHeroCanvas from '@/components/CinematicHeroCanvas';
import SearchPanel from '@/components/SearchPanel';
import { AdventureSection } from '@/components/adventures/AdventureSection';
import { StaySection } from '@/components/stays/StaySection';
import { ExperienceSection } from '@/components/experiences/ExperienceSection';
import { ReviewsSection } from '@/components/reviews/ReviewsSection';
import { ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

function PosterCard({ item, type }: { item: any; type: string }) {
  const href =
    type === 'destination'
      ? `/destination/${item.id}`
      : type === 'adventure'
      ? `/adventure/${item.id}`
      : type === 'stay'
      ? `/stay/${item.id}`
      : `/experience/${item.id}`;

  const sizeClass =
    item.size === 'featured'
      ? 'dest-grid__item--featured'
      : item.size === 'wide'
      ? 'dest-grid__item--wide'
      : item.size === 'medium'
      ? 'dest-grid__item--medium'
      : 'dest-grid__item--small';

  return (
    <Link href={href} className={`card--poster ${type === 'destination' ? sizeClass : ''}`}>
      <img className="card__image" src={item.image || item.heroImage} alt={item.name} loading="lazy" />
      <div className="card__overlay"></div>
      <div className="card__top-meta">
        <span className="label">{item.category || item.difficulty || ''}</span>
        <span className="label label--accent">{item.days || item.duration || item.region || ''}</span>
      </div>
      <div className="card__content">
        <h4 className="card__title">{item.name}</h4>
        <p className="card__subtitle">{item.region || item.location || item.state || ''}</p>
        <span className="card__cta flex items-center gap-1">
          Explore <ArrowRight size={13} strokeWidth={2} className="btn-arrow" />
        </span>
      </div>
    </Link>
  );
}

export default async function Home() {
  await ensureMarketplaceHydrated();
  const catalog = getPublicCatalogSnapshot();
  const { cms } = catalog;
  const heroLines = (cms.heroTitle || 'Your Next Adventure Starts Here').split(' ');
  const mid = Math.ceil(heroLines.length / 2);

  // Merge live admin destination catalog while preserving editorial grid sizes
  const liveDestinations = catalog.destinations.map((dest) => {
    const staticMatch = DESTINATIONS.find((d) => d.id === dest.id);
    return {
      ...dest,
      image: dest.heroImage || staticMatch?.image || '/images/destinations/spiti.jpg',
      size: staticMatch?.size || (dest.featured ? 'wide' : 'small'),
    };
  });

  const orderedSections = [...(cms.sections || [])]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const isVisible = (key: string) =>
    orderedSections.length === 0 || orderedSections.some((s) => s.key === key);

  return (
    <>
      {catalog.settings.maintenanceMode && (
        <div className="bg-amber-500 text-[#010611] text-center text-xs font-bold px-4 py-2 relative z-40">
          {catalog.settings.maintenanceMessage || 'Scheduled platform maintenance is in progress.'}
        </div>
      )}

      {cms.announcementBanner?.enabled && (
        <div className="bg-[#071B3A] border-b border-[#00AEEF]/30 text-white text-center text-xs px-4 py-2 relative z-30 flex items-center justify-center gap-3 flex-wrap">
          <span>{cms.announcementBanner.text}</span>
          {cms.announcementBanner.linkHref && (
            <Link
              href={cms.announcementBanner.linkHref}
              className="text-[#38BDF8] font-bold underline underline-offset-4 hover:text-white"
            >
              {cms.announcementBanner.linkLabel || 'Explore'} →
            </Link>
          )}
        </div>
      )}

      {/* HERO WITH CINEMATIC SCROLL-LINKED SEQUENCE ANIMATION */}
      <div
        className="hero-scroll-container relative w-full"
        style={{ height: '400vh' }}
        id="hero"
      >
        <section
          className="hero sticky top-0 h-screen w-full flex flex-col justify-center items-center text-center overflow-hidden"
          style={{ position: 'sticky', top: 0, height: '100vh' }}
        >
          {/* CINEMATIC SCROLL-CONTROLLED 150-FRAME 8K CANVAS */}
          <CinematicHeroCanvas />

          {/* CINEMATIC SUBTLE AMBIENT OVERLAY */}
          <div className="hero__overlay" aria-hidden="true"></div>

          {/* LOCAL TEXT READABILITY LAYER */}
          <div className="hero__readability-layer" aria-hidden="true"></div>

          {/* HERO CONTENT (CMS-Driven with Default Editorial Copy) */}
          <div className="hero__content relative z-10 pointer-events-auto">
            <p className="hero__eyebrow">{cms.heroEyebrow || 'TripJugaadu Presents'}</p>
            <h1 className="hero__title">
              {cms.heroTitle === 'Your Next Adventure Starts Here' ? (
                <>
                  Your Next
                  <br />
                  Adventure
                  <br />
                  Starts Here
                </>
              ) : (
                <>
                  {heroLines.slice(0, mid).join(' ')}
                  <br />
                  {heroLines.slice(mid).join(' ')}
                </>
              )}
            </h1>
            <p className="hero__subtitle">
              {cms.heroSubtitle ||
                'Discover places. Prepare better. Build your journey. Travel smarter across India.'}
            </p>
            <div className="hero__actions flex justify-center items-center">
              <Link href={cms.heroCtaHref || '/explore'} className="btn btn--primary btn--lg">
                {cms.heroCtaLabel || 'Explore India'}{' '}
                <ArrowRight size={16} strokeWidth={2} className="inline ml-1" />
              </Link>
            </div>
          </div>
          <div className="hero__search relative z-10 pointer-events-auto">
            <SearchPanel />
          </div>
        </section>
      </div>

      {/* DESTINATIONS */}
      {isVisible('destinations') && (
        <section className="section" id="destinations">
          <div className="container">
            <div className="section__header reveal reveal--visible">
              <h2 className="section__title">Where Will You Go Next?</h2>
              <p className="section__subtitle">
                Discover India's most breathtaking destinations — from sacred rivers to snow-capped peaks.
              </p>
            </div>
            <div className="dest-grid">
              {(liveDestinations.length > 0 ? liveDestinations : DESTINATIONS).map((d) => (
                <PosterCard key={d.id} item={d} type="destination" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ADVENTURES — Horizontal Moving Adventure Rail */}
      {isVisible('adventures') && <AdventureSection activities={catalog.activities} />}

      {/* STAYS — Horizontal Moving Stay Rail */}
      {isVisible('stays') && <StaySection stays={catalog.hotels} />}

      {/* EXPERIENCES — Horizontal Moving Experience Rail */}
      {isVisible('experiences') && <ExperienceSection />}

      {/* TRAVELER STORIES & REVIEWS */}
      {isVisible('reviews') && <ReviewsSection />}
    </>
  );
}

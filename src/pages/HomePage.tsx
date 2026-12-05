import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Bus,
  Compass,
  Cpu,
  Download,
  ExternalLink,
  Globe,
  HeartHandshake,
  Layers,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import {
  ADMISSION_PROCESS,
  CORE_PILLARS,
  FIVE_LANGUAGES,
  GalleryItem,
  NoticeItem,
  SCHOOL_ASSETS,
  SiteSettingsData,
  VISION_MISSION,
} from '../data/schoolData';
import GalleryCardItem from '../components/GalleryCardItem';
import Reveal from '../components/Reveal';
import {
  applyImageFallbackOnce,
  resolveInternalRoute,
  resolveSafeUrl,
} from '../utils/urlHelpers';

interface HomePageProps {
  siteSettings: SiteSettingsData;
  availableNotices: NoticeItem[];
  activeGallery: GalleryItem[];
  activeDownloadsCount: number;
  activeLearningResourcesCount: number;
  whatsappUrl: string;
  onOpenGalleryLightbox: (item: GalleryItem, slideIdx: number) => void;
}

const VERIFIED_CAMPUS_PHOTO = 'https://i.ibb.co/7xDcBy4c/IMG-20261018-WA0011.jpg';

export default function HomePage({
  siteSettings,
  availableNotices,
  activeGallery,
  activeDownloadsCount,
  activeLearningResourcesCount,
  whatsappUrl,
  onOpenGalleryLightbox,
}: HomePageProps) {
  // Prefer genuine campus facility photos from active gallery, falling back to verified Nirjuli campus photo
  const heroCampusPhoto =
    activeGallery.find((g) => g.category === 'Facilities')?.imageUrl ||
    activeGallery[0]?.imageUrl ||
    VERIFIED_CAMPUS_PHOTO;

  const academicFacilityPhoto =
    activeGallery.find((g) => g.category === 'Academic')?.imageUrl ||
    VERIFIED_CAMPUS_PHOTO;

  const sportsFacilityPhoto =
    activeGallery.find((g) => g.category === 'Sports')?.imageUrl ||
    activeGallery.find((g) => g.category === 'Campus Life')?.imageUrl ||
    VERIFIED_CAMPUS_PHOTO;

  const libraryFacilityPhoto =
    activeGallery.find((g) => g.category === 'Campus Life')?.imageUrl ||
    activeGallery.find((g) => g.category === 'Celebrations')?.imageUrl ||
    VERIFIED_CAMPUS_PHOTO;

  // Four core educational philosophy cards sourced from verified CORE_PILLARS
  const philosophyCards = [
    {
      index: '01',
      icon: Cpu,
      title: CORE_PILLARS[0].title,
      summary: CORE_PILLARS[0].summary,
      to: '/academics',
    },
    {
      index: '02',
      icon: Globe,
      title: CORE_PILLARS[1].title,
      summary: CORE_PILLARS[1].summary,
      to: '/academics',
    },
    {
      index: '03',
      icon: Compass,
      title: CORE_PILLARS[2].title,
      summary: CORE_PILLARS[2].summary,
      to: '/facilities',
    },
    {
      index: '04',
      icon: HeartHandshake,
      title: CORE_PILLARS[4].title,
      summary: CORE_PILLARS[4].summary,
      to: '/about',
    },
  ];

  // Verified institutional statistics only (sourced strictly from schoolData.ts)
  const verifiedStats = [
    {
      value: 'Pre-Nur–10',
      label: '5 Academic Wings',
      detail: 'Early Years through Secondary Board preparation',
    },
    {
      value: '5 Languages',
      label: 'Global Communication',
      detail: 'English, Hindi, German, Japanese & Korean',
    },
    {
      value: '1st in State',
      label: 'AI-Integrated Campus',
      detail: 'Pioneering smart classrooms & robotics in Arunachal Pradesh',
    },
    {
      value: '24×7 Care',
      label: 'Residential & Transport',
      detail: 'Separate Boys & Girls Hostels · 3 GPS bus routes',
    },
  ];

  const facilitySpotlights = [
    {
      eyebrow: 'Boarding & Pastoral Care',
      title: 'Nirjuli Eco-Campus & Separate Residential Hostels',
      description:
        'A serene, gated campus on Doimukh Road featuring separate boys and girls residential wings, 24×7 resident wardens, CCTV security, and nutritious institutional dining.',
      image: heroCampusPhoto,
      to: '/facilities',
      cta: 'Explore Campus & Hostels',
    },
    {
      eyebrow: 'Academic Infrastructure',
      title: 'AI Robotics Studio & Interactive Smart Classrooms',
      description:
        'Dedicated computing terminals, robotics kits, digital interactive panels, and hands-on science laboratories built for inquiry-driven STEM learning.',
      image: academicFacilityPhoto,
      to: '/academics',
      cta: 'Explore AI & STEM Labs',
    },
    {
      eyebrow: 'Athletics & Knowledge',
      title: 'Sports Arena & Multilingual Knowledge Library',
      description:
        'Outdoor football & athletics grounds, badminton courts, yoga pavilion, and a peaceful multilingual reading library stocked with global literature and STEM journals.',
      image: sportsFacilityPhoto,
      to: '/facilities',
      cta: 'View All Facilities',
    },
  ];

  return (
    <div className="bg-[#F7F6F0]">
      {/* SECTION 2: CINEMATIC HERO BANNER */}
      <section className="relative bg-[#10291D] text-white overflow-hidden">
        {/* Background Campus Photography */}
        <div className="absolute inset-0">
          <img
            src={heroCampusPhoto}
            alt="Crownbridge International School Campus in Nirjuli, Itanagar"
            onError={(e) => applyImageFallbackOnce(e, VERIFIED_CAMPUS_PHOTO)}
            className="w-full h-full object-cover object-center scale-[1.01]"
          />
          {/* Measured Deep Forest Green architectural scrims for crisp readability */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#10291D]/95 via-[#10291D]/82 to-[#10291D]/45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#10291D]/85 via-transparent to-[#10291D]/40"
          />
        </div>

        {/* Hero Foreground Content */}
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-16 sm:pt-24 sm:pb-24 lg:pt-28 lg:pb-28">
          <div className="max-w-2xl space-y-6">
            {/* Champagne Gold Institutional Eyebrow */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-[0.14em] uppercase text-[#C5A46D]">
              <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
              <span>{siteSettings.heroBadge || "State's First AI Integrated School"}</span>
              <span aria-hidden="true" className="text-[#C5A46D]/60">·</span>
              <span>Session {siteSettings.academicSession}</span>
            </div>

            {/* Required Hero Headline */}
            <h1 className="font-display font-bold text-[2.15rem] sm:text-5xl lg:text-[3.35rem] leading-[1.09] tracking-[-0.025em] text-white text-balance">
              Where Global Vision Meets Future-Ready Education.
            </h1>

            {/* Required Supporting Text */}
            <p className="text-base sm:text-lg text-[#DCE6D8]/95 leading-[1.7] max-w-xl font-normal">
              Discover an environment where academic excellence, technology-driven learning and human values shape tomorrow&apos;s leaders.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/admissions"
                className="inline-flex items-center justify-center gap-2.5 bg-[#C5A46D] hover:bg-[#B8955C] text-[#10291D] font-semibold text-sm px-6 py-3.5 rounded-lg transition-colors whitespace-nowrap min-h-[48px]"
              >
                <span>Apply for Admissions</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>

              <Link
                to="/academics"
                className="inline-flex items-center justify-center gap-2.5 bg-white/10 hover:bg-white/18 backdrop-blur-xs text-white border border-white/30 font-medium text-sm px-6 py-3.5 rounded-lg transition-colors whitespace-nowrap min-h-[48px]"
              >
                <span>Explore Academics</span>
              </Link>

              {/* Optional Admin-Configured Hero Button */}
              {siteSettings.customHeroButtonActive &&
                siteSettings.customHeroButtonName &&
                (() => {
                  const internal = resolveInternalRoute(siteSettings.customHeroButtonUrl);
                  if (internal) {
                    return (
                      <Link
                        to={internal}
                        className="inline-flex items-center gap-2 bg-[#1C3B2A] hover:bg-[#234834] border border-[#C5A46D]/40 text-white text-sm font-medium px-5 py-3.5 rounded-lg transition-colors whitespace-nowrap min-h-[48px]"
                      >
                        <span>{siteSettings.customHeroButtonName}</span>
                        <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
                      </Link>
                    );
                  }
                  const safeHref = resolveSafeUrl(siteSettings.customHeroButtonUrl, '');
                  if (!safeHref) return null;
                  return (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#1C3B2A] hover:bg-[#234834] border border-[#C5A46D]/40 text-white text-sm font-medium px-5 py-3.5 rounded-lg transition-colors whitespace-nowrap min-h-[48px]"
                    >
                      <span>{siteSettings.customHeroButtonName}</span>
                      <ExternalLink className="w-4 h-4 text-[#C5A46D]" />
                    </a>
                  );
                })()}
            </div>

            {/* Quiet Institutional Metadata & Optional Admin Portals */}
            <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#DCE6D8]/85">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                <span>Nirjuli, Itanagar · Arunachal Pradesh</span>
              </span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span>Day Scholars &amp; Separate Residential Hostels</span>

              {siteSettings.showResultsPortal &&
                siteSettings.resultsPortalUrl &&
                (() => {
                  const internal = resolveInternalRoute(siteSettings.resultsPortalUrl);
                  if (internal) {
                    return (
                      <Link
                        to={internal}
                        className="inline-flex items-center gap-1 text-[#C5A46D] hover:text-white font-medium transition-colors"
                      >
                        <span>Exam Results Portal</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    );
                  }
                  const safeHref = resolveSafeUrl(siteSettings.resultsPortalUrl, '');
                  if (!safeHref) return null;
                  return (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#C5A46D] hover:text-white font-medium transition-colors"
                    >
                      <span>Exam Results Portal</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  );
                })()}

              {siteSettings.customNavButtonActive &&
                siteSettings.customNavButtonName &&
                (() => {
                  const internal = resolveInternalRoute(siteSettings.customNavButtonUrl);
                  if (internal) {
                    return (
                      <Link
                        to={internal}
                        className="inline-flex items-center gap-1 text-[#C5A46D] hover:text-white font-medium transition-colors"
                      >
                        <span>{siteSettings.customNavButtonName}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    );
                  }
                  const safeHref = resolveSafeUrl(siteSettings.customNavButtonUrl, '');
                  if (!safeHref) return null;
                  return (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#C5A46D] hover:text-white font-medium transition-colors"
                    >
                      <span>{siteSettings.customNavButtonName}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  );
                })()}
            </div>
          </div>
        </div>

        {/* Live Notice Bar — Docked cleanly along bottom edge of Hero when active notices exist */}
        {availableNotices.length > 0 && (
          <div className="relative bg-[#1C3B2A]/95 border-t border-[#C5A46D]/25">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <Bell className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                <span className="font-semibold tracking-[0.08em] uppercase text-[#C5A46D] shrink-0">
                  Notice
                </span>
                <span aria-hidden="true" className="text-white/30 shrink-0">·</span>
                <span className="text-white/95 font-medium truncate">
                  {availableNotices[0].title}
                </span>
              </div>
              <Link
                to="/notices"
                className="shrink-0 font-semibold text-[#C5A46D] hover:text-white inline-flex items-center gap-1 transition-colors whitespace-nowrap"
              >
                <span>All Circulars ({availableNotices.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* SECTION 3: SCHOOL INTRODUCTION & ABOUT CROWNBRIDGE */}
      <section className="py-16 sm:py-24 bg-[#F7F6F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Left Editorial Narrative */}
              <div className="lg:col-span-6 space-y-6">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1C3B2A]">
                    About Crownbridge
                  </p>
                </div>

                <h2 className="font-display font-bold text-3xl sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] text-[#10291D] text-balance">
                  Bridging Knowledge to Global Excellence in Arunachal Pradesh
                </h2>

                <p className="text-[15.5px] text-[#252B27]/85 leading-[1.75]">
                  Located on Doimukh Road in Nirjuli, Itanagar, Crownbridge International School brings together structured CBSE &amp; NCF 2023 academics, Arunachal Pradesh&apos;s pioneering AI-integrated classrooms, and a 5-language global communication curriculum from Pre-Nursery through Class 10.
                </p>

                <p className="text-[15px] text-[#252B27]/80 leading-[1.75]">
                  Designed for both day scholars and residential boarders, our campus pairs disciplined scholarly standards with warm pastoral mentorship—nurturing confident communicators, ethical thinkers, and compassionate leaders.
                </p>

                {/* Institutional Vision Pull Quote (clean top/bottom hairline rules) */}
                <blockquote className="py-4 border-y border-[#DCE6D8]">
                  <p className="text-sm sm:text-[15px] italic text-[#10291D] leading-relaxed">
                    &ldquo;{VISION_MISSION.vision.quote}&rdquo;
                  </p>
                </blockquote>

                <div className="flex flex-wrap items-center gap-6 pt-1">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#10291D] hover:text-[#1C3B2A] group transition-colors"
                  >
                    <span className="border-b border-[#C5A46D] pb-0.5">
                      Explore Our Heritage &amp; Leadership
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#C5A46D] group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link
                    to="/classes"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#252B27]/75 hover:text-[#10291D] transition-colors"
                  >
                    <span>Classes Pre-Nursery to 10</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Right Framed Genuine Campus Photograph */}
              <div className="lg:col-span-6">
                <figure className="bg-white rounded-2xl p-3 border border-[#DCE6D8] shadow-[0_12px_36px_rgba(16,41,29,0.06)]">
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#10291D]">
                    <img
                      src={VERIFIED_CAMPUS_PHOTO}
                      alt="Crownbridge International School Campus & Administrative Block, Nirjuli"
                      onError={(e) =>
                        applyImageFallbackOnce(e, SCHOOL_ASSETS.feesPamphlet)
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="flex items-center justify-between gap-4 px-2 pt-3 pb-1 text-xs text-[#252B27]/75">
                    <span className="font-medium text-[#10291D]">
                      Crownbridge Campus · Nirjuli Village-I, Borum
                    </span>
                    <span className="text-[#1C3B2A] font-medium shrink-0">
                      Day &amp; Residential
                    </span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 4: SCHOOL STATISTICS (VERIFIED INFORMATION ONLY) */}
      <section className="bg-[#10291D] text-white border-y border-[#C5A46D]/25">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:gap-8 lg:gap-0 lg:divide-x divide-white/12">
              {verifiedStats.map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`${
                    idx === 0
                      ? 'pb-6 sm:pb-0 lg:pr-8'
                      : idx === verifiedStats.length - 1
                      ? 'pt-6 sm:pt-0 lg:pl-8'
                      : 'py-6 sm:py-0 lg:px-8'
                  }`}
                >
                  <div className="font-display font-bold text-3xl sm:text-[2rem] text-[#C5A46D] tracking-tight tabular-nums">
                    {stat.value}
                  </div>
                  <div className="font-display font-semibold text-sm text-white mt-2">
                    {stat.label}
                  </div>
                  <p className="text-xs text-[#DCE6D8]/75 leading-relaxed mt-1.5">
                    {stat.detail}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 5: EDUCATIONAL PHILOSOPHY (FOUR PREMIUM FEATURE CARDS) */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl space-y-3">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1C3B2A]">
                    Educational Philosophy
                  </p>
                </div>
                <h2 className="font-display font-bold text-3xl sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] text-[#10291D]">
                  Four Pillars of a Crownbridge Education
                </h2>
              </div>
              <p className="text-sm text-[#252B27]/75 max-w-sm leading-relaxed">
                Every stage of schooling balances academic depth with ethical values, global communication, and hands-on discovery.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {philosophyCards.map((card, idx) => {
              const IconComp = card.icon;
              return (
                <Reveal key={card.title} delay={idx * 0.06}>
                  <Link
                    to={card.to}
                    className="group h-full bg-[#F7F6F0] hover:bg-white rounded-2xl p-7 border border-[#DCE6D8] hover:border-[#C5A46D] transition-all duration-300 flex flex-col justify-between hover:shadow-[0_12px_32px_rgba(16,41,29,0.07)]"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <span className="w-11 h-11 rounded-xl bg-[#10291D] text-[#C5A46D] flex items-center justify-center shrink-0">
                          <IconComp className="w-5 h-5" />
                        </span>
                        <span className="font-mono text-xs font-medium text-[#C5A46D] tracking-wider">
                          {card.index}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-lg text-[#10291D] leading-snug mb-3">
                        {card.title}
                      </h3>

                      <p className="text-sm text-[#252B27]/80 leading-[1.68]">
                        {card.summary}
                      </p>
                    </div>

                    <div className="pt-6 mt-6 border-t border-[#DCE6D8]/80 flex items-center justify-between text-xs font-semibold text-[#10291D] group-hover:text-[#1C3B2A]">
                      <span>Explore Pillar</span>
                      <ArrowRight className="w-4 h-4 text-[#C5A46D] group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6: ACADEMIC PROGRAMMES & AI-INTEGRATED LEARNING */}
      <section className="py-16 sm:py-24 bg-[#F7F6F0] border-t border-[#DCE6D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Column: 5-Language Global Curriculum */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1C3B2A]">
                    Academic Programmes
                  </p>
                </div>

                <h2 className="font-display font-bold text-3xl sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] text-[#10291D] text-balance">
                  5-Language Global Communication &amp; Structured CBSE Stages
                </h2>

                <p className="text-[15px] text-[#252B27]/80 leading-[1.7]">
                  Alongside English and Hindi mastery, Crownbridge students build real conversational and cultural fluency in German, Japanese, and Korean—opening pathways to international scholarships and Asian–European STEM corridors.
                </p>

                {/* Clean 5-Language Index */}
                <div className="bg-white rounded-2xl border border-[#DCE6D8] divide-y divide-[#DCE6D8]/80 overflow-hidden">
                  {FIVE_LANGUAGES.map((lang) => (
                    <div
                      key={lang.name}
                      className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#F7F6F0]/60 transition-colors"
                    >
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="font-mono text-xs text-[#C5A46D] shrink-0">
                          {lang.index}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2.5 flex-wrap">
                            <span className="font-display font-bold text-base text-[#10291D]">
                              {lang.name}
                            </span>
                            <span className="text-sm text-[#1C3B2A]/80 font-medium">
                              {lang.nativeScript}
                            </span>
                          </div>
                          <p className="text-xs text-[#252B27]/70 truncate mt-0.5">
                            {lang.landmark}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-[#1C3B2A] shrink-0 hidden sm:inline">
                        {lang.role}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    to="/academics"
                    className="inline-flex items-center gap-2 bg-[#10291D] hover:bg-[#1C3B2A] text-white text-sm font-semibold px-5 py-3 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <span>Explore Full Curriculum</span>
                    <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
                  </Link>
                  <Link
                    to="/classes"
                    className="inline-flex items-center gap-2 bg-white hover:bg-[#DCE6D8]/35 text-[#10291D] border border-[#DCE6D8] text-sm font-semibold px-5 py-3 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Layers className="w-4 h-4 text-[#1C3B2A]" />
                    <span>View All 5 Academic Wings</span>
                  </Link>
                </div>
              </div>

              {/* Right Column: AI-Integrated Learning & Academic Portals */}
              <div className="lg:col-span-5 space-y-5">
                <div className="bg-[#10291D] text-white rounded-2xl p-7 sm:p-8 border border-[#C5A46D]/25 space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[#C5A46D]">
                      AI &amp; Robotics Studio
                    </span>
                    <Cpu className="w-5 h-5 text-[#C5A46D]" />
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-2xl leading-tight text-white">
                      Technology-Driven Learning from Primary to Class 10
                    </h3>
                    <p className="text-sm text-[#DCE6D8]/85 leading-relaxed mt-3">
                      As Arunachal Pradesh&apos;s first AI-integrated school, computational thinking is woven into everyday inquiry through hands-on robotics, adaptive diagnostics, and guided STEM experiments.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    {[
                      { label: 'Early Coding', detail: 'Scratch & Logic Games' },
                      { label: 'Secondary AI', detail: 'Python & Algorithms' },
                      { label: 'Robotics Lab', detail: 'Sensors & Prototypes' },
                      { label: 'Smart Boards', detail: 'Interactive Visual Labs' },
                    ].map((module) => (
                      <div
                        key={module.label}
                        className="bg-[#1C3B2A] rounded-xl p-3.5 border border-white/10"
                      >
                        <div className="font-display font-semibold text-sm text-white">
                          {module.label}
                        </div>
                        <div className="text-xs text-[#DCE6D8]/75 mt-0.5">
                          {module.detail}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Essential Academic Portals */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Link
                    to="/learning-resources"
                    className="group bg-white hover:border-[#C5A46D] border border-[#DCE6D8] rounded-xl p-4 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-lg bg-[#F7F6F0] text-[#10291D] flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4 text-[#1C3B2A]" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#10291D] truncate">
                          NCERT Resources
                        </div>
                        <div className="text-xs text-[#252B27]/65 truncate tabular-nums">
                          {activeLearningResourcesCount} curated links
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#C5A46D] group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </Link>

                  <Link
                    to="/downloads"
                    className="group bg-white hover:border-[#C5A46D] border border-[#DCE6D8] rounded-xl p-4 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-lg bg-[#F7F6F0] text-[#10291D] flex items-center justify-center shrink-0">
                        <Download className="w-4 h-4 text-[#1C3B2A]" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#10291D] truncate">
                          Downloads &amp; Forms
                        </div>
                        <div className="text-xs text-[#252B27]/65 truncate tabular-nums">
                          {activeDownloadsCount} official files
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#C5A46D] group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 7: CAMPUS FACILITIES WITH LARGE PHOTOGRAPHY */}
      <section className="py-16 sm:py-24 bg-white border-t border-[#DCE6D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl space-y-3">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1C3B2A]">
                    Campus &amp; Infrastructure
                  </p>
                </div>
                <h2 className="font-display font-bold text-3xl sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] text-[#10291D]">
                  Thoughtfully Designed Spaces for Learning &amp; Living
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/facilities"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#10291D] hover:text-[#1C3B2A] transition-colors whitespace-nowrap"
                >
                  <span>Explore All 8 Facilities</span>
                  <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
                </Link>
                <span aria-hidden="true" className="text-[#DCE6D8]">|</span>
                <Link
                  to="/transport"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#252B27]/75 hover:text-[#10291D] transition-colors whitespace-nowrap"
                >
                  <Bus className="w-4 h-4 text-[#1C3B2A]" />
                  <span>GPS Bus Routes</span>
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Featured Large Photographic Facility Grid */}
          <div className="space-y-6">
            {/* Lead Wide Spotlight */}
            <Reveal>
              <Link
                to={facilitySpotlights[0].to}
                className="group grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-[#10291D] text-white border border-[#10291D] hover:border-[#C5A46D] transition-all"
              >
                <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[360px] overflow-hidden">
                  <img
                    src={facilitySpotlights[0].image}
                    alt={facilitySpotlights[0].title}
                    onError={(e) =>
                      applyImageFallbackOnce(e, VERIFIED_CAMPUS_PHOTO)
                    }
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                  />
                </div>
                <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between bg-[#10291D]">
                  <div className="space-y-4">
                    <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#C5A46D]">
                      {facilitySpotlights[0].eyebrow}
                    </p>
                    <h3 className="font-display font-bold text-2xl sm:text-[1.65rem] leading-snug text-white">
                      {facilitySpotlights[0].title}
                    </h3>
                    <p className="text-sm text-[#DCE6D8]/85 leading-[1.7]">
                      {facilitySpotlights[0].description}
                    </p>
                  </div>
                  <div className="pt-8 flex items-center gap-2 text-sm font-semibold text-[#C5A46D] group-hover:text-white transition-colors">
                    <span>{facilitySpotlights[0].cta}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </Reveal>

            {/* Two Large Companion Facility Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {facilitySpotlights.slice(1).map((item, idx) => (
                <Reveal key={item.title} delay={idx * 0.08}>
                  <Link
                    to={item.to}
                    className="group h-full flex flex-col bg-[#F7F6F0] rounded-2xl overflow-hidden border border-[#DCE6D8] hover:border-[#C5A46D] transition-all hover:shadow-[0_12px_32px_rgba(16,41,29,0.06)]"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#10291D]">
                      <img
                        src={item.image}
                        alt={item.title}
                        onError={(e) =>
                          applyImageFallbackOnce(e, libraryFacilityPhoto)
                        }
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                      />
                    </div>
                    <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#1C3B2A]">
                          {item.eyebrow}
                        </p>
                        <h3 className="font-display font-bold text-xl text-[#10291D] mt-2 leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#252B27]/80 leading-relaxed mt-2.5">
                          {item.description}
                        </p>
                      </div>
                      <div className="pt-5 mt-5 border-t border-[#DCE6D8] flex items-center justify-between text-xs font-semibold text-[#10291D]">
                        <span>{item.cta}</span>
                        <ArrowRight className="w-4 h-4 text-[#C5A46D] group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>

            {/* Quiet Campus Assurance Strip */}
            <Reveal delay={0.1}>
              <div className="bg-[#F7F6F0] rounded-xl border border-[#DCE6D8] px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#252B27]">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <span className="inline-flex items-center gap-2 font-medium text-[#10291D]">
                    <ShieldCheck className="w-4 h-4 text-[#1C3B2A]" />
                    <span>24×7 CCTV Monitored Gated Campus</span>
                  </span>
                  <span aria-hidden="true" className="hidden sm:inline text-[#DCE6D8]">·</span>
                  <span>Separate Boys &amp; Girls Hostels</span>
                  <span aria-hidden="true" className="hidden sm:inline text-[#DCE6D8]">·</span>
                  <span>GPS School Buses across Nirjuli, Doimukh, Naharlagun &amp; Itanagar</span>
                </div>
                <Link
                  to="/transport"
                  className="font-semibold text-[#10291D] hover:text-[#1C3B2A] inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <span>Transport Routes</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C5A46D]" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 8: STUDENT LIFE & IMAGE GALLERY (Admin-controlled visibility) */}
      {siteSettings.campusLifeActive !== false && activeGallery.length > 0 && (
        <section className="py-16 sm:py-24 bg-[#F7F6F0] border-t border-[#DCE6D8]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                    <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1C3B2A]">
                      Student Life &amp; Gallery
                    </p>
                  </div>
                  <h2 className="font-display font-bold text-3xl sm:text-[2.25rem] leading-[1.15] tracking-[-0.02em] text-[#10291D]">
                    Moments Across Crownbridge
                  </h2>
                </div>
                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#10291D] hover:text-[#1C3B2A] self-start sm:self-auto whitespace-nowrap"
                >
                  <span>View Complete Gallery ({activeGallery.length})</span>
                  <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {activeGallery.slice(0, 3).map((item, idx) => (
                <Reveal key={item.id} delay={idx * 0.07}>
                  <GalleryCardItem
                    item={item}
                    onOpenLightbox={onOpenGalleryLightbox}
                    aspectClass="aspect-[4/3]"
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 9: ADMISSIONS CALL-TO-ACTION SECTION */}
      <section className="py-16 sm:py-24 bg-white border-t border-[#DCE6D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative rounded-2xl bg-[#10291D] text-white border border-[#C5A46D]/30 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-25"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 90% 15%, rgba(197, 164, 109, 0.35), transparent 50%)',
                }}
              />

              <div className="relative p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                    <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#C5A46D]">
                      Admissions Open · Session {siteSettings.academicSession}
                    </p>
                  </div>

                  <h2 className="font-display font-bold text-3xl sm:text-[2.25rem] leading-[1.14] tracking-[-0.02em] text-white text-balance">
                    Begin Your Child&apos;s Journey at Crownbridge International School
                  </h2>

                  <p className="text-sm sm:text-[15.5px] text-[#DCE6D8]/90 leading-[1.7] max-w-xl">
                    Registrations are open for Pre-Nursery to Class 10 for both Day Scholars and Residential Hostel students. Schedule a campus tour on Doimukh Road, Nirjuli or submit your enquiry online.
                  </p>

                  <div className="flex flex-wrap items-center gap-3.5 pt-2">
                    <Link
                      to="/admissions"
                      className="inline-flex items-center gap-2.5 bg-[#C5A46D] hover:bg-[#B8955C] text-[#10291D] font-semibold text-sm px-6 py-3.5 rounded-lg transition-colors whitespace-nowrap min-h-[48px]"
                    >
                      <span>Start Admission Enquiry</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>

                    <Link
                      to="/downloads"
                      className="inline-flex items-center gap-2 bg-[#1C3B2A] hover:bg-[#234834] text-white border border-white/15 font-medium text-sm px-5 py-3.5 rounded-lg transition-colors whitespace-nowrap min-h-[48px]"
                    >
                      <Download className="w-4 h-4 text-[#C5A46D]" />
                      <span>Official Prospectus</span>
                    </Link>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-[#DCE6D8] hover:text-[#C5A46D] px-2 py-3 transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 text-[#C5A46D]" />
                      <span>WhatsApp Desk</span>
                    </a>
                  </div>
                </div>

                {/* Right: 4-Step Enrollment Preview */}
                <div className="lg:col-span-5">
                  <div className="bg-[#1C3B2A]/90 rounded-xl border border-white/10 p-6 space-y-4">
                    <div className="text-xs font-semibold tracking-[0.12em] uppercase text-[#C5A46D]">
                      4-Step Admission Process
                    </div>
                    <ol className="space-y-3.5">
                      {ADMISSION_PROCESS.map((item) => (
                        <li
                          key={item.step}
                          className="flex items-start gap-3.5 text-sm"
                        >
                          <span className="font-mono text-xs font-semibold text-[#C5A46D] pt-0.5 shrink-0">
                            {item.step}
                          </span>
                          <span className="text-white/95 font-medium leading-snug">
                            {item.title}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

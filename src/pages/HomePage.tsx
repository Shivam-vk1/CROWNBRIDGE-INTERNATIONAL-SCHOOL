import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Bus,
  ChevronRight,
  Cpu,
  Download,
  ExternalLink,
  Globe,
  GraduationCap,
  MapPin,
  MessageCircle,
  Play,
} from 'lucide-react';
import {
  GalleryItem,
  NoticeItem,
  SiteSettingsData,
} from '../data/schoolData';
import {
  BannerGlowVisual,
  HeroOrbitalVisual,
  ProgramCardIllustration,
} from '../components/BrandVisuals';
import GalleryCardItem from '../components/GalleryCardItem';

interface HomePageProps {
  siteSettings: SiteSettingsData;
  availableNotices: NoticeItem[];
  activeGallery: GalleryItem[];
  activeDownloadsCount: number;
  activeLearningResourcesCount: number;
  whatsappUrl: string;
  onOpenGalleryLightbox: (item: GalleryItem, slideIdx: number) => void;
}

export default function HomePage({
  siteSettings,
  availableNotices,
  activeGallery,
  activeDownloadsCount,
  activeLearningResourcesCount,
  whatsappUrl,
  onOpenGalleryLightbox,
}: HomePageProps) {
  const navigate = useNavigate();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      {/* Subtle Live Notice Line (Only shown when active notices exist in Firestore) */}
      {availableNotices.length > 0 && (
        <div className="pt-5">
          <div className="flex items-center justify-between gap-4 px-4 py-2.5 rounded-xl bg-[#F1F7E9] border border-[#DDECC9] text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-semibold text-[#4A992D] shrink-0">Notice</span>
              <span aria-hidden="true" className="text-[#9AB585]">·</span>
              <span className="text-[#111A14] font-medium truncate">
                {availableNotices[0].title}
              </span>
            </div>
            <Link
              to="/notices"
              className="shrink-0 font-semibold text-[#111A14] hover:text-[#4A992D] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>All ({availableNotices.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* 1. HERO SECTION — Clean 2-Column Split on Crisp Light Canvas */}
      <section className="py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] font-semibold tracking-wider uppercase text-[#4A992D] bg-[#EEF7E4] inline-block px-3 py-1 rounded-md">
              {siteSettings.heroBadge || "State's First AI Integrated School"}
            </p>

            {/* Compact, well-proportioned display headline */}
            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.12] tracking-tight text-[#111A14] text-balance">
              Bridging Knowledge
              <span className="block">to Global</span>
              <span className="block text-[#4A992D]">Excellence</span>
            </h1>

            <p className="text-sm sm:text-[15px] text-[#4B5550] leading-relaxed max-w-md">
              Crownbridge International School in Nirjuli, Itanagar blends CBSE academics with hands-on AI labs, a 5-language immersion curriculum, and secure residential boarding from Pre-Nursery to Class 10.
            </p>

            {/* Primary + Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/admissions"
                className="inline-flex items-center gap-3 bg-[#111A14] hover:bg-[#1E2E24] text-white pl-5 pr-2.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
              >
                <span>Admission Enquiry</span>
                <span className="w-6 h-6 rounded-full bg-[#9BE14B] text-[#111A14] flex items-center justify-center shrink-0">
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </Link>

              <Link
                to="/academics"
                className="inline-flex items-center gap-2.5 bg-white hover:bg-[#F5F7F4] text-[#111A14] border border-[#DCE3D8] pl-4 pr-2.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
              >
                <span>Explore Programs</span>
                <span className="w-6 h-6 rounded-full border border-[#111A14]/20 text-[#111A14] flex items-center justify-center shrink-0">
                  <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                </span>
              </Link>

              {/* Optional Dynamic Hero Button configured from Admin */}
              {siteSettings.customHeroButtonActive && siteSettings.customHeroButtonName && (
                <a
                  href={siteSettings.customHeroButtonUrl || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 bg-[#EEF7E4] hover:bg-[#E1F1CE] text-[#111A14] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>{siteSettings.customHeroButtonName}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#4A992D]" />
                </a>
              )}
            </div>

            {/* Dynamic Results Portal or Custom Nav link surfaced quietly if enabled in Admin */}
            {(siteSettings.showResultsPortal && siteSettings.resultsPortalUrl) ||
            (siteSettings.customNavButtonActive && siteSettings.customNavButtonName) ? (
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-[#4B5550]">
                {siteSettings.showResultsPortal && siteSettings.resultsPortalUrl && (
                  <a
                    href={siteSettings.resultsPortalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#111A14] hover:text-[#4A992D] underline underline-offset-4"
                  >
                    <span>Exam Results Portal</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                {siteSettings.customNavButtonActive && siteSettings.customNavButtonName && (
                  <a
                    href={siteSettings.customNavButtonUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#111A14] hover:text-[#4A992D] underline underline-offset-4"
                  >
                    <span>{siteSettings.customNavButtonName}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ) : null}
          </div>

          {/* Right Editorial Visual Composition */}
          <div className="lg:col-span-6">
            <HeroOrbitalVisual onNavigate={(p) => navigate(`/${p}`)} />
          </div>
        </div>
      </section>

      {/* 2. HORIZONTAL LANGUAGES & CURRICULUM STRIP */}
      <section className="mb-16">
        <div className="bg-[#F3F4F2] rounded-2xl px-6 sm:px-10 py-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          {[
            { label: 'English', sub: 'Global' },
            { label: 'हिन्दी', sub: 'Hindi' },
            { label: 'Deutsch', sub: 'German' },
            { label: '日本語', sub: 'Japanese' },
            { label: '한국어', sub: 'Korean' },
            { label: 'CBSE + AI', sub: 'Pre-Nur–10' },
          ].map((item) => (
            <Link
              key={item.label}
              to="/academics"
              className="group inline-flex items-baseline gap-1.5 text-[#1A241E] hover:text-[#4A992D] transition-colors whitespace-nowrap"
            >
              <span className="font-display font-bold text-base sm:text-lg tracking-tight">
                {item.label}
              </span>
              <span className="text-[11px] font-medium text-[#6B746F] group-hover:text-[#4A992D]">
                {item.sub}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. CORE PROGRAMS 4-CARD GRID */}
      <section className="mb-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="text-[11px] font-semibold tracking-wider uppercase text-[#4A992D]">
            Our Programs
          </p>
          <h2 className="font-display font-bold text-2xl sm:text-[1.85rem] tracking-tight text-[#111A14] mt-1.5 text-balance">
            Education Built for Tomorrow
          </h2>
          <p className="text-xs sm:text-sm text-[#5A655E] mt-2 leading-relaxed">
            Structured CBSE academics paired with computational thinking, global languages, and residential safety.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              variant: 'ai' as const,
              title: 'AI & Robotics Curriculum',
              desc: 'Hands-on computational labs, Scratch & Python modules, and guided STEM projects.',
              bg: 'bg-[#F1F7E9]',
              to: '/academics',
            },
            {
              variant: 'classes' as const,
              title: 'Classes Pre-Nur to 10',
              desc: 'Foundational kindergarten through secondary preparation with NCERT & CBSE standards.',
              bg: 'bg-[#F5F6F4]',
              to: '/classes',
            },
            {
              variant: 'languages' as const,
              title: '5-Language Immersion',
              desc: 'Daily fluency across English, Hindi, German, Japanese, and Korean from primary years.',
              bg: 'bg-[#F5F6F4]',
              to: '/academics',
            },
            {
              variant: 'campus' as const,
              title: 'Hostels & Safe Transport',
              desc: 'Separate monitored boys & girls boarding with GPS-tracked buses across Itanagar.',
              bg: 'bg-[#F1F7E9]',
              to: '/facilities',
            },
          ].map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className={`group ${card.bg} rounded-2xl p-6 flex flex-col justify-between min-h-[275px] border border-transparent hover:border-[#C5E0A5] transition-all`}
            >
              <div className="pt-2 pb-5">
                <ProgramCardIllustration variant={card.variant} />
              </div>
              <div>
                <h3 className="font-display font-semibold text-base text-[#111A14] leading-snug mb-1.5">
                  {card.title}
                </h3>
                <p className="text-xs text-[#55615A] leading-relaxed mb-5">
                  {card.desc}
                </p>
                <div className="flex items-center justify-between text-xs font-semibold text-[#111A14]">
                  <span>Learn more</span>
                  <span className="w-7 h-7 rounded-full bg-[#111A14] text-white group-hover:bg-[#4A992D] transition-colors flex items-center justify-center shrink-0">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. DARK OBSIDIAN-FOREST CTA BANNER */}
      <section className="mb-16">
        <div className="rounded-3xl bg-gradient-to-r from-[#0E1812] via-[#132619] to-[#264A1E] text-white px-7 py-9 sm:px-11 sm:py-10 flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden">
          <div className="max-w-lg space-y-3.5">
            <h2 className="font-display font-bold text-2xl sm:text-[1.75rem] leading-tight tracking-tight text-white">
              Admissions Open for Session {siteSettings.academicSession}
            </h2>
            <p className="text-xs sm:text-sm text-[#CBD6CE] leading-relaxed">
              Connect with our Nirjuli campus admissions office to schedule a personal tour, review the 4-step enrollment roadmap, or download the official school prospectus.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/admissions"
                className="inline-flex items-center gap-2.5 bg-[#9BE14B] hover:bg-[#8CD63B] text-[#111A14] font-semibold text-xs sm:text-sm pl-5 pr-2.5 py-2.5 rounded-full transition-colors whitespace-nowrap"
              >
                <span>Start Admission Enquiry</span>
                <span className="w-6 h-6 rounded-full bg-[#111A14] text-[#9BE14B] flex items-center justify-center shrink-0">
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </Link>

              <Link
                to="/downloads"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D5E2D8] hover:text-[#9BE14B] px-3 py-2 transition-colors whitespace-nowrap"
              >
                <span>View Prospectus &amp; Forms</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <BannerGlowVisual />
        </div>
      </section>

      {/* 5. DARK 3-COLUMN HIGHLIGHTS PANEL */}
      <section className="mb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] font-semibold tracking-wider uppercase text-[#4A992D]">
              Institutional Highlights
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-[1.85rem] tracking-tight text-[#111A14] mt-1">
              Key Pillars &amp; School Portals
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5A655E] max-w-xs leading-relaxed">
            Explore our verified academic resources, live notices, and campus facilities across Nirjuli.
          </p>
        </div>

        <div className="bg-[#0F1813] text-white rounded-3xl p-7 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10">
            {/* Column 1 */}
            <div className="pb-6 md:pb-0 md:pr-8 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#D6E2D9]">
                  <Cpu className="w-4 h-4 text-[#9BE14B]" />
                  <span>AI-Integrated Campus</span>
                </div>
                <div className="font-display font-bold text-3xl text-[#9BE14B] tabular-nums">
                  1st in State
                </div>
                <p className="text-xs text-[#A9B7AD] leading-relaxed">
                  Smart classrooms, coding labs, and official NCERT &amp; CBSE digital study portals for Pre-Primary to Class 10.
                </p>
              </div>
              <Link
                to="/learning-resources"
                className="inline-flex items-center gap-2 text-xs font-semibold text-white hover:text-[#9BE14B] transition-colors w-fit"
              >
                <span>Open Learning Hub</span>
                <span className="w-5 h-5 rounded-full bg-[#9BE14B] text-[#111A14] flex items-center justify-center">
                  <ChevronRight className="w-3 h-3" />
                </span>
              </Link>
            </div>

            {/* Column 2 */}
            <div className="py-6 md:py-0 md:px-8 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#D6E2D9]">
                  <Globe className="w-4 h-4 text-[#9BE14B]" />
                  <span>Multilingual Readiness</span>
                </div>
                <div className="font-display font-bold text-3xl text-[#9BE14B] tabular-nums">
                  5 Languages
                </div>
                <p className="text-xs text-[#A9B7AD] leading-relaxed">
                  English, Hindi, German, Japanese, and Korean woven into structured speaking labs and cultural exchange.
                </p>
              </div>
              <Link
                to="/academics"
                className="inline-flex items-center gap-2 text-xs font-semibold text-white hover:text-[#9BE14B] transition-colors w-fit"
              >
                <span>Explore Curriculum</span>
                <span className="w-5 h-5 rounded-full bg-[#9BE14B] text-[#111A14] flex items-center justify-center">
                  <ChevronRight className="w-3 h-3" />
                </span>
              </Link>
            </div>

            {/* Column 3 */}
            <div className="pt-6 md:pt-0 md:pl-8 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#D6E2D9]">
                  <Bell className="w-4 h-4 text-[#9BE14B]" />
                  <span>Live Administration Updates</span>
                </div>
                <div className="font-display font-bold text-3xl text-[#9BE14B] tabular-nums">
                  {availableNotices.length > 0 ? `${availableNotices.length} Active` : 'Real-Time'}
                </div>
                <p className="text-xs text-[#A9B7AD] leading-relaxed">
                  Direct official notices, examination dates, PDF syllabi, and GPS-tracked school bus coverage maps.
                </p>
              </div>
              <Link
                to="/notices"
                className="inline-flex items-center gap-2 text-xs font-semibold text-white hover:text-[#9BE14B] transition-colors w-fit"
              >
                <span>View Notice Board</span>
                <span className="w-5 h-5 rounded-full bg-[#9BE14B] text-[#111A14] flex items-center justify-center">
                  <ChevronRight className="w-3 h-3" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. QUICK DIRECTORY ROW FOR ESSENTIAL SCHOOL PORTALS */}
      <section className="mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: BookOpen,
              title: 'NCERT Resources',
              sub: `${activeLearningResourcesCount} study links`,
              to: '/learning-resources',
            },
            {
              icon: Download,
              title: 'Downloads & Forms',
              sub: `${activeDownloadsCount} official PDFs`,
              to: '/downloads',
            },
            {
              icon: Bus,
              title: 'Bus Transport',
              sub: 'Nirjuli · Doimukh · Itanagar',
              to: '/transport',
            },
            {
              icon: GraduationCap,
              title: 'About & Vision',
              sub: 'Philosophy & leadership',
              to: '/about',
            },
          ].map((portal) => {
            const IconComp = portal.icon;
            return (
              <Link
                key={portal.title}
                to={portal.to}
                className="group bg-white hover:bg-[#F7FAF3] border border-[#E5EAE2] hover:border-[#C5E0A5] rounded-2xl p-4 text-left flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-[#F1F7E9] text-[#111A14] flex items-center justify-center shrink-0">
                    <IconComp className="w-4.5 h-4.5 text-[#4A992D]" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#111A14] truncate">{portal.title}</div>
                    <div className="text-xs text-[#647069] truncate">{portal.sub}</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#647069] group-hover:text-[#111A14] group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* 7. LIVE CAMPUS GALLERY PREVIEW (Toggled ON/OFF via Admin) */}
      {siteSettings.campusLifeActive !== false && activeGallery.length > 0 && (
        <section className="mb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[11px] font-semibold tracking-wider uppercase text-[#4A992D]">
                Campus Life
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-[1.85rem] tracking-tight text-[#111A14] mt-1">
                Moments Across Crownbridge
              </h2>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#111A14] hover:text-[#4A992D] self-start sm:self-auto"
            >
              <span>View all albums ({activeGallery.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {activeGallery.slice(0, 3).map((item) => (
              <GalleryCardItem
                key={item.id}
                item={item}
                onOpenLightbox={onOpenGalleryLightbox}
              />
            ))}
          </div>
        </section>
      )}

      {/* 8. PRE-FOOTER SOFT MINT CTA STRIP */}
      <section>
        <div className="bg-[#EEF7E4] rounded-2xl px-6 py-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#9BE14B] text-[#111A14] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-[#111A14]">
                Ready to visit Crownbridge International School?
              </h3>
              <p className="text-xs text-[#4B5550] mt-0.5">
                Doimukh Road, behind SP Office, Nirjuli, Itanagar · Schedule a campus tour or speak with admissions.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/admissions"
              className="inline-flex items-center gap-2.5 bg-[#111A14] hover:bg-[#1E2E24] text-white pl-4 pr-2.5 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <span>Let&apos;s Talk</span>
              <span className="w-5 h-5 rounded-full bg-[#9BE14B] text-[#111A14] flex items-center justify-center shrink-0">
                <ChevronRight className="w-3 h-3" />
              </span>
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 bg-white hover:bg-[#F7FAF3] border border-[#CFE4B7] text-[#111A14] px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#4A992D]" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

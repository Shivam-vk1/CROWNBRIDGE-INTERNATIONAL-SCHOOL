import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Bell,
  Building2,
  Bus,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Globe,
  GraduationCap,
  Layers,
  MapPin,
  Phone,
  Quote,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  ACHIEVEMENTS_AWARDS,
  DEFAULT_FEES,
  FIVE_LANGUAGES,
  GalleryItem,
  NoticeItem,
  SCHOOL_ASSETS,
  SiteSettingsData,
} from '../data/schoolData';
import Reveal from '../components/Reveal';
import {
  applyImageFallbackOnce,
  formatTelHref,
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
  onSelectClassForAdmission?: (className: string) => void;
}

const HERO_SLIDES = [
  {
    id: 'ai-studio',
    image: SCHOOL_ASSETS.aiLab,
    fallback: SCHOOL_ASSETS.library,
    tag: "State's First AI Lab",
    title: 'Hands-On AI & Robotics Learning Studio',
    sub: 'Adaptive STEM diagnostics, robotics kits & smart interactive boards',
  },
  {
    id: 'library-wing',
    image: SCHOOL_ASSETS.library,
    fallback: SCHOOL_ASSETS.aiLab,
    tag: 'Academic Excellence',
    title: 'Sunlit Multilingual Knowledge Library',
    sub: 'Curated literature across 5 global languages & STEM research alcoves',
  },
  {
    id: 'sports-arena',
    image: SCHOOL_ASSETS.sportsGround,
    fallback: SCHOOL_ASSETS.library,
    tag: 'Nirjuli Eco-Campus',
    title: 'Athletics Arena & Safe Residential Grounds',
    sub: 'Outdoor sports grounds & separate boys and girls boarding wings',
  },
];

const LANGUAGE_GREETINGS: Record<string, { greeting: string; pronunciation: string; track: string }> = {
  English: {
    greeting: 'Welcome to Global Learning',
    pronunciation: 'International Medium of Instruction',
    track: 'Public speaking, debate, literature & global academic fluency',
  },
  Hindi: {
    greeting: 'नमस्ते · ज्ञान से उत्कृष्टता तक',
    pronunciation: 'Namaste · National Language',
    track: 'Cultural heritage, expressive writing & pan-Indian fluency',
  },
  German: {
    greeting: 'Willkommen · Zukunft gestalten',
    pronunciation: 'Vill-kom-men · European STEM Track',
    track: 'Goethe foundational pathway for European universities & engineering',
  },
  Japanese: {
    greeting: 'ようこそ · 未来への架け橋',
    pronunciation: 'Yōkoso · East Asian Innovation Track',
    track: 'JLPT foundational immersion aligned with robotics & technology',
  },
  Korean: {
    greeting: '환영합니다 · 세계로 나아가다',
    pronunciation: 'Hwan-yeong-ham-ni-da · Global Digital Track',
    track: 'Hangul phonetics, TOPIK basics & international scholarship readiness',
  },
};

const FEE_CLASS_TO_ADMISSION_MAP: Record<string, string> = {
  'Class 0 (Pre-Primary)': 'Class 0 (Pre-Primary)',
  'Class 1 – 3': 'Class 1 – 3',
  'Class 4 – 5': 'Class 4 – 5',
  'Class 6 – 8': 'Class 6 – 8',
  'Class 9 – 10': 'Class 9 – 10',
};

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

/**
 * Lightweight IntersectionObserver count-up number (runs once, respects reduced motion).
 */
function AnimatedMetricValue({
  target,
  prefix = '',
  suffix = '',
}: {
  target: number;
  prefix?: string;
  suffix?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState<number>(prefersReducedMotion ? target : 0);
  const hasAnimatedRef = useRef<boolean>(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplay(target);
      return;
    }

    const node = ref.current;
    if (!node || typeof window.IntersectionObserver === 'undefined') {
      setDisplay(target);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimatedRef.current) {
          hasAnimatedRef.current = true;
          observer.unobserve(node);

          const duration = 700;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.max(1, Math.round(eased * target)));
            if (progress < 1) {
              requestAnimationFrame(tick);
            } else {
              setDisplay(target);
            }
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [target, prefersReducedMotion]);

  return (
    <span ref={ref} className="font-mono tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export default function HomePage({
  siteSettings,
  availableNotices,
  onSelectClassForAdmission,
}: HomePageProps) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [selectedLangIdx, setSelectedLangIdx] = useState(3); // Japanese spotlight default
  const [selectedFeeIdx, setSelectedFeeIdx] = useState(1); // Class 1 – 3 default
  const [selectedBoarding, setSelectedBoarding] = useState<'day' | 'hostel'>('day');

  // Auto-advance hero campus showcase smoothly
  useEffect(() => {
    if (prefersReducedMotion || heroPaused) return;
    const timer = window.setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, heroPaused]);

  const activeSlide = HERO_SLIDES[heroSlide];
  const activeLanguage = FIVE_LANGUAGES[selectedLangIdx] || FIVE_LANGUAGES[0];
  const activeGreeting = LANGUAGE_GREETINGS[activeLanguage.name] || LANGUAGE_GREETINGS.English;
  const activeFee = DEFAULT_FEES[selectedFeeIdx] || DEFAULT_FEES[0];

  const heroQuickNodes = [
    {
      label: 'AI Labs',
      sub: 'STEM Studio',
      icon: Cpu,
      to: '/academics',
      tone: 'charcoal' as const,
      offset: 'lg:translate-x-0',
    },
    {
      label: '5 Languages',
      sub: 'Global Track',
      icon: Globe,
      to: '/academics',
      tone: 'burgundy' as const,
      offset: 'lg:translate-x-3',
    },
    {
      label: 'Hostels',
      sub: 'Boys & Girls',
      icon: Building2,
      to: '/facilities',
      tone: 'charcoal' as const,
      offset: 'lg:translate-x-3',
    },
    {
      label: 'GPS Buses',
      sub: 'Safe Routes',
      icon: Bus,
      to: '/transport',
      tone: 'burgundy' as const,
      offset: 'lg:translate-x-0',
    },
  ];

  const overviewCards = [
    {
      icon: Cpu,
      title: 'Academics & AI',
      summary:
        'CBSE learning enhanced with robotics labs and 5 global languages: English, Hindi, German, Japanese & Korean.',
      to: '/academics',
    },
    {
      icon: Layers,
      title: 'Classes & Wings',
      summary:
        'Five structured developmental stages from Pre-Nursery through Class 10 with personalised mentoring.',
      to: '/classes',
    },
    {
      icon: Building2,
      title: 'Campus & Facilities',
      summary:
        'Smart classrooms, multilingual library, athletics arena, GPS school buses, and separate hostels.',
      to: '/facilities',
    },
    {
      icon: Users,
      title: 'About Crownbridge',
      summary:
        'Discover our Nirjuli heritage, institutional vision, mission, and experienced academic leadership.',
      to: '/about',
    },
  ];

  const campusPreviewPhotos = [
    {
      image: SCHOOL_ASSETS.aiLab,
      fallback: SCHOOL_ASSETS.library,
      label: 'AI & Robotics Studio',
      sub: 'Interactive computational labs',
      to: '/facilities',
    },
    {
      image: SCHOOL_ASSETS.library,
      fallback: SCHOOL_ASSETS.aiLab,
      label: 'Knowledge Library',
      sub: 'Multilingual reading alcoves',
      to: '/gallery',
    },
    {
      image: SCHOOL_ASSETS.sportsGround,
      fallback: SCHOOL_ASSETS.library,
      label: 'Sports & Eco-Campus',
      sub: 'Athletics track & green hills',
      to: '/gallery',
    },
  ];

  // Show up to 3 curated priority/current notices when active; otherwise show verified school recognitions
  const featuredNotices = availableNotices.slice(0, 3);
  const showingNotices = featuredNotices.length > 0;

  return (
    <div className="bg-white text-[#343033] overflow-x-clip">
      {/* 1. HERO SECTION — Authentic Editorial Campus Showcase + Signature Dual CTAs */}
      <section className="pt-6 pb-10 sm:pt-10 sm:pb-14 lg:pt-12 lg:pb-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-8 items-center">
            {/* Left Column: Crisp Editorial Typography & Signature Dual CTAs */}
            <div className="lg:col-span-5 space-y-5 min-w-0">
              <p
                style={{ animationDelay: '0ms' }}
                className="cb-enter-up text-[11px] font-semibold tracking-[0.14em] uppercase text-[#651F2D]"
              >
                Session {siteSettings.academicSession} · Nirjuli, Itanagar
              </p>

              <h1
                style={{ animationDelay: '70ms' }}
                className="cb-enter-up font-display font-bold text-[2.15rem] sm:text-[2.75rem] lg:text-[3.15rem] leading-[1.09] tracking-[-0.025em] text-[#343033] text-balance"
              >
                Bridging Knowledge to{' '}
                <span className="text-[#651F2D] block">Global Excellence.</span>
              </h1>

              <p
                style={{ animationDelay: '150ms' }}
                className="cb-enter-up text-[15px] text-[#5C575A] leading-[1.72] max-w-md"
              >
                Crownbridge International School unites CBSE academic mastery, hands-on AI laboratories, and five global languages in a safe day and residential campus.
              </p>

              {/* Signature Dual Action Row */}
              <div
                style={{ animationDelay: '220ms' }}
                className="cb-enter-up flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1.5"
              >
                <Link
                  to="/admissions"
                  className="cb-interactive-btn group inline-flex items-center justify-center gap-3 bg-[#651F2D] hover:bg-[#4E1622] text-white font-semibold text-sm pl-5 pr-3 py-2.5 rounded-xl whitespace-nowrap min-h-[48px] shadow-[0_10px_22px_-12px_rgba(101,31,45,0.55)] hover:shadow-[0_14px_26px_-12px_rgba(101,31,45,0.65)]"
                >
                  <span>Apply for Admissions</span>
                  <span className="w-7 h-7 rounded-full bg-white text-[#651F2D] flex items-center justify-center transition-transform duration-250 ease-out group-hover:translate-x-1 shrink-0">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>

                <Link
                  to="/academics"
                  className="cb-interactive-btn group inline-flex items-center justify-center gap-2.5 bg-white hover:bg-[#F4F4F4] text-[#651F2D] border border-[#651F2D] font-semibold text-sm pl-5 pr-3.5 py-2.5 rounded-xl whitespace-nowrap min-h-[48px]"
                >
                  <span>Explore Academics</span>
                  <span className="w-6 h-6 rounded-full border border-[#651F2D]/35 flex items-center justify-center transition-transform duration-250 ease-out group-hover:translate-x-1 shrink-0">
                    <ArrowRight className="w-3 h-3 text-[#651F2D]" />
                  </span>
                </Link>

                {siteSettings.customHeroButtonActive &&
                  siteSettings.customHeroButtonName &&
                  (() => {
                    const internal = resolveInternalRoute(siteSettings.customHeroButtonUrl);
                    if (internal) {
                      return (
                        <Link
                          to={internal}
                          className="cb-interactive-btn group inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4F4F4] text-[#651F2D] border border-[#651F2D] font-semibold text-sm px-5 py-2.5 rounded-xl whitespace-nowrap min-h-[48px]"
                        >
                          <span>{siteSettings.customHeroButtonName}</span>
                          <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-250 ease-out group-hover:translate-x-1" />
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
                        className="cb-interactive-btn group inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4F4F4] text-[#651F2D] border border-[#651F2D] font-semibold text-sm px-5 py-2.5 rounded-xl whitespace-nowrap min-h-[48px]"
                      >
                        <span>{siteSettings.customHeroButtonName}</span>
                        <ExternalLink className="w-4 h-4 shrink-0 transition-transform duration-250 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    );
                  })()}
              </div>

              {/* Optional Admin-Enabled Portal Links */}
              {((siteSettings.showResultsPortal && siteSettings.resultsPortalUrl) ||
                (siteSettings.customNavButtonActive && siteSettings.customNavButtonName)) && (
                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs">
                  {siteSettings.showResultsPortal &&
                    siteSettings.resultsPortalUrl &&
                    (() => {
                      const internal = resolveInternalRoute(siteSettings.resultsPortalUrl);
                      if (internal) {
                        return (
                          <Link
                            to={internal}
                            className="inline-flex items-center gap-1 text-[#651F2D] hover:underline underline-offset-4 font-semibold"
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
                          className="inline-flex items-center gap-1 text-[#651F2D] hover:underline underline-offset-4 font-semibold"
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
                            className="inline-flex items-center gap-1 text-[#651F2D] hover:underline underline-offset-4 font-semibold"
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
                          className="inline-flex items-center gap-1 text-[#651F2D] hover:underline underline-offset-4 font-semibold"
                        >
                          <span>{siteSettings.customNavButtonName}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      );
                    })()}
                </div>
              )}
            </div>

            {/* Right Column: Smooth 3-Slide Authentic Campus Visual Showcase + 4 Quick-Access Nodes */}
            <div className="lg:col-span-7 min-w-0">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-4 items-center">
                {/* 3-Slide Architectural Campus Showcase */}
                <div
                  style={{ animationDelay: '120ms' }}
                  className="cb-enter-media lg:col-span-8 relative"
                  onMouseEnter={() => setHeroPaused(true)}
                  onMouseLeave={() => setHeroPaused(false)}
                >
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute -inset-2.5 rounded-[28px] border border-[#651F2D]/12 pointer-events-none"
                  />
                  <div className="relative rounded-[20px] overflow-hidden bg-[#1D1B1E] border border-[#E5E3E4] shadow-[0_22px_44px_-22px_rgba(52,48,51,0.34)]">
                    <div className="relative aspect-[16/11] w-full overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={activeSlide.id}
                          src={activeSlide.image}
                          alt={activeSlide.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => applyImageFallbackOnce(e, activeSlide.fallback)}
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                          transition={{ duration: prefersReducedMotion ? 0.12 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                          className="w-full h-full object-cover"
                        />
                      </AnimatePresence>

                      {/* Clean editorial scrim only at the bottom edge for legible slide title */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/35 to-transparent pointer-events-none"
                      />

                      {/* Prev / Next Controls */}
                      <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setHeroSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                          }
                          aria-label="Previous campus photo"
                          className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                          aria-label="Next campus photo"
                          className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Slide Caption + Progress Dots */}
                      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/80">
                            {activeSlide.tag}
                          </p>
                          <p className="font-display font-bold text-sm sm:text-base text-white leading-snug truncate mt-0.5">
                            {activeSlide.title}
                          </p>
                          <p className="text-[11px] text-white/80 truncate hidden sm:block mt-0.5">
                            {activeSlide.sub}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 pb-1">
                          {HERO_SLIDES.map((s, idx) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => setHeroSlide(idx)}
                              aria-label={`View slide ${idx + 1}: ${s.title}`}
                              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                idx === heroSlide
                                  ? 'w-6 bg-white'
                                  : 'w-1.5 bg-white/45 hover:bg-white/80'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4 Interactive Quick-Access Nodes */}
                <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-3 lg:gap-4 lg:pl-2">
                  {heroQuickNodes.map((node, idx) => {
                    const IconComp = node.icon;
                    const isBurgundy = node.tone === 'burgundy';
                    return (
                      <Link
                        key={node.label}
                        to={node.to}
                        style={{ animationDelay: `${200 + idx * 55}ms` }}
                        className={`cb-enter-up cb-interactive-btn group flex items-center gap-3 p-2.5 lg:p-1.5 rounded-xl bg-[#F4F4F4] lg:bg-transparent hover:bg-[#F4F4F4] min-h-[48px] ${node.offset}`}
                      >
                        <span
                          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center shrink-0 transition-transform duration-250 ease-out group-hover:scale-105 ${
                            isBurgundy
                              ? 'bg-[#651F2D] text-white'
                              : 'bg-[#343033] text-white'
                          }`}
                        >
                          <IconComp className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold text-[#343033] group-hover:text-[#651F2D] transition-colors duration-200 leading-tight truncate">
                            {node.label}
                          </span>
                          <span className="block text-[11px] text-[#5C575A] mt-0.5 leading-tight truncate">
                            {node.sub}
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 2. ANIMATED INSTITUTIONAL NUMBERS STRIP — Instant Credibility */}
          <Reveal delay={0.08} y={10}>
            <div className="mt-10 sm:mt-14 bg-[#F4F4F4] border border-[#E5E3E4] rounded-2xl p-5 sm:p-7 shadow-[0_12px_28px_-22px_rgba(52,48,51,0.25)]">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 lg:divide-x divide-[#E5E3E4]">
                <div className="lg:pr-5 space-y-1">
                  <div className="text-2xl sm:text-3xl font-bold text-[#651F2D]">
                    <AnimatedMetricValue target={12} prefix="1:" />
                  </div>
                  <p className="text-xs sm:text-[13px] font-semibold text-[#343033]">
                    Mentorship Ratio
                  </p>
                  <p className="text-[11px] text-[#5C575A]">Personalised student guidance</p>
                </div>

                <div className="lg:px-6 space-y-1">
                  <div className="text-2xl sm:text-3xl font-bold text-[#651F2D]">
                    <AnimatedMetricValue target={5} suffix="+" />
                  </div>
                  <p className="text-xs sm:text-[13px] font-semibold text-[#343033]">
                    Global Languages
                  </p>
                  <p className="text-[11px] text-[#5C575A]">EN · HI · DE · JA · KO</p>
                </div>

                <div className="lg:px-6 space-y-1">
                  <div className="text-2xl sm:text-3xl font-bold text-[#651F2D]">
                    <AnimatedMetricValue target={10} prefix="Pre-N – " />
                  </div>
                  <p className="text-xs sm:text-[13px] font-semibold text-[#343033]">
                    CBSE Grade Continuum
                  </p>
                  <p className="text-[11px] text-[#5C575A]">Five developmental wings</p>
                </div>

                <div className="lg:pl-6 space-y-1">
                  <div className="text-2xl sm:text-3xl font-bold text-[#651F2D]">
                    <AnimatedMetricValue target={24} suffix="×7" />
                  </div>
                  <p className="text-xs sm:text-[13px] font-semibold text-[#343033]">
                    Safe Campus &amp; Hostels
                  </p>
                  <p className="text-[11px] text-[#5C575A]">CCTV, GPS buses &amp; wardens</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. FOUR-CARD OVERVIEW GRID */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2.5">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#651F2D]">
                Explore Crownbridge
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-[2.1rem] leading-[1.2] text-[#343033] text-balance">
                Structured Learning for{' '}
                <span className="text-[#651F2D]">Global Readiness</span>
              </h2>
              <p className="text-sm sm:text-[15px] text-[#5C575A] leading-relaxed">
                Explore our academic curriculum, grade wings, campus infrastructure, and institutional leadership.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {overviewCards.map((card, idx) => {
              const IconComp = card.icon;
              return (
                <Reveal key={card.title} delay={idx * 0.07} className="h-full">
                  <Link
                    to={card.to}
                    className="cb-interactive-card group h-full bg-[#F4F4F4] hover:bg-white rounded-xl p-6 border border-[#E5E3E4] hover:border-[#651F2D] flex flex-col justify-between active:scale-[0.99]"
                  >
                    <div>
                      <div className="w-11 h-11 rounded-lg bg-white border border-[#E5E3E4] group-hover:border-[#651F2D] flex items-center justify-center text-[#651F2D] mb-5 transition-[border-color,transform] duration-250 ease-out group-hover:scale-105">
                        <IconComp className="w-5 h-5" />
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#343033] group-hover:text-[#651F2D] transition-colors duration-200 mb-2 leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-[13.5px] text-[#5C575A] leading-[1.65]">
                        {card.summary}
                      </p>
                    </div>

                    <div className="pt-5 mt-6 border-t border-[#E5E3E4]">
                      <span className="w-full inline-flex items-center justify-between gap-2 bg-white group-hover:bg-[#651F2D] text-[#651F2D] group-hover:text-white border border-[#651F2D] rounded-lg pl-4 pr-2.5 py-2 text-[13px] font-semibold transition-colors duration-250 min-h-[44px]">
                        <span>Explore More</span>
                        <span className="w-7 h-7 rounded-full bg-[#651F2D] group-hover:bg-white text-white group-hover:text-[#651F2D] flex items-center justify-center transition-[transform,background-color,color] duration-250 ease-out group-hover:translate-x-1 shrink-0">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE 5-LANGUAGE GLOBAL EXPLORER + UNCROPPED OFFICIAL PROGRAM BANNER */}
      <section className="py-14 sm:py-20 bg-[#F4F4F4] border-y border-[#E5E3E4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Interactive Language Switcher */}
            <div className="lg:col-span-7 space-y-6">
              <Reveal>
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="w-7 h-[1.5px] bg-[#651F2D]" />
                    <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#651F2D]">
                      Interactive Curriculum Preview
                    </p>
                  </div>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl leading-[1.2] text-[#343033] text-balance">
                    Experience Our Flagship{' '}
                    <span className="text-[#651F2D]">5-Language Track</span>
                  </h2>
                  <p className="text-sm sm:text-[15px] text-[#5C575A] leading-relaxed">
                    Tap any language below to explore how Crownbridge builds multilingual fluency and global career pathways from primary classes onward.
                  </p>
                </div>

                {/* Language Selector Tabs */}
                <div className="flex flex-wrap gap-2 pt-4" role="tablist" aria-label="Choose a global language">
                  {FIVE_LANGUAGES.map((lang, idx) => {
                    const isSelected = idx === selectedLangIdx;
                    return (
                      <button
                        key={lang.name}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedLangIdx(idx)}
                        className={`cb-interactive-btn px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold border cursor-pointer min-h-[42px] ${
                          isSelected
                            ? 'bg-[#651F2D] text-white border-[#651F2D] shadow-[0_8px_18px_-10px_rgba(101,31,45,0.55)]'
                            : 'bg-white text-[#343033] border-[#E5E3E4] hover:border-[#651F2D] hover:text-[#651F2D]'
                        }`}
                      >
                        <span>{lang.name}</span>
                        <span className={`ml-1.5 text-[11px] ${isSelected ? 'text-white/80' : 'text-[#5C575A]'}`}>
                          {lang.nativeScript !== lang.name ? lang.nativeScript : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Animated Active Language Card */}
                <div className="pt-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeLanguage.name}
                      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: prefersReducedMotion ? 0.1 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="bg-white rounded-2xl border border-[#E5E3E4] p-6 sm:p-7 shadow-[0_14px_30px_-22px_rgba(52,48,51,0.28)] space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E3E4]">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-lg bg-[#651F2D] text-white font-mono text-xs font-bold flex items-center justify-center tabular-nums">
                            {activeLanguage.index}
                          </span>
                          <div>
                            <h3 className="font-display font-bold text-lg text-[#343033] leading-tight">
                              {activeLanguage.name}{' '}
                              {activeLanguage.nativeScript !== activeLanguage.name && (
                                <span className="text-[#651F2D] font-semibold">
                                  ({activeLanguage.nativeScript})
                                </span>
                              )}
                            </h3>
                            <p className="text-[11.5px] text-[#5C575A]">{activeLanguage.region}</p>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#651F2D] bg-[#F4F4F4] px-3 py-1 rounded-md border border-[#E5E3E4]">
                          {activeLanguage.role}
                        </span>
                      </div>

                      <div className="bg-[#F4F4F4] rounded-xl p-4 border border-[#E5E3E4]">
                        <p className="font-display font-bold text-base sm:text-lg text-[#651F2D]">
                          &ldquo;{activeGreeting.greeting}&rdquo;
                        </p>
                        <p className="text-xs text-[#5C575A] mt-1">{activeGreeting.pronunciation}</p>
                      </div>

                      <p className="text-sm text-[#343033] leading-relaxed">
                        {activeLanguage.description}
                      </p>

                      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#E5E3E4]">
                        <p className="text-xs font-medium text-[#5C575A] flex items-center gap-2">
                          <Check className="w-4 h-4 text-[#651F2D] shrink-0" />
                          <span>{activeGreeting.track}</span>
                        </p>
                        <Link
                          to="/academics"
                          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#651F2D] hover:underline underline-offset-4 shrink-0"
                        >
                          <span>Full Curriculum</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </Reveal>
            </div>

            {/* Right: Full Uncropped Official 5-Language Program Poster */}
            <div className="lg:col-span-5">
              <Reveal delay={0.08} scale>
                <div className="bg-white rounded-2xl p-2.5 border border-[#E5E3E4] shadow-[0_18px_36px_-22px_rgba(52,48,51,0.3)]">
                  <div className="rounded-xl overflow-hidden bg-white">
                    <img
                      src={SCHOOL_ASSETS.campusBuilding}
                      alt="Crownbridge International School Official 5-Language Program"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={(e) => applyImageFallbackOnce(e, SCHOOL_ASSETS.languagePamphlet)}
                      className="w-full h-auto block"
                    />
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRINCIPAL'S WELCOME NOTE + CAMPUS LIFE PHOTO STRIP */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Principal's Welcome Note — Human Warmth & Institutional Trust */}
            <Reveal className="lg:col-span-5 h-full">
              <div className="h-full bg-[#F4F4F4] border border-[#E5E3E4] rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-[0_14px_30px_-24px_rgba(52,48,51,0.28)]">
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-lg bg-[#651F2D] text-white flex items-center justify-center">
                    <Quote className="w-5 h-5" />
                  </div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#651F2D]">
                    Leadership Message
                  </p>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-[#343033] leading-snug">
                    A Warm Welcome to Parents &amp; Young Scholars
                  </h2>
                  <p className="text-sm text-[#5C575A] leading-[1.78]">
                    &ldquo;At Crownbridge International School in Nirjuli, every child is mentored as a future global citizen. By uniting CBSE rigour, ethical AI fluency, five international languages, and disciplined residential care, we nurture confident minds rooted in kindness and integrity.&rdquo;
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-[#E5E3E4] flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display font-bold text-sm text-[#343033]">
                      Principal &amp; Academic Director
                    </p>
                    <p className="text-xs text-[#5C575A]">
                      Crownbridge International School · Nirjuli
                    </p>
                  </div>
                  <Link
                    to="/about"
                    className="group inline-flex items-center gap-1 text-xs font-semibold text-[#651F2D] hover:underline underline-offset-4 shrink-0"
                  >
                    <span>Our Story</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </Reveal>

            {/* Campus Life 3-Photo Editorial Strip */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-5">
              <Reveal delay={0.05}>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#651F2D]">
                      Life at Nirjuli Campus
                    </p>
                    <h2 className="font-display font-bold text-2xl sm:text-[1.75rem] text-[#343033] leading-tight">
                      Spaces Built for Curiosity &amp; Wellbeing
                    </h2>
                  </div>
                  <Link
                    to="/gallery"
                    className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#651F2D] hover:underline underline-offset-4 shrink-0"
                  >
                    <span>Open Full Gallery</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>
              </Reveal>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
                {campusPreviewPhotos.map((photo, idx) => (
                  <Reveal key={photo.label} delay={idx * 0.07} className="h-full">
                    <Link
                      to={photo.to}
                      className="cb-interactive-card group h-full bg-white rounded-xl overflow-hidden border border-[#E5E3E4] hover:border-[#651F2D] flex flex-col"
                    >
                      <div className="aspect-[4/3] sm:aspect-[4/4] w-full overflow-hidden bg-[#F4F4F4]">
                        <img
                          src={photo.image}
                          alt={photo.label}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={(e) => applyImageFallbackOnce(e, photo.fallback)}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                        />
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col justify-between">
                        <div>
                          <p className="font-display font-bold text-sm text-[#343033] group-hover:text-[#651F2D] transition-colors leading-snug">
                            {photo.label}
                          </p>
                          <p className="text-[11.5px] text-[#5C575A] mt-0.5 leading-snug">
                            {photo.sub}
                          </p>
                        </div>
                      </div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. INTERACTIVE QUICK FEE & BOARDING ESTIMATOR + ADMISSIONS BANNER */}
      <section className="py-6 sm:py-10 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal scale>
            <div className="bg-[#651F2D] text-white rounded-2xl p-6 sm:p-10 lg:p-12 shadow-[0_22px_44px_-24px_rgba(101,31,45,0.55)]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                {/* Left: Interactive Class & Boarding Selector */}
                <div className="lg:col-span-6 space-y-5">
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold tracking-[0.14em] uppercase text-white/75 inline-flex items-center gap-2">
                      <Calculator className="w-3.5 h-3.5" />
                      <span>Quick Admission &amp; Fee Estimator · {siteSettings.academicSession}</span>
                    </p>
                    <h2 className="font-display font-bold text-2xl sm:text-3xl leading-[1.2] text-white text-balance">
                      Plan Your Child&apos;s Admission in Seconds
                    </h2>
                    <p className="text-sm text-white/85 leading-[1.7]">
                      Select your child&apos;s class group and schooling preference to preview transparent tuition guidelines.
                    </p>
                  </div>

                  {/* Step 1: Class Group Chips */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">
                      1. Select Class Group
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {DEFAULT_FEES.map((fee, idx) => {
                        const active = idx === selectedFeeIdx;
                        return (
                          <button
                            key={fee.id}
                            type="button"
                            onClick={() => setSelectedFeeIdx(idx)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[38px] border ${
                              active
                                ? 'bg-white text-[#651F2D] border-white'
                                : 'bg-white/10 text-white border-white/25 hover:bg-white/20'
                            }`}
                          >
                            {fee.classGroup.replace(' (Pre-Primary)', '')}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Boarding Mode */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">
                      2. Schooling Preference
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedBoarding('day')}
                        className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[42px] border flex items-center justify-center gap-2 ${
                          selectedBoarding === 'day'
                            ? 'bg-white text-[#651F2D] border-white'
                            : 'bg-white/10 text-white border-white/25 hover:bg-white/20'
                        }`}
                      >
                        <Bus className="w-3.5 h-3.5 shrink-0" />
                        <span>Day Scholar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedBoarding('hostel')}
                        className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[42px] border flex items-center justify-center gap-2 ${
                          selectedBoarding === 'hostel'
                            ? 'bg-white text-[#651F2D] border-white'
                            : 'bg-white/10 text-white border-white/25 hover:bg-white/20'
                        }`}
                      >
                        <Building2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Residential Hostel</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right: Live Fee Summary Card */}
                <div className="lg:col-span-6">
                  <div className="bg-white/10 border border-white/20 rounded-xl p-5 sm:p-7 space-y-5">
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.12em] text-white/75 font-semibold">
                          Selected Track
                        </p>
                        <h3 className="font-display font-bold text-lg sm:text-xl text-white mt-0.5">
                          {activeFee.classGroup}
                        </h3>
                      </div>
                      <span className="text-[11px] font-semibold bg-white/15 text-white px-2.5 py-1 rounded-md">
                        {selectedBoarding === 'day' ? 'Day Scholar' : 'Residential'}
                      </span>
                    </div>

                    <dl className="grid grid-cols-3 gap-3">
                      <div className="bg-black/15 rounded-lg p-3">
                        <dt className="text-[10.5px] uppercase tracking-[0.08em] text-white/75">
                          Monthly
                        </dt>
                        <dd className="font-mono font-bold text-base sm:text-lg text-white tabular-nums mt-1">
                          {formatINR(activeFee.monthlyFee)}
                        </dd>
                      </div>
                      <div className="bg-black/15 rounded-lg p-3">
                        <dt className="text-[10.5px] uppercase tracking-[0.08em] text-white/75">
                          Annual
                        </dt>
                        <dd className="font-mono font-bold text-base sm:text-lg text-white tabular-nums mt-1">
                          {formatINR(activeFee.annualFee)}
                        </dd>
                      </div>
                      <div className="bg-black/15 rounded-lg p-3">
                        <dt className="text-[10.5px] uppercase tracking-[0.08em] text-white/75">
                          Registration
                        </dt>
                        <dd className="font-mono font-bold text-base sm:text-lg text-white tabular-nums mt-1">
                          {formatINR(activeFee.registrationFee)}
                        </dd>
                      </div>
                    </dl>

                    <p className="text-xs text-white/85 leading-relaxed flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-white shrink-0 mt-0.5" />
                      <span>
                        {selectedBoarding === 'day'
                          ? 'Optional GPS-tracked school bus routes available across Nirjuli, Doimukh, Naharlagun & Itanagar.'
                          : 'Includes access to separate boys & girls residential hostels, 24×7 wardens, supervised evening study & hygienic meals (boarding tariff shared during counseling).'}
                      </span>
                    </p>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (onSelectClassForAdmission) {
                            onSelectClassForAdmission(
                              FEE_CLASS_TO_ADMISSION_MAP[activeFee.classGroup] || activeFee.classGroup
                            );
                          }
                          navigate('/admissions');
                        }}
                        className="cb-interactive-btn group flex-1 inline-flex items-center justify-center gap-2.5 bg-white hover:bg-[#F4F4F4] text-[#651F2D] font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-lg whitespace-nowrap min-h-[46px] cursor-pointer"
                      >
                        <span>Enquire for {activeFee.classGroup.replace(' (Pre-Primary)', '')}</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-250 ease-out group-hover:translate-x-1" />
                      </button>

                      <Link
                        to="/downloads"
                        className="cb-interactive-btn inline-flex items-center justify-center gap-2 bg-transparent hover:bg-white/10 text-white border border-white/40 font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-lg whitespace-nowrap min-h-[46px]"
                      >
                        <span>Prospectus</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. OFFICIAL NOTICES OR VERIFIED RECOGNITIONS — 3-Column Dark Showcase */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
              <div className="space-y-2 max-w-xl">
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#651F2D]">
                  {showingNotices ? 'Official Notice Board' : 'Institutional Recognition'}
                </p>
                <h2 className="font-display font-bold text-2xl sm:text-3xl leading-[1.2] text-[#343033]">
                  {showingNotices
                    ? 'Current Official Announcements'
                    : 'Verified School Distinctions'}
                </h2>
              </div>

              <Link
                to={showingNotices ? '/notices' : '/about'}
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#651F2D] hover:underline underline-offset-4 shrink-0 transition-colors duration-200"
              >
                <span>{showingNotices ? 'View All Notices' : 'About Our School'}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-250 ease-out group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="bg-[#343033] text-white rounded-2xl p-6 sm:p-9 shadow-[0_20px_40px_-24px_rgba(52,48,51,0.45)]">
              {showingNotices ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 lg:gap-0 lg:divide-x divide-white/15">
                  {featuredNotices.map((notice, idx) => (
                    <article
                      key={notice.id}
                      className={`flex flex-col justify-between ${
                        idx === 0
                          ? 'lg:pr-7'
                          : idx === featuredNotices.length - 1
                          ? 'lg:pl-7'
                          : 'lg:px-7'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2 text-[11px] font-semibold text-white/70 mb-3">
                          <Bell className="w-3.5 h-3.5 text-white shrink-0" />
                          <span className="uppercase tracking-[0.08em] text-white">
                            {notice.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{notice.dateLabel}</span>
                        </div>
                        <h3 className="font-display font-bold text-lg text-white leading-snug mb-2">
                          {notice.title}
                        </h3>
                        <p className="text-xs sm:text-[13.5px] text-white/75 leading-relaxed line-clamp-3">
                          {notice.content}
                        </p>
                      </div>

                      <div className="pt-5 mt-5 border-t border-white/10">
                        <Link
                          to="/notices"
                          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:underline underline-offset-4"
                        >
                          <span>Read Announcement</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-250 ease-out group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 lg:gap-0 lg:divide-x divide-white/15">
                  {ACHIEVEMENTS_AWARDS.map((item, idx) => {
                    const targetRoute =
                      idx === 0 ? '/academics' : idx === 1 ? '/academics' : '/facilities';
                    return (
                      <article
                        key={item.award}
                        className={`flex flex-col justify-between ${
                          idx === 0
                            ? 'lg:pr-7'
                            : idx === ACHIEVEMENTS_AWARDS.length - 1
                            ? 'lg:pl-7'
                            : 'lg:px-7'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2 text-[11px] font-semibold text-white/70 mb-3">
                            <Award className="w-3.5 h-3.5 text-white shrink-0" />
                            <span className="font-mono tabular-nums text-white">
                              {item.year}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{item.authority}</span>
                          </div>
                          <h3 className="font-display font-bold text-lg text-white leading-snug mb-2">
                            {item.award}
                          </h3>
                          <p className="text-xs sm:text-[13.5px] text-white/75 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>

                        <div className="pt-5 mt-5 border-t border-white/10">
                          <Link
                            to={targetRoute}
                            className="group inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:underline underline-offset-4"
                          >
                            <span>Explore More</span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-250 ease-out group-hover:translate-x-1" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. COMPACT CONTACT & VISIT STRIP */}
      <section className="pb-14 sm:pb-20 pt-2 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="bg-[#F4F4F4] border border-[#E5E3E4] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-[0_14px_30px_-24px_rgba(52,48,51,0.25)]">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-lg bg-[#651F2D] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display font-bold text-lg sm:text-xl text-[#343033]">
                    Plan a Campus Visit or Speak with Our Admissions Desk
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5C575A] leading-relaxed">
                    {siteSettings.locationAddress ||
                      'Doimukh Road, behind SP Office, Nirjuli Village-I, Borum, Itanagar, Arunachal Pradesh 791109'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
                <Link
                  to="/contact"
                  className="cb-interactive-btn group inline-flex items-center justify-center gap-2.5 bg-[#651F2D] hover:bg-[#4E1622] text-white font-semibold text-sm pl-5 pr-3.5 py-2.5 rounded-lg whitespace-nowrap min-h-[44px]"
                >
                  <span>Contact Us</span>
                  <span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center transition-transform duration-250 ease-out group-hover:translate-x-1">
                    <ArrowRight className="w-3.5 h-3.5 text-white" />
                  </span>
                </Link>

                <a
                  href={formatTelHref(siteSettings.contactPhone)}
                  className="cb-interactive-btn inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4F4F4] text-[#651F2D] border border-[#651F2D] font-semibold text-sm px-5 py-2.5 rounded-lg whitespace-nowrap min-h-[44px] tabular-nums"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>{siteSettings.contactPhone || '+91 94360 27109'}</span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

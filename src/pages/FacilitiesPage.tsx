import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import { CAMPUS_FACILITIES, GalleryItem, SCHOOL_ASSETS } from '../data/schoolData';
import { applyImageFallbackOnce } from '../utils/urlHelpers';

interface FacilitiesPageProps {
  activeGallery?: GalleryItem[];
}

export default function FacilitiesPage({ activeGallery: _activeGallery = [] }: FacilitiesPageProps) {
  const campusPhoto = SCHOOL_ASSETS.library;
  const academicPhoto = SCHOOL_ASSETS.aiLab;
  const sportsPhoto = SCHOOL_ASSETS.sportsGround;

  const photoSpotlights = [
    {
      eyebrow: 'Nirjuli Eco-Campus',
      title: 'Serene Academic Wings & Safe Residential Grounds',
      description:
        'Situated in Nirjuli Village-I, Borum, our gated campus surrounds students with clean mountain air, landscaped greenery, dedicated academic blocks, and 24×7 CCTV monitored safety.',
      image: campusPhoto,
      fallback: SCHOOL_ASSETS.library,
      points: [
        'Gated entrance with verified visitor protocols',
        'Pollution-free green campus with solar backup',
        'Spacious, well-ventilated learning wings',
      ],
    },
    {
      eyebrow: 'Academic Infrastructure',
      title: 'AI Robotics Studio & Interactive Smart Classrooms',
      description:
        'Dedicated digital classrooms equipped with interactive touch boards, high-speed computing stations, robotics kits, and specialized physics, chemistry, and biology labs.',
      image: academicPhoto,
      fallback: SCHOOL_ASSETS.aiLab,
      points: [
        'Dedicated AI & computational thinking workstations',
        'Interactive smart panels across grade levels',
        'Hands-on science and language laboratories',
      ],
    },
    {
      eyebrow: 'Athletics & Cultural Life',
      title: 'Sports Arena, Arts Studio & Knowledge Library',
      description:
        'Physical vitality and intellectual curiosity thrive together through outdoor sports grounds, badminton courts, a peaceful multilingual library, and dedicated arts & music rooms.',
      image: sportsPhoto,
      fallback: SCHOOL_ASSETS.sportsGround,
      points: [
        'Outdoor football, athletics track & badminton courts',
        'Multilingual library with STEM & literature alcoves',
        'Dedicated music, fine arts & yoga pavilion',
      ],
    },
  ];

  return (
    <div className="bg-white text-[#343033] overflow-x-clip">
      <PageHeader
        breadcrumb="Campus Facilities"
        eyebrow="Safe & Modern Infrastructure"
        title="World-Class Campus Facilities"
        description="Designed to nurture curiosity, physical strength, and safety, our campus features separate residential hostels for boys & girls, advanced digital labs, hygienic dining, and open green grounds."
        highlights={[
          { label: 'Residential Care', value: 'Separate Boys & Girls Hostels' },
          { label: 'Campus Security', value: '24/7 CCTV & Infirmary' },
        ]}
      />

      {/* Large Alternating Photographic Facility Spotlights */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
          {photoSpotlights.map((spot, idx) => (
            <Reveal key={spot.title}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center">
                <div
                  className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}
                >
                  <div className="group relative aspect-[16/10] rounded-xl overflow-hidden bg-[#F4F4F4] border border-[#E5E3E4]">
                    <img
                      src={spot.image}
                      alt={spot.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => applyImageFallbackOnce(e, spot.fallback)}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                </div>

                <div
                  className={`lg:col-span-5 space-y-4 ${
                    idx % 2 === 1 ? 'lg:order-1' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="w-6 h-[1.5px] bg-[#651F2D]" />
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#651F2D]">
                      {spot.eyebrow}
                    </p>
                  </div>
                  <h2 className="font-display font-bold text-2xl sm:text-[1.65rem] leading-snug text-[#651F2D]">
                    {spot.title}
                  </h2>
                  <p className="text-sm text-[#5C575A] leading-[1.75]">
                    {spot.description}
                  </p>
                  <ul className="space-y-2.5 pt-3 border-t border-[#E5E3E4]">
                    {spot.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-[#343033] font-medium"
                      >
                        <Check className="w-4 h-4 text-[#651F2D] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Full Campus Facility Directory — Open Architectural Grid */}
      <section className="py-14 sm:py-20 bg-[#F4F4F4] border-y border-[#E5E3E4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-xl mb-10 space-y-3">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-7 h-[1.5px] bg-[#651F2D]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#651F2D]">
                  Complete Directory
                </p>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#651F2D]">
                Every Essential Space on Campus
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-8">
            {CAMPUS_FACILITIES.map((facility, idx) => (
              <Reveal key={facility.title} delay={idx * 0.03}>
                <div className="h-full border-t border-[#E5E3E4] pt-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="font-mono text-xs text-[#651F2D] font-semibold tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[11px] font-medium text-[#5C575A] truncate">
                        {facility.category}
                      </span>
                    </div>
                    <h3 className="text-base font-display font-bold text-[#343033] mb-2 leading-snug">
                      {facility.title}
                    </h3>
                    <p className="text-[#5C575A] text-xs sm:text-[13px] leading-relaxed">
                      {facility.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Separate Boys & Girls Hostels Pastoral Care */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="bg-[#651F2D] text-white p-7 sm:p-12 rounded-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-7 h-[1.5px] bg-white/60" />
                  <p className="text-xs font-semibold text-white/80 uppercase tracking-[0.14em]">
                    Residential Excellence
                  </p>
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
                  Separate Boys &amp; Girls Hostels
                </h2>
                <p className="text-white/85 text-sm sm:text-[15px] leading-[1.75]">
                  For parents seeking holistic residential schooling, Crownbridge provides secure boarding with resident wardens, 24/7 CCTV vigilance, monitored recreation, hygienic nutritious meal plans, and regular parent communication.
                </p>
                <div className="pt-2">
                  <Link
                    to="/admissions"
                    className="cb-interactive-btn group inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4F4F4] text-[#651F2D] font-semibold text-sm px-5 py-2.5 rounded-sm whitespace-nowrap min-h-[44px]"
                  >
                    <span>Enquire for Residential Admission</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-250 ease-out group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 lg:border-l lg:border-white/15 lg:pl-8 divide-y divide-white/15">
                {[
                  'Resident Wardens & Matrons on Campus 24×7',
                  '24/7 Infirmary & Doctor On-Call Support',
                  'Supervised Evening Prep & Reading Hours',
                  'Wholesome Vegetarian & Non-Veg Dining Hall',
                ].map((item) => (
                  <div
                    key={item}
                    className="py-3 first:pt-0 last:pb-0 flex items-center gap-3 text-xs sm:text-sm text-white/90"
                  >
                    <ShieldCheck className="w-4 h-4 text-white shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

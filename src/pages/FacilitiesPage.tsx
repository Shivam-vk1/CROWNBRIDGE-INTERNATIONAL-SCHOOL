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

const VERIFIED_CAMPUS_PHOTO = 'https://i.ibb.co/7xDcBy4c/IMG-20261018-WA0011.jpg';

export default function FacilitiesPage({ activeGallery = [] }: FacilitiesPageProps) {
  const campusPhoto =
    activeGallery.find((g) => g.category === 'Facilities')?.imageUrl ||
    VERIFIED_CAMPUS_PHOTO;

  const academicPhoto =
    activeGallery.find((g) => g.category === 'Academic')?.imageUrl ||
    VERIFIED_CAMPUS_PHOTO;

  const sportsPhoto =
    activeGallery.find((g) => g.category === 'Sports')?.imageUrl ||
    activeGallery.find((g) => g.category === 'Campus Life')?.imageUrl ||
    VERIFIED_CAMPUS_PHOTO;

  const photoSpotlights = [
    {
      eyebrow: 'Nirjuli Eco-Campus',
      title: 'Serene Academic Wings & Safe Residential Grounds',
      description:
        'Situated in Nirjuli Village-I, Borum, our gated campus surrounds students with clean mountain air, landscaped greenery, dedicated academic blocks, and 24×7 CCTV monitored safety.',
      image: campusPhoto,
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
      points: [
        'Outdoor football, athletics track & badminton courts',
        'Multilingual library with STEM & literature alcoves',
        'Dedicated music, fine arts & yoga pavilion',
      ],
    },
  ];

  return (
    <div className="bg-[#F7F6F0]">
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
      <section className="py-16 sm:py-20 bg-[#F7F6F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {photoSpotlights.map((spot, idx) => (
            <Reveal key={spot.title}>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white rounded-2xl p-4 sm:p-6 border border-[#DCE6D8]">
                <div
                  className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}
                >
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#10291D]">
                    <img
                      src={spot.image}
                      alt={spot.title}
                      onError={(e) =>
                        applyImageFallbackOnce(e, SCHOOL_ASSETS.feesPamphlet)
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div
                  className={`lg:col-span-5 px-2 sm:px-4 py-2 space-y-4 ${
                    idx % 2 === 1 ? 'lg:order-1' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="w-6 h-[1px] bg-[#C5A46D]" />
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C3B2A]">
                      {spot.eyebrow}
                    </p>
                  </div>
                  <h2 className="font-display font-bold text-2xl sm:text-[1.65rem] leading-snug text-[#10291D]">
                    {spot.title}
                  </h2>
                  <p className="text-sm text-[#252B27]/80 leading-[1.75]">
                    {spot.description}
                  </p>
                  <ul className="space-y-2.5 pt-2">
                    {spot.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-[#10291D] font-medium"
                      >
                        <Check className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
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

      {/* Full Campus Facility Directory */}
      <section className="py-16 sm:py-20 bg-white border-y border-[#DCE6D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-xl mb-10 space-y-3">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C3B2A]">
                  Complete Directory
                </p>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#10291D]">
                Every Essential Space on Campus
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {CAMPUS_FACILITIES.map((facility, idx) => (
              <Reveal key={facility.title} delay={idx * 0.04}>
                <div className="h-full bg-[#F7F6F0] p-6 rounded-2xl border border-[#DCE6D8] hover:border-[#C5A46D] transition-colors flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="font-mono text-xs text-[#C5A46D] font-semibold">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[11px] font-medium text-[#1C3B2A] truncate">
                        {facility.category}
                      </span>
                    </div>
                    <h3 className="text-base font-display font-bold text-[#10291D] mb-2 leading-snug">
                      {facility.title}
                    </h3>
                    <p className="text-[#252B27]/80 text-xs sm:text-[13px] leading-relaxed">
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
      <section className="py-16 sm:py-20 bg-[#F7F6F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="bg-[#10291D] text-white p-8 sm:p-12 rounded-2xl border border-[#C5A46D]/30 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                  <p className="text-xs font-semibold text-[#C5A46D] uppercase tracking-[0.14em]">
                    Residential Excellence
                  </p>
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
                  Separate Boys &amp; Girls Hostels
                </h2>
                <p className="text-[#DCE6D8]/90 text-sm sm:text-[15px] leading-[1.75]">
                  For parents seeking holistic residential schooling, Crownbridge provides secure boarding with resident wardens, 24/7 CCTV vigilance, monitored recreation, hygienic nutritious meal plans, and regular parent communication.
                </p>
                <div className="pt-2">
                  <Link
                    to="/admissions"
                    className="inline-flex items-center gap-2 bg-[#C5A46D] hover:bg-[#B8955C] text-[#10291D] font-semibold text-sm px-5 py-3 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <span>Enquire for Residential Admission</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-1 gap-3">
                {[
                  'Resident Wardens & Matrons on Campus 24×7',
                  '24/7 Infirmary & Doctor On-Call Support',
                  'Supervised Evening Prep & Reading Hours',
                  'Wholesome Vegetarian & Non-Veg Dining Hall',
                ].map((item) => (
                  <div
                    key={item}
                    className="bg-[#1C3B2A] px-4 py-3.5 rounded-xl border border-white/10 flex items-center gap-3 text-xs sm:text-sm text-white/95"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#C5A46D] shrink-0" />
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

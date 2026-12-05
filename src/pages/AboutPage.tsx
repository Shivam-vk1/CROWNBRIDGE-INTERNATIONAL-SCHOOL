import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Check, Compass, Users } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import {
  CORE_PILLARS,
  FACULTY_STAFF,
  SCHOOL_ASSETS,
  SiteSettingsData,
  VISION_MISSION,
} from '../data/schoolData';
import { applyImageFallbackOnce } from '../utils/urlHelpers';

interface AboutPageProps {
  siteSettings: SiteSettingsData;
}

const VERIFIED_CAMPUS_PHOTO = 'https://i.ibb.co/7xDcBy4c/IMG-20261018-WA0011.jpg';

export default function AboutPage({ siteSettings }: AboutPageProps) {
  return (
    <div className="bg-[#F7F6F0]">
      <PageHeader
        breadcrumb="About Us"
        eyebrow="Our Heritage & Philosophy"
        title="Bridging Knowledge to Global Excellence"
        description="Crownbridge International School in Nirjuli, Itanagar pioneers modern education in Arunachal Pradesh by uniting global languages, hands-on AI technology, and rooted human values."
        highlights={[
          { label: 'Academic Track', value: `CBSE · Session ${siteSettings.academicSession}` },
          { label: 'Campus Location', value: 'Nirjuli, Itanagar' },
        ]}
      />

      {/* Editorial Storytelling Introduction */}
      <section className="py-16 sm:py-20 bg-[#F7F6F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1C3B2A]">
                    Institutional Story
                  </p>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl leading-tight tracking-[-0.02em] text-[#10291D]">
                  An International Standard of Schooling Rooted in Arunachal Pradesh
                </h2>
                <p className="text-[15px] text-[#252B27]/85 leading-[1.8]">
                  Established in the peaceful surroundings of Nirjuli Village-I, Borum along Doimukh Road, Crownbridge International School was envisioned to bring international pedagogical depth to families across the Capital Complex and Northeast India.
                </p>
                <p className="text-[15px] text-[#252B27]/80 leading-[1.8]">
                  From Pre-Nursery through Class 10, students learn in an AI-integrated academic environment while mastering five global languages—English, Hindi, German, Japanese, and Korean—supported by experienced faculty and separate residential hostels for boys and girls.
                </p>
              </div>

              <div className="lg:col-span-6">
                <figure className="bg-white rounded-2xl p-3 border border-[#DCE6D8] shadow-[0_12px_36px_rgba(16,41,29,0.06)]">
                  <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#10291D]">
                    <img
                      src={VERIFIED_CAMPUS_PHOTO}
                      alt="Crownbridge International School Campus, Nirjuli"
                      onError={(e) => applyImageFallbackOnce(e, SCHOOL_ASSETS.feesPamphlet)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="px-2 pt-3 pb-1 flex items-center justify-between text-xs text-[#252B27]/75">
                    <span className="font-medium text-[#10291D]">
                      Administrative &amp; Academic Campus · Nirjuli
                    </span>
                    <span className="text-[#1C3B2A] font-medium">Pre-Nursery – Class 10</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Vision & Mission Architectural Split */}
      <section className="py-16 sm:py-20 bg-white border-y border-[#DCE6D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Vision Card — Deep Forest Green */}
            <Reveal>
              <div className="h-full bg-[#10291D] text-white p-8 sm:p-10 rounded-2xl border border-[#C5A46D]/25 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="w-11 h-11 rounded-xl bg-[#1C3B2A] text-[#C5A46D] border border-[#C5A46D]/25 flex items-center justify-center">
                      <Compass className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#C5A46D]">
                      Long-Term Purpose
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-2xl text-white mb-4">
                    {VISION_MISSION.vision.heading}
                  </h2>
                  <p className="text-[#DCE6D8] text-[15px] leading-[1.75] mb-6">
                    &ldquo;{VISION_MISSION.vision.quote}&rdquo;
                  </p>
                </div>

                <div className="space-y-3 pt-6 border-t border-white/15">
                  {VISION_MISSION.vision.details.map((detail, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-sm text-[#DCE6D8]/90">
                      <Check className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Mission Card — Soft Ivory / Crisp Border */}
            <Reveal delay={0.07}>
              <div className="h-full bg-[#F7F6F0] p-8 sm:p-10 rounded-2xl border border-[#DCE6D8] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="w-11 h-11 rounded-xl bg-[#10291D] text-[#C5A46D] flex items-center justify-center">
                      <Award className="w-5 h-5" />
                    </span>
                    <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#1C3B2A]">
                      Daily Practice
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-2xl text-[#10291D] mb-4">
                    {VISION_MISSION.mission.heading}
                  </h2>
                  <p className="text-[#252B27]/85 text-[15px] leading-[1.75] mb-6">
                    {VISION_MISSION.mission.quote}
                  </p>
                </div>

                <div className="space-y-2.5 pt-6 border-t border-[#DCE6D8]">
                  {VISION_MISSION.mission.pillars.map((pillar) => (
                    <div
                      key={pillar.title}
                      className="text-xs sm:text-sm bg-white p-3.5 rounded-xl border border-[#DCE6D8] text-[#252B27]/80 leading-relaxed"
                    >
                      <strong className="text-[#10291D] font-semibold">{pillar.title}:</strong>{' '}
                      {pillar.text}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Core Institutional Pillars */}
      <section className="py-16 sm:py-20 bg-[#F7F6F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-xl mb-10 space-y-3">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C3B2A]">
                  Institutional Values
                </p>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#10291D]">
                Five Pillars Guiding Crownbridge
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CORE_PILLARS.map((pillar, idx) => (
              <Reveal key={pillar.title} delay={idx * 0.05}>
                <div className="h-full bg-white p-7 rounded-2xl border border-[#DCE6D8] hover:border-[#C5A46D] transition-colors">
                  <div className="font-mono text-xs font-semibold text-[#C5A46D] mb-3">
                    {pillar.number}
                  </div>
                  <h3 className="font-display font-bold text-[#10291D] text-lg mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-[#252B27]/80 text-sm leading-relaxed">
                    {pillar.summary}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Faculty & Academic Leadership */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#DCE6D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C3B2A]">
                    Educators &amp; Mentors
                  </p>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#10291D]">
                  Academic &amp; Pastoral Leadership
                </h2>
              </div>
              <p className="text-sm text-[#252B27]/75 max-w-sm">
                Dedicated specialists across international languages, computational STEM, and 24×7 residential student welfare.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-14">
            {FACULTY_STAFF.map((member, idx) => (
              <Reveal key={member.role} delay={idx * 0.05}>
                <div className="h-full bg-[#F7F6F0] p-7 rounded-2xl border border-[#DCE6D8] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <span className="w-9 h-9 rounded-lg bg-[#10291D] text-[#C5A46D] flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4" />
                      </span>
                      <h3 className="font-display font-bold text-base sm:text-lg text-[#10291D]">
                        {member.role}
                      </h3>
                    </div>
                    <p className="text-sm text-[#252B27]/85 leading-relaxed mb-3">
                      {member.experience}
                    </p>
                  </div>
                  <p className="text-xs text-[#1C3B2A] pt-3 border-t border-[#DCE6D8] leading-relaxed font-medium">
                    Focus: {member.focus}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Academic Advisory Council Statement */}
          <Reveal>
            <div className="bg-[#10291D] text-white p-8 sm:p-12 rounded-2xl border border-[#C5A46D]/30 text-center max-w-4xl mx-auto">
              <p className="text-xs font-semibold text-[#C5A46D] uppercase tracking-[0.14em] mb-2">
                From the Academic Advisory Council
              </p>
              <h3 className="text-2xl font-display font-bold text-white mb-4">
                A Message from the Leadership
              </h3>
              <p className="text-[#DCE6D8]/90 text-sm sm:text-base leading-[1.8] mb-7 max-w-2xl mx-auto">
                &ldquo;At Crownbridge, we believe that education is not merely the transmission of facts, but the ignition of creative and analytical potential. By integrating artificial intelligence and East-West languages right from the primary years, we provide our students an authentic global advantage.&rdquo;
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-5 border-t border-white/15">
                <span className="text-xs font-medium text-[#DCE6D8]">
                  Academic Advisory Council · Crownbridge International School
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-white/30">·</span>
                <Link
                  to="/admissions"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#C5A46D] hover:text-white transition-colors"
                >
                  <span>Explore Admissions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

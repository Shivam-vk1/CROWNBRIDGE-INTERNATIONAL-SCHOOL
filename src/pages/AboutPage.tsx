import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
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

export default function AboutPage({ siteSettings }: AboutPageProps) {
  return (
    <div className="bg-white text-[#343033] overflow-x-clip">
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

      {/* Institutional Story */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-7 h-[1.5px] bg-[#651F2D]" />
                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#651F2D]">
                    Institutional Story
                  </p>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl leading-tight tracking-[-0.02em] text-[#651F2D]">
                  An International Standard of Schooling Rooted in Arunachal Pradesh
                </h2>
                <p className="text-[15px] text-[#343033] leading-[1.8]">
                  Established in the peaceful surroundings of Nirjuli Village-I, Borum along Doimukh Road, Crownbridge International School was envisioned to bring international pedagogical depth to families across the Capital Complex and Northeast India.
                </p>
                <p className="text-[15px] text-[#5C575A] leading-[1.8]">
                  From Pre-Nursery through Class 10, students learn in an AI-integrated academic environment while mastering five global languages—English, Hindi, German, Japanese, and Korean—supported by experienced faculty and separate residential hostels for boys and girls.
                </p>
              </div>

              <div className="lg:col-span-6">
                <figure className="space-y-2.5">
                  <div className="rounded-xl overflow-hidden bg-white border border-[#E5E3E4]">
                    <img
                      src={SCHOOL_ASSETS.campusBuilding}
                      alt="Crownbridge International School Campus, Nirjuli"
                      referrerPolicy="no-referrer"
                      onError={(e) => applyImageFallbackOnce(e, SCHOOL_ASSETS.library)}
                      className="w-full h-auto block"
                    />
                  </div>
                  <figcaption className="pt-2 border-t border-[#E5E3E4] flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C575A]">
                    <span className="font-semibold text-[#343033]">
                      Administrative &amp; Academic Campus · Nirjuli
                    </span>
                    <span className="text-[#651F2D] font-semibold">Pre-Nursery – Class 10</span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Vision & Mission Split */}
      <section className="py-14 sm:py-20 bg-[#F4F4F4] border-y border-[#E5E3E4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {/* Vision — Deep Burgundy Accent Block */}
            <Reveal>
              <div className="h-full bg-[#651F2D] text-white p-7 sm:p-10 rounded-sm flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-white/75 mb-3">
                    Long-Term Purpose
                  </p>
                  <h2 className="font-display font-bold text-2xl text-white mb-4">
                    {VISION_MISSION.vision.heading}
                  </h2>
                  <p className="text-white/90 text-[15px] leading-[1.78] mb-6">
                    &ldquo;{VISION_MISSION.vision.quote}&rdquo;
                  </p>
                </div>

                <div className="space-y-3 pt-6 border-t border-white/15">
                  {VISION_MISSION.vision.details.map((detail, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-sm text-white/85">
                      <Check className="w-4 h-4 text-white shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Mission — Clean White Architectural Panel */}
            <Reveal delay={0.06}>
              <div className="h-full bg-white p-7 sm:p-10 rounded-sm border border-[#E5E3E4] flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#651F2D] mb-3">
                    Daily Practice
                  </p>
                  <h2 className="font-display font-bold text-2xl text-[#651F2D] mb-4">
                    {VISION_MISSION.mission.heading}
                  </h2>
                  <p className="text-[#343033] text-[15px] leading-[1.78] mb-6">
                    {VISION_MISSION.mission.quote}
                  </p>
                </div>

                <div className="divide-y divide-[#E5E3E4] pt-4 border-t border-[#E5E3E4]">
                  {VISION_MISSION.mission.pillars.map((pillar) => (
                    <div
                      key={pillar.title}
                      className="py-3 first:pt-2 last:pb-0 text-xs sm:text-sm text-[#5C575A] leading-relaxed"
                    >
                      <strong className="text-[#343033] font-semibold">{pillar.title}:</strong>{' '}
                      {pillar.text}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Core Institutional Pillars — Clean Editorial Hairline Grid */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-xl mb-10 space-y-3">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-7 h-[1.5px] bg-[#651F2D]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#651F2D]">
                  Institutional Values
                </p>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#651F2D]">
                Five Pillars Guiding Crownbridge
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
            {CORE_PILLARS.map((pillar, idx) => (
              <Reveal key={pillar.title} delay={idx * 0.04}>
                <div className="h-full border-t border-[#E5E3E4] pt-5">
                  <div className="font-mono text-xs font-semibold text-[#651F2D] mb-2.5 tabular-nums">
                    {pillar.number}
                  </div>
                  <h3 className="font-display font-bold text-[#343033] text-lg mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-[#5C575A] text-sm leading-[1.7]">
                    {pillar.summary}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Faculty & Academic Leadership */}
      <section className="py-14 sm:py-20 bg-[#F4F4F4] border-t border-[#E5E3E4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-7 h-[1.5px] bg-[#651F2D]" />
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#651F2D]">
                    Educators &amp; Mentors
                  </p>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#651F2D]">
                  Academic &amp; Pastoral Leadership
                </h2>
              </div>
              <p className="text-sm text-[#5C575A] max-w-sm">
                Dedicated specialists across international languages, computational STEM, and 24×7 residential student welfare.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {FACULTY_STAFF.map((member, idx) => (
              <Reveal key={member.role} delay={idx * 0.04}>
                <div className="h-full bg-white p-6 sm:p-7 rounded-sm border border-[#E5E3E4] flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-[#651F2D] mb-2.5">
                      {member.role}
                    </h3>
                    <p className="text-sm text-[#343033] leading-relaxed mb-4">
                      {member.experience}
                    </p>
                  </div>
                  <p className="text-xs text-[#651F2D] pt-3 border-t border-[#E5E3E4] leading-relaxed font-semibold">
                    Focus: {member.focus}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* Academic Advisory Council Statement */}
          <Reveal>
            <div className="bg-[#651F2D] text-white p-7 sm:p-12 rounded-2xl text-center max-w-4xl mx-auto">
              <p className="text-xs font-semibold text-white/75 uppercase tracking-[0.14em] mb-2">
                From the Academic Advisory Council
              </p>
              <h3 className="text-2xl font-display font-bold text-white mb-4">
                A Message from the Leadership
              </h3>
              <p className="text-white/90 text-sm sm:text-base leading-[1.8] mb-7 max-w-2xl mx-auto">
                &ldquo;At Crownbridge, we believe that education is not merely the transmission of facts, but the ignition of creative and analytical potential. By integrating artificial intelligence and East-West languages right from the primary years, we provide our students an authentic global advantage.&rdquo;
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-5 border-t border-white/15">
                <span className="text-xs font-medium text-white/80">
                  Academic Advisory Council · Crownbridge International School
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-white/30">·</span>
                <Link
                  to="/admissions"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4F4F4] text-[#651F2D] text-xs font-semibold px-4 py-2 rounded-lg transition-colors min-h-[40px]"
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

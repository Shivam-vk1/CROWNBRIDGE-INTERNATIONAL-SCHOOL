import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Globe, Layers } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import { CORE_PILLARS, FIVE_LANGUAGES, SCHOOL_ASSETS } from '../data/schoolData';
import { applyImageFallbackOnce } from '../utils/urlHelpers';

export default function AcademicsPage() {
  return (
    <div className="bg-white text-[#343033] overflow-x-clip">
      <PageHeader
        breadcrumb="Academics & AI"
        eyebrow="Future-Ready Education"
        title="State's First AI Integrated School"
        description="Crownbridge International School redefines school learning with computational labs, hands-on robotics, and a flagship 5-Language Immersion Program built for global citizenship."
        highlights={[
          { label: 'Language Immersion', value: '5 Global Languages' },
          { label: 'STEM Track', value: 'CBSE + Robotics & AI' },
        ]}
      />

      {/* Flagship 5-Language Program Showcase */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center mb-12 sm:mb-14">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-7 h-[1.5px] bg-[#651F2D]" />
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#651F2D]">
                    Global Communication
                  </p>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-[2.15rem] leading-tight tracking-[-0.02em] text-[#651F2D]">
                  The Flagship 5-Language Immersion Programme
                </h2>
                <p className="text-[15px] text-[#343033] leading-[1.78]">
                  Students develop multilingual cognitive agility, cultural appreciation, and international academic readiness through structured speaking laboratories and certified language faculty across English, Hindi, German, Japanese, and Korean.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to="/classes"
                    className="cb-interactive-btn inline-flex items-center justify-center gap-2 bg-[#651F2D] hover:bg-[#4E1622] text-white text-sm font-semibold px-5 py-2.5 rounded-sm whitespace-nowrap min-h-[44px]"
                  >
                    <Layers className="w-4 h-4 text-white" />
                    <span>Explore Classes &amp; Wings</span>
                  </Link>
                  <Link
                    to="/learning-resources"
                    className="cb-interactive-btn inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4F4F4] text-[#651F2D] border border-[#651F2D] text-sm font-semibold px-5 py-2.5 rounded-sm whitespace-nowrap min-h-[44px]"
                  >
                    <BookOpen className="w-4 h-4 text-[#651F2D]" />
                    <span>NCERT &amp; Study Hub</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <figure className="group bg-[#F4F4F4] rounded-sm p-3 border border-[#E5E3E4]">
                  <div className="aspect-[4/3] rounded-sm overflow-hidden bg-white">
                    <img
                      src={SCHOOL_ASSETS.languagePamphlet}
                      alt="Crownbridge International School 5-Language Global Curriculum Overview"
                      onError={(e) => applyImageFallbackOnce(e, SCHOOL_ASSETS.logo)}
                      className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />
                  </div>
                  <figcaption className="px-1 pt-3 pb-0.5 text-xs text-[#5C575A] flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#343033]">Official 5-Language Track</span>
                    <span className="inline-flex items-center gap-1 text-[#651F2D] font-medium">
                      <Globe className="w-3.5 h-3.5" />
                      <span>Asian &amp; European Corridors</span>
                    </span>
                  </figcaption>
                </figure>
              </div>
            </div>
          </Reveal>

          {/* Five Languages Architectural Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {FIVE_LANGUAGES.map((lang, idx) => (
              <Reveal key={lang.name} delay={idx * 0.06} className="h-full">
                <div className="cb-interactive-card h-full bg-[#F4F4F4] hover:bg-white rounded-sm p-5 border border-[#E5E3E4] hover:border-[#651F2D] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold mb-2">
                      <span className="font-mono text-[#651F2D] tabular-nums">{lang.index}</span>
                      <span className="text-[#5C575A] truncate ml-2">{lang.region}</span>
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#651F2D]">{lang.name}</h3>
                    <div className="text-sm font-medium text-[#343033] mb-3">{lang.nativeScript}</div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5C575A] pb-3 mb-3 border-b border-[#E5E3E4]">
                      {lang.role}
                    </div>
                    <p className="text-[#5C575A] text-xs leading-relaxed">
                      {lang.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-[#E5E3E4] text-[11px] font-semibold text-[#651F2D]">
                    {lang.landmark}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* AI & Robotics Innovation Studio — Focused Deep Burgundy Band */}
      <section className="py-14 sm:py-20 bg-[#651F2D] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl space-y-3">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-7 h-[1.5px] bg-white/60" />
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/80">
                    STEM &amp; Innovation
                  </p>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                  Hands-On AI Lab &amp; Computational Thinking
                </h2>
                <p className="text-white/85 text-sm sm:text-[15px] leading-[1.75]">
                  Starting in primary classes, our students participate in interactive problem-solving modules, visual block programming, robotics kits, and ethical AI awareness sessions led by certified educators.
                </p>
              </div>
              <Link
                to="/classes"
                className="cb-interactive-btn group inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4F4F4] text-[#651F2D] text-sm font-semibold px-5 py-2.5 rounded-sm shrink-0 whitespace-nowrap min-h-[44px]"
              >
                <span>View Classes &amp; Wings</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-250 ease-out group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 border-t border-white/15 pt-8">
            {[
              { index: '01', title: 'Scratch & Block', sub: 'Junior Logic Building & Storytelling' },
              { index: '02', title: 'Python & AI', sub: 'Middle & Senior Algorithmic Thinking' },
              { index: '03', title: 'Robotics Kits', sub: 'Sensors, Circuits & Microcontrollers' },
              { index: '04', title: 'Smart Labs', sub: '1:1 Digital Devices & Interactive Panels' },
            ].map((mod, idx) => (
              <Reveal key={mod.title} delay={idx * 0.04}>
                <div className="h-full border-t sm:border-t-0 sm:border-l sm:first:border-l-0 border-white/15 pt-4 sm:pt-0 sm:pl-6 sm:first:pl-0">
                  <div className="font-mono text-xs text-white/70 mb-2 tabular-nums">{mod.index}</div>
                  <div className="font-display font-bold text-lg text-white mb-1.5">
                    {mod.title}
                  </div>
                  <div className="text-xs text-white/80 leading-relaxed">{mod.sub}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Core Academic Pillars — Open Hairline Grid on Pure White */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-xl mb-10 space-y-3">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-7 h-[1.5px] bg-[#651F2D]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#651F2D]">
                  Pedagogical Foundation
                </p>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#651F2D]">
                Core Academic Pillars
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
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
    </div>
  );
}

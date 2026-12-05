import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Cpu, Globe, Layers } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import { CORE_PILLARS, FIVE_LANGUAGES, SCHOOL_ASSETS } from '../data/schoolData';
import { applyImageFallbackOnce } from '../utils/urlHelpers';

export default function AcademicsPage() {
  return (
    <div className="bg-[#F7F6F0]">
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
      <section className="py-16 sm:py-20 bg-[#F7F6F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-14">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C3B2A]">
                    Global Communication
                  </p>
                </div>
                <h2 className="font-display font-bold text-3xl sm:text-[2.15rem] leading-tight tracking-[-0.02em] text-[#10291D]">
                  The Flagship 5-Language Immersion Programme
                </h2>
                <p className="text-[15px] text-[#252B27]/85 leading-[1.75]">
                  Students develop multilingual cognitive agility, cultural appreciation, and international academic readiness through structured speaking laboratories and certified language faculty across English, Hindi, German, Japanese, and Korean.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    to="/classes"
                    className="inline-flex items-center gap-2 bg-[#10291D] hover:bg-[#1C3B2A] text-white text-sm font-semibold px-5 py-3 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Layers className="w-4 h-4 text-[#C5A46D]" />
                    <span>Explore Classes &amp; Wings</span>
                  </Link>
                  <Link
                    to="/learning-resources"
                    className="inline-flex items-center gap-2 bg-white hover:bg-[#DCE6D8]/35 text-[#10291D] border border-[#DCE6D8] text-sm font-semibold px-5 py-3 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <BookOpen className="w-4 h-4 text-[#1C3B2A]" />
                    <span>NCERT &amp; Study Hub</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <figure className="bg-white rounded-2xl p-3 border border-[#DCE6D8] shadow-[0_10px_30px_rgba(16,41,29,0.06)]">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F7F6F0]">
                    <img
                      src={SCHOOL_ASSETS.languagePamphlet}
                      alt="Crownbridge International School 5-Language Global Curriculum Overview"
                      onError={(e) => applyImageFallbackOnce(e, SCHOOL_ASSETS.logo)}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <figcaption className="px-2 pt-2.5 pb-1 text-xs text-[#252B27]/75 flex items-center justify-between">
                    <span className="font-medium text-[#10291D]">Official 5-Language Track</span>
                    <span className="inline-flex items-center gap-1 text-[#1C3B2A]">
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
              <Reveal key={lang.name} delay={idx * 0.05}>
                <div className="h-full bg-white rounded-2xl p-6 border border-[#DCE6D8] hover:border-[#C5A46D] flex flex-col justify-between transition-all hover:shadow-[0_10px_28px_rgba(16,41,29,0.06)]">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#C5A46D] mb-2">
                      <span className="font-mono">{lang.index}</span>
                      <span className="text-[#1C3B2A] truncate ml-2">{lang.region}</span>
                    </div>
                    <h3 className="font-display font-bold text-xl text-[#10291D]">{lang.name}</h3>
                    <div className="text-sm font-medium text-[#1C3B2A] mb-3">{lang.nativeScript}</div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#252B27]/70 pb-3 mb-3 border-b border-[#DCE6D8]">
                      {lang.role}
                    </div>
                    <p className="text-[#252B27]/80 text-xs leading-relaxed">
                      {lang.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-[#DCE6D8] text-[11px] font-semibold text-[#10291D]">
                    {lang.landmark}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* AI & Robotics Innovation Studio — Deep Forest Green Band */}
      <section className="py-16 sm:py-20 bg-[#10291D] text-white border-y border-[#C5A46D]/25">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl space-y-3">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C5A46D]">
                    STEM &amp; Innovation
                  </p>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                  Hands-On AI Lab &amp; Computational Thinking
                </h2>
                <p className="text-[#DCE6D8]/85 text-sm sm:text-[15px] leading-[1.75]">
                  Starting in primary classes, our students participate in interactive problem-solving modules, visual block programming, robotics kits, and ethical AI awareness sessions led by certified educators.
                </p>
              </div>
              <Link
                to="/classes"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#C5A46D] hover:text-white transition-colors shrink-0 whitespace-nowrap"
              >
                <span>View Classes &amp; Wings</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { index: '01', title: 'Scratch & Block', sub: 'Junior Logic Building & Storytelling' },
              { index: '02', title: 'Python & AI', sub: 'Middle & Senior Algorithmic Thinking' },
              { index: '03', title: 'Robotics Kits', sub: 'Sensors, Circuits & Microcontrollers' },
              { index: '04', title: 'Smart Labs', sub: '1:1 Digital Devices & Interactive Panels' },
            ].map((mod, idx) => (
              <Reveal key={mod.title} delay={idx * 0.05}>
                <div className="h-full bg-[#1C3B2A] p-6 rounded-2xl border border-white/10 hover:border-[#C5A46D]/45 transition-colors">
                  <div className="font-mono text-xs text-[#C5A46D] mb-3">{mod.index}</div>
                  <div className="font-display font-bold text-lg text-white mb-1.5">
                    {mod.title}
                  </div>
                  <div className="text-xs text-[#DCE6D8]/80 leading-relaxed">{mod.sub}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Core Academic Pillars */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-xl mb-10 space-y-3">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C3B2A]">
                  Pedagogical Foundation
                </p>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#10291D]">
                Core Academic Pillars
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CORE_PILLARS.map((pillar, idx) => (
              <Reveal key={pillar.title} delay={idx * 0.05}>
                <div className="h-full bg-[#F7F6F0] p-7 rounded-2xl border border-[#DCE6D8] hover:border-[#C5A46D] transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-10 h-10 rounded-xl bg-[#10291D] text-[#C5A46D] flex items-center justify-center">
                      <Cpu className="w-4.5 h-4.5" />
                    </span>
                    <span className="font-mono text-xs text-[#C5A46D]">{pillar.number}</span>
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
    </div>
  );
}

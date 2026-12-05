import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Cpu } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { CORE_PILLARS, FIVE_LANGUAGES } from '../data/schoolData';

export default function AcademicsPage() {
  return (
    <div>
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

      <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* 5-Language Program Full Showcase */}
        <div className="mb-12">
          <div className="text-center max-w-xl mx-auto mb-8">
            <p className="text-[#4A992D] font-semibold text-[11px] uppercase tracking-wider">
              Global Communication
            </p>
            <h2 className="text-2xl sm:text-[1.75rem] font-display font-bold text-[#111A14] mt-1">
              The Flagship 5-Language Program
            </h2>
            <p className="text-[#5A655E] text-xs sm:text-sm mt-2">
              Students develop multilingual cognitive agility, cultural appreciation, and international academic readiness.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {FIVE_LANGUAGES.map((lang, idx) => (
              <div
                key={lang.name}
                className={`${idx % 2 === 0 ? 'bg-[#F1F7E9]' : 'bg-[#F5F6F4]'} rounded-2xl p-5 border border-transparent hover:border-[#C5E0A5] flex flex-col justify-between transition-all`}
              >
                <div>
                  <div className="text-[11px] font-semibold text-[#4A992D] mb-1">
                    {lang.index} · {lang.region}
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#111A14]">{lang.name}</h3>
                  <div className="text-xs font-semibold text-[#4B5550] mb-2">{lang.nativeScript}</div>
                  <div className="text-[11px] font-medium text-[#111A14] pb-2.5 mb-2.5 border-b border-[#111A14]/10">
                    {lang.role}
                  </div>
                  <p className="text-[#4B5550] text-xs leading-relaxed">
                    {lang.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#111A14]/10 text-[11px] font-semibold text-[#111A14]">
                  {lang.landmark}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Core Academic Pillars */}
        <div className="bg-white p-7 sm:p-9 rounded-2xl border border-[#E6ECE2] mb-10">
          <h2 className="text-2xl font-display font-bold text-[#111A14] mb-6 text-center">
            Core Academic Pillars
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CORE_PILLARS.map((pillar, idx) => (
              <div
                key={pillar.title}
                className={`p-6 rounded-2xl ${idx % 2 === 0 ? 'bg-[#F5F6F4]' : 'bg-[#F1F7E9]'}`}
              >
                <div className="w-10 h-10 rounded-xl bg-[#111A14] text-[#9BE14B] flex items-center justify-center mb-3.5">
                  <Cpu className="w-5 h-5" />
                </div>
                <h3 className="font-display font-semibold text-[#111A14] text-base mb-1.5">
                  {pillar.title}
                </h3>
                <p className="text-[#4B5550] text-xs sm:text-sm leading-relaxed">{pillar.summary}</p>
              </div>
            ))}
          </div>
        </div>

        {/* AI & Robotics Curriculum Details */}
        <div className="bg-[#0F1813] text-white p-7 sm:p-10 rounded-3xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div className="max-w-2xl">
              <p className="text-[#9BE14B] font-semibold text-[11px] uppercase tracking-wider">
                STEM &amp; Innovation
              </p>
              <h2 className="text-2xl sm:text-[1.75rem] font-display font-bold mt-1 mb-2">
                Hands-on AI Lab &amp; Computational Thinking
              </h2>
              <p className="text-[#A9B7AD] text-sm leading-relaxed">
                Starting in primary classes, our students participate in interactive problem-solving modules, visual block programming, robotics kits, and ethical AI awareness sessions led by certified educators.
              </p>
            </div>
            <Link
              to="/classes"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#9BE14B] hover:text-white transition-colors shrink-0"
            >
              <span>View Classes &amp; Wings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { title: 'Scratch & Block', sub: 'Junior Logic Building' },
              { title: 'Python & AI', sub: 'Middle & Senior Coding' },
              { title: 'Robotics Kits', sub: 'Sensors & Microcontrollers' },
              { title: 'Smart Labs', sub: '1:1 Digital Devices' },
            ].map((mod) => (
              <div key={mod.title} className="bg-white/5 p-4 rounded-2xl border border-white/10">
                <div className="text-[#9BE14B] font-display font-bold text-lg mb-0.5">{mod.title}</div>
                <div className="text-xs text-[#CBD6CE]">{mod.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

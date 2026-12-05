import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Check, CheckCircle2, Compass, ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { CORE_PILLARS, SiteSettingsData, VISION_MISSION } from '../data/schoolData';

interface AboutPageProps {
  siteSettings: SiteSettingsData;
}

export default function AboutPage({ siteSettings }: AboutPageProps) {
  return (
    <div>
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

      <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Vision & Mission Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-[#F1F7E9] p-7 rounded-2xl border border-[#DCEAD0]">
            <div className="w-11 h-11 rounded-xl bg-[#9BE14B] text-[#111A14] flex items-center justify-center mb-4">
              <Compass className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-display font-bold text-[#111A14] mb-2">
              {VISION_MISSION.vision.heading}
            </h2>
            <p className="text-[#4B5550] text-sm leading-relaxed mb-4">
              {VISION_MISSION.vision.quote}
            </p>
            <div className="space-y-2 pt-3 border-t border-[#DCEAD0]">
              {VISION_MISSION.vision.details.map((detail, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-[#2B362F]">
                  <Check className="w-3.5 h-3.5 text-[#4A992D] shrink-0 mt-0.5" />
                  <span>{detail}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#F5F6F4] p-7 rounded-2xl border border-[#E5EAE2]">
            <div className="w-11 h-11 rounded-xl bg-[#111A14] text-[#9BE14B] flex items-center justify-center mb-4">
              <Award className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-display font-bold text-[#111A14] mb-2">
              {VISION_MISSION.mission.heading}
            </h2>
            <p className="text-[#4B5550] text-sm leading-relaxed mb-4">
              {VISION_MISSION.mission.quote}
            </p>
            <div className="space-y-2 pt-3 border-t border-[#E5EAE2]">
              {VISION_MISSION.mission.pillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="text-xs bg-white p-3 rounded-xl border border-[#E6ECE2] text-[#4B5550]"
                >
                  <strong className="text-[#111A14] font-semibold">{pillar.title}:</strong>{' '}
                  {pillar.text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Core Values */}
        <div className="bg-white p-7 sm:p-9 rounded-2xl border border-[#E6ECE2] mb-10">
          <div className="text-center max-w-lg mx-auto mb-7">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4A992D]">
              Institutional Values
            </p>
            <h2 className="text-2xl font-display font-bold text-[#111A14] mt-1">
              Our Core Pillars
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CORE_PILLARS.map((pillar, idx) => (
              <div
                key={pillar.title}
                className={`p-5 rounded-2xl ${idx % 2 === 0 ? 'bg-[#F5F6F4]' : 'bg-[#F1F7E9]'}`}
              >
                <h3 className="font-display font-semibold text-[#111A14] text-base mb-1.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4A992D] shrink-0" />
                  {pillar.title}
                </h3>
                <p className="text-[#4B5550] text-xs leading-relaxed">
                  {pillar.summary}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Leadership Message */}
        <div className="bg-[#EEF7E4] p-7 sm:p-9 rounded-2xl text-center max-w-3xl mx-auto">
          <p className="text-[11px] font-semibold text-[#4A992D] uppercase tracking-wider mb-1">
            From the Academic Advisory Council
          </p>
          <h3 className="text-xl font-display font-bold text-[#111A14] mb-3">
            A Message from the Leadership
          </h3>
          <p className="text-[#3C4640] text-sm leading-relaxed mb-5">
            &ldquo;At Crownbridge, we believe that education is not merely the transmission of facts, but the ignition of creative and analytical potential. By integrating artificial intelligence and East-West languages right from the primary years, we provide our students an authentic global advantage.&rdquo;
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <span className="text-xs font-semibold text-[#111A14]">
              Academic Advisory Council · Crownbridge International School
            </span>
            <Link
              to="/admissions"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A992D] hover:text-[#111A14] transition-colors"
            >
              <span>Explore Admissions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { CAMPUS_FACILITIES } from '../data/schoolData';

export default function FacilitiesPage() {
  return (
    <div>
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

      <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Facilities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {CAMPUS_FACILITIES.map((facility, idx) => (
            <div
              key={facility.title}
              className={`${idx % 2 === 0 ? 'bg-white border border-[#E6ECE2]' : 'bg-[#F1F7E9] border border-[#DCEAD0]'} p-6 rounded-2xl hover:border-[#9BE14B] transition-colors flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-[#111A14] text-[#9BE14B] flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#4A992D]">
                    {facility.category}
                  </span>
                </div>
                <h3 className="text-base font-display font-bold text-[#111A14] mb-1.5">
                  {facility.title}
                </h3>
                <p className="text-[#4B5550] text-xs sm:text-sm leading-relaxed">
                  {facility.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Hostel Highlights Focus */}
        <div className="bg-[#EEF7E4] p-7 sm:p-9 rounded-3xl">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold text-[#4A992D] uppercase tracking-wider">
              Residential Excellence
            </p>
            <h2 className="text-2xl font-display font-bold text-[#111A14] mt-1 mb-3">
              Separate Boys &amp; Girls Hostels
            </h2>
            <p className="text-[#4B5550] text-sm leading-relaxed mb-5">
              For parents seeking holistic residential schooling, Crownbridge provides secure boarding with resident wardens, 24/7 CCTV vigilance, monitored recreation, hygienic nutritious meal plans, and regular parent video communication.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-medium text-[#111A14]">
              {[
                'Resident Wardens & Matrons',
                '24/7 Infirmary & Doctor On-Call',
                'Supervised Evening Study Hours',
                'Wholesome Vegetarian & Non-Veg Meals',
              ].map((item) => (
                <div
                  key={item}
                  className="bg-white px-3.5 py-2.5 rounded-xl border border-[#DCEAD0] flex items-center gap-2"
                >
                  <Check className="w-3.5 h-3.5 text-[#4A992D] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

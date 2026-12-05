import React from 'react';
import { Phone, ShieldCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { SiteSettingsData, TRANSPORT_INFO } from '../data/schoolData';

interface TransportPageProps {
  siteSettings: SiteSettingsData;
}

export default function TransportPage({ siteSettings }: TransportPageProps) {
  return (
    <div>
      <PageHeader
        breadcrumb="Transport Information"
        eyebrow="Safe & Punctual Commute"
        title="School Transport Network"
        description="Crownbridge operates an extensive fleet of modern, GPS-monitored buses connecting Nirjuli, Doimukh, Borum, Naharlagun, and Itanagar under strict safety protocols."
        highlights={[
          { label: 'Service Zones', value: 'Nirjuli · Doimukh · Itanagar' },
          { label: 'Safety Standard', value: 'GPS-Tracked & Attendant Escorted' },
        ]}
      />

      <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Bus Routes List */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {TRANSPORT_INFO.routes.map((rt, idx) => (
            <div
              key={rt.routeNo}
              className={`${idx % 2 === 0 ? 'bg-[#F1F7E9]' : 'bg-[#F5F6F4]'} p-6 rounded-2xl border border-[#E5EAE2]`}
            >
              <div className="text-xs font-semibold text-[#4A992D] mb-2">
                {rt.routeNo}
              </div>
              <h3 className="font-display font-semibold text-base text-[#111A14] leading-snug">
                {rt.coverage}
              </h3>
            </div>
          ))}
        </div>

        {/* Safety Protocols */}
        <div className="bg-white p-7 rounded-2xl border border-[#E6ECE2] mb-10">
          <h2 className="text-xl font-display font-bold text-[#111A14] mb-5">
            Rigorous Transport Safety Measures
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm text-[#4B5550]">
            {TRANSPORT_INFO.safety.map((feat) => (
              <div key={feat} className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F5F6F4]">
                <ShieldCheck className="w-4.5 h-4.5 text-[#4A992D] shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm text-[#2B362F]">{feat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Transport Desk Contact */}
        <div className="bg-[#EEF7E4] p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-[#111A14] text-base">
              Need a custom pickup point?
            </h3>
            <p className="text-[#4B5550] text-xs sm:text-sm mt-0.5">
              Contact the School Admission &amp; Transport Desk at {siteSettings.contactPhone} to confirm route feasibility for your sector.
            </p>
          </div>
          <a
            href={`tel:${siteSettings.contactPhone}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111A14] hover:bg-[#1E2E24] text-white font-semibold text-xs whitespace-nowrap transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-[#9BE14B]" />
            <span>Call Transport Desk</span>
          </a>
        </div>
      </div>
    </div>
  );
}

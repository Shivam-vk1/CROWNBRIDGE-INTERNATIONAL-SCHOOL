import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bus, Phone, ShieldCheck } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import { SiteSettingsData, TRANSPORT_INFO } from '../data/schoolData';
import { formatTelHref } from '../utils/urlHelpers';

interface TransportPageProps {
  siteSettings: SiteSettingsData;
}

export default function TransportPage({ siteSettings }: TransportPageProps) {
  return (
    <div className="bg-white text-[#343033] overflow-x-clip">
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

      <div className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-12">
        {/* Bus Routes Grid */}
        <section>
          <Reveal>
            <div className="max-w-xl mb-8 space-y-3">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-7 h-[1.5px] bg-[#651F2D]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#651F2D]">
                  Active Corridors
                </p>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#651F2D]">
                Capital Complex Bus Routes
              </h2>
              <p className="text-sm text-[#5C575A] leading-relaxed">
                {TRANSPORT_INFO.overview}
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TRANSPORT_INFO.routes.map((rt, idx) => (
              <Reveal key={rt.routeNo} delay={idx * 0.05}>
                <div className="h-full bg-white p-6 rounded-sm border border-[#E5E3E4] hover:border-[#651F2D] transition-colors flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5E3E4]">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#651F2D]">
                        <Bus className="w-4 h-4 text-[#651F2D]" />
                        <span>{rt.routeNo}</span>
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#651F2D] tabular-nums">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#343033] leading-snug">
                      {rt.coverage}
                    </h3>
                  </div>
                  <div className="pt-4 mt-5 border-t border-[#E5E3E4] text-xs text-[#5C575A]">
                    Daily morning pickup &amp; afternoon drop-off
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Safety Protocols */}
        <Reveal>
          <section className="bg-[#F4F4F4] p-7 sm:p-9 rounded-sm border border-[#E5E3E4]">
            <div className="max-w-xl mb-6 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#651F2D]">
                Parent Reassurance
              </p>
              <h2 className="text-2xl font-display font-bold text-[#651F2D]">
                Rigorous Transport Safety Protocols
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pt-4 border-t border-[#E5E3E4]">
              {TRANSPORT_INFO.safety.map((feat) => (
                <div
                  key={feat}
                  className="flex items-start gap-3 py-2"
                >
                  <ShieldCheck className="w-4 h-4 text-[#651F2D] shrink-0 mt-0.5" />
                  <span className="text-sm text-[#343033] leading-relaxed">{feat}</span>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Transport Desk Contact */}
        <Reveal>
          <section className="bg-[#651F2D] text-white p-7 sm:p-10 rounded-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/75">
                Route Assistance
              </p>
              <h3 className="font-display font-bold text-white text-xl">
                Need a custom pickup point for your sector?
              </h3>
              <p className="text-white/85 text-sm leading-relaxed">
                Contact the School Admission &amp; Transport Desk at {siteSettings.contactPhone} to confirm stop availability and timings for your residential area.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0 w-full md:w-auto">
              <a
                href={formatTelHref(siteSettings.contactPhone)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-white hover:bg-[#F4F4F4] text-[#651F2D] font-semibold text-sm whitespace-nowrap transition-colors min-h-[44px]"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>Call Transport Desk</span>
              </a>
              <Link
                to="/admissions"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-transparent hover:bg-white/10 text-white border border-white/40 font-semibold text-sm whitespace-nowrap transition-colors min-h-[44px]"
              >
                <span>Admission Enquiry</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </Link>
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}

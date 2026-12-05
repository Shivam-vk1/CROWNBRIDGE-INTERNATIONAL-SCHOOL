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
    <div className="bg-[#F7F6F0]">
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

      <div className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-12">
        {/* Bus Routes Grid */}
        <section>
          <Reveal>
            <div className="max-w-xl mb-8 space-y-3">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C3B2A]">
                  Active Corridors
                </p>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#10291D]">
                Capital Complex Bus Routes
              </h2>
              <p className="text-sm text-[#252B27]/80 leading-relaxed">
                {TRANSPORT_INFO.overview}
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TRANSPORT_INFO.routes.map((rt, idx) => (
              <Reveal key={rt.routeNo} delay={idx * 0.06}>
                <div className="h-full bg-white p-7 rounded-2xl border border-[#DCE6D8] hover:border-[#C5A46D] transition-colors flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="w-10 h-10 rounded-xl bg-[#10291D] text-[#C5A46D] flex items-center justify-center">
                        <Bus className="w-5 h-5" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#C5A46D]">
                        0{idx + 1}
                      </span>
                    </div>
                    <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1C3B2A] mb-2">
                      {rt.routeNo}
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#10291D] leading-snug">
                      {rt.coverage}
                    </h3>
                  </div>
                  <div className="pt-5 mt-5 border-t border-[#DCE6D8] text-xs text-[#252B27]/70">
                    Daily morning pickup &amp; afternoon drop-off
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Safety Protocols */}
        <Reveal>
          <section className="bg-white p-7 sm:p-10 rounded-2xl border border-[#DCE6D8]">
            <div className="max-w-xl mb-7 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C3B2A]">
                Parent Reassurance
              </p>
              <h2 className="text-2xl font-display font-bold text-[#10291D]">
                Rigorous Transport Safety Protocols
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TRANSPORT_INFO.safety.map((feat) => (
                <div
                  key={feat}
                  className="flex items-start gap-3 p-4 rounded-xl bg-[#F7F6F0] border border-[#DCE6D8]"
                >
                  <ShieldCheck className="w-5 h-5 text-[#1C3B2A] shrink-0 mt-0.5" />
                  <span className="text-sm text-[#252B27] leading-relaxed">{feat}</span>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Transport Desk Contact */}
        <Reveal>
          <section className="bg-[#10291D] text-white p-7 sm:p-10 rounded-2xl border border-[#C5A46D]/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C5A46D]">
                Route Assistance
              </p>
              <h3 className="font-display font-bold text-white text-xl">
                Need a custom pickup point for your sector?
              </h3>
              <p className="text-[#DCE6D8]/85 text-sm leading-relaxed">
                Contact the School Admission &amp; Transport Desk at {siteSettings.contactPhone} to confirm stop availability and timings for your residential area.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={formatTelHref(siteSettings.contactPhone)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C5A46D] hover:bg-[#B8955C] text-[#10291D] font-semibold text-sm whitespace-nowrap transition-colors min-h-[44px]"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>Call Transport Desk</span>
              </a>
              <Link
                to="/admissions"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1C3B2A] hover:bg-[#234834] text-white border border-white/15 font-medium text-sm whitespace-nowrap transition-colors min-h-[44px]"
              >
                <span>Admission Enquiry</span>
                <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
              </Link>
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}

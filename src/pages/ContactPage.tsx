import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import AdmissionEnquiryForm from '../components/AdmissionEnquiryForm';
import Reveal from '../components/Reveal';
import { SiteSettingsData } from '../data/schoolData';
import { formatTelHref } from '../utils/urlHelpers';

interface ContactPageProps {
  siteSettings: SiteSettingsData;
  whatsappUrl: string;
}

export default function ContactPage({
  siteSettings,
  whatsappUrl,
}: ContactPageProps) {
  return (
    <div className="bg-white text-[#343033] overflow-x-clip">
      <PageHeader
        breadcrumb="Contact & Location"
        eyebrow="Get In Touch"
        title="Visit & Contact Crownbridge"
        description="We are located conveniently along Doimukh Road in Borum, Nirjuli. Visit us for an on-campus counseling session or connect directly via phone, WhatsApp, or the enquiry desk below."
        highlights={[
          { label: 'Office Hours', value: 'Mon – Sat · 8:30 AM – 3:30 PM' },
          {
            label: 'Admission Desk',
            value: siteSettings.contactPhone || '+91 94360 27109',
          },
        ]}
      />

      <div className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-12">
        {/* 3-Column Contact Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Reveal>
            <div className="h-full bg-[#F4F4F4] p-6 sm:p-7 rounded-sm border border-[#E5E3E4] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#651F2D] mb-3">
                  <MapPin className="w-4 h-4 text-[#651F2D]" />
                  <span>Campus Address</span>
                </div>
                <h2 className="font-display font-bold text-lg text-[#343033] mb-2">
                  Nirjuli Campus
                </h2>
                <p className="text-[#5C575A] text-sm leading-relaxed">
                  {siteSettings.locationAddress ||
                    'Doimukh Road, behind SP Office, Nirjuli Village-I, Borum, Itanagar, Arunachal Pradesh 791109'}
                </p>
              </div>
              <a
                href="https://maps.google.com/?q=Nirjuli+Village-I+Doimukh+Road+Itanagar"
                target="_blank"
                rel="noreferrer"
                className="mt-5 pt-4 border-t border-[#E5E3E4] text-xs font-semibold text-[#651F2D] hover:text-[#4E1622] inline-flex items-center gap-1.5"
              >
                <span>Open in Google Maps</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#651F2D]" />
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.04}>
            <div className="h-full bg-[#F4F4F4] p-6 sm:p-7 rounded-sm border border-[#E5E3E4] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#651F2D] mb-3">
                  <Phone className="w-4 h-4 text-[#651F2D]" />
                  <span>Direct Helpline</span>
                </div>
                <h2 className="font-display font-bold text-lg text-[#343033] mb-2">
                  Admissions &amp; Office Desk
                </h2>
                <p className="text-[#5C575A] text-sm leading-relaxed">
                  Speak directly with our administrative counselors for campus visits, transport routes, or admission dates.
                </p>
                <a
                  href={formatTelHref(siteSettings.contactPhone)}
                  className="block font-display font-bold text-[#651F2D] text-base mt-3 hover:text-[#4E1622] transition-colors tabular-nums"
                >
                  {siteSettings.contactPhone}
                </a>
              </div>
              <div className="mt-5 pt-4 border-t border-[#E5E3E4] text-xs text-[#5C575A] inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#651F2D]" />
                <span>Mon – Sat · 8:30 AM – 3:30 PM</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="h-full bg-[#651F2D] text-white p-6 sm:p-7 rounded-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/80 mb-3">
                  <MessageCircle className="w-4 h-4 text-white" />
                  <span>Instant Messaging</span>
                </div>
                <h2 className="font-display font-bold text-lg text-white mb-2">
                  WhatsApp Counseling
                </h2>
                <p className="text-white/85 text-sm leading-relaxed">
                  Connect with our admissions desk directly on WhatsApp for prompt responses regarding syllabus, hostel accommodation, or school bus routes.
                </p>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 px-4 py-2.5 rounded-sm bg-white hover:bg-[#F4F4F4] text-[#651F2D] font-semibold text-xs sm:text-sm text-center transition-colors inline-flex items-center justify-center gap-2 min-h-[44px]"
              >
                <span>Start WhatsApp Chat</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </Reveal>
        </div>

        {/* Map + Embedded Enquiry Form Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Interactive Map & Visiting Information */}
          <div className="lg:col-span-6 space-y-6">
            <Reveal>
              <div className="bg-white p-5 sm:p-6 rounded-sm border border-[#E5E3E4]">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#651F2D]">
                      Campus Directions
                    </p>
                    <h2 className="font-display font-bold text-lg text-[#651F2D] mt-0.5">
                      Interactive Campus Map
                    </h2>
                  </div>
                  <a
                    href="https://maps.google.com/?q=Nirjuli+Village-I+Doimukh+Road+Itanagar"
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-[#651F2D] hover:text-[#4E1622] inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>Directions</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#651F2D]" />
                  </a>
                </div>
                <div className="w-full h-[340px] sm:h-[380px] rounded-sm overflow-hidden border border-[#E5E3E4]">
                  <iframe
                    title="Crownbridge Campus Location"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14197.839882299863!2d93.7431!2d27.1264!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x374092b678129759%3A0xcda6b23b49919f95!2sNirjuli%2C%20Arunachal%20Pradesh!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <div className="bg-[#F4F4F4] p-5 sm:p-6 rounded-sm border border-[#E5E3E4] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-bold text-base text-[#651F2D]">
                    Planning a Campus Visit?
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C575A] mt-1">
                    Review our Capital Complex bus corridors or explore our facilities ahead of your visit.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Link
                    to="/facilities"
                    className="text-xs font-semibold text-[#651F2D] hover:text-[#4E1622] underline underline-offset-4 whitespace-nowrap"
                  >
                    Facilities
                  </Link>
                  <span aria-hidden="true" className="text-[#E5E3E4]">·</span>
                  <Link
                    to="/transport"
                    className="text-xs font-semibold text-[#651F2D] hover:text-[#4E1622] underline underline-offset-4 whitespace-nowrap"
                  >
                    Bus Routes
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right: Embedded Secure Enquiry Form */}
          <div className="lg:col-span-6">
            <Reveal delay={0.04}>
              <AdmissionEnquiryForm
                siteSettings={siteSettings}
                heading="Send Us an Enquiry"
                subheading="Have a question regarding admissions, curriculum, hostels, or transport? Submit the form below and our Nirjuli desk will respond promptly."
                compact
              />
            </Reveal>
          </div>
        </section>
      </div>
    </div>
  );
}

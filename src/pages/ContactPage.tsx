import React from 'react';
import { ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { SiteSettingsData } from '../data/schoolData';

interface ContactPageProps {
  siteSettings: SiteSettingsData;
  whatsappUrl: string;
}

export default function ContactPage({
  siteSettings,
  whatsappUrl,
}: ContactPageProps) {
  return (
    <div>
      <PageHeader
        breadcrumb="Contact & Location"
        eyebrow="Get In Touch"
        title="Visit & Contact Crownbridge"
        description="We are located conveniently along Doimukh Road in Borum, Nirjuli. Visit us for an on-campus counseling session or connect directly via phone or WhatsApp."
        highlights={[
          { label: 'Office Hours', value: 'Mon – Sat · 8:30 AM – 3:30 PM' },
          { label: 'Admission Desk', value: siteSettings.contactPhone || '+91 94360 27109' },
        ]}
      />

      <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Contact Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          <div className="bg-[#F1F7E9] p-6 rounded-2xl border border-[#DCEAD0] flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#9BE14B] text-[#111A14] flex items-center justify-center mb-4">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-[#111A14] mb-1">Campus Location</h3>
              <p className="text-[#4B5550] text-xs sm:text-sm leading-relaxed mt-2">
                {siteSettings.locationAddress ||
                  'Doimukh Road, behind SP Office, Nirjuli Village-I, Borum, Itanagar, Arunachal Pradesh 791109'}
              </p>
            </div>
            <a
              href="https://maps.google.com/?q=Nirjuli+Village-I+Doimukh+Road+Itanagar"
              target="_blank"
              rel="noreferrer"
              className="mt-4 text-xs font-semibold text-[#111A14] hover:text-[#4A992D] inline-flex items-center gap-1"
            >
              <span>Open in Google Maps</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="bg-[#F5F6F4] p-6 rounded-2xl border border-[#E5EAE2] flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#111A14] text-[#9BE14B] flex items-center justify-center mb-4">
                <Phone className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-[#111A14] mb-1">Phone Enquiries</h3>
              <div className="text-[#4B5550] text-xs sm:text-sm leading-relaxed mt-2">
                Main Admission Desk:
                <a
                  href={`tel:${siteSettings.contactPhone}`}
                  className="block font-bold text-[#111A14] text-sm mt-1 hover:text-[#4A992D]"
                >
                  {siteSettings.contactPhone}
                </a>
              </div>
            </div>
            <span className="text-xs text-[#647069] mt-4">Office Hours: 8:30 AM – 3:30 PM</span>
          </div>

          <div className="bg-[#F1F7E9] p-6 rounded-2xl border border-[#DCEAD0] flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#9BE14B] text-[#111A14] flex items-center justify-center mb-4">
                <MessageCircle className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-[#111A14] mb-1">Instant WhatsApp</h3>
              <p className="text-[#4B5550] text-xs sm:text-sm leading-relaxed mt-2">
                Chat with our admissions counselor directly on WhatsApp for prompt responses regarding syllabus, hostel, or transport.
              </p>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 px-4 py-2.5 rounded-xl bg-[#111A14] hover:bg-[#1E2E24] text-white font-semibold text-xs text-center transition-colors"
            >
              Start WhatsApp Chat
            </a>
          </div>
        </div>

        {/* Embedded Google Maps */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E6ECE2]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-base sm:text-lg text-[#111A14] flex items-center gap-2">
              <MapPin className="w-4.5 h-4.5 text-[#4A992D]" />
              <span>Google Maps Interactive Campus Guide</span>
            </h3>
            <a
              href="https://maps.google.com/?q=Nirjuli+Village-I+Doimukh+Road+Itanagar"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-[#111A14] hover:text-[#4A992D] inline-flex items-center gap-1"
            >
              <span>Driving Directions</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="w-full h-96 rounded-xl overflow-hidden border border-[#E6ECE2]">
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
      </div>
    </div>
  );
}

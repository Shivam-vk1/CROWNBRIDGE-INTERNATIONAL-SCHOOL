import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Download, FileCheck2, Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import AdmissionEnquiryForm from '../components/AdmissionEnquiryForm';
import Reveal from '../components/Reveal';
import { ADMISSION_PROCESS, SiteSettingsData } from '../data/schoolData';
import { formatTelHref } from '../utils/urlHelpers';

interface AdmissionsPageProps {
  siteSettings: SiteSettingsData;
  preselectedClass?: string;
}

const REQUIRED_DOCUMENTS = [
  'Birth Certificate (official copy)',
  'Transfer Certificate from previous school (where applicable)',
  'Recent passport-size photographs of the student',
  'Completed Medical Fitness Form',
];

export default function AdmissionsPage({
  siteSettings,
  preselectedClass,
}: AdmissionsPageProps) {
  return (
    <div className="bg-[#F7F6F0]">
      <PageHeader
        breadcrumb="Admissions"
        eyebrow={`Academic Session ${siteSettings.academicSession}`}
        title="Admissions Now Open"
        description="Join Arunachal Pradesh's first AI-integrated institution. We invite parents of Pre-Nursery to Class 10 candidates to begin the admission journey today."
        highlights={[
          { label: 'Eligible Grades', value: 'Pre-Nursery to Class 10' },
          {
            label: 'Admissions Desk',
            value: siteSettings.contactPhone || '+91 94360 27109',
          },
        ]}
      />

      <div className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-14">
        {/* 4-Step Admission Roadmap */}
        <section>
          <Reveal>
            <div className="max-w-xl mb-8 space-y-3">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                <p className="text-xs font-semibold text-[#1C3B2A] uppercase tracking-[0.14em]">
                  Enrollment Journey
                </p>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#10291D]">
                The 4-Step Admission Process
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ADMISSION_PROCESS.map((step, idx) => (
              <Reveal key={step.step} delay={idx * 0.05}>
                <div className="h-full bg-white p-6 rounded-2xl border border-[#DCE6D8] hover:border-[#C5A46D] transition-colors flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-mono font-semibold text-[#C5A46D]">
                      Step {step.step}
                    </span>
                    <h3 className="font-display font-bold text-[#10291D] text-base mt-2.5 mb-2 leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-[#252B27]/80 text-xs sm:text-[13px] leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Required Documents + Secure Admission Enquiry Form */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Documents & Key Admission Info */}
          <div className="lg:col-span-5 space-y-6">
            <Reveal>
              <div className="bg-white rounded-2xl border border-[#DCE6D8] p-7 space-y-5">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#10291D] text-[#C5A46D] flex items-center justify-center shrink-0">
                    <FileCheck2 className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1C3B2A]">
                      Step 04 Checklist
                    </p>
                    <h3 className="font-display font-bold text-lg text-[#10291D]">
                      Required Enrollment Documents
                    </h3>
                  </div>
                </div>

                <ul className="space-y-3 pt-1">
                  {REQUIRED_DOCUMENTS.map((docLabel) => (
                    <li
                      key={docLabel}
                      className="flex items-start gap-2.5 text-sm text-[#252B27] bg-[#F7F6F0] px-4 py-3 rounded-xl border border-[#DCE6D8]"
                    >
                      <Check className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                      <span>{docLabel}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2 border-t border-[#DCE6D8] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <Link
                    to="/downloads"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#10291D] hover:text-[#1C3B2A]"
                  >
                    <Download className="w-3.5 h-3.5 text-[#C5A46D]" />
                    <span>Official Prospectus &amp; Forms</span>
                  </Link>
                  <Link
                    to="/classes"
                    className="inline-flex items-center gap-1 font-medium text-[#252B27]/75 hover:text-[#10291D]"
                  >
                    <span>View Grade Wings</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.07}>
              <div className="bg-[#10291D] text-white rounded-2xl border border-[#C5A46D]/25 p-7 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C5A46D]">
                  Direct Admissions Counseling
                </p>
                <h3 className="font-display font-bold text-xl text-white">
                  Day Scholar &amp; Residential Options
                </h3>
                <p className="text-sm text-[#DCE6D8]/85 leading-relaxed">
                  Choose between daily GPS-tracked bus service across Nirjuli, Doimukh, Naharlagun &amp; Itanagar, or our separate residential hostels for boys and girls.
                </p>
                <div className="pt-3 border-t border-white/15 flex flex-col gap-2.5 text-sm">
                  <a
                    href={formatTelHref(siteSettings.contactPhone)}
                    className="inline-flex items-center gap-2 font-semibold text-[#C5A46D] hover:text-white transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{siteSettings.contactPhone || '+91 94360 27109'}</span>
                  </a>
                  <span className="text-xs text-[#DCE6D8]/75">
                    Office Hours: Monday – Saturday · 8:30 AM – 3:30 PM
                  </span>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Secure Firestore Admission Enquiry Form */}
          <div className="lg:col-span-7">
            <Reveal delay={0.05}>
              <AdmissionEnquiryForm
                siteSettings={siteSettings}
                preselectedClass={preselectedClass}
              />
            </Reveal>
          </div>
        </section>
      </div>
    </div>
  );
}

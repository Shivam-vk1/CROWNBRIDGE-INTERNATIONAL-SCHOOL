import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Download, GraduationCap, Phone } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import AdmissionEnquiryForm from '../components/AdmissionEnquiryForm';
import Reveal from '../components/Reveal';
import {
  ADMISSION_PROCESS,
  DEFAULT_FEES,
  SiteSettingsData,
} from '../data/schoolData';
import { formatTelHref } from '../utils/urlHelpers';

interface AdmissionsPageProps {
  siteSettings: SiteSettingsData;
  preselectedClass?: string;
}

const ELIGIBILITY_CRITERIA = [
  {
    stage: 'Pre-Primary (Pre-Nursery, Nursery & KG)',
    detail: 'Age-appropriate readiness with birth certificate verification and parent interaction.',
  },
  {
    stage: 'Primary & Middle (Classes 1 to 8)',
    detail: 'Completion of the preceding grade with Transfer Certificate and informal academic readiness interaction.',
  },
  {
    stage: 'Secondary (Classes 9 & 10)',
    detail: 'Verified previous academic transcripts, Transfer Certificate, and CBSE curriculum alignment.',
  },
];

const REQUIRED_DOCUMENTS = [
  'Birth Certificate (official copy)',
  'Transfer Certificate from previous school (where applicable)',
  'Recent passport-size photographs of the student',
  'Completed Medical Fitness Form',
];

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

export default function AdmissionsPage({
  siteSettings,
  preselectedClass,
}: AdmissionsPageProps) {
  return (
    <div className="bg-white text-[#343033] overflow-x-clip">
      <PageHeader
        breadcrumb="Admissions"
        eyebrow={`Academic Session ${siteSettings.academicSession}`}
        title="Admissions Now Open"
        description="Review eligibility, the 4-step admission process, transparent fee guidelines, and submit your admission enquiry for Pre-Nursery through Class 10."
        highlights={[
          { label: 'Eligible Grades', value: 'Pre-Nursery to Class 10' },
          {
            label: 'Admissions Desk',
            value: siteSettings.contactPhone || '+91 94360 27109',
          },
        ]}
      />

      {/* 1. Eligibility & 4-Step Admission Process */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Eligibility Criteria */}
          <Reveal>
            <div className="space-y-6">
              <div className="max-w-xl space-y-2.5">
                <p className="text-xs font-semibold text-[#651F2D] uppercase tracking-[0.14em]">
                  Admission Eligibility
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#343033]">
                  Grade Eligibility &amp; Intake Pathways
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {ELIGIBILITY_CRITERIA.map((item) => (
                  <div
                    key={item.stage}
                    className="bg-[#F4F4F4] border border-[#E5E3E4] rounded-xl p-6 space-y-2.5"
                  >
                    <GraduationCap className="w-5 h-5 text-[#651F2D]" />
                    <h3 className="font-display font-bold text-base text-[#343033] leading-snug">
                      {item.stage}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5C575A] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* 4-Step Process */}
          <Reveal>
            <div className="space-y-8 pt-2 border-t border-[#E5E3E4]">
              <div className="max-w-xl space-y-2.5 pt-8">
                <p className="text-xs font-semibold text-[#651F2D] uppercase tracking-[0.14em]">
                  Enrollment Journey
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#651F2D]">
                  The 4-Step Admission Process
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {ADMISSION_PROCESS.map((step) => (
                  <div
                    key={step.step}
                    className="h-full border-t border-[#E5E3E4] pt-5"
                  >
                    <span className="text-xs font-mono font-semibold text-[#651F2D] tabular-nums">
                      Step {step.step}
                    </span>
                    <h3 className="font-display font-bold text-[#343033] text-base mt-2 mb-2 leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-[#5C575A] text-xs sm:text-[13.5px] leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Fee Structure Overview */}
      <section className="py-14 sm:py-20 bg-[#F4F4F4] border-y border-[#E5E3E4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div className="space-y-2 max-w-xl">
                <p className="text-xs font-semibold text-[#651F2D] uppercase tracking-[0.14em]">
                  Fee Schedule · Session {siteSettings.academicSession}
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#651F2D]">
                  Academic Fee Structure
                </h2>
              </div>
              <Link
                to="/downloads"
                className="inline-flex items-center gap-2 bg-white hover:bg-[#F4F4F4] text-[#651F2D] border border-[#651F2D] font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-lg transition-colors self-start md:self-auto min-h-[42px]"
              >
                <Download className="w-4 h-4" />
                <span>Download Official Prospectus</span>
              </Link>
            </div>

            {/* Desktop Structured Table */}
            <div className="hidden md:block bg-white border border-[#E5E3E4] rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#651F2D] text-white text-xs uppercase tracking-[0.08em]">
                    <th className="py-3.5 px-6 font-semibold">Class Group</th>
                    <th className="py-3.5 px-6 font-semibold text-right">Monthly Tuition</th>
                    <th className="py-3.5 px-6 font-semibold text-right">Annual Tuition</th>
                    <th className="py-3.5 px-6 font-semibold text-right">Registration Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E3E4] text-sm">
                  {DEFAULT_FEES.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-[#F4F4F4]/70 transition-colors"
                    >
                      <td className="py-4 px-6 font-semibold text-[#343033]">
                        {row.classGroup}
                      </td>
                      <td className="py-4 px-6 text-right font-mono tabular-nums text-[#343033]">
                        {formatINR(row.monthlyFee)}
                      </td>
                      <td className="py-4 px-6 text-right font-mono tabular-nums text-[#343033]">
                        {formatINR(row.annualFee)}
                      </td>
                      <td className="py-4 px-6 text-right font-mono tabular-nums font-semibold text-[#651F2D]">
                        {formatINR(row.registrationFee)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile-First Stacked Fee Cards (Zero Horizontal Overflow) */}
            <div className="md:hidden space-y-3">
              {DEFAULT_FEES.map((row) => (
                <div
                  key={row.id}
                  className="bg-white border border-[#E5E3E4] rounded-xl p-4 space-y-2.5"
                >
                  <h3 className="font-display font-bold text-base text-[#651F2D]">
                    {row.classGroup}
                  </h3>
                  <dl className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E5E3E4] text-xs">
                    <div>
                      <dt className="text-[#5C575A]">Monthly</dt>
                      <dd className="font-mono font-semibold text-[#343033] tabular-nums mt-0.5">
                        {formatINR(row.monthlyFee)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#5C575A]">Annual</dt>
                      <dd className="font-mono font-semibold text-[#343033] tabular-nums mt-0.5">
                        {formatINR(row.annualFee)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#5C575A]">Registration</dt>
                      <dd className="font-mono font-semibold text-[#651F2D] tabular-nums mt-0.5">
                        {formatINR(row.registrationFee)}
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>

            <p className="text-xs text-[#5C575A] mt-4">
              Optional school transport and separate boys/girls residential hostel charges are provided upon campus counseling based on route or boarding preference.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 3. Required Documents + Secure Admission Enquiry Form */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Documents & Direct Counseling */}
            <div className="lg:col-span-5 space-y-6">
              <Reveal>
                <div className="bg-[#F4F4F4] rounded-xl border border-[#E5E3E4] p-6 sm:p-7 space-y-5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#651F2D] mb-1">
                      Step 04 Checklist
                    </p>
                    <h3 className="font-display font-bold text-lg text-[#651F2D]">
                      Required Enrollment Documents
                    </h3>
                  </div>

                  <ul className="divide-y divide-[#E5E3E4]">
                    {REQUIRED_DOCUMENTS.map((docLabel) => (
                      <li
                        key={docLabel}
                        className="flex items-start gap-2.5 text-sm text-[#343033] py-3 first:pt-1 last:pb-1"
                      >
                        <Check className="w-4 h-4 text-[#651F2D] shrink-0 mt-0.5" />
                        <span>{docLabel}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-3 border-t border-[#E5E3E4] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <Link
                      to="/downloads"
                      className="inline-flex items-center gap-1.5 font-semibold text-[#651F2D] hover:text-[#4E1622]"
                    >
                      <Download className="w-3.5 h-3.5 text-[#651F2D]" />
                      <span>Prospectus &amp; Forms</span>
                    </Link>
                    <Link
                      to="/classes"
                      className="inline-flex items-center gap-1 font-semibold text-[#343033] hover:text-[#651F2D]"
                    >
                      <span>View Grade Wings</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.05}>
                <div className="bg-[#651F2D] text-white rounded-xl p-6 sm:p-7 space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/75">
                    Direct Admissions Counseling
                  </p>
                  <h3 className="font-display font-bold text-xl text-white">
                    Day Scholar &amp; Residential Options
                  </h3>
                  <p className="text-sm text-white/85 leading-relaxed">
                    Choose between daily GPS-tracked bus service across Nirjuli, Doimukh, Naharlagun &amp; Itanagar, or our separate residential hostels for boys and girls.
                  </p>
                  <div className="pt-4 border-t border-white/15 flex flex-col gap-2.5 text-sm">
                    <a
                      href={formatTelHref(siteSettings.contactPhone)}
                      className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4F4F4] text-[#651F2D] font-semibold px-4 py-2.5 rounded-lg transition-colors min-h-[44px] w-full sm:w-auto self-start tabular-nums"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{siteSettings.contactPhone || '+91 94360 27109'}</span>
                    </a>
                    <span className="text-xs text-white/75">
                      Office Hours: Monday – Saturday · 8:30 AM – 3:30 PM
                    </span>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Right Column: Secure Firestore Admission Enquiry Form */}
            <div className="lg:col-span-7">
              <Reveal delay={0.04}>
                <AdmissionEnquiryForm
                  siteSettings={siteSettings}
                  preselectedClass={preselectedClass}
                />
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

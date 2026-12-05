import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { db } from '../firebase';
import PageHeader from '../components/PageHeader';
import { ADMISSION_PROCESS, SiteSettingsData } from '../data/schoolData';

interface AdmissionsPageProps {
  siteSettings: SiteSettingsData;
  preselectedClass?: string;
}

const CLASS_SELECT_OPTIONS = [
  'Pre-Nursery / Nursery',
  'Kindergarten (LKG / UKG)',
  'Class 0 (Pre-Primary)',
  'Class 1 – 3',
  'Class 4 – 5',
  'Class 6 – 8',
  'Class 9 – 10',
];

export default function AdmissionsPage({
  siteSettings,
  preselectedClass,
}: AdmissionsPageProps) {
  const [inqStudentName, setInqStudentName] = useState('');
  const [inqClass, setInqClass] = useState(preselectedClass || 'Class 1 – 3');
  const [inqLanguage, setInqLanguage] = useState<'Korean' | 'Japanese' | 'German' | 'English' | 'Hindi'>('Japanese');
  const [inqBoarding, setInqBoarding] = useState<'Day Scholar' | 'Residential Hostel'>('Day Scholar');
  const [inqParentName, setInqParentName] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqMessage, setInqMessage] = useState('');
  const [inqSubmitting, setInqSubmitting] = useState(false);
  const [inqSuccess, setInqSuccess] = useState(false);
  const [inqError, setInqError] = useState<string | null>(null);
  const [lastInquiryTime, setLastInquiryTime] = useState<number>(0);

  useEffect(() => {
    if (preselectedClass) {
      setInqClass(preselectedClass);
    }
  }, [preselectedClass]);

  // Submit Admission Enquiry Form (Hardened against spam and false-successes)
  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanStudentName = inqStudentName.trim();
    const cleanParentName = inqParentName.trim();
    const cleanPhone = inqPhone.trim();
    const cleanEmail = inqEmail.trim();
    const cleanMessage = inqMessage.trim();

    // 1. Validation
    if (!cleanStudentName || !cleanParentName || !cleanPhone) {
      setInqError('Please fill in Student Name, Parent Name, and Contact Phone.');
      return;
    }

    if (cleanStudentName.length < 2 || cleanStudentName.length > 100) {
      setInqError('Student name must be between 2 and 100 characters.');
      return;
    }

    if (cleanParentName.length < 2 || cleanParentName.length > 100) {
      setInqError('Parent/Guardian name must be between 2 and 100 characters.');
      return;
    }

    const digitsOnly = cleanPhone.replace(/[^0-9]/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      setInqError('Please enter a valid 10-digit mobile or contact phone number.');
      return;
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setInqError('Please provide a valid email address.');
      return;
    }

    if (cleanMessage.length > 1000) {
      setInqError('Enquiry message cannot exceed 1000 characters.');
      return;
    }

    // 2. Client-side cooldown check
    const now = Date.now();
    if (lastInquiryTime && now - lastInquiryTime < 25000) {
      setInqError('Please wait a few seconds before submitting another enquiry.');
      return;
    }

    setInqSubmitting(true);
    setInqError(null);

    // 3. Server-side Rate Limiting & Validation verification (/api/inquire)
    try {
      const serverResp = await fetch('/api/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: cleanStudentName,
          parentName: cleanParentName,
          phone: cleanPhone,
          email: cleanEmail,
          message: cleanMessage,
          applyingForClass: inqClass,
        }),
      });

      if (serverResp.status === 429) {
        const errJson = await serverResp.json().catch(() => ({}));
        setInqError(
          errJson.error || 'Server rate limit exceeded. Please wait a few minutes before submitting another enquiry.'
        );
        setInqSubmitting(false);
        return;
      } else if (!serverResp.ok && serverResp.status >= 400 && serverResp.status < 500) {
        const errJson = await serverResp.json().catch(() => ({}));
        setInqError(errJson.error || 'Validation error from server. Please check your inputs.');
        setInqSubmitting(false);
        return;
      }
    } catch {
      // In static deployment environments, fallback to direct Firestore persistence
    }

    const inquiryId = `inq-${Date.now()}`;

    try {
      // Direct persistence to Firestore with strict security invariants:
      // status == 'new', createdAt == request.time, updatedAt == request.time
      await setDoc(doc(db, 'inquiries', inquiryId), {
        studentName: cleanStudentName.slice(0, 100),
        applyingForClass: inqClass,
        preferredLanguage: inqLanguage,
        boardingType: inqBoarding,
        parentName: cleanParentName.slice(0, 100),
        phone: cleanPhone.slice(0, 30),
        email: cleanEmail ? cleanEmail.slice(0, 100) : 'not-provided@crownbridge.edu.in',
        message: cleanMessage ? cleanMessage.slice(0, 1000) : 'General admission enquiry submitted via website.',
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // ONLY set success state if the database write successfully resolved
      setInqSuccess(true);
      setLastInquiryTime(now);
      setInqStudentName('');
      setInqParentName('');
      setInqPhone('');
      setInqEmail('');
      setInqMessage('');
    } catch (err: unknown) {
      console.error('Admission enquiry error:', err);
      setInqSuccess(false);
      setInqError(
        `Unable to send enquiry due to a network connection issue. Please check your connection or call the Admissions Office directly at ${siteSettings.contactPhone || '+91 94360 27109'}.`
      );
    } finally {
      setInqSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        breadcrumb="Admissions"
        eyebrow={`Academic Session ${siteSettings.academicSession}`}
        title="Admissions Now Open"
        description="Join Arunachal Pradesh's first AI-integrated institution. We invite parents of Pre-Nursery to Class 10 candidates to begin the admission journey today."
        highlights={[
          { label: 'Eligible Grades', value: 'Pre-Nursery to Class 10' },
          { label: 'Admissions Desk', value: siteSettings.contactPhone || '+91 94360 27109' },
        ]}
      />

      <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* 4-Step Roadmap */}
        <div className="bg-white p-7 sm:p-8 rounded-2xl border border-[#E6ECE2] mb-10">
          <div className="text-center max-w-lg mx-auto mb-7">
            <p className="text-[11px] font-semibold text-[#4A992D] uppercase tracking-wider">
              Enrollment Journey
            </p>
            <h2 className="text-2xl font-display font-bold text-[#111A14] mt-1">
              The 4-Step Admission Roadmap
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ADMISSION_PROCESS.map((step, idx) => (
              <div
                key={step.step}
                className={`p-5 rounded-2xl ${idx % 2 === 0 ? 'bg-[#F1F7E9]' : 'bg-[#F5F6F4]'} flex flex-col justify-between`}
              >
                <div>
                  <span className="text-xs font-mono font-semibold text-[#4A992D]">
                    Step 0{step.step}
                  </span>
                  <h3 className="font-display font-bold text-[#111A14] text-base mt-1.5 mb-1.5">{step.title}</h3>
                  <p className="text-[#4B5550] text-xs leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Admission Enquiry Form */}
        <div className="bg-white p-7 sm:p-10 rounded-3xl border border-[#DCEAD0]">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <p className="text-[11px] font-semibold text-[#4A992D] uppercase tracking-wider">
                Online Admissions Desk
              </p>
              <h2 className="text-2xl sm:text-[1.75rem] font-display font-bold text-[#111A14] mt-1">
                Student Admission Enquiry Form
              </h2>
              <p className="text-xs sm:text-sm text-[#5A655E] mt-2">
                Submit details below. Our admissions counselor will contact you within 24 hours to schedule an interaction or campus walkthrough.
              </p>
            </div>

            {inqSuccess ? (
              <div className="bg-[#EEF7E4] border border-[#C5E0A5] p-7 rounded-2xl text-center">
                <CheckCircle2 className="w-11 h-11 text-[#4A992D] mx-auto mb-3" />
                <h3 className="text-lg font-display font-bold text-[#111A14]">
                  Admission Enquiry Received
                </h3>
                <p className="text-xs sm:text-sm text-[#4B5550] mt-2 max-w-md mx-auto">
                  Thank you for choosing Crownbridge International School. Our admission counselor will call you on your provided contact number shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setInqSuccess(false)}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-[#111A14] text-white font-semibold text-xs cursor-pointer"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-5">
                {inqError && (
                  <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
                    {inqError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#2B362F] mb-1.5">
                      Student&apos;s Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={inqStudentName}
                      onChange={(e) => setInqStudentName(e.target.value)}
                      placeholder="e.g. Tenzin Norbu"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5F6F4] border border-[#DCE3D8] rounded-xl text-[#111A14] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9BE14B]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#2B362F] mb-1.5">
                      Applying for Class *
                    </label>
                    <select
                      value={inqClass}
                      onChange={(e) => setInqClass(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5F6F4] border border-[#DCE3D8] rounded-xl text-[#111A14] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9BE14B]"
                    >
                      {!CLASS_SELECT_OPTIONS.includes(inqClass) && (
                        <option value={inqClass}>{inqClass}</option>
                      )}
                      {CLASS_SELECT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#2B362F] mb-1.5">
                      Preferred Foreign Language Focus
                    </label>
                    <select
                      value={inqLanguage}
                      onChange={(e) =>
                        setInqLanguage(e.target.value as 'Korean' | 'Japanese' | 'German' | 'English' | 'Hindi')
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5F6F4] border border-[#DCE3D8] rounded-xl text-[#111A14] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9BE14B]"
                    >
                      <option value="Japanese">Japanese (日本語)</option>
                      <option value="Korean">Korean (한국어)</option>
                      <option value="German">German (Deutsch)</option>
                      <option value="English">English</option>
                      <option value="Hindi">Hindi</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#2B362F] mb-1.5">
                      Boarding Preference
                    </label>
                    <select
                      value={inqBoarding}
                      onChange={(e) =>
                        setInqBoarding(e.target.value as 'Day Scholar' | 'Residential Hostel')
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5F6F4] border border-[#DCE3D8] rounded-xl text-[#111A14] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9BE14B]"
                    >
                      <option value="Day Scholar">Day Scholar (With Bus Transport)</option>
                      <option value="Residential Hostel">Residential Hostel (Boys / Girls)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#2B362F] mb-1.5">
                      Parent / Guardian Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={inqParentName}
                      onChange={(e) => setInqParentName(e.target.value)}
                      placeholder="Parent / Guardian Name"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5F6F4] border border-[#DCE3D8] rounded-xl text-[#111A14] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9BE14B]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#2B362F] mb-1.5">
                      Contact Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={inqPhone}
                      onChange={(e) => setInqPhone(e.target.value)}
                      placeholder="+91 94360 XXXXX"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5F6F4] border border-[#DCE3D8] rounded-xl text-[#111A14] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9BE14B]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B362F] mb-1.5">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={inqEmail}
                    onChange={(e) => setInqEmail(e.target.value)}
                    placeholder="parent@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F6F4] border border-[#DCE3D8] rounded-xl text-[#111A14] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9BE14B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B362F] mb-1.5">
                    Any Questions or Specific Requirements
                  </label>
                  <textarea
                    rows={3}
                    value={inqMessage}
                    onChange={(e) => setInqMessage(e.target.value)}
                    placeholder="Tell us about your child's interests, previous schooling, or transport pickup location..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5F6F4] border border-[#DCE3D8] rounded-xl text-[#111A14] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9BE14B]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={inqSubmitting}
                  className="w-full py-3.5 rounded-xl bg-[#111A14] hover:bg-[#1E2E24] text-white font-semibold text-sm transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2.5"
                >
                  <span>{inqSubmitting ? 'Submitting Enquiry...' : 'Submit Admission Enquiry'}</span>
                  <span className="w-5 h-5 rounded-full bg-[#9BE14B] text-[#111A14] flex items-center justify-center">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

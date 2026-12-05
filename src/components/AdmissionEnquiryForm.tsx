import React, { useEffect, useRef, useState } from 'react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { db } from '../firebase';
import { SiteSettingsData } from '../data/schoolData';

interface AdmissionEnquiryFormProps {
  siteSettings: SiteSettingsData;
  preselectedClass?: string;
  heading?: string;
  subheading?: string;
  compact?: boolean;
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

const SPAM_PATTERN = /(https?:\/\/|www\.|<script|javascript:)/i;
const PHONE_FORMAT_PATTERN = /^[+]?[0-9\s\-()]{10,20}$/;

function generateMathChallenge() {
  const a = Math.floor(Math.random() * 7) + 2;
  const b = Math.floor(Math.random() * 7) + 2;
  return { a, b, answer: a + b };
}

function sha256Fallback(ascii: string): string {
  const rightRotate = (value: number, amount: number) => (value >>> amount) | (value << (32 - amount));
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';
  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;
  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, number> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) {
        isComposite[i] = candidate;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  let padded = ascii + '\x80';
  while ((padded.length % 64) - 56) padded += '\x00';
  for (let i = 0; i < padded.length; i++) {
    const j = padded.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }
    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

async function computeInquiryRateKey(phoneDigits: string): Promise<string> {
  const input = `cbis-inquiry-v1:${phoneDigits}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    try {
      const encoded = new TextEncoder().encode(input);
      const digest = await window.crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return sha256Fallback(input);
    }
  }
  return sha256Fallback(input);
}

const INPUT_CLASS =
  'w-full px-4 py-3 text-sm bg-[#F7F6F0] border border-[#DCE6D8] rounded-lg text-[#252B27] placeholder-[#6E7872] focus:bg-white focus:border-[#10291D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/45 transition-colors';

export default function AdmissionEnquiryForm({
  siteSettings,
  preselectedClass,
  heading = 'Student Admission Enquiry',
  subheading = 'Share your details below. Our admissions counselor will respond within 24 hours to arrange a campus visit or personal consultation.',
  compact = false,
}: AdmissionEnquiryFormProps) {
  const [inqStudentName, setInqStudentName] = useState('');
  const [inqClass, setInqClass] = useState(preselectedClass || 'Class 1 – 3');
  const [inqLanguage, setInqLanguage] = useState<'Korean' | 'Japanese' | 'German' | 'English' | 'Hindi'>('Japanese');
  const [inqBoarding, setInqBoarding] = useState<'Day Scholar' | 'Residential Hostel'>('Day Scholar');
  const [inqParentName, setInqParentName] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqMessage, setInqMessage] = useState('');
  const [honeypotWebsite, setHoneypotWebsite] = useState('');
  const [mathChallenge, setMathChallenge] = useState(() => generateMathChallenge());
  const [mathInput, setMathInput] = useState('');
  const formLoadedAtRef = useRef<number>(Date.now());

  const [inqSubmitting, setInqSubmitting] = useState(false);
  const [inqSuccess, setInqSuccess] = useState(false);
  const [inqError, setInqError] = useState<string | null>(null);
  const [lastInquiryTime, setLastInquiryTime] = useState<number>(0);

  useEffect(() => {
    if (preselectedClass) {
      setInqClass(preselectedClass);
    }
  }, [preselectedClass]);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInqError(null);

    if (honeypotWebsite.trim().length > 0) {
      setInqError('Submission rejected by automated spam filter.');
      return;
    }

    const now = Date.now();
    if (now - formLoadedAtRef.current < 2500) {
      setInqError('Please review your details briefly before submitting the form.');
      return;
    }

    const cleanStudentName = inqStudentName.trim();
    const cleanParentName = inqParentName.trim();
    const cleanPhone = inqPhone.trim();
    const cleanEmail = inqEmail.trim();
    const cleanMessage = inqMessage.trim();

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

    if (
      SPAM_PATTERN.test(cleanStudentName) ||
      SPAM_PATTERN.test(cleanParentName) ||
      SPAM_PATTERN.test(cleanMessage)
    ) {
      setInqError('Links, website URLs, or script text are not permitted in enquiry fields.');
      return;
    }

    const digitsOnly = cleanPhone.replace(/[^0-9]/g, '');
    if (
      !PHONE_FORMAT_PATTERN.test(cleanPhone) ||
      digitsOnly.length < 10 ||
      digitsOnly.length > 15
    ) {
      setInqError('Please enter a valid phone number (10 to 15 digits, e.g. +91 94360 27109).');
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

    if (parseInt(mathInput.trim(), 10) !== mathChallenge.answer) {
      setInqError(`Please solve the quick verification check: ${mathChallenge.a} + ${mathChallenge.b}.`);
      return;
    }

    if (lastInquiryTime && now - lastInquiryTime < 30000) {
      setInqError('Please wait before submitting another enquiry.');
      return;
    }

    setInqSubmitting(true);

    try {
      const rateKey = await computeInquiryRateKey(digitsOnly);
      const randomSuffix = Math.random().toString(36).slice(2, 8);
      const inquiryId = `inq-${Date.now()}-${randomSuffix}`;

      const batch = writeBatch(db);
      batch.set(doc(db, 'inquiry_rate_limits', rateKey), {
        lastSubmittedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'inquiries', inquiryId), {
        studentName: cleanStudentName.slice(0, 100),
        applyingForClass: inqClass.slice(0, 60),
        preferredLanguage: inqLanguage,
        boardingType: inqBoarding,
        parentName: cleanParentName.slice(0, 100),
        phone: cleanPhone.slice(0, 20),
        email: cleanEmail ? cleanEmail.slice(0, 100) : '',
        message: cleanMessage
          ? cleanMessage.slice(0, 1000)
          : 'General admission enquiry submitted via website.',
        status: 'new',
        rateKey,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      setInqSuccess(true);
      setLastInquiryTime(now);
      setInqStudentName('');
      setInqParentName('');
      setInqPhone('');
      setInqEmail('');
      setInqMessage('');
      setMathInput('');
      setMathChallenge(generateMathChallenge());
    } catch (err: unknown) {
      console.error('Admission enquiry submission error:', err);
      const firebaseCode =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      const contactPhone = siteSettings.contactPhone || '+91 94360 27109';

      setInqSuccess(false);
      if (firebaseCode === 'permission-denied') {
        setInqError(
          `Your enquiry could not be submitted right now. To prevent duplicate or spam entries, only one enquiry per phone number is allowed every 5 minutes, and links are not permitted in text fields. For immediate assistance, please call ${contactPhone}.`
        );
      } else {
        setInqError(
          `Unable to submit enquiry due to a network issue. Please check your internet connection or call the Admissions Office directly at ${contactPhone}.`
        );
      }
    } finally {
      setInqSubmitting(false);
    }
  };

  return (
    <div className={`bg-white rounded-2xl border border-[#DCE6D8] ${compact ? 'p-6 sm:p-8' : 'p-7 sm:p-10'}`}>
      <div className={compact ? 'mb-6' : 'mb-8'}>
        <div className="flex items-center gap-2.5 mb-2">
          <span aria-hidden="true" className="w-6 h-[1px] bg-[#C5A46D]" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E6F3E]">
            Online Admissions Desk
          </p>
        </div>
        <h2 className="font-display font-bold text-2xl sm:text-[1.75rem] text-[#10291D] tracking-[-0.02em]">
          {heading}
        </h2>
        <p className="text-sm text-[#545E58] mt-2 leading-relaxed">
          {subheading}
        </p>
      </div>

      {inqSuccess ? (
        <div className="bg-[#F7F6F0] border border-[#C5A46D]/45 p-8 rounded-xl text-center">
          <div className="w-12 h-12 rounded-full bg-[#10291D] text-[#C5A46D] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-display font-bold text-[#10291D]">
            Admission Enquiry Received
          </h3>
          <p className="text-sm text-[#545E58] mt-2 max-w-md mx-auto leading-relaxed">
            Thank you for considering Crownbridge International School. Our admissions office will contact you shortly on your provided phone number.
          </p>
          <button
            type="button"
            onClick={() => {
              setInqSuccess(false);
              formLoadedAtRef.current = Date.now();
              setMathChallenge(generateMathChallenge());
              setMathInput('');
            }}
            className="mt-6 px-6 py-2.5 rounded-lg bg-[#10291D] hover:bg-[#1C3B2A] text-white font-semibold text-xs tracking-wide transition-colors cursor-pointer"
          >
            Submit Another Enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleEnquirySubmit} className="space-y-5" noValidate>
          {inqError && (
            <div
              role="alert"
              className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm rounded-lg leading-relaxed"
            >
              {inqError}
            </div>
          )}

          {/* Honeypot field hidden from human visitors */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="cbis-website-field">Website</label>
            <input
              id="cbis-website-field"
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypotWebsite}
              onChange={(e) => setHoneypotWebsite(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="inq-student-name" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                Student&apos;s Full Name *
              </label>
              <input
                id="inq-student-name"
                type="text"
                required
                maxLength={100}
                value={inqStudentName}
                onChange={(e) => setInqStudentName(e.target.value)}
                placeholder="e.g. Tenzin Norbu"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="inq-class" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                Applying for Class *
              </label>
              <select
                id="inq-class"
                value={inqClass}
                onChange={(e) => setInqClass(e.target.value)}
                className={INPUT_CLASS}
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
              <label htmlFor="inq-language" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                Preferred Foreign Language Track
              </label>
              <select
                id="inq-language"
                value={inqLanguage}
                onChange={(e) =>
                  setInqLanguage(e.target.value as 'Korean' | 'Japanese' | 'German' | 'English' | 'Hindi')
                }
                className={INPUT_CLASS}
              >
                <option value="Japanese">Japanese (日本語)</option>
                <option value="Korean">Korean (한국어)</option>
                <option value="German">German (Deutsch)</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
              </select>
            </div>

            <div>
              <label htmlFor="inq-boarding" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                Boarding Preference
              </label>
              <select
                id="inq-boarding"
                value={inqBoarding}
                onChange={(e) =>
                  setInqBoarding(e.target.value as 'Day Scholar' | 'Residential Hostel')
                }
                className={INPUT_CLASS}
              >
                <option value="Day Scholar">Day Scholar (With Bus Transport)</option>
                <option value="Residential Hostel">Residential Hostel (Boys / Girls)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="inq-parent-name" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                Parent / Guardian Name *
              </label>
              <input
                id="inq-parent-name"
                type="text"
                required
                maxLength={100}
                value={inqParentName}
                onChange={(e) => setInqParentName(e.target.value)}
                placeholder="Parent / Guardian Name"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="inq-phone" className="block text-xs font-semibold text-[#252B27] mb-1.5">
                Contact Phone Number *
              </label>
              <input
                id="inq-phone"
                type="tel"
                required
                maxLength={20}
                value={inqPhone}
                onChange={(e) => setInqPhone(e.target.value)}
                placeholder="+91 94360 XXXXX"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="inq-email" className="block text-xs font-semibold text-[#252B27] mb-1.5">
              Email Address (Optional)
            </label>
            <input
              id="inq-email"
              type="email"
              maxLength={100}
              value={inqEmail}
              onChange={(e) => setInqEmail(e.target.value)}
              placeholder="parent@example.com"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="inq-message" className="block text-xs font-semibold text-[#252B27] mb-1.5">
              Questions or Specific Requirements
            </label>
            <textarea
              id="inq-message"
              rows={3}
              maxLength={1000}
              value={inqMessage}
              onChange={(e) => setInqMessage(e.target.value)}
              placeholder="Share your child's current grade, interests, or transport pickup location..."
              className={INPUT_CLASS}
            />
          </div>

          {/* Human Verification Check */}
          <div className="p-4 rounded-lg bg-[#F7F6F0] border border-[#DCE6D8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#1C3B2A] shrink-0" />
              <label htmlFor="inq-math-check" className="text-xs font-semibold text-[#252B27]">
                Quick Verification: What is {mathChallenge.a} + {mathChallenge.b}? *
              </label>
            </div>
            <input
              id="inq-math-check"
              type="number"
              inputMode="numeric"
              required
              value={mathInput}
              onChange={(e) => setMathInput(e.target.value)}
              placeholder="Answer"
              className="w-full sm:w-28 px-3.5 py-2 text-sm bg-white border border-[#DCE6D8] rounded-lg text-[#252B27] focus:border-[#10291D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/45"
            />
          </div>

          <button
            type="submit"
            disabled={inqSubmitting}
            className="w-full py-3.5 px-6 rounded-lg bg-[#10291D] hover:bg-[#1C3B2A] text-white font-semibold text-sm tracking-wide transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2.5"
          >
            <span>{inqSubmitting ? 'Submitting Enquiry...' : 'Submit Admission Enquiry'}</span>
            <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
          </button>
        </form>
      )}
    </div>
  );
}

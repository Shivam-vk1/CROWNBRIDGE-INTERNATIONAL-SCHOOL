import React, { useEffect, useRef, useState } from 'react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { AlertCircle, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { db } from '../firebase';
import { SiteSettingsData } from '../data/schoolData';

interface AdmissionEnquiryFormProps {
  siteSettings: SiteSettingsData;
  preselectedClass?: string;
  heading?: string;
  subheading?: string;
  compact?: boolean;
}

type FieldKey =
  | 'studentName'
  | 'parentName'
  | 'phone'
  | 'email'
  | 'message'
  | 'mathInput';

type FieldErrors = Partial<Record<FieldKey, string>>;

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
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function generateMathChallenge() {
  const a = Math.floor(Math.random() * 7) + 2;
  const b = Math.floor(Math.random() * 7) + 2;
  return { a, b, answer: a + b };
}

function sha256Fallback(ascii: string): string {
  const rightRotate = (value: number, amount: number) =>
    (value >>> amount) | (value << (32 - amount));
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

const BASE_INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-sm rounded-sm text-[#343033] placeholder-[#787276] focus:outline-none transition-colors duration-200 min-h-[44px]';

const NORMAL_INPUT_STATE =
  'bg-[#F4F4F4] border border-[#DFDCDD] focus:bg-white focus:border-[#651F2D] focus:ring-2 focus:ring-[#651F2D]/20';

const ERROR_INPUT_STATE =
  'cb-field-error-bg bg-[#FEF2F2] border border-[#DC2626] focus:bg-[#FEF2F2] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/20';

function FieldErrorMessage({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="cb-field-error-text mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[#DC2626] leading-snug"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
      <span>{message}</span>
    </p>
  );
}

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

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touchedFields, setTouchedFields] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [inqSubmitting, setInqSubmitting] = useState(false);
  const [inqSuccess, setInqSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [lastInquiryTime, setLastInquiryTime] = useState<number>(0);

  useEffect(() => {
    if (preselectedClass) {
      setInqClass(preselectedClass);
    }
  }, [preselectedClass]);

  const validateSingleField = (field: FieldKey, rawValue: string): string | undefined => {
    const val = rawValue.trim();

    switch (field) {
      case 'studentName': {
        if (!val) return "Please enter the student's full name.";
        if (val.length < 2) return 'Student name must be at least 2 characters.';
        if (val.length > 100) return 'Student name cannot exceed 100 characters.';
        if (SPAM_PATTERN.test(val)) return 'Links or script text are not allowed here.';
        return undefined;
      }
      case 'parentName': {
        if (!val) return 'Please enter the parent or guardian name.';
        if (val.length < 2) return 'Parent/guardian name must be at least 2 characters.';
        if (val.length > 100) return 'Parent/guardian name cannot exceed 100 characters.';
        if (SPAM_PATTERN.test(val)) return 'Links or script text are not allowed here.';
        return undefined;
      }
      case 'phone': {
        if (!val) return 'Please enter a contact phone number.';
        const digitsOnly = val.replace(/[^0-9]/g, '');
        if (!PHONE_FORMAT_PATTERN.test(val) || digitsOnly.length < 10 || digitsOnly.length > 15) {
          return 'Enter a valid 10 to 15 digit phone number (e.g. +91 94360 27109).';
        }
        return undefined;
      }
      case 'email': {
        if (!val) return undefined; // Optional field — clear error immediately when empty
        if (!EMAIL_PATTERN.test(val)) {
          return 'Please enter a valid email address (e.g. parent@example.com).';
        }
        if (val.length > 100) return 'Email address cannot exceed 100 characters.';
        return undefined;
      }
      case 'message': {
        if (!val) return undefined;
        if (val.length > 1000) return 'Enquiry message cannot exceed 1000 characters.';
        if (SPAM_PATTERN.test(val)) return 'Website links or script text are not permitted in messages.';
        return undefined;
      }
      case 'mathInput': {
        if (!val) return `Please enter the answer to ${mathChallenge.a} + ${mathChallenge.b}.`;
        if (parseInt(val, 10) !== mathChallenge.answer) {
          return `Incorrect answer. Please solve ${mathChallenge.a} + ${mathChallenge.b}.`;
        }
        return undefined;
      }
    }
  };

  const updateFieldValidation = (field: FieldKey, value: string, forceShow = false) => {
    const err = validateSingleField(field, value);
    setFieldErrors((prev) => {
      if (forceShow || touchedFields[field] || (field === 'email' && value.trim().length > 0)) {
        if (err) return { ...prev, [field]: err };
        if (prev[field]) {
          const next = { ...prev };
          delete next[field];
          return next;
        }
      } else if (!err && prev[field]) {
        const next = { ...prev };
        delete next[field];
        return next;
      }
      return prev;
    });
  };

  const handleFieldBlur = (field: FieldKey, value: string) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
    updateFieldValidation(field, value, true);
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (honeypotWebsite.trim().length > 0) {
      setServerError('Submission rejected by automated spam filter.');
      return;
    }

    const now = Date.now();
    if (now - formLoadedAtRef.current < 2500) {
      setServerError('Please review your details briefly before submitting the form.');
      return;
    }

    // Validate all fields at once so every invalid input shows its inline error
    const nextErrors: FieldErrors = {};
    const fieldsToCheck: Array<[FieldKey, string, string]> = [
      ['studentName', inqStudentName, 'inq-student-name'],
      ['parentName', inqParentName, 'inq-parent-name'],
      ['phone', inqPhone, 'inq-phone'],
      ['email', inqEmail, 'inq-email'],
      ['message', inqMessage, 'inq-message'],
      ['mathInput', mathInput, 'inq-math-check'],
    ];

    let firstInvalidId: string | null = null;
    for (const [key, val, domId] of fieldsToCheck) {
      const err = validateSingleField(key, val);
      if (err) {
        nextErrors[key] = err;
        if (!firstInvalidId) firstInvalidId = domId;
      }
    }

    setTouchedFields({
      studentName: true,
      parentName: true,
      phone: true,
      email: true,
      message: true,
      mathInput: true,
    });
    setFieldErrors(nextErrors);

    if (firstInvalidId) {
      const target = document.getElementById(firstInvalidId);
      if (target) {
        target.focus();
      }
      return;
    }

    if (lastInquiryTime && now - lastInquiryTime < 30000) {
      setServerError('Please wait a few seconds before submitting another enquiry.');
      return;
    }

    const cleanStudentName = inqStudentName.trim();
    const cleanParentName = inqParentName.trim();
    const cleanPhone = inqPhone.trim();
    const cleanEmail = inqEmail.trim();
    const cleanMessage = inqMessage.trim();
    const digitsOnly = cleanPhone.replace(/[^0-9]/g, '');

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
      setFieldErrors({});
      setTouchedFields({});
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
        setServerError(
          `Your enquiry could not be submitted right now. To prevent duplicate entries, only one enquiry per phone number is allowed every 5 minutes, and links are not permitted. For immediate assistance, please call ${contactPhone}.`
        );
      } else {
        setServerError(
          `Unable to submit enquiry due to a network issue. Please check your internet connection or call the Admissions Office directly at ${contactPhone}.`
        );
      }
    } finally {
      setInqSubmitting(false);
    }
  };

  return (
    <div
      className={`bg-white rounded-sm border border-[#E5E3E4] ${
        compact ? 'p-5 sm:p-7' : 'p-5 sm:p-8'
      }`}
    >
      <div className={compact ? 'mb-5' : 'mb-7'}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#651F2D] mb-1.5">
          Online Admissions Desk
        </p>
        <h2 className="font-display font-bold text-xl sm:text-2xl text-[#651F2D] leading-snug">
          {heading}
        </h2>
        <p className="text-sm text-[#5C575A] mt-1.5 leading-relaxed">
          {subheading}
        </p>
      </div>

      {inqSuccess ? (
        <div className="bg-[#F4F4F4] border border-[#E5E3E4] p-6 sm:p-7 rounded-sm text-center">
          <div className="w-11 h-11 rounded-sm bg-[#651F2D] text-white flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-display font-bold text-[#651F2D]">
            Admission Enquiry Received
          </h3>
          <p className="text-sm text-[#5C575A] mt-2 max-w-md mx-auto leading-relaxed">
            Thank you for considering Crownbridge International School. Our admissions office will contact you shortly on your provided phone number.
          </p>
          <button
            type="button"
            onClick={() => {
              setInqSuccess(false);
              formLoadedAtRef.current = Date.now();
              setMathChallenge(generateMathChallenge());
              setMathInput('');
              setFieldErrors({});
              setTouchedFields({});
              setServerError(null);
            }}
            className="cb-interactive-btn mt-5 px-5 py-2.5 rounded-sm bg-white hover:bg-[#F4F4F4] text-[#651F2D] border border-[#651F2D] font-semibold text-xs tracking-wide cursor-pointer min-h-[44px]"
          >
            Submit Another Enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleEnquirySubmit} className="space-y-4" noValidate>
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
              <label htmlFor="inq-student-name" className="block text-xs font-semibold text-[#343033] mb-1.5">
                Student&apos;s Full Name *
              </label>
              <input
                id="inq-student-name"
                type="text"
                required
                maxLength={100}
                value={inqStudentName}
                aria-invalid={Boolean(fieldErrors.studentName)}
                aria-describedby={fieldErrors.studentName ? 'inq-student-name-error' : undefined}
                onChange={(e) => {
                  const val = e.target.value;
                  setInqStudentName(val);
                  updateFieldValidation('studentName', val);
                }}
                onBlur={() => handleFieldBlur('studentName', inqStudentName)}
                placeholder="e.g. Tenzin Norbu"
                className={`${BASE_INPUT_CLASS} ${
                  fieldErrors.studentName ? ERROR_INPUT_STATE : NORMAL_INPUT_STATE
                }`}
              />
              <FieldErrorMessage id="inq-student-name-error" message={fieldErrors.studentName} />
            </div>

            <div>
              <label htmlFor="inq-class" className="block text-xs font-semibold text-[#343033] mb-1.5">
                Applying for Class *
              </label>
              <select
                id="inq-class"
                value={inqClass}
                onChange={(e) => setInqClass(e.target.value)}
                className={`${BASE_INPUT_CLASS} ${NORMAL_INPUT_STATE}`}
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
              <label htmlFor="inq-language" className="block text-xs font-semibold text-[#343033] mb-1.5">
                Preferred Foreign Language Track
              </label>
              <select
                id="inq-language"
                value={inqLanguage}
                onChange={(e) =>
                  setInqLanguage(e.target.value as 'Korean' | 'Japanese' | 'German' | 'English' | 'Hindi')
                }
                className={`${BASE_INPUT_CLASS} ${NORMAL_INPUT_STATE}`}
              >
                <option value="Japanese">Japanese (日本語)</option>
                <option value="Korean">Korean (한국어)</option>
                <option value="German">German (Deutsch)</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
              </select>
            </div>

            <div>
              <label htmlFor="inq-boarding" className="block text-xs font-semibold text-[#343033] mb-1.5">
                Boarding Preference
              </label>
              <select
                id="inq-boarding"
                value={inqBoarding}
                onChange={(e) =>
                  setInqBoarding(e.target.value as 'Day Scholar' | 'Residential Hostel')
                }
                className={`${BASE_INPUT_CLASS} ${NORMAL_INPUT_STATE}`}
              >
                <option value="Day Scholar">Day Scholar (With Bus Transport)</option>
                <option value="Residential Hostel">Residential Hostel (Boys / Girls)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="inq-parent-name" className="block text-xs font-semibold text-[#343033] mb-1.5">
                Parent / Guardian Name *
              </label>
              <input
                id="inq-parent-name"
                type="text"
                required
                maxLength={100}
                value={inqParentName}
                aria-invalid={Boolean(fieldErrors.parentName)}
                aria-describedby={fieldErrors.parentName ? 'inq-parent-name-error' : undefined}
                onChange={(e) => {
                  const val = e.target.value;
                  setInqParentName(val);
                  updateFieldValidation('parentName', val);
                }}
                onBlur={() => handleFieldBlur('parentName', inqParentName)}
                placeholder="Parent / Guardian Name"
                className={`${BASE_INPUT_CLASS} ${
                  fieldErrors.parentName ? ERROR_INPUT_STATE : NORMAL_INPUT_STATE
                }`}
              />
              <FieldErrorMessage id="inq-parent-name-error" message={fieldErrors.parentName} />
            </div>

            <div>
              <label htmlFor="inq-phone" className="block text-xs font-semibold text-[#343033] mb-1.5">
                Contact Phone Number *
              </label>
              <input
                id="inq-phone"
                type="tel"
                required
                maxLength={20}
                value={inqPhone}
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? 'inq-phone-error' : undefined}
                onChange={(e) => {
                  const val = e.target.value;
                  setInqPhone(val);
                  updateFieldValidation('phone', val);
                }}
                onBlur={() => handleFieldBlur('phone', inqPhone)}
                placeholder="+91 94360 XXXXX"
                className={`${BASE_INPUT_CLASS} ${
                  fieldErrors.phone ? ERROR_INPUT_STATE : NORMAL_INPUT_STATE
                }`}
              />
              <FieldErrorMessage id="inq-phone-error" message={fieldErrors.phone} />
            </div>
          </div>

          <div>
            <label htmlFor="inq-email" className="block text-xs font-semibold text-[#343033] mb-1.5">
              Email Address (Optional)
            </label>
            <input
              id="inq-email"
              type="email"
              maxLength={100}
              value={inqEmail}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'inq-email-error' : undefined}
              onChange={(e) => {
                const val = e.target.value;
                setInqEmail(val);
                // Live validation as soon as user starts typing an email, auto-clears once valid or empty
                updateFieldValidation('email', val, val.trim().length > 0);
              }}
              onBlur={() => handleFieldBlur('email', inqEmail)}
              placeholder="parent@example.com"
              className={`${BASE_INPUT_CLASS} ${
                fieldErrors.email ? ERROR_INPUT_STATE : NORMAL_INPUT_STATE
              }`}
            />
            <FieldErrorMessage id="inq-email-error" message={fieldErrors.email} />
          </div>

          <div>
            <label htmlFor="inq-message" className="block text-xs font-semibold text-[#343033] mb-1.5">
              Questions or Specific Requirements
            </label>
            <textarea
              id="inq-message"
              rows={3}
              maxLength={1000}
              value={inqMessage}
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={fieldErrors.message ? 'inq-message-error' : undefined}
              onChange={(e) => {
                const val = e.target.value;
                setInqMessage(val);
                updateFieldValidation('message', val, SPAM_PATTERN.test(val) || val.length > 1000);
              }}
              onBlur={() => handleFieldBlur('message', inqMessage)}
              placeholder="Share your child's current grade, interests, or transport pickup location..."
              className={`w-full px-3.5 py-2.5 text-sm rounded-sm text-[#343033] placeholder-[#787276] focus:outline-none transition-colors duration-200 ${
                fieldErrors.message ? ERROR_INPUT_STATE : NORMAL_INPUT_STATE
              }`}
            />
            <FieldErrorMessage id="inq-message-error" message={fieldErrors.message} />
          </div>

          {/* Human Verification Check */}
          <div>
            <div
              className={`p-3.5 rounded-sm border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors duration-200 ${
                fieldErrors.mathInput
                  ? 'cb-field-error-bg bg-[#FEF2F2] border-[#DC2626]'
                  : 'bg-[#F4F4F4] border-[#E5E3E4]'
              }`}
            >
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className={`w-4 h-4 shrink-0 ${
                    fieldErrors.mathInput ? 'text-[#DC2626]' : 'text-[#651F2D]'
                  }`}
                />
                <label htmlFor="inq-math-check" className="text-xs font-semibold text-[#343033]">
                  Quick Verification: What is {mathChallenge.a} + {mathChallenge.b}? *
                </label>
              </div>
              <input
                id="inq-math-check"
                type="number"
                inputMode="numeric"
                required
                value={mathInput}
                aria-invalid={Boolean(fieldErrors.mathInput)}
                aria-describedby={fieldErrors.mathInput ? 'inq-math-check-error' : undefined}
                onChange={(e) => {
                  const val = e.target.value;
                  setMathInput(val);
                  updateFieldValidation('mathInput', val);
                }}
                onBlur={() => handleFieldBlur('mathInput', mathInput)}
                placeholder="Answer"
                className={`w-full sm:w-28 px-3 py-2 text-sm rounded-sm text-[#343033] focus:outline-none transition-colors duration-200 min-h-[44px] ${
                  fieldErrors.mathInput
                    ? 'cb-field-error-bg bg-white border border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/20'
                    : 'bg-white border border-[#DFDCDD] focus:border-[#651F2D] focus:ring-2 focus:ring-[#651F2D]/20'
                }`}
              />
            </div>
            <FieldErrorMessage id="inq-math-check-error" message={fieldErrors.mathInput} />
          </div>

          {/* Non-field submission / network / rate-limit feedback right above Submit */}
          {serverError && (
            <div
              role="alert"
              className="cb-field-error-bg cb-field-error-text p-3.5 bg-[#FEF2F2] border border-[#DC2626]/40 text-[#DC2626] text-xs sm:text-sm rounded-sm leading-relaxed flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={inqSubmitting}
            className="cb-interactive-btn group w-full py-3 px-6 rounded-sm bg-[#651F2D] hover:bg-[#4E1622] text-white font-semibold text-sm tracking-wide disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 min-h-[48px]"
          >
            <span>{inqSubmitting ? 'Submitting Enquiry...' : 'Submit Admission Enquiry'}</span>
            <ArrowRight className="w-4 h-4 text-white transition-transform duration-250 ease-out group-hover:translate-x-1" />
          </button>
        </form>
      )}
    </div>
  );
}

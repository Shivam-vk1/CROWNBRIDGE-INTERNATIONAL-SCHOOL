import React from 'react';
import { Cpu, Globe, BookOpen, ShieldCheck } from 'lucide-react';
import { SCHOOL_ASSETS } from '../data/schoolData';

interface HeroOrbitalVisualProps {
  onNavigate: (page: 'academics' | 'classes' | 'facilities') => void;
}

export function HeroOrbitalVisual({ onNavigate }: HeroOrbitalVisualProps) {
  return (
    <div className="relative w-full max-w-[490px] mx-auto lg:ml-auto lg:mr-0 py-4 select-none">
      {/* Subtle scattered lime accent dots echoing editorial composition */}
      <span className="hidden sm:block absolute top-4 right-10 w-2 h-2 rounded-full bg-[#9BE14B]" aria-hidden="true" />
      <span className="hidden sm:block absolute top-14 left-6 w-2 h-2 rounded-full bg-[#B9EA7E]" aria-hidden="true" />
      <span className="hidden sm:block absolute bottom-6 left-16 w-1.5 h-1.5 rounded-full bg-[#9BE14B]" aria-hidden="true" />
      <span className="hidden sm:block absolute bottom-10 right-24 w-2 h-2 rounded-full bg-[#8CD93B]" aria-hidden="true" />

      <div className="relative flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-6">
        {/* Left/Center Orbital School Medallion */}
        <div className="relative w-60 h-60 sm:w-68 sm:h-68 flex items-center justify-center shrink-0">
          {/* Soft neutral backdrop disc */}
          <div className="absolute inset-4 rounded-full bg-[#F2F5EF]" />

          {/* Tilted crisp lime orbital ring */}
          <svg
            viewBox="0 0 280 280"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <ellipse
              cx="140"
              cy="140"
              rx="124"
              ry="52"
              transform="rotate(-24 140 140)"
              fill="none"
              stroke="#9BE14B"
              strokeWidth="3.5"
            />
            <ellipse
              cx="140"
              cy="140"
              rx="108"
              ry="42"
              transform="rotate(20 140 140)"
              fill="none"
              stroke="#111A14"
              strokeOpacity="0.12"
              strokeWidth="1.5"
              strokeDasharray="5 6"
            />
            <circle cx="42" cy="186" r="5" fill="#9BE14B" />
            <circle cx="242" cy="96" r="4" fill="#111A14" />
          </svg>

          {/* Elevated crisp white medallion carrying the official school logo */}
          <div className="relative z-10 w-38 h-38 sm:w-42 sm:h-42 rounded-full bg-white shadow-[0_18px_45px_rgba(17,26,20,0.10)] border border-[#E5EAE2] p-3 flex items-center justify-center">
            <img
              src={SCHOOL_ASSETS.logo}
              alt="Crownbridge International School Crest"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-full"
            />
          </div>

          {/* Crisp bottom-left accent mark */}
          <div className="absolute bottom-5 left-4 z-20 bg-[#111A14] text-white text-[11px] font-semibold px-3 py-1 rounded-full shadow-md whitespace-nowrap">
            Est. Nirjuli · Itanagar
          </div>
        </div>

        {/* Right Arc: 4 Interactive Feature Nodes */}
        <div className="grid grid-cols-2 sm:grid-cols-1 gap-3.5 sm:gap-4 w-full sm:w-auto z-10">
          <button
            type="button"
            onClick={() => onNavigate('academics')}
            className="group flex items-center gap-3 sm:-ml-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A992D] rounded-full pr-2"
          >
            <span className="w-11 h-11 rounded-full bg-[#111A14] text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <Cpu className="w-4.5 h-4.5" />
            </span>
            <span className="text-xs font-semibold text-[#111A14] group-hover:text-[#4A992D] transition-colors whitespace-nowrap">
              AI Integrated
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('academics')}
            className="group flex items-center gap-3 sm:ml-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A992D] rounded-full pr-2"
          >
            <span className="w-11 h-11 rounded-full bg-[#9BE14B] text-[#111A14] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <Globe className="w-4.5 h-4.5" />
            </span>
            <span className="text-xs font-semibold text-[#111A14] group-hover:text-[#4A992D] transition-colors whitespace-nowrap">
              5 Languages
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('classes')}
            className="group flex items-center gap-3 sm:ml-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A992D] rounded-full pr-2"
          >
            <span className="w-11 h-11 rounded-full bg-[#111A14] text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <BookOpen className="w-4.5 h-4.5" />
            </span>
            <span className="text-xs font-semibold text-[#111A14] group-hover:text-[#4A992D] transition-colors whitespace-nowrap">
              CBSE Track
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('facilities')}
            className="group flex items-center gap-3 sm:-ml-2 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A992D] rounded-full pr-2"
          >
            <span className="w-11 h-11 rounded-full bg-[#9BE14B] text-[#111A14] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <ShieldCheck className="w-4.5 h-4.5" />
            </span>
            <span className="text-xs font-semibold text-[#111A14] group-hover:text-[#4A992D] transition-colors whitespace-nowrap">
              Hostel Care
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProgramCardIllustration({ variant }: { variant: 'ai' | 'classes' | 'languages' | 'campus' }) {
  if (variant === 'ai') {
    return (
      <svg viewBox="0 0 140 96" className="w-28 h-20 mx-auto" aria-hidden="true">
        <rect x="64" y="54" width="12" height="28" rx="3" fill="#D5DDD0" />
        <rect x="82" y="42" width="12" height="40" rx="3" fill="#B5C4AE" />
        <rect x="100" y="28" width="12" height="54" rx="3" fill="#9BE14B" />
        <circle cx="58" cy="44" r="24" fill="#FFFFFF" stroke="#9BE14B" strokeWidth="5" />
        <rect x="46" y="42" width="6" height="14" rx="2" fill="#111A14" />
        <rect x="55" y="34" width="6" height="22" rx="2" fill="#4A992D" />
        <rect x="64" y="29" width="6" height="27" rx="2" fill="#9BE14B" />
        <line x1="75" y1="62" x2="90" y2="78" stroke="#111A14" strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === 'classes') {
    return (
      <svg viewBox="0 0 140 96" className="w-28 h-20 mx-auto" aria-hidden="true">
        <rect x="20" y="18" width="84" height="54" rx="8" fill="#FFFFFF" stroke="#111A14" strokeWidth="2.5" />
        <path d="M20 26C20 21.6 23.6 18 28 18H96C100.4 18 104 21.6 104 26V32H20V26Z" fill="#111A14" />
        <circle cx="30" cy="25" r="2.2" fill="#9BE14B" />
        <circle cx="38" cy="25" r="2.2" fill="#FFFFFF" />
        <circle cx="46" cy="25" r="2.2" fill="#FFFFFF" />
        <rect x="30" y="42" width="38" height="6" rx="3" fill="#E4ECE0" />
        <rect x="30" y="54" width="26" height="6" rx="3" fill="#E4ECE0" />
        <path d="M84 44L114 58L100 63L95 77L84 44Z" fill="#9BE14B" stroke="#111A14" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    );
  }

  if (variant === 'languages') {
    return (
      <svg viewBox="0 0 140 96" className="w-28 h-20 mx-auto" aria-hidden="true">
        <rect x="18" y="30" width="66" height="40" rx="10" fill="#111A14" />
        <path d="M34 70L24 81V70H34Z" fill="#111A14" />
        <circle cx="38" cy="50" r="3.5" fill="#FFFFFF" />
        <circle cx="51" cy="50" r="3.5" fill="#9BE14B" />
        <circle cx="64" cy="50" r="3.5" fill="#FFFFFF" />
        <rect x="78" y="14" width="44" height="32" rx="8" fill="#9BE14B" />
        <text x="100" y="35" textAnchor="middle" fontSize="14" fontWeight="700" fill="#111A14">
          日·한
        </text>
        <rect x="78" y="52" width="36" height="26" rx="7" fill="#DDF3BE" stroke="#111A14" strokeWidth="2" />
        <text x="96" y="69" textAnchor="middle" fontSize="11" fontWeight="700" fill="#111A14">
          DE
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 140 96" className="w-28 h-20 mx-auto" aria-hidden="true">
      <rect x="28" y="34" width="84" height="48" rx="8" fill="#FFFFFF" stroke="#111A14" strokeWidth="2.5" />
      <path d="M30 38L70 64L110 38" fill="none" stroke="#111A14" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M44 40V22C44 17.6 47.6 14 52 14H88C92.4 14 96 17.6 96 22V40L70 57L44 40Z" fill="#9BE14B" stroke="#111A14" strokeWidth="2.2" />
      <path d="M62 34L68 40L80 27" fill="none" stroke="#111A14" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BannerGlowVisual() {
  return (
    <div className="relative w-52 h-40 sm:w-64 sm:h-44 flex items-center justify-center shrink-0 select-none">
      {/* Soft radial green glow behind emblem */}
      <div
        className="absolute inset-4 rounded-full opacity-40 blur-2xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, #9BE14B 0%, rgba(155,225,75,0) 70%)' }}
      />
      <svg viewBox="0 0 240 170" className="relative z-10 w-full h-full" aria-hidden="true">
        {/* Orbital rings */}
        <ellipse
          cx="120"
          cy="90"
          rx="86"
          ry="28"
          transform="rotate(-10 120 90)"
          fill="none"
          stroke="#9BE14B"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <ellipse
          cx="120"
          cy="92"
          rx="68"
          ry="20"
          transform="rotate(14 120 92)"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="1.2"
        />
        {/* Decorative gear left */}
        <g transform="translate(54, 102)" opacity="0.7">
          <circle cx="0" cy="0" r="14" fill="#1D2B22" stroke="#9BE14B" strokeWidth="2" />
          <circle cx="0" cy="0" r="5" fill="#0E1912" />
        </g>
        {/* Decorative gear right */}
        <g transform="translate(178, 108)" opacity="0.85">
          <circle cx="0" cy="0" r="18" fill="#1B2B20" stroke="#3E5C45" strokeWidth="2.5" />
          <circle cx="0" cy="0" r="6" fill="#0E1912" />
        </g>
        {/* Crisp radiant lightbulb / innovation beacon */}
        <path
          d="M120 26C98 26 82 43 82 64C82 78 90 89 98 99C102 104 104 109 104 115H136C136 109 138 104 142 99C150 89 158 78 158 64C158 43 142 26 120 26Z"
          fill="#FFFFFF"
        />
        <path
          d="M110 86C110 74 114 66 120 66C126 66 130 74 130 86"
          fill="none"
          stroke="#4A992D"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <line x1="120" y1="66" x2="120" y2="114" stroke="#9BE14B" strokeWidth="2.5" />
        <rect x="105" y="118" width="30" height="7" rx="3" fill="#B5C4B9" />
        <rect x="108" y="128" width="24" height="7" rx="3" fill="#8C9C91" />
        <path d="M113 138H127C126 143 123 146 120 146C117 146 114 143 113 138Z" fill="#5D6B61" />
        {/* Floating lime sparks */}
        <circle cx="64" cy="52" r="3" fill="#9BE14B" />
        <circle cx="182" cy="58" r="2.5" fill="#9BE14B" />
        <circle cx="164" cy="36" r="2" fill="#FFFFFF" opacity="0.6" />
      </svg>
    </div>
  );
}

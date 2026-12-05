import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface PageHeaderHighlight {
  label: string;
  value: string;
}

interface PageHeaderProps {
  breadcrumb: string;
  eyebrow: string;
  title: string;
  description: string;
  highlights?: PageHeaderHighlight[];
  actions?: React.ReactNode;
}

export default function PageHeader({
  breadcrumb,
  eyebrow,
  title,
  description,
  highlights,
  actions,
}: PageHeaderProps) {
  return (
    <section className="relative bg-[#F4F8F0] border-b border-[#E3ECE0] overflow-hidden">
      {/* Subtle architectural botanical glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[280px] rounded-full opacity-50"
        style={{
          background:
            'radial-gradient(closest-side, rgba(155,225,75,0.22), rgba(155,225,75,0))',
        }}
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11 lg:py-12">
        {/* Clean Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs font-medium text-[#647069] mb-4 sm:mb-5"
        >
          <Link
            to="/"
            className="hover:text-[#111A14] transition-colors"
          >
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#9AA89F]" />
          <span className="text-[#111A14] font-semibold">{breadcrumb}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          {/* Primary Title & Description */}
          <div className={highlights && highlights.length > 0 ? 'lg:col-span-8 space-y-2.5' : 'lg:col-span-10 space-y-2.5'}>
            <p className="text-xs font-semibold tracking-wide text-[#4A992D]">
              {eyebrow}
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-[2.3rem] leading-[1.14] tracking-[-0.025em] text-[#111A14] text-balance">
              {title}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#4B5550] leading-relaxed max-w-2xl">
              {description}
            </p>
            {actions && <div className="pt-3">{actions}</div>}
          </div>

          {/* Optional Structured Institutional Fact Strip */}
          {highlights && highlights.length > 0 && (
            <div className="lg:col-span-4">
              <div className="bg-white rounded-2xl border border-[#DFE8DA] px-5 py-4 grid grid-cols-2 lg:grid-cols-1 gap-4 lg:gap-0 lg:divide-y divide-[#EEF2EC]">
                {highlights.map((item, idx) => (
                  <div
                    key={item.label}
                    className={idx > 0 ? 'lg:pt-3' : 'lg:pb-3'}
                  >
                    <div className="text-[11px] font-medium text-[#647069]">
                      {item.label}
                    </div>
                    <div className="font-display font-bold text-sm sm:text-[15px] text-[#111A14] tabular-nums mt-0.5">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

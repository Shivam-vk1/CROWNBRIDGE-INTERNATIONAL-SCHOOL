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
    <section className="relative bg-[#10291D] text-white border-b border-[#C5A46D]/25 overflow-hidden">
      {/* Subtle architectural line accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 88% 18%, rgba(197, 164, 109, 0.28), transparent 46%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        {/* Clean Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-medium text-[#DCE6D8]/75 mb-6"
        >
          <Link to="/" className="hover:text-[#C5A46D] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#C5A46D]/70" />
          <span className="text-white font-medium">{breadcrumb}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          {/* Primary Title & Description */}
          <div className={highlights && highlights.length > 0 ? 'lg:col-span-8 space-y-4' : 'lg:col-span-10 space-y-4'}>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#C5A46D]">
                {eyebrow}
              </p>
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.12] tracking-[-0.025em] text-white text-balance">
              {title}
            </h1>
            <p className="text-sm sm:text-[15.5px] text-[#DCE6D8]/90 leading-[1.7] max-w-2xl">
              {description}
            </p>
            {actions && <div className="pt-2">{actions}</div>}
          </div>

          {/* Optional Structured Institutional Fact Strip */}
          {highlights && highlights.length > 0 && (
            <div className="lg:col-span-4">
              <div className="bg-[#1C3B2A]/85 rounded-xl border border-[#C5A46D]/25 px-6 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 lg:gap-0 lg:divide-y divide-white/10">
                {highlights.map((item, idx) => (
                  <div
                    key={item.label}
                    className={idx > 0 ? 'lg:pt-3.5' : 'lg:pb-3.5'}
                  >
                    <div className="text-[11px] font-medium tracking-[0.06em] uppercase text-[#C5A46D]">
                      {item.label}
                    </div>
                    <div className="font-display font-semibold text-sm sm:text-[15px] text-white tabular-nums mt-1">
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

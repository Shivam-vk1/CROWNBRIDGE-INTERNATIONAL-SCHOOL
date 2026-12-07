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
    <section className="bg-[#651F2D] text-white border-b border-[#4E1622]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          style={{ animationDelay: '0ms' }}
          className="cb-enter-up flex flex-wrap items-center gap-1.5 text-xs text-white/75 mb-5"
        >
          <Link to="/" className="hover:text-white transition-colors duration-200">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-white/50 shrink-0" />
          <span className="text-white font-medium">{breadcrumb}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          {/* Primary Title & Description */}
          <div
            className={
              highlights && highlights.length > 0
                ? 'lg:col-span-8 space-y-3'
                : 'lg:col-span-10 space-y-3'
            }
          >
            <p
              style={{ animationDelay: '40ms' }}
              className="cb-enter-up text-xs font-semibold tracking-[0.12em] uppercase text-white/80"
            >
              {eyebrow}
            </p>
            <h1
              style={{ animationDelay: '90ms' }}
              className="cb-enter-up font-display font-bold text-2xl sm:text-4xl lg:text-[2.5rem] leading-[1.15] tracking-[-0.015em] text-white text-balance"
            >
              {title}
            </h1>
            <p
              style={{ animationDelay: '150ms' }}
              className="cb-enter-up text-sm sm:text-[15.5px] text-white/85 leading-[1.7] max-w-2xl"
            >
              {description}
            </p>
            {actions && (
              <div style={{ animationDelay: '200ms' }} className="cb-enter-up pt-2">
                {actions}
              </div>
            )}
          </div>

          {/* Institutional Key Facts */}
          {highlights && highlights.length > 0 && (
            <div
              style={{ animationDelay: '180ms' }}
              className="cb-enter-up lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/20 pt-5 lg:pt-0 lg:pl-8"
            >
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                {highlights.map((item) => (
                  <div key={item.label}>
                    <dt className="text-[11px] font-medium tracking-[0.1em] uppercase text-white/70">
                      {item.label}
                    </dt>
                    <dd className="font-sans font-semibold text-sm sm:text-[15px] text-white tabular-nums mt-0.5">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

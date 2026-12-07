import React, { useMemo, useState } from 'react';
import { Download, Eye, FileText, Maximize2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import {
  DownloadDocItem,
  SCHOOL_ASSETS,
  SiteSettingsData,
} from '../data/schoolData';
import {
  applyImageFallbackOnce,
  isExternalHttpUrl,
  resolveSafeUrl,
} from '../utils/urlHelpers';

interface DownloadsPageProps {
  siteSettings: SiteSettingsData;
  activeDownloads: DownloadDocItem[];
  onOpenLightbox: (image: { title: string; src: string }) => void;
}

const DOC_CATEGORIES: Array<'All' | DownloadDocItem['category']> = [
  'All',
  'Forms',
  'Syllabus',
  'Calendar',
  'Hostel',
  'General',
];

export default function DownloadsPage({
  siteSettings,
  activeDownloads,
  onOpenLightbox,
}: DownloadsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | DownloadDocItem['category']
  >('All');

  const safeProspectusSrc = resolveSafeUrl(
    siteSettings.publicInfoImageUrl,
    SCHOOL_ASSETS.feesPamphlet,
    { allowDataImage: true }
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: activeDownloads.length };
    for (const cat of DOC_CATEGORIES) {
      if (cat !== 'All') {
        counts[cat] = activeDownloads.filter((d) => d.category === cat).length;
      }
    }
    return counts;
  }, [activeDownloads]);

  const filteredDownloads = activeDownloads.filter((docItem) => {
    if (selectedCategory === 'All') return true;
    return docItem.category === selectedCategory;
  });

  return (
    <div className="bg-white text-[#343033] overflow-x-clip">
      <PageHeader
        breadcrumb="Downloads & Public Information"
        eyebrow="Documents & Official Information"
        title="Downloads & Public Information"
        description="Access official curriculum syllabi, enrollment registration forms, academic calendars, and the official school prospectus bulletin."
        highlights={[
          { label: 'Official Files', value: `${activeDownloads.length} Verified Documents` },
          { label: 'Academic Session', value: siteSettings.academicSession },
        ]}
      />

      <div className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-12">
        {/* Official Downloadable Document Library */}
        <Reveal>
          <section className="bg-white rounded-sm border border-[#E5E3E4] p-5 sm:p-9">
            <div className="space-y-5 pb-6 border-b border-[#E5E3E4]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#651F2D] mb-1">
                    Document Library
                  </p>
                  <h2 className="text-2xl font-display font-bold text-[#651F2D]">
                    Official Downloadable Documents
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5C575A] mt-1">
                    Forms, curriculum guides, hostel guidelines, and calendars verified by Crownbridge International School.
                  </p>
                </div>
                <span className="text-xs font-medium text-[#5C575A] tabular-nums shrink-0">
                  Showing {filteredDownloads.length} of {activeDownloads.length}{' '}
                  {activeDownloads.length === 1 ? 'document' : 'documents'}
                </span>
              </div>

              {/* Clean Wrapping Responsive Category Tabs — Zero Horizontal Clipping */}
              <div
                role="tablist"
                aria-label="Filter documents by category"
                className="flex flex-wrap items-center gap-2 pt-1"
              >
                {DOC_CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  const count = categoryCounts[cat] ?? 0;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setSelectedCategory(cat)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-sm text-xs font-semibold transition-colors cursor-pointer min-h-[40px] border ${
                        isSelected
                          ? 'bg-[#651F2D] text-white border-[#651F2D]'
                          : 'bg-white text-[#343033] border-[#E5E3E4] hover:border-[#651F2D] hover:text-[#651F2D]'
                      }`}
                    >
                      <span>{cat}</span>
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          isSelected ? 'text-white/80' : 'text-[#5C575A]'
                        }`}
                      >
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Aligned Document Rows */}
            <div className="divide-y divide-[#E5E3E4]">
              {filteredDownloads.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <FileText className="w-8 h-8 text-[#651F2D]/60 mx-auto" />
                  <p className="text-sm text-[#5C575A]">
                    {activeDownloads.length === 0
                      ? 'No downloadable documents are currently published. Please check back later.'
                      : `No documents are currently listed under "${selectedCategory}".`}
                  </p>
                  {selectedCategory !== 'All' && activeDownloads.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('All')}
                      className="inline-flex items-center justify-center px-4 py-2 rounded-sm bg-[#651F2D] hover:bg-[#4E1622] text-white text-xs font-semibold transition-colors cursor-pointer min-h-[44px]"
                    >
                      View All Documents
                    </button>
                  )}
                </div>
              ) : (
                filteredDownloads.map((docItem) => {
                  const safeFileUrl = resolveSafeUrl(docItem.fileUrl, '#', {
                    allowDataPdf: true,
                    allowDataImage: true,
                  });
                  const isExternal = isExternalHttpUrl(safeFileUrl);
                  const isDownloadable = safeFileUrl !== '#' && !isExternal;

                  return (
                    <div
                      key={docItem.id}
                      className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F4F4F4] px-3 -mx-3 rounded-sm transition-colors"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-sm bg-[#F4F4F4] border border-[#E5E3E4] text-[#651F2D] flex items-center justify-center shrink-0 mt-0.5">
                          <FileText className="w-4 h-4 text-[#651F2D]" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display font-semibold text-[#343033] text-sm sm:text-[15.5px] leading-snug">
                            {docItem.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C575A] mt-1">
                            <span className="font-semibold text-[#651F2D]">
                              {docItem.category}
                            </span>
                            <span aria-hidden="true" className="text-[#E5E3E4]">·</span>
                            <span className="tabular-nums">{docItem.fileSize}</span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 sm:pl-4">
                        {safeFileUrl === '#' ? (
                          <span className="inline-flex items-center justify-center px-4 py-2 rounded-sm bg-[#F4F4F4] border border-[#E5E3E4] text-[#5C575A] font-semibold text-xs min-h-[44px] w-full sm:w-auto">
                            Coming Soon
                          </span>
                        ) : (
                          <a
                            href={safeFileUrl}
                            target={isExternal ? '_blank' : undefined}
                            rel={isExternal ? 'noopener noreferrer' : undefined}
                            download={
                              isDownloadable
                                ? docItem.filename ||
                                  `${docItem.title.replace(/\s+/g, '_')}.pdf`
                                : undefined
                            }
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-[#651F2D] hover:bg-[#4E1622] text-white font-semibold text-xs transition-colors whitespace-nowrap min-h-[44px] w-full sm:w-auto"
                          >
                            <Download className="w-3.5 h-3.5 text-white shrink-0" />
                            <span>Download File</span>
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </Reveal>

        {/* Official Prospectus / Public Information Bulletin */}
        {siteSettings.publicInfoActive !== false && (
          <Reveal>
            <section className="bg-[#651F2D] text-white p-6 sm:p-10 rounded-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-4">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox({
                        title:
                          siteSettings.publicInfoTitle ||
                          'Public Information & Prospectus Bulletin',
                        src: safeProspectusSrc,
                      })
                    }
                    className="group relative w-full rounded-sm overflow-hidden cursor-pointer border border-white/20 bg-white block text-left"
                    aria-label="Open full-size prospectus preview"
                  >
                    <img
                      src={safeProspectusSrc}
                      alt="Official Public Information Bulletin"
                      onError={(e) =>
                        applyImageFallbackOnce(e, SCHOOL_ASSETS.feesPamphlet)
                      }
                      className="w-full h-72 sm:h-80 object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-[#651F2D]/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-semibold text-sm gap-2">
                      <Maximize2 className="w-4 h-4 text-white" />
                      <span>View Full Prospectus</span>
                    </div>
                  </button>
                </div>

                <div className="lg:col-span-8 space-y-5">
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="w-7 h-[1.5px] bg-white/60" />
                    <p className="text-xs font-semibold text-white/80 uppercase tracking-[0.14em]">
                      Official Document Preview
                    </p>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-display font-bold text-white leading-snug">
                    {siteSettings.publicInfoTitle ||
                      'Public Information & Official School Prospectus'}
                  </h2>
                  <p className="text-white/85 text-sm sm:text-[15px] leading-[1.75]">
                    {siteSettings.publicInfoDescription ||
                      'Official institutional bulletin highlighting academic session policies, language offerings, campus infrastructure, and admission pathways.'}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLightbox({
                          title:
                            siteSettings.publicInfoTitle ||
                            'Public Information & Prospectus Bulletin',
                          src: safeProspectusSrc,
                        })
                      }
                      className="px-5 py-2.5 rounded-sm bg-white hover:bg-[#F4F4F4] text-[#651F2D] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Full Size View</span>
                    </button>

                    <a
                      href={safeProspectusSrc}
                      download="Crownbridge_Public_Information_Prospectus.jpeg"
                      className="px-5 py-2.5 rounded-sm bg-transparent hover:bg-white/10 text-white border border-white/40 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                    >
                      <Download className="w-4 h-4 text-white" />
                      <span>Download Prospectus</span>
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </Reveal>
        )}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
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

  const filteredDownloads = activeDownloads.filter((docItem) => {
    if (selectedCategory === 'All') return true;
    return docItem.category === selectedCategory;
  });

  return (
    <div className="bg-[#F7F6F0]">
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

      <div className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-12">
        {/* Official Prospectus / Public Information Bulletin */}
        {siteSettings.publicInfoActive !== false && (
          <Reveal>
            <section className="bg-[#10291D] text-white p-6 sm:p-10 rounded-2xl border border-[#C5A46D]/30">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-4">
                  <div
                    onClick={() =>
                      onOpenLightbox({
                        title:
                          siteSettings.publicInfoTitle ||
                          'Public Information & Prospectus Bulletin',
                        src: safeProspectusSrc,
                      })
                    }
                    className="group relative rounded-xl overflow-hidden cursor-pointer border border-[#C5A46D]/35 bg-white"
                  >
                    <img
                      src={safeProspectusSrc}
                      alt="Official Public Information Bulletin"
                      onError={(e) =>
                        applyImageFallbackOnce(e, SCHOOL_ASSETS.feesPamphlet)
                      }
                      className="w-full h-72 sm:h-80 object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-[#10291D]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-semibold text-sm gap-2">
                      <Maximize2 className="w-4 h-4 text-[#C5A46D]" />
                      <span>View Full Prospectus</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8 space-y-5">
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="w-8 h-[1px] bg-[#C5A46D]" />
                    <p className="text-xs font-semibold text-[#C5A46D] uppercase tracking-[0.14em]">
                      Official Document Preview
                    </p>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-display font-bold text-white leading-snug">
                    {siteSettings.publicInfoTitle ||
                      'Public Information & Official School Prospectus'}
                  </h2>
                  <p className="text-[#DCE6D8]/90 text-sm sm:text-[15px] leading-[1.75]">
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
                      className="px-5 py-3 rounded-lg bg-[#C5A46D] hover:bg-[#B8955C] text-[#10291D] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer min-h-[44px]"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Full Size View</span>
                    </button>

                    <a
                      href={safeProspectusSrc}
                      download="Crownbridge_Public_Information_Prospectus.jpeg"
                      className="px-5 py-3 rounded-lg bg-[#1C3B2A] hover:bg-[#234834] text-white border border-white/15 font-medium text-xs sm:text-sm inline-flex items-center gap-2 transition-colors min-h-[44px]"
                    >
                      <Download className="w-4 h-4 text-[#C5A46D]" />
                      <span>Download Prospectus</span>
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </Reveal>
        )}

        {/* Official Downloadable Document Library */}
        <Reveal>
          <section className="bg-white p-6 sm:p-9 rounded-2xl border border-[#DCE6D8]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-6 border-b border-[#DCE6D8]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C3B2A] mb-1">
                  Document Library
                </p>
                <h2 className="text-2xl font-display font-bold text-[#10291D]">
                  Official Downloadable Documents
                </h2>
                <p className="text-xs sm:text-sm text-[#252B27]/75 mt-1">
                  Forms, curriculum guides, and calendars verified by Crownbridge International School.
                </p>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                {DOC_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#10291D] text-white'
                        : 'bg-[#F7F6F0] text-[#252B27]/80 hover:bg-[#DCE6D8]/50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#DCE6D8]/70">
              {filteredDownloads.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#252B27]/70">
                  {activeDownloads.length === 0
                    ? 'No downloadable documents currently available. Please check back later.'
                    : `No documents found under "${selectedCategory}".`}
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
                      className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F6F0]/60 px-3 -mx-3 rounded-xl transition-colors"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#F7F6F0] border border-[#DCE6D8] text-[#10291D] flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5 text-[#1C3B2A]" />
                        </div>
                        <div>
                          <h3 className="font-display font-semibold text-[#10291D] text-sm sm:text-base">
                            {docItem.title}
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-[#252B27]/70 mt-1">
                            <span className="font-medium text-[#1C3B2A]">
                              {docItem.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{docItem.fileSize}</span>
                          </div>
                        </div>
                      </div>

                      {safeFileUrl === '#' ? (
                        <span className="self-start sm:self-auto px-4 py-2 rounded-lg bg-[#F7F6F0] text-[#252B27]/65 font-semibold text-xs">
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
                          className="self-start sm:self-auto px-4 py-2.5 rounded-lg bg-[#10291D] hover:bg-[#1C3B2A] text-white font-semibold text-xs inline-flex items-center gap-2 transition-colors whitespace-nowrap min-h-[40px]"
                        >
                          <Download className="w-3.5 h-3.5 text-[#C5A46D]" />
                          <span>Download File</span>
                        </a>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}

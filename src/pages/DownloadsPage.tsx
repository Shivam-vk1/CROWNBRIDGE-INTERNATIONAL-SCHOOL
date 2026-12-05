import React from 'react';
import { Download, Eye, FileText, Maximize2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import {
  DownloadDocItem,
  SCHOOL_ASSETS,
  SiteSettingsData,
} from '../data/schoolData';

interface DownloadsPageProps {
  siteSettings: SiteSettingsData;
  activeDownloads: DownloadDocItem[];
  onOpenLightbox: (image: { title: string; src: string }) => void;
}

export default function DownloadsPage({
  siteSettings,
  activeDownloads,
  onOpenLightbox,
}: DownloadsPageProps) {
  return (
    <div>
      <PageHeader
        breadcrumb="Downloads & Public Information"
        eyebrow="Documents & Official Information"
        title="Downloads & Public Information"
        description="Access official curriculum syllabi, enrollment registration forms, academic calendars, and the official school prospectus bulletin."
        highlights={[
          { label: 'Official Files', value: `${activeDownloads.length} Verified PDFs` },
          { label: 'Academic Session', value: siteSettings.academicSession },
        ]}
      />

      <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {/* Public Information / Prospectus Bulletin Section */}
        {siteSettings.publicInfoActive !== false && (
          <div className="bg-[#F1F7E9] p-6 sm:p-8 rounded-3xl border border-[#DCEAD0] mb-10">
            <div className="flex flex-col lg:flex-row items-center gap-8">
              <div className="w-full lg:w-1/3">
                <div
                  onClick={() =>
                    onOpenLightbox({
                      title: siteSettings.publicInfoTitle || 'Public Information & Prospectus Bulletin',
                      src: siteSettings.publicInfoImageUrl || SCHOOL_ASSETS.feesPamphlet,
                    })
                  }
                  className="group relative rounded-2xl overflow-hidden cursor-pointer border border-[#DCEAD0] bg-white"
                >
                  <img
                    src={siteSettings.publicInfoImageUrl || SCHOOL_ASSETS.feesPamphlet}
                    alt="Official Public Information Bulletin"
                    className="w-full h-72 sm:h-80 object-cover object-top group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-[#111A14]/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-semibold text-sm gap-2">
                    <Maximize2 className="w-5 h-5 text-[#9BE14B]" />
                    <span>Click to Enlarge</span>
                  </div>
                </div>
              </div>

              <div className="w-full lg:w-2/3">
                <p className="text-[11px] font-semibold text-[#4A992D] uppercase tracking-wider">
                  Official Document Preview
                </p>
                <h2 className="text-2xl font-display font-bold text-[#111A14] mt-1 mb-3">
                  {siteSettings.publicInfoTitle || 'Public Information & Official School Prospectus'}
                </h2>
                <p className="text-[#4B5550] text-sm leading-relaxed mb-6">
                  {siteSettings.publicInfoDescription ||
                    'Official institutional bulletin highlighting academic session 2027-28 policies, language offerings, campus infrastructure, and admission pathways.'}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox({
                        title: siteSettings.publicInfoTitle || 'Public Information & Prospectus Bulletin',
                        src: siteSettings.publicInfoImageUrl || SCHOOL_ASSETS.feesPamphlet,
                      })
                    }
                    className="px-5 py-2.5 rounded-xl bg-[#111A14] hover:bg-[#1E2E24] text-white font-semibold text-xs inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-[#9BE14B]" />
                    <span>Full Size View</span>
                  </button>

                  <a
                    href={siteSettings.publicInfoImageUrl || SCHOOL_ASSETS.feesPamphlet}
                    download="Crownbridge_Public_Information_Prospectus.jpeg"
                    className="px-5 py-2.5 rounded-xl bg-white hover:bg-[#F7FAF3] text-[#111A14] border border-[#CFE4B7] font-semibold text-xs inline-flex items-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4 text-[#4A992D]" />
                    <span>Download Prospectus Image</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Official PDF Downloads List */}
        <div className="bg-white p-7 rounded-2xl border border-[#E6ECE2]">
          <div className="mb-6">
            <h2 className="text-xl font-display font-bold text-[#111A14]">
              Official Downloadable Documents
            </h2>
            <p className="text-xs sm:text-sm text-[#647069] mt-1">
              All downloadable forms and academic resources verified by Crownbridge International School.
            </p>
          </div>

          <div className="divide-y divide-[#EEF2EC]">
            {activeDownloads.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#647069]">
                No downloadable documents currently available. Please check back later.
              </div>
            ) : (
              activeDownloads.map((docItem) => (
                <div
                  key={docItem.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAF6] px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF7E4] text-[#4A992D] flex items-center justify-center shrink-0 mt-0.5">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#111A14] text-sm">{docItem.title}</h3>
                      <div className="flex items-center gap-2 text-xs text-[#647069] mt-0.5">
                        <span>{docItem.category}</span>
                        <span>·</span>
                        <span>{docItem.fileSize}</span>
                      </div>
                    </div>
                  </div>

                  <a
                    href={docItem.fileUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="self-start sm:self-auto px-4 py-2 rounded-xl bg-[#111A14] hover:bg-[#1E2E24] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-[#9BE14B]" />
                    <span>Download File</span>
                  </a>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

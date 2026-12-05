import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import GalleryCardItem from '../components/GalleryCardItem';
import Reveal from '../components/Reveal';
import { GalleryItem, SiteSettingsData } from '../data/schoolData';

interface GalleryPageProps {
  siteSettings: SiteSettingsData;
  activeGallery: GalleryItem[];
  isAdmin: boolean;
  onOpenGalleryLightbox: (item: GalleryItem, slideIdx: number) => void;
}

const GALLERY_CATEGORIES: Array<'All' | GalleryItem['category']> = [
  'All',
  'Events',
  'Facilities',
  'Campus Life',
  'Sports',
  'Academic',
  'Celebrations',
];

const MASONRY_ASPECTS = ['aspect-[4/3]', 'aspect-[4/5]', 'aspect-[16/10]'] as const;

export default function GalleryPage({
  siteSettings,
  activeGallery,
  isAdmin,
  onOpenGalleryLightbox,
}: GalleryPageProps) {
  const [galleryFilter, setGalleryFilter] = useState<'All' | GalleryItem['category']>('All');

  const filteredGallery = activeGallery.filter((g) => {
    if (galleryFilter === 'All') return true;
    return g.category === galleryFilter;
  });

  const groupCarouselsCount = activeGallery.filter((g) => g.type === 'group').length;

  return (
    <div className="bg-[#F7F6F0]">
      <PageHeader
        breadcrumb="Gallery & Campus Life"
        eyebrow={`Visual Archives · Session ${siteSettings.academicSession}`}
        title="Campus Life & Vibrant Moments"
        description="Explore our school events, robotics demonstrations, multicultural celebrations across 5 languages, athletic competitions, and residential life in Nirjuli."
        highlights={
          siteSettings.campusLifeActive !== false
            ? [
                { label: 'Photos & Albums', value: `${activeGallery.length} Published` },
                { label: 'Group Carousels', value: `${groupCarouselsCount} Collections` },
              ]
            : undefined
        }
      />

      <div className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {siteSettings.campusLifeActive === false ? (
          <div className="bg-white rounded-2xl p-10 md:p-14 border border-[#DCE6D8] text-center max-w-2xl mx-auto space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#10291D] text-[#C5A46D] flex items-center justify-center mx-auto">
              <Camera className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-display font-bold text-[#10291D]">
              Campus Life Gallery Under Scheduled Update
            </h2>
            <p className="text-sm text-[#252B27]/80 leading-relaxed">
              The visual gallery is temporarily paused by the school administration for new session event archives. You can still explore our academics, campus facilities, or contact our admissions desk.
            </p>
            <div className="pt-3 flex flex-wrap justify-center gap-3">
              <Link
                to="/facilities"
                className="px-5 py-2.5 rounded-lg bg-[#10291D] hover:bg-[#1C3B2A] text-white font-semibold text-xs transition-colors"
              >
                View Campus Facilities
              </Link>
              <Link
                to="/"
                className="px-5 py-2.5 rounded-lg bg-[#F7F6F0] hover:bg-[#DCE6D8]/60 text-[#10291D] border border-[#DCE6D8] font-semibold text-xs transition-colors"
              >
                Back to Home
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="px-5 py-2.5 rounded-lg bg-[#C5A46D] hover:bg-[#B8955C] text-[#10291D] font-semibold text-xs transition-colors"
                >
                  Admin: Turn ON Section
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Segmented Filter Bar */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#DCE6D8] mb-10 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                {GALLERY_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGalleryFilter(cat)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors min-h-[38px] ${
                      galleryFilter === cat
                        ? 'bg-[#10291D] text-white'
                        : 'bg-[#F7F6F0] text-[#252B27]/80 hover:bg-[#DCE6D8]/50 hover:text-[#10291D]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <span className="text-xs text-[#252B27]/70 font-medium tabular-nums">
                Showing {filteredGallery.length} of {activeGallery.length} moments
              </span>
            </div>

            {/* Responsive Masonry Grid */}
            {filteredGallery.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-[#DCE6D8] space-y-3">
                <Camera className="w-10 h-10 text-[#1C3B2A]/45 mx-auto" />
                <h3 className="font-display font-bold text-[#10291D] text-lg">
                  No moments found in &quot;{galleryFilter}&quot;
                </h3>
                <p className="text-sm text-[#252B27]/75">
                  Try selecting &quot;All&quot; to view all campus event photos and group carousels.
                </p>
                <button
                  type="button"
                  onClick={() => setGalleryFilter('All')}
                  className="mt-2 px-5 py-2.5 rounded-lg bg-[#10291D] hover:bg-[#1C3B2A] text-white font-semibold text-xs cursor-pointer transition-colors"
                >
                  Show All Moments
                </button>
              </div>
            ) : (
              <div className="columns-1 md:columns-2 lg:columns-3 gap-6">
                {filteredGallery.map((item, idx) => (
                  <div key={item.id} className="break-inside-avoid mb-6">
                    <Reveal delay={(idx % 3) * 0.05}>
                      <GalleryCardItem
                        item={item}
                        onOpenLightbox={onOpenGalleryLightbox}
                        aspectClass={MASONRY_ASPECTS[idx % MASONRY_ASPECTS.length]}
                      />
                    </Reveal>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

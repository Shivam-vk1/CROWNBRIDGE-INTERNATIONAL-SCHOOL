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
    <div className="bg-white text-[#343033] overflow-x-clip">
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

      <div className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {siteSettings.campusLifeActive === false ? (
          <div className="bg-[#F4F4F4] rounded-sm p-8 sm:p-14 border border-[#E5E3E4] text-center max-w-2xl mx-auto space-y-4">
            <Camera className="w-8 h-8 text-[#651F2D] mx-auto" />
            <h2 className="text-2xl font-display font-bold text-[#651F2D]">
              Campus Life Gallery Under Scheduled Update
            </h2>
            <p className="text-sm text-[#5C575A] leading-relaxed">
              The visual gallery is temporarily paused by the school administration for new session event archives. You can still explore our academics, campus facilities, or contact our admissions desk.
            </p>
            <div className="pt-3 flex flex-wrap justify-center gap-3">
              <Link
                to="/facilities"
                className="px-5 py-2.5 rounded-sm bg-[#651F2D] hover:bg-[#4E1622] text-white font-semibold text-xs transition-colors min-h-[44px] inline-flex items-center justify-center"
              >
                View Campus Facilities
              </Link>
              <Link
                to="/"
                className="px-5 py-2.5 rounded-sm bg-white hover:bg-[#F4F4F4] text-[#651F2D] border border-[#651F2D] font-semibold text-xs transition-colors min-h-[44px] inline-flex items-center justify-center"
              >
                Back to Home
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="px-5 py-2.5 rounded-sm bg-[#343033] hover:bg-[#1E1C1E] text-white font-semibold text-xs transition-colors min-h-[44px] inline-flex items-center justify-center"
                >
                  Admin: Turn ON Section
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Wrapping Responsive Filter Bar — Zero Horizontal Clipping */}
            <div className="bg-[#F4F4F4] p-4 sm:p-5 rounded-sm border border-[#E5E3E4] mb-10 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex flex-wrap items-center gap-2">
                {GALLERY_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGalleryFilter(cat)}
                    className={`px-3.5 py-2 rounded-sm text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors min-h-[40px] border ${
                      galleryFilter === cat
                        ? 'bg-[#651F2D] text-white border-[#651F2D]'
                        : 'bg-white text-[#343033] border-[#E5E3E4] hover:border-[#651F2D] hover:text-[#651F2D]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <span className="text-xs text-[#5C575A] font-medium tabular-nums">
                Showing {filteredGallery.length} of {activeGallery.length} moments
              </span>
            </div>

            {/* Responsive Masonry Grid */}
            {filteredGallery.length === 0 ? (
              <div className="bg-[#F4F4F4] rounded-sm p-10 sm:p-12 text-center border border-[#E5E3E4] space-y-3">
                <Camera className="w-9 h-9 text-[#651F2D]/60 mx-auto" />
                <h3 className="font-display font-bold text-[#651F2D] text-lg">
                  No moments found in &quot;{galleryFilter}&quot;
                </h3>
                <p className="text-sm text-[#5C575A]">
                  Try selecting &quot;All&quot; to view all campus event photos and group carousels.
                </p>
                <button
                  type="button"
                  onClick={() => setGalleryFilter('All')}
                  className="mt-2 px-5 py-2.5 rounded-sm bg-[#651F2D] hover:bg-[#4E1622] text-white font-semibold text-xs cursor-pointer transition-colors min-h-[44px]"
                >
                  Show All Moments
                </button>
              </div>
            ) : (
              <div className="columns-1 md:columns-2 lg:columns-3 gap-6">
                {filteredGallery.map((item, idx) => (
                  <div key={item.id} className="break-inside-avoid mb-6">
                    <Reveal delay={(idx % 3) * 0.04}>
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

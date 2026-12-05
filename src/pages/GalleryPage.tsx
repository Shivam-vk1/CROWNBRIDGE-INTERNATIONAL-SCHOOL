import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import GalleryCardItem from '../components/GalleryCardItem';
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
    <div>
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

      <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        {siteSettings.campusLifeActive === false ? (
          <div className="bg-white rounded-3xl p-10 md:p-14 border border-[#E6ECE2] text-center max-w-2xl mx-auto space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#EEF7E4] text-[#4A992D] flex items-center justify-center mx-auto">
              <Camera className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-display font-bold text-[#111A14]">
              Campus Life Gallery Under Scheduled Update
            </h2>
            <p className="text-sm text-[#4B5550] leading-relaxed">
              The visual gallery is temporarily paused by the school administration for new session event archives. You can still explore our academics, campus facilities, or contact our admissions desk.
            </p>
            <div className="pt-3 flex flex-wrap justify-center gap-3">
              <Link
                to="/facilities"
                className="px-5 py-2.5 rounded-xl bg-[#111A14] hover:bg-[#1E2E24] text-white font-semibold text-xs transition-colors"
              >
                View Campus Facilities
              </Link>
              <Link
                to="/"
                className="px-5 py-2.5 rounded-xl bg-[#F3F4F2] hover:bg-[#E7EBE4] text-[#111A14] font-semibold text-xs transition-colors"
              >
                Back to Home
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="px-4 py-2.5 rounded-xl bg-[#9BE14B] hover:bg-[#8CD63B] text-[#111A14] font-semibold text-xs transition-colors"
                >
                  Admin: Turn ON Section
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-2xl border border-[#E6ECE2] mb-8 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                {GALLERY_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGalleryFilter(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                      galleryFilter === cat
                        ? 'bg-[#111A14] text-white'
                        : 'bg-[#F3F4F2] text-[#4B5550] hover:bg-[#E7ECE4] hover:text-[#111A14]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <span className="text-xs text-[#647069] font-medium">
                Showing {filteredGallery.length} of {activeGallery.length} moments
              </span>
            </div>

            {/* Gallery Cards Grid */}
            {filteredGallery.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-[#E6ECE2] space-y-3">
                <Camera className="w-10 h-10 text-[#9DA9A1] mx-auto" />
                <h3 className="font-display font-bold text-[#111A14] text-lg">
                  No moments found in &quot;{galleryFilter}&quot;
                </h3>
                <p className="text-xs text-[#647069]">
                  Try selecting &quot;All&quot; to view all campus event photos and group carousels.
                </p>
                <button
                  type="button"
                  onClick={() => setGalleryFilter('All')}
                  className="px-4 py-2 rounded-xl bg-[#111A14] text-white font-semibold text-xs cursor-pointer"
                >
                  Show All Moments
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredGallery.map((item) => (
                  <GalleryCardItem
                    key={item.id}
                    item={item}
                    onOpenLightbox={onOpenGalleryLightbox}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

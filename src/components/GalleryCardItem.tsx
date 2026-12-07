import React, { useState, useEffect } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { GalleryItem, SCHOOL_ASSETS } from '../data/schoolData';
import { applyImageFallbackOnce, resolveSafeUrl } from '../utils/urlHelpers';

export default function GalleryCardItem({
  item,
  onOpenLightbox,
  aspectClass = 'aspect-[4/3]',
}: {
  item: GalleryItem;
  onOpenLightbox: (item: GalleryItem, slideIndex: number) => void;
  aspectClass?: string;
}) {
  const isGroup =
    item.type === 'group' &&
    Array.isArray(item.imageUrls) &&
    item.imageUrls.length > 1;
  const slides = isGroup ? item.imageUrls! : [item.imageUrl];
  const validSlides = slides
    .map((url) => resolveSafeUrl(url, '', { allowDataImage: true }))
    .filter((url) => url !== '');
  const finalSlides =
    validSlides.length > 0 ? validSlides : [SCHOOL_ASSETS.feesPamphlet];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!isGroup || isPaused || finalSlides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % finalSlides.length);
    }, 4400);
    return () => clearInterval(interval);
  }, [isGroup, isPaused, finalSlides.length]);

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev + 1) % finalSlides.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev - 1 + finalSlides.length) % finalSlides.length);
  };

  return (
    <article
      tabIndex={0}
      role="button"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onClick={() => onOpenLightbox(item, currentSlide)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenLightbox(item, currentSlide);
        }
      }}
      className="cb-interactive-card group bg-white rounded-sm overflow-hidden border border-[#E5E3E4] hover:border-[#651F2D] flex flex-col cursor-pointer"
    >
      {/* Photographic Frame */}
      <div className={`relative ${aspectClass} w-full overflow-hidden bg-[#F4F4F4]`}>
        <img
          src={finalSlides[currentSlide]}
          alt={item.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          loading="lazy"
          onError={(e) => applyImageFallbackOnce(e, SCHOOL_ASSETS.feesPamphlet)}
        />

        {/* Group Slideshow Controls */}
        {isGroup && finalSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-sm bg-[#343033]/80 hover:bg-[#651F2D] text-white flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-sm bg-[#343033]/80 hover:bg-[#651F2D] text-white flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Next slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#343033]/75 px-2 py-1 rounded-sm">
              {finalSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentSlide(idx);
                  }}
                  className={`transition-all rounded-full cursor-pointer ${
                    currentSlide === idx
                      ? 'w-5 h-1.5 bg-white'
                      : 'w-1.5 h-1.5 bg-white/50 hover:bg-white'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Caption Area */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#5C575A] mb-2">
            <span className="text-[#651F2D] font-semibold uppercase tracking-[0.06em]">
              {item.category}
            </span>
            {item.dateLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{item.dateLabel}</span>
              </>
            )}
            {isGroup && (
              <>
                <span aria-hidden="true">·</span>
                <span>{finalSlides.length} photos</span>
              </>
            )}
          </div>
          <h3 className="font-display font-bold text-base text-[#343033] group-hover:text-[#651F2D] transition-colors mb-1.5 leading-snug line-clamp-2">
            {item.title}
          </h3>
          {item.description && (
            <p className="text-[#5C575A] text-xs sm:text-[13px] leading-relaxed line-clamp-2">
              {item.description}
            </p>
          )}
        </div>

        <div className="pt-3.5 mt-4 border-t border-[#E5E3E4] flex items-center justify-between text-xs font-semibold text-[#651F2D]">
          <span>{isGroup ? 'View Album' : 'View Photograph'}</span>
          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </div>
      </div>
    </article>
  );
}

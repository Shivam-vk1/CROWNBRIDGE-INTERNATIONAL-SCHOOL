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
    }, 4200);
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
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onClick={() => onOpenLightbox(item, currentSlide)}
      className="group bg-white rounded-xl overflow-hidden border border-[#DCE6D8] hover:border-[#C5A46D] transition-all duration-300 flex flex-col cursor-pointer"
    >
      {/* Image / Slideshow Container */}
      <div className={`relative ${aspectClass} w-full overflow-hidden bg-[#10291D]`}>
        <img
          src={finalSlides[currentSlide]}
          alt={item.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          loading="lazy"
          onError={(e) => applyImageFallbackOnce(e, SCHOOL_ASSETS.feesPamphlet)}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10291D]/45 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300"
        />

        {/* Group Slideshow Controls */}
        {isGroup && finalSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#10291D]/80 hover:bg-[#10291D] text-white border border-white/15 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#10291D]/80 hover:bg-[#10291D] text-white border border-white/15 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Next slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#10291D]/70 px-2.5 py-1 rounded-full">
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
                      ? 'w-5 h-1.5 bg-[#C5A46D]'
                      : 'w-1.5 h-1.5 bg-white/55 hover:bg-white'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Editorial Card Info */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#6B756F] mb-2">
            <span className="text-[#8E6F3E] font-semibold uppercase tracking-[0.08em]">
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
          <h3 className="font-display font-bold text-base sm:text-[1.05rem] text-[#10291D] group-hover:text-[#1C3B2A] transition-colors mb-2 leading-snug line-clamp-2">
            {item.title}
          </h3>
          {item.description && (
            <p className="text-[#545E58] text-xs sm:text-[13px] leading-relaxed line-clamp-2">
              {item.description}
            </p>
          )}
        </div>

        <div className="pt-4 mt-5 border-t border-[#DCE6D8]/80 flex items-center justify-between text-xs font-semibold text-[#10291D]">
          <span>{isGroup ? 'View Album' : 'View Photograph'}</span>
          <ArrowUpRight className="w-4 h-4 text-[#C5A46D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </div>
      </div>
    </article>
  );
}

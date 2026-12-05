import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { GalleryItem, SCHOOL_ASSETS } from '../data/schoolData';

export default function GalleryCardItem({
  item,
  onOpenLightbox,
}: {
  item: GalleryItem;
  onOpenLightbox: (item: GalleryItem, slideIndex: number) => void;
}) {
  const isGroup =
    item.type === 'group' &&
    Array.isArray(item.imageUrls) &&
    item.imageUrls.length > 1;
  const slides = isGroup ? item.imageUrls! : [item.imageUrl];
  const validSlides = slides.filter((url) => url && url.trim() !== '');
  const finalSlides =
    validSlides.length > 0 ? validSlides : [SCHOOL_ASSETS.feesPamphlet];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!isGroup || isPaused || finalSlides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % finalSlides.length);
    }, 3800);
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
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onClick={() => onOpenLightbox(item, currentSlide)}
      className="group bg-white rounded-2xl overflow-hidden border border-[#E5EAE2] hover:border-[#9BE14B] transition-all duration-200 flex flex-col cursor-pointer"
    >
      {/* Image / Slideshow Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#111A14]">
        <img
          src={finalSlides[currentSlide]}
          alt={item.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = SCHOOL_ASSETS.feesPamphlet;
          }}
        />

        {/* Group Slideshow Controls */}
        {isGroup && finalSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#111A14]/75 hover:bg-[#111A14] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#111A14]/75 hover:bg-[#111A14] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Next slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Bottom Dot Indicators */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#111A14]/60 px-2.5 py-1 rounded-full">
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
                      ? 'w-5 h-1.5 bg-[#9BE14B]'
                      : 'w-1.5 h-1.5 bg-white/60 hover:bg-white'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Card Info Area with clean unboxed metadata */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#647069] mb-1.5">
            <span className="font-medium text-[#4A992D]">{item.category}</span>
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
          <h3 className="font-display font-semibold text-base text-[#111A14] group-hover:text-[#4A992D] transition-colors mb-1.5 line-clamp-1">
            {item.title}
          </h3>
          {item.description && (
            <p className="text-[#5A655E] text-xs leading-relaxed line-clamp-2">
              {item.description}
            </p>
          )}
        </div>

        <div className="pt-4 mt-4 border-t border-[#EDF1EA] flex items-center justify-between text-xs font-semibold text-[#111A14]">
          <span>{isGroup ? 'View album' : 'View photo'}</span>
          <span className="w-7 h-7 rounded-full bg-[#111A14] text-white group-hover:bg-[#4A992D] transition-colors flex items-center justify-center">
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}

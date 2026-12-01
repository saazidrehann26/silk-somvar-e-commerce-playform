import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function AutoScrollBanner({
  banners = [],
  onSelectCategory,
  autoScrollInterval = 3200,
  heightClass = "h-[380px] sm:h-[500px] md:h-[580px] lg:h-[660px] xl:h-[700px]"
}) {
  // Filter active banners
  const activeBanners = useMemo(
    () => banners.filter((b) => b.isActive !== false),
    [banners]
  );

  const count = activeBanners.length;

  // Build extended slides for seamless infinite looping:
  // [Clone of Last, Slide 0, Slide 1, ..., Slide N-1, Clone of First]
  const extendedSlides = useMemo(() => {
    if (count <= 1) return activeBanners;
    const firstClone = { ...activeBanners[0], _isClone: true, _cloneKey: 'clone-first' };
    const lastClone = { ...activeBanners[count - 1], _isClone: true, _cloneKey: 'clone-last' };
    return [lastClone, ...activeBanners, firstClone];
  }, [activeBanners, count]);

  // Index in extendedSlides: 1 corresponds to original slide 0
  const [currentIndex, setCurrentIndex] = useState(count > 1 ? 1 : 0);
  const [withTransition, setWithTransition] = useState(true);

  const isAnimating = useRef(false);
  const isFirstLoad = useRef(true);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  // Reset index when banner list changes
  useEffect(() => {
    setCurrentIndex(count > 1 ? 1 : 0);
    setWithTransition(true);
    isAnimating.current = false;
  }, [count]);

  // Re-enable CSS transitions after instantaneous snap back
  useEffect(() => {
    if (!withTransition) {
      const raf1 = requestAnimationFrame(() => {
        const raf2 = requestAnimationFrame(() => {
          setWithTransition(true);
        });
        return () => cancelAnimationFrame(raf2);
      });
      return () => cancelAnimationFrame(raf1);
    }
  }, [withTransition]);

  // Handle right-to-left next slide advancement
  const handleNext = () => {
    if (count <= 1 || isAnimating.current) return;
    isAnimating.current = true;
    setWithTransition(true);
    setCurrentIndex((prev) => prev + 1);
  };

  // Handle previous slide advancement
  const handlePrev = () => {
    if (count <= 1 || isAnimating.current) return;
    isAnimating.current = true;
    setWithTransition(true);
    setCurrentIndex((prev) => prev - 1);
  };

  // Auto-scroll effect: starts immediately as soon as user enters website (1.8s first slide, then 3.2s)
  useEffect(() => {
    if (count <= 1) return;

    const delay = isFirstLoad.current ? 1800 : autoScrollInterval;

    const timer = setTimeout(() => {
      isFirstLoad.current = false;
      handleNext();
    }, delay);

    return () => clearTimeout(timer);
  }, [count, autoScrollInterval, currentIndex]);

  // Instant snap when reaching clone boundaries (infinite loop seamlessly)
  const handleTransitionEnd = (e) => {
    // Ensure we only handle transition for the slider track
    if (e.target !== e.currentTarget) return;

    isAnimating.current = false;

    if (count > 1) {
      if (currentIndex === count + 1) {
        // Arrived at Clone of First Slide -> instantly snap to real First Slide (index 1)
        setWithTransition(false);
        setCurrentIndex(1);
      } else if (currentIndex === 0) {
        // Arrived at Clone of Last Slide -> instantly snap to real Last Slide (index count)
        setWithTransition(false);
        setCurrentIndex(count);
      }
    }
  };

  // Touch gesture handlers for mobile swipe
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (diff > 50) {
      handleNext(); // swipe left -> advance next
    } else if (diff < -50) {
      handlePrev(); // swipe right -> go previous
    }
  };

  if (count === 0) {
    return null;
  }

  return (
    <section 
      className="bg-[#FFF2DF] py-4 sm:py-6"
      aria-label="Auto-scrolling showcase gallery"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner Slider Container */}
        <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#DFC8A8] bg-[#2C1810] group">
          
          {/* Horizontal Track: seamless right-to-left translation */}
          <div 
            onTransitionEnd={handleTransitionEnd}
            className={`flex ${heightClass} ${
              withTransition ? 'transition-transform duration-700 ease-out' : ''
            }`}
            style={{ 
              transform: `translateX(-${currentIndex * 100}%)`,
              transitionProperty: withTransition ? 'transform' : 'none'
            }}
          >
            {extendedSlides.map((slide, idx) => (
              <div 
                key={slide._cloneKey ? `${slide.id}-${slide._cloneKey}` : `${slide.id}-${idx}`}
                className="min-w-full h-full relative overflow-hidden select-none"
              >
                {/* Background Image */}
                <img
                  src={slide.image}
                  alt={slide.title || `Showcase banner ${idx}`}
                  className="w-full h-full object-cover object-center transform transition-transform duration-1000 group-hover:scale-103"
                  loading={idx <= 2 ? "eager" : "lazy"}
                />

                {/* Dark Vignette Overlay for Text Legibility */}
                {slide.title && (
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10 flex items-end pointer-events-none">
                    <div className="p-6 sm:p-10 md:p-14 max-w-2xl text-[#FFF2DF]">
                      <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-[#FFF2DF] leading-tight">
                        {slide.title}
                      </h2>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Navigation Controls */}
          {count > 1 && (
            <>
              {/* Previous Button (Left) */}
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous slide"
                className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-[#5B1421]/80 hover:bg-[#5B1421] text-[#FFF2DF] border border-[#D4AF37]/50 backdrop-blur-md shadow-lg transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer opacity-80 group-hover:opacity-100 z-10"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-[#D4AF37]" />
              </button>

              {/* Next Button (Right) */}
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next slide"
                className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-[#5B1421]/80 hover:bg-[#5B1421] text-[#FFF2DF] border border-[#D4AF37]/50 backdrop-blur-md shadow-lg transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer opacity-80 group-hover:opacity-100 z-10"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-[#D4AF37]" />
              </button>
            </>
          )}

        </div>

      </div>
    </section>
  );
}

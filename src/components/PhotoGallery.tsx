import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface GallerySlide {
  src: string;
  title: string;
  caption: string;
}

const GALLERY_SLIDES: GallerySlide[] = [
  {
    src: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_23.00.24_63a4cfe3.jpeg',
    title: 'Golden Dusk Above the Cloud Sea',
    caption: 'Fiery twilight clouds glowing over layered ridges and drifting valley mist in North Bengal.',
  },
  {
    src: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_23.00.26_89524dbf.jpeg',
    title: 'First Light Through the Pines',
    caption: 'Crisp sunrise rays breaking across pine silhouettes and scattered mountain clouds.',
  },
  {
    src: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_23.00.29_3beb2769.jpeg',
    title: 'Twilight Lights in the Mist',
    caption: 'Evening clouds rolling over twinkling hillside homes under a deep blue-hour sky.',
  },
  {
    src: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_23.00.37_9b7b1f3a.jpeg',
    title: 'Crimson Horizon at Dawn',
    caption: 'Quiet early-morning sun rising above misty ridge lines framed by hill pines.',
  },
];

export function PhotoGallery() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const total = GALLERY_SLIDES.length;
  const current = GALLERY_SLIDES[index];

  const goPrev = () => {
    setDirection(-1);
    setIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setDirection(1);
    setIndex((prev) => (prev + 1) % total);
  };

  const goTo = (target: number) => {
    if (target === index) return;
    setDirection(target > index ? 1 : -1);
    setIndex(target);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <section
      id="gallery"
      aria-label="North Bengal photo gallery"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="mx-auto max-w-[1280px] px-5 sm:px-8 py-16 focus:outline-none"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[13px] font-semibold text-brand-purple">Moments From the Hills</div>
          <h2 className="mt-1.5 text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em] text-ink-primary">
            Gallery
          </h2>
          <p className="mt-2 text-[15px] text-ink-secondary">
            Real sunrise, cloud, and twilight views captured across our North Bengal routes.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-end">
          <span className="text-[13.5px] font-semibold text-ink-secondary tabular-nums mr-1">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photo"
            className="w-11 h-11 rounded-full border border-line-subtle bg-white hover:bg-brand-light text-ink-primary hover:text-brand-purple inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next photo"
            className="w-11 h-11 rounded-full border border-line-subtle bg-white hover:bg-brand-light text-ink-primary hover:text-brand-purple inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Carousel Stage */}
      <div className="mt-7 relative rounded-3xl overflow-hidden bg-[#1b1630] border border-line-subtle shadow-[0_20px_50px_rgba(37,33,58,0.12)] aspect-[16/10] sm:aspect-[16/9]">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.img
            key={current.src}
            src={current.src}
            alt={current.title}
            custom={direction}
            initial={{ opacity: 0, x: direction * 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -48 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 w-full h-full object-cover select-none"
          />
        </AnimatePresence>

        {/* Bottom Caption Gradient */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 sm:h-44"
          style={{
            background:
              'linear-gradient(180deg, rgba(20,16,40,0) 0%, rgba(20,16,40,0.72) 100%)',
          }}
        />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 text-white">
          <h3 className="text-[18px] sm:text-[22px] font-bold tracking-[-0.015em] drop-shadow-sm">
            {current.title}
          </h3>
          <p className="mt-1 text-[13.5px] sm:text-[14.5px] text-white/85 max-w-[58ch]">
            {current.caption}
          </p>
        </div>

        {/* Overlay Left & Right Arrows */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous gallery image"
          className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/85 hover:bg-white text-ink-primary shadow-[0_8px_24px_rgba(0,0,0,0.22)] backdrop-blur-sm inline-flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next gallery image"
          className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/85 hover:bg-white text-ink-primary shadow-[0_8px_24px_rgba(0,0,0,0.22)] backdrop-blur-sm inline-flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>

      {/* Thumbnails */}
      <div className="mt-4 grid grid-cols-4 gap-3 sm:gap-4">
        {GALLERY_SLIDES.map((slide, idx) => {
          const active = idx === index;
          return (
            <button
              key={slide.src}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`View photo ${idx + 1}: ${slide.title}`}
              aria-current={active ? 'true' : undefined}
              className={`relative rounded-xl sm:rounded-2xl overflow-hidden aspect-[16/10] border-2 transition-all cursor-pointer ${
                active
                  ? 'border-brand-purple shadow-[0_6px_18px_rgba(108,60,233,0.24)] scale-[1.01]'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={slide.src}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}

import { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryWork } from '../data/tourData';

interface GalleryLightboxProps {
  works: GalleryWork[];
  /** Active work index, or null when the lightbox is closed. */
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

/**
 * Full-screen gallery viewer.
 * Enlarges a selected work and lets the visitor move through all paintings
 * via arrows, thumbnail strip, swipe or keyboard (← / → / Échap).
 */
export function GalleryLightbox({ works, index, onClose, onNavigate }: GalleryLightboxProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const goPrev = useCallback(() => {
    if (index === null) return;
    onNavigate((index - 1 + works.length) % works.length);
  }, [index, works.length, onNavigate]);

  const goNext = useCallback(() => {
    if (index === null) return;
    onNavigate((index + 1) % works.length);
  }, [index, works.length, onNavigate]);

  // Keyboard navigation
  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'Home') {
        event.preventDefault();
        onNavigate(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        onNavigate(works.length - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, works.length, goNext, goPrev, onClose, onNavigate]);

  // Keep the page behind the viewer still (wheel events would scroll the tour)
  useEffect(() => {
    const node = dialogRef.current;
    if (!node || index === null) return;
    const blockWheel = (event: WheelEvent) => event.preventDefault();
    node.addEventListener('wheel', blockWheel, { passive: false });
    return () => node.removeEventListener('wheel', blockWheel);
  }, [index]);

  if (index === null) return null;
  const work = works[index];
  const counter = `${String(index + 1).padStart(2, '0')} / ${String(works.length).padStart(2, '0')}`;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Galerie — ${work.title}`}
      className="fixed inset-0 z-50 flex flex-col bg-black/92 backdrop-blur-xl"
      onClick={onClose}
    >
      {/* Header */}
      <div
        className="flex items-start justify-between gap-4 px-4 py-4 sm:px-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#20B2CF]">
            {work.category}
          </p>
          <h2 className="mt-1 truncate text-lg font-semibold text-white sm:text-2xl">
            {work.title}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono text-xs tabular-nums text-[#9E9EA8]">{counter}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la galerie"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors duration-150 hover:bg-white/15 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main image */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-16"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const startX = touchStartXRef.current;
          touchStartXRef.current = null;
          if (startX === null) return;
          const endX = e.changedTouches[0]?.clientX ?? startX;
          const delta = endX - startX;
          if (Math.abs(delta) < 45) return;
          if (delta < 0) goNext();
          else goPrev();
        }}
      >
        <button
          type="button"
          onClick={goPrev}
          aria-label="Œuvre précédente"
          className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur transition-colors duration-150 hover:bg-white/15 sm:left-5 cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <img
          key={work.id}
          src={work.image}
          alt={work.title}
          className="max-h-full max-w-full rounded-lg object-contain shadow-[0_24px_80px_rgba(0,0,0,0.75)] motion-safe:animate-[gallery-fade_220ms_ease-out]"
        />

        <button
          type="button"
          onClick={goNext}
          aria-label="Œuvre suivante"
          className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur transition-colors duration-150 hover:bg-white/15 sm:right-5 cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Caption + thumbnails */}
      <div
        className="px-4 pb-5 pt-3 sm:px-8"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="mx-auto max-w-2xl text-center text-sm leading-relaxed text-[#D4D4DC]">
          {work.caption}
        </p>

        <div className="mt-4 flex justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
          {works.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(i)}
              aria-label={`Voir ${item.title}`}
              aria-current={i === index ? 'true' : undefined}
              className={`relative h-12 w-16 shrink-0 overflow-hidden rounded border transition-all duration-150 cursor-pointer ${
                i === index
                  ? 'border-[#20B2CF] ring-2 ring-[#20B2CF]/40'
                  : 'border-white/15 opacity-70 hover:opacity-100 hover:border-white/40'
              }`}
            >
              <img src={item.image} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

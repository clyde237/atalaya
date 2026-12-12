import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { STUDIO_PHOTOS } from '../data/atalayaData';

export function StudioGallerySection() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const selectedPhoto = STUDIO_PHOTOS[selectedIndex];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
    };
    dialog.addEventListener('close', handleClose);

    // Light dismiss fallback for browsers without closedby="any"
    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupFallback?.();
    };
  }, []);

  const openLightbox = (index: number) => {
    setSelectedIndex(index);
    dialogRef.current?.showModal();
  };

  const showPrevious = () => {
    setSelectedIndex((prev) => (prev - 1 + STUDIO_PHOTOS.length) % STUDIO_PHOTOS.length);
  };

  const showNext = () => {
    setSelectedIndex((prev) => (prev + 1) % STUDIO_PHOTOS.length);
  };

  return (
    <section id="studio" className="py-24 lg:py-32 bg-[#F7F7FA] border-b border-[#E5E5EC]">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="reveal-on-scroll flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#6427E8] mb-3">
              Production Environment
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#17171A]">
              Inside the Studio
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#77777F] max-w-md">
            Spaces purpose-built for live broadcasting, studio photography, and post-production.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {STUDIO_PHOTOS.map((photo, index) => (
            <figure key={photo.id} className="reveal-on-scroll group">
              <button
                type="button"
                onClick={() => openLightbox(index)}
                aria-label={`Enlarge: ${photo.title}`}
                className="w-full overflow-hidden rounded-lg border border-[#E5E5EC] bg-white aspect-[4/3] block cursor-pointer text-left"
              >
                <img
                  src={photo.image}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
              <figcaption className="mt-3 flex items-baseline justify-between gap-3">
                <span className="font-display text-sm font-semibold text-[#17171A]">
                  {photo.title}
                </span>
                <span className="text-xs text-[#77777F] truncate">
                  {photo.caption}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="lightbox-title"
        {...({ closedby: 'any' } as Record<string, string>)}
        className="w-[min(92vw,1000px)] rounded-xl bg-[#17171A] p-4 sm:p-6 text-white shadow-2xl border border-white/10"
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <h1 id="lightbox-title" className="font-display text-lg font-semibold text-white">
              {selectedPhoto.title}
            </h1>
            <p className="text-xs text-white/70 mt-0.5">{selectedPhoto.caption}</p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close gallery"
            className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white cursor-pointer min-h-11 min-w-11 inline-flex items-center justify-center"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 overflow-hidden rounded-lg bg-black aspect-[16/10]">
          <img
            src={selectedPhoto.image}
            alt={selectedPhoto.alt}
            className="h-full w-full object-contain"
          />
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-white/60 tabular-nums">
            {selectedIndex + 1} / {STUDIO_PHOTOS.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Previous image"
              className="inline-flex items-center gap-1 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white hover:bg-white/10 cursor-pointer min-h-10"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next image"
              className="inline-flex items-center gap-1 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white hover:bg-white/10 cursor-pointer min-h-10"
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}

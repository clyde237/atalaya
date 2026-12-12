import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { STUDIO_PHOTOS } from '../data/atalayaData';

interface TranslatedPhoto {
  id: string;
  title: string;
  caption: string;
  alt: string;
}

export function StudioGallerySection() {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const translatedPhotos = t('studio.photos', { returnObjects: true }) as TranslatedPhoto[];
  const selectedPhoto = translatedPhotos[selectedIndex] ?? translatedPhotos[0];
  const selectedMedia = STUDIO_PHOTOS[selectedIndex] ?? STUDIO_PHOTOS[0];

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
    <section id="studio" className="py-16 sm:py-24 lg:py-32 bg-[#F7F7FA] border-b border-[#E5E5EC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="reveal-on-scroll flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#6427E8] mb-3">
              {t('studio.eyebrow')}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#17171A]">
              {t('studio.title')}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#77777F] max-w-md">
            {t('studio.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {translatedPhotos.map((photo, index) => (
            <figure
              key={photo.id}
              className={`reveal-on-scroll reveal-delay-${(index % 3) + 1} group`}
            >
              <button
                type="button"
                onClick={() => openLightbox(index)}
                aria-label={t('studio.enlargeAria', { title: photo.title })}
                className="w-full overflow-hidden rounded-lg border border-[#E5E5EC] bg-white aspect-[4/3] block cursor-pointer text-left"
              >
                <img
                  src={STUDIO_PHOTOS[index]?.image}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
              <figcaption className="mt-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-3">
                <span className="font-display text-sm font-semibold text-[#17171A]">
                  {photo.title}
                </span>
                <span className="text-xs text-[#77777F] sm:truncate">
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
            aria-label={t('studio.closeAria')}
            className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white cursor-pointer min-h-11 min-w-11 inline-flex items-center justify-center"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 overflow-hidden rounded-lg bg-black aspect-[16/10]">
          <img
            src={selectedMedia.image}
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
              aria-label={t('studio.prevAria')}
              className="inline-flex items-center gap-1 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white hover:bg-white/10 cursor-pointer min-h-10"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              {t('studio.prev')}
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label={t('studio.nextAria')}
              className="inline-flex items-center gap-1 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white hover:bg-white/10 cursor-pointer min-h-10"
            >
              {t('studio.next')}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}

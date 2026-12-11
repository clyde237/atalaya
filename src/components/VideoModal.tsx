import { useEffect, useRef, useState } from 'react';
import { Check, Film, FolderOpen, RotateCcw, X } from 'lucide-react';
import { STUDIO_MEDIA_DEFAULTS, type TourRoom } from '../data/tourData';
import type { MediaAssetKey } from '../utils/mediaStore';

interface VideoModalProps {
  open: boolean;
  customVideoUrl?: string;
  allRooms: TourRoom[];
  loadedFilenames: Partial<Record<MediaAssetKey, string>>;
  onLoadLocalFiles: (files: FileList) => void;
  onResetLocalFiles: () => void;
  onClose: () => void;
}

export function VideoModal({
  open,
  customVideoUrl,
  allRooms,
  loadedFilenames,
  onLoadLocalFiles,
  onResetLocalFiles,
  onClose,
}: VideoModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [videoError, setVideoError] = useState<boolean>(false);
  const [showAssetsDrawer, setShowAssetsDrawer] = useState<boolean>(false);

  const videoSrc = customVideoUrl || STUDIO_MEDIA_DEFAULTS.videoPath;
  const loadedCount = Object.keys(loadedFilenames).length;

  useEffect(() => {
    if (open) {
      setVideoError(false);
      closeBtnRef.current?.focus();
    }
  }, [open, videoSrc]);

  if (!open) return null;

  const assetChecklist: Array<{ key: MediaAssetKey; label: string; expected: string }> = [
    { key: 'logo', label: 'Logo studio', expected: 'ATALAYA_LOGO.jpg' },
    { key: 'video', label: 'Vidéo visite (38 s)', expected: 'atalaya_visite_1080p.mp4' },
    ...allRooms.map((r) => ({
      key: r.id as MediaAssetKey,
      label: `${String(r.order).padStart(2, '0')}. ${r.shortName}`,
      expected: r.expectedFilename,
    })),
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/88 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="atalaya-glass-panel w-full max-w-4xl rounded-xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10 shrink-0">
          <div className="min-w-0">
            <h2
              id="video-modal-title"
              className="text-base sm:text-lg font-semibold text-white truncate"
            >
              Visite complète du studio Atalaya Pictures Live
            </h2>
            <p className="text-xs text-[#9E9EA8] mt-0.5">
              {loadedFilenames.video || 'atalaya_visite_1080p.mp4'} · {STUDIO_MEDIA_DEFAULTS.videoDurationLabel}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Fermer la vidéo"
            className="flex h-10 w-10 items-center justify-center rounded-md border border-white/12 bg-white/5 text-[#B4B4BE] transition-colors duration-150 hover:bg-white/10 hover:text-white shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto">
          <div className="relative aspect-video w-full bg-[#08080A] flex items-center justify-center">
            {!videoError ? (
              <video
                key={videoSrc}
                src={videoSrc}
                controls
                autoPlay
                playsInline
                onError={() => setVideoError(true)}
                className="h-full w-full object-contain bg-black"
              >
                Votre navigateur ne prend pas en charge la lecture vidéo HTML5.
              </video>
            ) : (
              <div className="max-w-lg px-6 py-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-[#20B2CF]">
                  <Film className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base sm:text-lg font-semibold text-white">
                  Charger vos fichiers du studio
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B2B2BC]">
                  Sélectionnez ensemble vos 11 fichiers fournis (<span className="font-mono text-white">ATALAYA_LOGO.jpg</span>,{' '}
                  <span className="font-mono text-white">atalaya_visite_1080p.mp4</span> et les 9 vues <span className="font-mono text-white">.jpeg</span>).
                  Ils restent mémorisés localement dans votre navigateur.
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="atalaya-violet-gradient inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium text-white shadow-[0_8px_24px_rgba(92,35,252,0.3)] transition-transform duration-150 hover:scale-[1.02] cursor-pointer"
                  >
                    <FolderOpen className="h-4 w-4" aria-hidden="true" />
                    <span>Charger mes fichiers studio</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Collapsible 11-Asset Status Checklist */}
          {showAssetsDrawer && (
            <div className="px-5 py-4 border-t border-white/10 bg-black/45">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-medium text-white">
                  Fichiers studio chargés ({loadedCount} / {assetChecklist.length})
                </span>
                {loadedCount > 0 && (
                  <button
                    type="button"
                    onClick={onResetLocalFiles}
                    className="inline-flex items-center gap-1.5 text-xs text-[#A0A0AA] hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Réinitialiser les fichiers locaux</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                {assetChecklist.map((item) => {
                  const loadedName = loadedFilenames[item.key];
                  return (
                    <div
                      key={item.key}
                      className={`flex items-center justify-between gap-2 rounded-md px-3 py-2 border ${
                        loadedName
                          ? 'border-[#008DAB]/50 bg-[#008DAB]/12 text-white'
                          : 'border-white/10 bg-white/[0.03] text-[#8E8E98]'
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      {loadedName ? (
                        <Check className="h-3.5 w-3.5 text-[#20B2CF] shrink-0" aria-hidden="true" />
                      ) : (
                        <span className="font-mono text-[10px] truncate max-w-[110px] opacity-80">
                          {item.expected}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#8E8E98] shrink-0">
          <div className="flex items-center gap-3">
            <span>Touche Échap pour quitter</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setShowAssetsDrawer((v) => !v)}
              className="text-white/80 hover:text-white cursor-pointer"
            >
              {showAssetsDrawer
                ? 'Masquer la liste des 11 fichiers'
                : `État des fichiers (${loadedCount}/11)`}
            </button>
          </div>

          <div className="flex items-center gap-4">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="video/mp4,image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  onLoadLocalFiles(e.target.files);
                  setVideoError(false);
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-[#20B2CF] font-medium hover:underline cursor-pointer"
            >
              Charger / mettre à jour mes fichiers (.mp4, .jpeg, logo)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

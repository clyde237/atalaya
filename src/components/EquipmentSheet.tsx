import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { EquipmentHotspot } from '../data/tourData';

interface EquipmentSheetProps {
  hotspot: EquipmentHotspot | null;
  roomName: string;
  onClose: () => void;
}

export function EquipmentSheet({ hotspot, roomName, onClose }: EquipmentSheetProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (hotspot) {
      closeButtonRef.current?.focus();
    }
  }, [hotspot]);

  if (!hotspot) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="equipment-sheet-title"
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center sm:justify-end p-4 sm:p-8 bg-black/50"
      onClick={onClose}
    >
      <div
        className="atalaya-glass-panel w-full max-w-md rounded-xl p-6 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#9E9EA8]">
              <span className="text-[#20B2CF] font-medium">{roomName}</span>
              <span aria-hidden="true">·</span>
              <span>{hotspot.category}</span>
            </div>
            <h2
              id="equipment-sheet-title"
              className="mt-1.5 text-lg sm:text-xl font-semibold text-white tracking-[-0.015em]"
            >
              {hotspot.label}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fermer la fiche équipement"
            className="flex h-10 w-10 items-center justify-center rounded-md border border-white/12 bg-white/5 text-[#B4B4BE] transition-colors duration-150 hover:bg-white/10 hover:text-white shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#D4D4DC]">{hotspot.summary}</p>

        {hotspot.specs.length > 0 && (
          <dl className="mt-5 pt-4 border-t border-white/10 space-y-3">
            {hotspot.specs.map((spec) => (
              <div
                key={spec.label}
                className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 text-xs sm:text-sm"
              >
                <dt className="text-[#8E8E98] font-medium shrink-0">{spec.label}</dt>
                <dd className="text-white/95 sm:text-right">{spec.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#808080]">
          <span>Touche Échap pour fermer</span>
          <button
            type="button"
            onClick={onClose}
            className="text-[#20B2CF] font-medium hover:underline cursor-pointer"
          >
            Fermer la fiche
          </button>
        </div>
      </div>
    </div>
  );
}

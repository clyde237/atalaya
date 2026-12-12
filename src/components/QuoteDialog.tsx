import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { QuoteForm } from './QuoteForm';

interface QuoteDialogProps {
  open: boolean;
  presetFormula: string;
  onClose: () => void;
}

export function QuoteDialog({ open, presetFormula, onClose }: QuoteDialogProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleClose);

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
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="quote-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
      className="w-[calc(100vw-1.5rem)] max-w-[680px] max-h-[90dvh] overflow-y-auto rounded-2xl bg-white p-5 sm:p-8 text-[#17171A] shadow-2xl border border-[#E5E5EC]"
    >
      <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E5E5EC]">
        <div>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#6427E8]">
            {t('dialog.eyebrow')}
          </p>
          <h1 id="quote-dialog-title" className="mt-1 font-display text-2xl font-bold text-[#17171A]">
            {t('dialog.title')}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label={t('dialog.closeAria')}
          className="rounded-full p-2 text-[#77777F] hover:bg-[#F7F7FA] hover:text-[#17171A] cursor-pointer min-h-11 min-w-11 inline-flex items-center justify-center"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-6">
        <QuoteForm initialFormula={presetFormula} />
      </div>
    </dialog>
  );
}

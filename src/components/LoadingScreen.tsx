import { AtalayaLogo } from './AtalayaLogo';

interface LoadingScreenProps {
  visible: boolean;
  progress: number;
  customLogoUrl?: string;
}

export function LoadingScreen({ visible, progress, customLogoUrl }: LoadingScreenProps) {
  const clampedPct = Math.max(8, Math.min(100, Math.round(progress * 100)));

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Chargement de la visite 3D Atalaya Pictures Live"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#000000] transition-opacity duration-500 ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="flex flex-col items-center gap-7 px-6">
        <AtalayaLogo customLogoUrl={customLogoUrl} size="lg" />

        <div className="w-56 sm:w-64">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full atalaya-violet-gradient transition-transform duration-300 ease-out origin-left"
              style={{ transform: `scaleX(${clampedPct / 100})` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-[#808080]">
            <span>Préparation de la visite</span>
            <span className="font-mono tabular-nums text-white/80">{clampedPct}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

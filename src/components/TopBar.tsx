import { Mail } from 'lucide-react';
import { AtalayaLogo } from './AtalayaLogo';

interface TopBarProps {
  activeRoomId: string;
  customLogoUrl?: string;
  onSelectRoomOrder: (order: number) => void;
  onOpenContact: () => void;
}

const TOP_NAV_CHAPTERS = [
  { order: 1, id: 'exterieur', hash: '#exterieur', label: 'Extérieur' },
  { order: 5, id: 'studio', hash: '#studio', label: 'Studio photo' },
  { order: 6, id: 'regie', hash: '#regie', label: 'Régie live' },
  { order: 9, id: 'showroom', hash: '#showroom', label: 'Showroom' },
] as const;

export function TopBar({
  activeRoomId,
  customLogoUrl,
  onSelectRoomOrder,
  onOpenContact,
}: TopBarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 h-14 sm:h-16 px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-8 bg-gradient-to-b from-black/80 via-black/45 to-transparent">
      {/* Zone 1: Single-line Brand Wordmark */}
      <a
        href="#exterieur"
        onClick={(e) => {
          e.preventDefault();
          onSelectRoomOrder(1);
        }}
        className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:rounded"
        aria-label="Atalaya Pictures Live — Retour à l'extérieur"
      >
        <AtalayaLogo customLogoUrl={customLogoUrl} size="md" />
      </a>

      {/* Zone 2: Clean single-line text navigation links (zero pills) */}
      <nav
        aria-label="Navigation principale de la visite"
        className="hidden md:flex items-center gap-7 text-sm font-medium"
      >
        {TOP_NAV_CHAPTERS.map((chapter) => {
          const isActive = activeRoomId === chapter.id;
          return (
            <a
              key={chapter.id}
              href={chapter.hash}
              onClick={(e) => {
                e.preventDefault();
                onSelectRoomOrder(chapter.order);
              }}
              aria-current={isActive ? 'location' : undefined}
              className={`relative py-1 transition-colors duration-200 whitespace-nowrap shrink-0 ${
                isActive ? 'text-white' : 'text-[#A0A0AA] hover:text-white'
              }`}
            >
              <span>{chapter.label}</span>
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#008DAB] transition-transform duration-200 origin-left ${
                  isActive ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </a>
          );
        })}
      </nav>

      {/* Zone 3: Primary call-to-action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenContact}
          className="atalaya-violet-gradient inline-flex items-center gap-2 rounded-md px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-[0_8px_24px_rgba(92,35,252,0.34)] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Contact & devis</span>
          <span className="sm:hidden">Contact</span>
        </button>
      </div>
    </header>
  );
}

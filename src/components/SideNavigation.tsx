import { ChevronUp, X } from 'lucide-react';
import type { TourRoom } from '../data/tourData';

interface SideNavigationProps {
  allRooms: TourRoom[];
  activeRoom: TourRoom;
  globalProgress: number;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: (open: boolean) => void;
  onSelectRoomOrder: (order: number) => void;
  onOpenContact: () => void;
}

export function SideNavigation({
  allRooms,
  activeRoom,
  globalProgress,
  mobileMenuOpen,
  onToggleMobileMenu,
  onSelectRoomOrder,
  onOpenContact,
}: SideNavigationProps) {
  const clampedProgress = Math.max(0, Math.min(1, globalProgress));

  return (
    <>
      {/* Desktop Lateral Menu (all 9 rooms active + violet gradient progress bar) */}
      <aside
        aria-label="Parcours des 9 lieux du studio"
        className="fixed right-5 xl:right-7 top-1/2 -translate-y-1/2 z-30 hidden lg:flex items-stretch gap-3.5"
      >
        <nav className="flex flex-col justify-between py-0.5">
          {allRooms.map((room) => {
            const isActive = room.id === activeRoom.id;
            const orderLabel = String(room.order).padStart(2, '0');

            return (
              <button
                key={room.id}
                type="button"
                onClick={() => onSelectRoomOrder(room.order)}
                aria-current={isActive ? 'step' : undefined}
                title={`${orderLabel}. ${room.name} (touche ${room.order})`}
                className={`group flex items-center justify-end gap-2.5 py-1.5 text-right transition-colors duration-150 cursor-pointer ${
                  isActive ? 'text-white' : 'text-[#B2B2BC] hover:text-white'
                }`}
              >
                <span
                  className={`text-xs tracking-[0.01em] whitespace-nowrap transition-opacity duration-150 ${
                    isActive ? 'font-semibold text-white' : 'font-normal'
                  }`}
                >
                  {room.shortName}
                </span>

                <span
                  className={`font-mono text-[11px] tabular-nums whitespace-nowrap ${
                    isActive
                      ? 'text-[#20B2CF] font-medium'
                      : 'text-[#808080] group-hover:text-white/80'
                  }`}
                >
                  {orderLabel}
                </span>

                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full transition-transform duration-150 shrink-0 ${
                    isActive
                      ? 'bg-[#008DAB] scale-125 ring-2 ring-[#008DAB]/40'
                      : 'bg-white/40 group-hover:bg-white'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Continuous Vertical Violet-Gradient Progress Bar */}
        <div
          aria-hidden="true"
          className="relative w-[3px] rounded-full bg-white/12 overflow-hidden my-1"
        >
          <div
            className="absolute top-0 left-0 right-0 h-full atalaya-violet-gradient-vertical origin-top transition-transform duration-150 ease-out"
            style={{ transform: `scaleY(${Math.max(0.04, clampedProgress)})` }}
          />
        </div>
      </aside>

      {/* Mobile Compact Bottom Progress Rail (strictly <= 44px height) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 lg:hidden">
        <div className="h-[2px] w-full bg-white/15">
          <div
            className="h-full atalaya-violet-gradient origin-left transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${Math.max(0.04, clampedProgress)})` }}
          />
        </div>

        <div className="flex h-11 items-center justify-between px-4 bg-[#101014]/92 border-t border-white/10">
          <div className="flex items-center gap-2 text-xs min-w-0">
            <span className="font-mono tabular-nums text-[#20B2CF] font-medium shrink-0">
              {String(activeRoom.order).padStart(2, '0')} / 09
            </span>
            <span aria-hidden="true" className="text-[#808080]">
              ·
            </span>
            <span className="text-white font-medium truncate">{activeRoom.name}</span>
          </div>

          <button
            type="button"
            onClick={() => onToggleMobileMenu(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-tour-drawer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white/90 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Parcours</span>
            <ChevronUp
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                mobileMenuOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Mobile Full 9-Room Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-tour-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Liste des 9 lieux de la visite"
          className="fixed inset-0 z-40 lg:hidden flex flex-col justify-end bg-black/70"
          onClick={() => onToggleMobileMenu(false)}
        >
          <div
            className="atalaya-glass-panel rounded-t-xl px-5 pt-4 pb-6 max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-white/10">
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <span>Parcours du studio</span>
                <span aria-hidden="true" className="text-[#808080]">
                  ·
                </span>
                <span className="text-xs text-[#808080]">9 lieux</span>
              </div>
              <button
                type="button"
                onClick={() => onToggleMobileMenu(false)}
                aria-label="Fermer le menu du parcours"
                className="p-2 text-[#A0A0AA] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="divide-y divide-white/8">
              {allRooms.map((room) => {
                const isActive = room.id === activeRoom.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => {
                      onSelectRoomOrder(room.order);
                      onToggleMobileMenu(false);
                    }}
                    className="w-full min-h-[44px] flex items-center justify-between py-2.5 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isActive ? 'text-[#20B2CF] font-semibold' : 'text-[#808080]'
                        }`}
                      >
                        {String(room.order).padStart(2, '0')}
                      </span>
                      <span
                        className={`text-sm ${
                          isActive ? 'text-white font-semibold' : 'text-white/90'
                        }`}
                      >
                        {room.name}
                      </span>
                    </div>

                    {isActive && (
                      <span className="text-xs text-[#20B2CF]">En cours</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  onToggleMobileMenu(false);
                  onOpenContact();
                }}
                className="w-full atalaya-violet-gradient rounded-md py-2.5 text-sm font-medium text-white cursor-pointer"
              >
                Contact & demande de devis
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

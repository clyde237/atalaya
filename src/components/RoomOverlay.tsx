import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpRight, Expand, Mail, Plus } from 'lucide-react';
import {
  GALLERY_FRAME_HOTSPOTS,
  GALLERY_WORKS,
  type EquipmentHotspot,
  type TourRoom,
} from '../data/tourData';
import type { SceneMotionFrame } from '../engine/ThreeScene';
import { AtalayaLogo } from './AtalayaLogo';

/** Zero-based section indices of the three service rooms, in tour order. */
const SERVICE_LINKS = [
  { label: 'Studio photo', index: 4 },
  { label: 'Régie live', index: 5 },
  { label: 'Montage', index: 6 },
] as const;

interface RoomOverlayProps {
  room: TourRoom;
  activeRoomIndex: number;
  totalRooms: number;
  roomLocalProgress: number;
  isTransitioning: boolean;
  selectedHotspotId: string | null;
  reducedMotion: boolean;
  customLogoUrl?: string;
  motionFrameRef: React.MutableRefObject<SceneMotionFrame>;
  onSelectHotspot: (hotspot: EquipmentHotspot) => void;
  onNavigateIndex: (index: number) => void;
  onOpenContact: () => void;
  onOpenGallery: (index: number) => void;
}

/**
 * Converts normalized 16:9 image coordinates (x: 0..1 left-to-right, y: 0..1 top-to-bottom)
 * into viewport screen coordinates matching the WebGL coverUv projection.
 */
function imageCoordsToViewport(
  imgX: number,
  imgY: number,
  viewWidth: number,
  viewHeight: number,
  imageAspect = 16 / 9,
): { xPct: number; yPct: number; visible: boolean } {
  const viewAspect = Math.max(0.01, viewWidth / Math.max(1, viewHeight));
  let vx = imgX;
  let vy = imgY;

  if (viewAspect > imageAspect) {
    const scale = viewAspect / imageAspect;
    vy = (imgY - 0.5) * scale + 0.5;
  } else {
    const scale = imageAspect / viewAspect;
    vx = (imgX - 0.5) * scale + 0.5;
  }

  const visible = vx >= 0.06 && vx <= 0.94 && vy >= 0.12 && vy <= 0.88;
  return {
    xPct: Math.max(8, Math.min(92, vx * 100)),
    yPct: Math.max(14, Math.min(84, vy * 100)),
    visible,
  };
}

/**
 * Converts a normalized (0..1) image rectangle into viewport percentages,
 * mirroring the same coverUv projection as `imageCoordsToViewport`.
 * Used for clickable surfaces that must match a physical object (e.g. a frame).
 */
function imageRectToViewport(
  imgX: number,
  imgY: number,
  imgW: number,
  imgH: number,
  viewWidth: number,
  viewHeight: number,
  imageAspect = 16 / 9,
): { leftPct: number; topPct: number; widthPct: number; heightPct: number; visible: boolean } {
  const viewAspect = Math.max(0.01, viewWidth / Math.max(1, viewHeight));
  let x = imgX;
  let y = imgY;
  let w = imgW;
  let h = imgH;

  if (viewAspect > imageAspect) {
    const scale = viewAspect / imageAspect;
    y = (imgY - 0.5) * scale + 0.5;
    h = imgH * scale;
  } else {
    const scale = imageAspect / viewAspect;
    x = (imgX - 0.5) * scale + 0.5;
    w = imgW * scale;
  }

  return {
    leftPct: x * 100,
    topPct: y * 100,
    widthPct: w * 100,
    heightPct: h * 100,
    visible: x > -0.05 && x < 1.05 && y > 0.02 && y < 0.98,
  };
}

export function RoomOverlay({
  room,
  activeRoomIndex,
  totalRooms,
  roomLocalProgress,
  isTransitioning,
  selectedHotspotId,
  reducedMotion,
  customLogoUrl,
  motionFrameRef,
  onSelectHotspot,
  onNavigateIndex,
  onOpenContact,
  onOpenGallery,
}: RoomOverlayProps) {
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null);
  const hotspotNodeRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const frameNodeRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Synchronize hotspot markers subtly with 2.5D parallax & forward push-in (compositor-only)
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;

    const updateHotspots = () => {
      const m = motionFrameRef.current;
      const isGallery = room.id === 'galerie';

      const applyMotion = (
        el: HTMLElement,
        x: number,
        y: number,
        depth: number,
      ) => {
        const depthFactor = depth - 0.38;
        const shiftX = m.pointerX * depthFactor * m.parallaxStrength * viewport.w * 0.85;
        const shiftY = -m.pointerY * depthFactor * m.parallaxStrength * viewport.h * 0.85;

        const vpCanvasY = 1 - m.vanishingY;
        const radialX = (x - m.vanishingX) * m.zoom * viewport.w * 0.42;
        const radialY = (y - vpCanvasY) * m.zoom * viewport.h * 0.42;

        el.style.transform = `translate3d(calc(-50% + ${(shiftX + radialX).toFixed(1)}px), calc(-50% + ${(shiftY + radialY).toFixed(1)}px), 0)`;
      };

      for (const spot of room.hotspots) {
        const el = hotspotNodeRefs.current.get(spot.id);
        if (el) applyMotion(el, spot.x, spot.y, spot.depth);
      }

      if (isGallery) {
        for (const frame of GALLERY_FRAME_HOTSPOTS) {
          const el = frameNodeRefs.current.get(frame.id);
          if (el) applyMotion(el, frame.x, frame.y, 0.6);
        }
      }

      rafId = requestAnimationFrame(updateHotspots);
    };

    rafId = requestAnimationFrame(updateHotspots);
    return () => cancelAnimationFrame(rafId);
  }, [motionFrameRef, reducedMotion, room.hotspots, room.id, viewport.h, viewport.w]);

  const isExteriorHero = room.id === 'exterieur';
  const isHallWelcome = room.id === 'hall';
  const isServicesIntro = room.id === 'projets';
  const isGalleryRoom = room.id === 'galerie';
  const isShowroomFinal = Boolean(room.hasContactCta);
  const panelOpacity = isTransitioning ? 0.16 : 1;
  const detailReveal = reducedMotion ? 1 : Math.min(1, 0.72 + roomLocalProgress * 0.45);
  const orderFormatted = String(room.order).padStart(2, '0');
  const totalFormatted = String(totalRooms).padStart(2, '0');

  return (
    <div className="fixed inset-0 z-20 pointer-events-none">
      {/* Interactive Equipment Hotspots Layer */}
      <div
        aria-label={`Points d'intérêt interactifs — ${room.name}`}
        className={`absolute inset-0 transition-opacity duration-300 ${
          isTransitioning ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {room.hotspots.map((spot) => {
          const coords = imageCoordsToViewport(spot.x, spot.y, viewport.w, viewport.h);
          if (!coords.visible) return null;

          const isSelected = selectedHotspotId === spot.id;
          const isHovered = hoveredHotspotId === spot.id;
          const showLabel = isSelected || isHovered;

          return (
            <button
              key={spot.id}
              ref={(node) => {
                if (node) hotspotNodeRefs.current.set(spot.id, node);
                else hotspotNodeRefs.current.delete(spot.id);
              }}
              type="button"
              onClick={() => onSelectHotspot(spot)}
              onMouseEnter={() => setHoveredHotspotId(spot.id)}
              onMouseLeave={() => setHoveredHotspotId(null)}
              onFocus={() => setHoveredHotspotId(spot.id)}
              onBlur={() => setHoveredHotspotId(null)}
              aria-label={`Inspecter : ${spot.label}`}
              aria-pressed={isSelected}
              style={{
                left: `${coords.xPct}%`,
                top: `${coords.yPct}%`,
                transform: 'translate3d(-50%, -50%, 0)',
              }}
              className="group pointer-events-auto absolute flex h-11 w-11 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none"
            >
              <span
                aria-hidden="true"
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition-transform duration-200 ${
                  isSelected
                    ? 'scale-110 border-[#20B2CF] bg-[#008DAB]/28 shadow-[0_0_24px_rgba(0,141,171,0.5)]'
                    : 'border-white/55 bg-[#101014]/75 group-hover:scale-110 group-hover:border-[#20B2CF] group-focus-visible:border-[#20B2CF]'
                }`}
              >
                <Plus
                  className={`h-3.5 w-3.5 transition-colors duration-150 ${
                    isSelected
                      ? 'text-white'
                      : 'text-[#20B2CF] group-hover:text-white'
                  }`}
                />
              </span>

              <span
                className={`pointer-events-none absolute left-1/2 bottom-full mb-2 -translate-x-1/2 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium text-white atalaya-glass-panel transition-opacity duration-150 ${
                  showLabel ? 'opacity-100' : 'opacity-0'
                }`}
              >
                {spot.label}
              </span>
            </button>
          );
        })}

        {/* Interactive gallery frames: click a painting to enlarge it */}
        {isGalleryRoom &&
          GALLERY_FRAME_HOTSPOTS.map((frame) => {
            const rect = imageRectToViewport(
              frame.x,
              frame.y,
              frame.w,
              frame.h,
              viewport.w,
              viewport.h,
            );
            if (!rect.visible) return null;
            const work = GALLERY_WORKS[frame.workIndex];
            if (!work) return null;

            return (
              <button
                key={frame.id}
                ref={(node) => {
                  if (node) frameNodeRefs.current.set(frame.id, node);
                  else frameNodeRefs.current.delete(frame.id);
                }}
                type="button"
                onClick={() => onOpenGallery(frame.workIndex)}
                aria-label={`Agrandir : ${work.title}`}
                title={`Agrandir : ${work.title}`}
                style={{
                  left: `${rect.leftPct}%`,
                  top: `${rect.topPct}%`,
                  width: `${rect.widthPct}%`,
                  height: `${rect.heightPct}%`,
                  transform: 'translate3d(-50%, -50%, 0)',
                }}
                className="group pointer-events-auto absolute cursor-pointer rounded-[3px] border border-white/35 transition-[border-color,background-color,box-shadow] duration-150 hover:border-[#20B2CF] hover:bg-[#20B2CF]/10 hover:shadow-[0_0_28px_rgba(32,178,207,0.45)] focus-visible:border-[#20B2CF] focus-visible:outline-none focus-visible:shadow-[0_0_28px_rgba(32,178,207,0.45)]"
              >
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="flex h-8 w-8 scale-90 items-center justify-center rounded-full border border-white/60 bg-[#101014]/80 opacity-0 shadow-lg transition-all duration-150 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
                    <Expand className="h-3.5 w-3.5 text-[#20B2CF]" aria-hidden="true" />
                  </span>
                </span>

                <span className="pointer-events-none absolute left-1/2 bottom-full mb-2 -translate-x-1/2 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium text-white atalaya-glass-panel opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {work.title}
                </span>
              </button>
            );
          })}
      </div>

      {/* Architectural Dark-Glass Editorial Panel */}
      <div
        className={`absolute inset-x-0 px-4 sm:px-8 lg:pr-44 transition-opacity duration-300 ${
          isGalleryRoom ? 'top-16 lg:top-20' : 'bottom-14 lg:bottom-8'
        }`}
        style={{ opacity: panelOpacity }}
      >
        <div
          className={`pointer-events-auto atalaya-glass-panel rounded-xl ${
            isGalleryRoom
              ? 'max-w-sm p-4 sm:p-5 ml-auto'
              : isExteriorHero || isShowroomFinal
                ? 'max-w-xl p-5 sm:p-6'
                : 'max-w-md p-5 sm:max-w-lg sm:p-6'
          }`}
        >
          {/* Unboxed Editorial Metadata Row (Zero Pills) */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9E9EA8]">
            <span className="font-mono tabular-nums text-[#20B2CF] font-medium">
              {orderFormatted} / {totalFormatted}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-white/90 font-medium">{room.name}</span>
          </div>

          {isExteriorHero && (
            <div className="mt-3.5">
              <AtalayaLogo customLogoUrl={customLogoUrl} size="lg" />
            </div>
          )}

          <h1
            className={`mt-2.5 font-semibold leading-snug tracking-[-0.02em] text-white text-balance ${
              isGalleryRoom ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'
            }`}
          >
            {room.headline}
          </h1>

          {!isGalleryRoom && (
            <p
              className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#D4D4DC] transition-opacity duration-300"
              style={{ opacity: detailReveal }}
            >
              {room.description}
            </p>
          )}

          {room.highlights.length > 0 && !isGalleryRoom && (
            <ul
              className="mt-3.5 pt-3.5 border-t border-white/10 space-y-1.5 text-xs sm:text-[13px] text-[#A8A8B4] transition-opacity duration-300"
              style={{ opacity: detailReveal }}
            >
              {room.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-1 rounded-full bg-[#008DAB] shrink-0"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          {isServicesIntro && (
            <div className="mt-4 pt-3.5 border-t border-white/10">
              <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-[#9E9EA8]">
                Nos services
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {SERVICE_LINKS.map((service) => (
                  <button
                    key={service.label}
                    type="button"
                    onClick={() => onNavigateIndex(service.index)}
                    className="group flex items-center justify-between gap-2 rounded-md border border-white/12 bg-white/[0.04] px-3 py-2 text-left text-xs font-medium text-white transition-colors duration-150 hover:border-[#008DAB]/60 hover:bg-white/[0.08] cursor-pointer"
                  >
                    <span>{service.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-[#20B2CF] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action & Directional Navigation Row */}
          <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            {isExteriorHero ? (
              <button
                type="button"
                onClick={() => onNavigateIndex(1)}
                className="atalaya-violet-gradient inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-[0_8px_24px_rgba(92,35,252,0.3)] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Entrer dans le studio</span>
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : isHallWelcome ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateIndex(activeRoomIndex + 1)}
                  className="atalaya-violet-gradient inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-[0_8px_24px_rgba(92,35,252,0.34)] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Découvrir le studio</span>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onOpenContact}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Contact & devis</span>
                </button>
              </div>
            ) : isGalleryRoom ? (
              <button
                type="button"
                onClick={() => onOpenGallery(0)}
                className="atalaya-violet-gradient inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-[0_8px_24px_rgba(92,35,252,0.34)] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ouvrir la galerie</span>
              </button>
            ) : isShowroomFinal ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="atalaya-violet-gradient inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-[0_8px_24px_rgba(92,35,252,0.34)] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Contact & demande de devis</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateIndex(0)}
                  aria-label="Revenir à l'extérieur"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Retour extérieur</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateIndex(activeRoomIndex - 1)}
                  disabled={activeRoomIndex <= 0}
                  aria-label="Lieu précédent"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Précédent</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateIndex(activeRoomIndex + 1)}
                  aria-label="Lieu suivant"
                  className="atalaya-violet-gradient inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium text-white transition-transform duration-150 hover:scale-[1.02] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Lieu suivant</span>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="text-[11px] sm:text-xs text-[#8E8E98] flex items-center gap-2">
              <span>
                {isExteriorHero
                  ? 'Défiler pour avancer'
                  : isGalleryRoom
                    ? 'Cliquez sur un tableau pour l\'agrandir'
                    : `${room.hotspots.length} points cliquables`}
              </span>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span className="hidden sm:inline font-mono text-[11px] text-[#A0A0AA]">
                {isGalleryRoom ? `${GALLERY_WORKS.length} œuvres` : '↑ ↓ · Espace · 1–9'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

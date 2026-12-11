import { useCallback, useEffect, useRef, useState } from 'react';
import {
  TOUR_ROOMS,
  GALLERY_WORKS,
  type EquipmentHotspot,
} from './data/tourData';
import { ThreeScene, type SceneMotionFrame } from './engine/ThreeScene';
import { useTourNavigation } from './hooks/useTourNavigation';
import { TopBar } from './components/TopBar';
import { SideNavigation } from './components/SideNavigation';
import { RoomOverlay } from './components/RoomOverlay';
import { EquipmentSheet } from './components/EquipmentSheet';
import { VideoModal } from './components/VideoModal';
import { ContactModal } from './components/ContactModal';
import { LoadingScreen } from './components/LoadingScreen';
import { GalleryLightbox } from './components/GalleryLightbox';
import {
  clearPersistedMedia,
  loadPersistedMedia,
  matchStudioFilename,
  saveMediaRecords,
  type MediaAssetKey,
  type StoredMediaRecord,
} from './utils/mediaStore';

export default function App() {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadProgress, setLoadProgress] = useState<number>(0.15);
  const [selectedHotspot, setSelectedHotspot] = useState<EquipmentHotspot | null>(null);
  const [isVideoOpen, setIsVideoOpen] = useState<boolean>(false);
  const [isContactOpen, setIsContactOpen] = useState<boolean>(false);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  // Persisted local studio files (loaded from IndexedDB or selected by user)
  const [customMediaMap, setCustomMediaMap] = useState<Record<string, string>>({});
  const [customLogoUrl, setCustomLogoUrl] = useState<string | undefined>(undefined);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | undefined>(undefined);
  const [loadedFilenames, setLoadedFilenames] = useState<Partial<Record<MediaAssetKey, string>>>({});

  const objectUrlsRef = useRef<string[]>([]);
  const noticeTimerRef = useRef<number | null>(null);

  const motionFrameRef = useRef<SceneMotionFrame>({
    pointerX: 0,
    pointerY: 0,
    zoom: 0,
    vanishingX: 0.5,
    vanishingY: 0.5,
    parallaxStrength: 0.028,
  });

  // Listen to OS reduced-motion preference dynamically
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Hydrate previously uploaded local studio files from IndexedDB automatically
  useEffect(() => {
    let active = true;
    loadPersistedMedia().then((hydrated) => {
      if (!active) {
        hydrated.objectUrls.forEach((u) => URL.revokeObjectURL(u));
        return;
      }
      objectUrlsRef.current.push(...hydrated.objectUrls);
      if (hydrated.logoUrl) setCustomLogoUrl(hydrated.logoUrl);
      if (hydrated.videoUrl) setCustomVideoUrl(hydrated.videoUrl);
      if (Object.keys(hydrated.roomUrls).length > 0) {
        setCustomMediaMap((prev) => ({ ...prev, ...hydrated.roomUrls }));
      }
      if (Object.keys(hydrated.loadedFilenames).length > 0) {
        setLoadedFilenames(hydrated.loadedFilenames);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Safety timeout so loading overlay always reveals cleanly even on slow networks
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, []);

  // Clean up created blob URLs on unmount
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const showNotice = useCallback((message: string) => {
    setNoticeMessage(message);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNoticeMessage(null);
    }, 3600);
  }, []);

  const handleInitialReady = useCallback(() => {
    setLoadProgress((prev) => Math.max(prev, 1));
    window.setTimeout(() => {
      setIsLoading(false);
    }, 220);
  }, []);

  const handleEscapeOverlay = useCallback(() => {
    if (galleryIndex !== null) {
      setGalleryIndex(null);
      return;
    }
    if (isContactOpen) {
      setIsContactOpen(false);
      return;
    }
    if (isVideoOpen) {
      setIsVideoOpen(false);
      return;
    }
    if (selectedHotspot) {
      setSelectedHotspot(null);
      return;
    }
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }, [galleryIndex, isContactOpen, isVideoOpen, mobileMenuOpen, selectedHotspot]);

  const isOverlayOpen =
    Boolean(selectedHotspot) ||
    isVideoOpen ||
    isContactOpen ||
    mobileMenuOpen ||
    galleryIndex !== null;

  const {
    scrollStateRef,
    activeRoomIndex,
    activeRoom,
    globalProgress,
    roomLocalProgress,
    isTransitioning,
    navigateToActiveIndex,
    navigateToRoomOrder,
  } = useTourNavigation({
    rooms: TOUR_ROOMS,
    reducedMotion,
    isOverlayOpen,
    onEscapeOverlay: handleEscapeOverlay,
  });

  // Close open equipment sheet automatically when moving into a different room
  useEffect(() => {
    setSelectedHotspot(null);
  }, [activeRoom.id]);

  // Load and persist any of the 11 studio files (logo, video, and all 9 room visuals)
  const handleLoadLocalFiles = useCallback(
    async (files: FileList) => {
      const nextMedia: Record<string, string> = {};
      const nextNames: Partial<Record<MediaAssetKey, string>> = {};
      const recordsToPersist: StoredMediaRecord[] = [];
      let matchedCount = 0;

      Array.from(files).forEach((file) => {
        const key = matchStudioFilename(file.name);
        if (!key) return;

        const url = URL.createObjectURL(file);
        objectUrlsRef.current.push(url);
        nextNames[key] = file.name;
        recordsToPersist.push({
          key,
          filename: file.name,
          blob: file,
          updatedAt: Date.now(),
        });

        if (key === 'logo') {
          setCustomLogoUrl(url);
        } else if (key === 'video') {
          setCustomVideoUrl(url);
        } else {
          nextMedia[key] = url;
        }
        matchedCount += 1;
      });

      if (Object.keys(nextMedia).length > 0) {
        setCustomMediaMap((prev) => ({ ...prev, ...nextMedia }));
      }
      if (Object.keys(nextNames).length > 0) {
        setLoadedFilenames((prev) => ({ ...prev, ...nextNames }));
      }

      if (recordsToPersist.length > 0) {
        await saveMediaRecords(recordsToPersist);
      }

      if (matchedCount > 0) {
        showNotice(
          `${matchedCount} fichier${matchedCount > 1 ? 's' : ''} studio chargé${matchedCount > 1 ? 's' : ''} et mémorisé${matchedCount > 1 ? 's' : ''}.`,
        );
      } else {
        showNotice(
          'Aucun nom reconnu (attendus : ATALAYA_LOGO, atalaya_visite_1080p.mp4, exterieur, hall, bureau, projets, studio_photo, regie, salle_montage, salle_galerie, showroom).',
        );
      }
    },
    [showNotice],
  );

  const handleResetLocalFiles = useCallback(async () => {
    await clearPersistedMedia();
    setCustomMediaMap({});
    setCustomLogoUrl(undefined);
    setCustomVideoUrl(undefined);
    setLoadedFilenames({});
    showNotice('Fichiers locaux réinitialisés.');
  }, [showNotice]);

  return (
    <div className="relative min-h-screen bg-black text-white">
      {/* Skip link for keyboard & screen reader accessibility */}
      <a
        href="#contenu-visite"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#101014] focus:px-4 focus:py-2 focus:text-sm focus:text-white focus:border focus:border-[#008DAB]"
      >
        Aller au contenu de la visite
      </a>

      {/* Loading screen with brand logo */}
      <LoadingScreen
        visible={isLoading}
        progress={loadProgress}
        customLogoUrl={customLogoUrl}
      />

      {/* Full-viewport 2.5D Three.js Depth Shader Canvas with on-demand loading & static fallback */}
      <ThreeScene
        rooms={TOUR_ROOMS}
        activeRoomIndex={activeRoomIndex}
        customMediaMap={customMediaMap}
        scrollStateRef={scrollStateRef}
        motionFrameRef={motionFrameRef}
        reducedMotion={reducedMotion}
        onInitialReady={handleInitialReady}
        onLoadProgress={setLoadProgress}
      />

      {/* Top Navigation Bar */}
      <TopBar
        activeRoomId={activeRoom.id}
        customLogoUrl={customLogoUrl}
        onSelectRoomOrder={navigateToRoomOrder}
        onOpenContact={() => setIsContactOpen(true)}
      />

      {/* Synchronized Lateral Menu (all 9 rooms + violet gradient progress bar) */}
      <SideNavigation
        allRooms={TOUR_ROOMS}
        activeRoom={activeRoom}
        globalProgress={globalProgress}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={setMobileMenuOpen}
        onSelectRoomOrder={navigateToRoomOrder}
        onOpenContact={() => setIsContactOpen(true)}
      />

      {/* Semantic Scroll Runway (9 full-screen interactive sections in exact studio order) */}
      <main id="contenu-visite" className="relative z-10 pointer-events-none">
        {TOUR_ROOMS.map((room) => (
          <section
            key={room.id}
            id={room.id}
            aria-label={`${String(room.order).padStart(2, '0')} — ${room.name}`}
            className="h-[155vh] w-full"
          />
        ))}
      </main>

      {/* Active Room Dark-Glass Panel & Parallax Equipment Hotspots */}
      <RoomOverlay
        room={activeRoom}
        activeRoomIndex={activeRoomIndex}
        totalRooms={TOUR_ROOMS.length}
        roomLocalProgress={roomLocalProgress}
        isTransitioning={isTransitioning}
        selectedHotspotId={selectedHotspot?.id ?? null}
        reducedMotion={reducedMotion}
        customLogoUrl={customLogoUrl}
        motionFrameRef={motionFrameRef}
        onSelectHotspot={setSelectedHotspot}
        onNavigateIndex={navigateToActiveIndex}
        onOpenContact={() => setIsContactOpen(true)}
        onOpenGallery={setGalleryIndex}
      />

      {/* Equipment Detail Sheet */}
      <EquipmentSheet
        hotspot={selectedHotspot}
        roomName={activeRoom.name}
        onClose={() => setSelectedHotspot(null)}
      />

      {/* Full Tour Video Modal + 11-Asset Persistent Local Loader */}
      <VideoModal
        open={isVideoOpen}
        customVideoUrl={customVideoUrl}
        allRooms={TOUR_ROOMS}
        loadedFilenames={loadedFilenames}
        onLoadLocalFiles={handleLoadLocalFiles}
        onResetLocalFiles={handleResetLocalFiles}
        onClose={() => setIsVideoOpen(false)}
      />

      {/* Showroom Contact & Demande de devis Modal */}
      <ContactModal
        open={isContactOpen}
        onClose={() => setIsContactOpen(false)}
      />

      {/* Interactive Gallery Lightbox */}
      <GalleryLightbox
        works={GALLERY_WORKS}
        index={galleryIndex}
        onClose={() => setGalleryIndex(null)}
        onNavigate={setGalleryIndex}
      />

      {/* Non-intrusive Status Notice Toast */}
      {noticeMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 max-w-md px-4 py-2.5 rounded-lg atalaya-glass-panel text-xs sm:text-sm text-white text-center"
        >
          {noticeMessage}
        </div>
      )}
    </div>
  );
}

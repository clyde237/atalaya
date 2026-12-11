import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { TourRoom } from '../data/tourData';
import type { SceneScrollState } from '../engine/ThreeScene';

gsap.registerPlugin(ScrollTrigger);

/** Fraction of each room's scroll runway dedicated to in-room push-in before doorway transition begins */
const TRANSITION_START = 0.66;
/** Tail push-in runway inside the final room */
const FINAL_ROOM_TAIL = 0.64;

interface UseTourNavigationOptions {
  rooms: TourRoom[];
  reducedMotion: boolean;
  isOverlayOpen: boolean;
  onEscapeOverlay: () => void;
}

export interface TourNavigationResult {
  scrollStateRef: React.MutableRefObject<SceneScrollState>;
  activeRoomIndex: number;
  activeRoom: TourRoom;
  globalProgress: number;
  roomLocalProgress: number;
  isTransitioning: boolean;
  navigateToActiveIndex: (index: number) => void;
  navigateToRoomOrder: (order: number) => void;
}

function isInteractiveFormElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'option') {
    return true;
  }
  if (target.isContentEditable) return true;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

export function useTourNavigation({
  rooms: activeRooms,
  reducedMotion,
  isOverlayOpen,
  onEscapeOverlay,
}: UseTourNavigationOptions): TourNavigationResult {
  const lenisRef = useRef<Lenis | null>(null);
  const snapTimeoutRef = useRef<number | null>(null);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const isPointerDownRef = useRef<boolean>(false);

  const [activeRoomIndex, setActiveRoomIndex] = useState<number>(0);
  const [globalProgress, setGlobalProgress] = useState<number>(0);
  const [roomLocalProgress, setRoomLocalProgress] = useState<number>(0);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);

  const scrollStateRef = useRef<SceneScrollState>({
    sectionFloat: 0,
    roomIndexA: 0,
    roomIndexB: 0,
    roomProgressA: 0,
    transition: 0,
    activeIndex: 0,
    globalProgress: 0,
  });

  const maxTimeline = Math.max(0.01, activeRooms.length - 1 + FINAL_ROOM_TAIL);

  const getMaxScroll = useCallback(() => {
    return Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }, []);

  const timelineToScrollY = useCallback(
    (timelineValue: number) => {
      const clamped = Math.max(0, Math.min(maxTimeline, timelineValue));
      return (clamped / maxTimeline) * getMaxScroll();
    },
    [maxTimeline, getMaxScroll],
  );

  const updateFromProgress = useCallback(
    (progress01: number) => {
      const clampedProgress = Math.max(0, Math.min(1, progress01));
      const sectionFloat = clampedProgress * maxTimeline;
      const lastIdx = activeRooms.length - 1;

      const baseIndex = Math.min(lastIdx, Math.floor(sectionFloat));
      const frac = sectionFloat - baseIndex;

      let roomIndexA = baseIndex;
      let roomIndexB = baseIndex;
      let roomProgressA = 0;
      let transition = 0;

      if (baseIndex < lastIdx) {
        if (frac <= TRANSITION_START) {
          roomProgressA = frac / TRANSITION_START;
          transition = 0;
          roomIndexB = baseIndex + 1;
        } else {
          roomProgressA = 1;
          transition = (frac - TRANSITION_START) / (1 - TRANSITION_START);
          roomIndexB = baseIndex + 1;
        }
      } else {
        roomIndexA = lastIdx;
        roomIndexB = lastIdx;
        roomProgressA = Math.min(1, frac / FINAL_ROOM_TAIL);
        transition = 0;
      }

      const dominantIndex =
        transition >= 0.5 && roomIndexB !== roomIndexA ? roomIndexB : roomIndexA;

      scrollStateRef.current.sectionFloat = sectionFloat;
      scrollStateRef.current.roomIndexA = roomIndexA;
      scrollStateRef.current.roomIndexB = roomIndexB;
      scrollStateRef.current.roomProgressA = roomProgressA;
      scrollStateRef.current.transition = transition;
      scrollStateRef.current.activeIndex = dominantIndex;
      scrollStateRef.current.globalProgress = clampedProgress;

      window.dispatchEvent(new Event('atalaya:scroll-update'));

      setGlobalProgress((prev) =>
        Math.abs(prev - clampedProgress) > 0.002 ? clampedProgress : prev,
      );
      setRoomLocalProgress((prev) =>
        Math.abs(prev - roomProgressA) > 0.008 ? roomProgressA : prev,
      );
      setIsTransitioning((prev) => {
        const next = transition > 0.08 && transition < 0.92;
        return prev !== next ? next : prev;
      });
      setActiveRoomIndex((prev) => {
        if (prev !== dominantIndex) {
          const targetRoom = activeRooms[dominantIndex];
          if (targetRoom && window.location.hash !== targetRoom.hash) {
            window.history.replaceState(null, '', targetRoom.hash);
          }
          return dominantIndex;
        }
        return prev;
      });
    },
    [activeRooms, maxTimeline],
  );

  const scrollToTimeline = useCallback(
    (timelineValue: number, immediate = false) => {
      const targetY = timelineToScrollY(timelineValue);
      if (snapTimeoutRef.current !== null) {
        window.clearTimeout(snapTimeoutRef.current);
        snapTimeoutRef.current = null;
      }

      isProgrammaticScrollRef.current = true;
      const lenis = lenisRef.current;

      if (lenis && !reducedMotion && !immediate) {
        lenis.scrollTo(targetY, {
          duration: 1.05,
          easing: (t: number) => 1 - Math.pow(1 - t, 3),
          onComplete: () => {
            isProgrammaticScrollRef.current = false;
          },
        });
        window.setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 1150);
      } else {
        window.scrollTo({
          top: targetY,
          behavior: immediate || reducedMotion ? 'auto' : 'smooth',
        });
        window.setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 350);
      }
    },
    [timelineToScrollY, reducedMotion],
  );

  const navigateToActiveIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(activeRooms.length - 1, index));
      const room = activeRooms[clamped];
      if (room && window.location.hash !== room.hash) {
        window.history.replaceState(null, '', room.hash);
      }
      scrollToTimeline(clamped, false);
    },
    [activeRooms, scrollToTimeline],
  );

  const navigateToRoomOrder = useCallback(
    (order: number) => {
      const idx = activeRooms.findIndex((r) => r.order === order);
      if (idx >= 0) {
        navigateToActiveIndex(idx);
      }
    },
    [activeRooms, navigateToActiveIndex],
  );

  // Schedule gentle magnetic settle when scrolling pauses (never blocks active scroll)
  const scheduleGentleSnap = useCallback(() => {
    if (reducedMotion || isOverlayOpen || isProgrammaticScrollRef.current || isPointerDownRef.current) {
      return;
    }
    if (snapTimeoutRef.current !== null) {
      window.clearTimeout(snapTimeoutRef.current);
    }

    snapTimeoutRef.current = window.setTimeout(() => {
      if (isProgrammaticScrollRef.current || isPointerDownRef.current) return;

      const s = scrollStateRef.current;
      const lastIdx = activeRooms.length - 1;
      const baseIndex = Math.min(lastIdx, Math.floor(s.sectionFloat));
      const frac = s.sectionFloat - baseIndex;

      // 1. If paused mid-doorway transition, gently settle out of the violet veil
      if (baseIndex < lastIdx && frac > TRANSITION_START + 0.02) {
        const midpoint = TRANSITION_START + (1 - TRANSITION_START) * 0.45;
        if (frac >= midpoint) {
          scrollToTimeline(baseIndex + 1, false);
        } else {
          scrollToTimeline(baseIndex + TRANSITION_START - 0.06, false);
        }
        return;
      }

      // 2. Gentle magnetic alignment near each room's crisp entrance framing
      if (frac > 0.012 && frac < 0.14) {
        scrollToTimeline(baseIndex, false);
      }
    }, 280);
  }, [activeRooms.length, isOverlayOpen, reducedMotion, scrollToTimeline]);

  // Lock/unlock Lenis when an overlay modal or sheet is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isOverlayOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isOverlayOpen]);

  // Initialize Lenis smooth scrolling + GSAP ScrollTrigger sync
  useEffect(() => {
    const lenis = new Lenis({
      duration: reducedMotion ? 0.01 : 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !reducedMotion,
      touchMultiplier: 1.35,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', () => {
      ScrollTrigger.update();
      const maxScroll = getMaxScroll();
      updateFromProgress(window.scrollY / maxScroll);
      scheduleGentleSnap();
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        updateFromProgress(self.progress);
      },
    });

    const onPointerDown = () => {
      isPointerDownRef.current = true;
    };
    const onPointerUp = () => {
      isPointerDownRef.current = false;
      scheduleGentleSnap();
    };
    const onHashChange = () => {
      const hash = window.location.hash;
      const idx = activeRooms.findIndex((r) => r.hash === hash);
      if (idx >= 0) {
        scrollToTimeline(idx, false);
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('hashchange', onHashChange);

    // Respect deep link hash on initial mount (#exterieur, #hall, #regie)
    if (window.location.hash) {
      const initialIdx = activeRooms.findIndex((r) => r.hash === window.location.hash);
      if (initialIdx > 0) {
        requestAnimationFrame(() => {
          scrollToTimeline(initialIdx, true);
          updateFromProgress(initialIdx / maxTimeline);
        });
      }
    } else {
      window.history.replaceState(null, '', activeRooms[0]?.hash ?? '#exterieur');
      updateFromProgress(0);
    }

    return () => {
      if (snapTimeoutRef.current !== null) {
        window.clearTimeout(snapTimeoutRef.current);
      }
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('hashchange', onHashChange);
      trigger.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [
    activeRooms,
    getMaxScroll,
    maxTimeline,
    reducedMotion,
    scheduleGentleSnap,
    scrollToTimeline,
    updateFromProgress,
  ]);

  // Synchronized keyboard navigation with form/sheet/video safety guard
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isOverlayOpen) {
          event.preventDefault();
          onEscapeOverlay();
        }
        return;
      }

      // Preserve standard browser/input behavior inside forms, equipment sheets, or video modal
      if (isOverlayOpen || isInteractiveFormElement(event.target)) {
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      const currentIdx = scrollStateRef.current.activeIndex;

      if (event.key === 'ArrowDown' || event.key === 'PageDown') {
        event.preventDefault();
        navigateToActiveIndex(currentIdx + 1);
        return;
      }

      if (event.key === ' ' || event.code === 'Space') {
        event.preventDefault();
        if (event.shiftKey) {
          navigateToActiveIndex(currentIdx - 1);
        } else {
          navigateToActiveIndex(currentIdx + 1);
        }
        return;
      }

      if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        event.preventDefault();
        navigateToActiveIndex(currentIdx - 1);
        return;
      }

      if (event.key === 'Home') {
        event.preventDefault();
        navigateToActiveIndex(0);
        return;
      }

      if (event.key === 'End') {
        event.preventDefault();
        navigateToActiveIndex(activeRooms.length - 1);
        return;
      }

      if (/^[1-9]$/.test(event.key)) {
        event.preventDefault();
        const roomOrder = Number(event.key);
        navigateToRoomOrder(roomOrder);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeRooms.length,
    isOverlayOpen,
    navigateToActiveIndex,
    navigateToRoomOrder,
    onEscapeOverlay,
  ]);

  const activeRoom = activeRooms[activeRoomIndex] ?? activeRooms[0];

  return {
    scrollStateRef,
    activeRoomIndex,
    activeRoom,
    globalProgress,
    roomLocalProgress,
    isTransitioning,
    navigateToActiveIndex,
    navigateToRoomOrder,
  };
}

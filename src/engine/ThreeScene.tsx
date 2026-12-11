import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { TourRoom } from '../data/tourData';
import {
  resolveAndLoadRoomBundle,
  type RoomTextureBundle,
} from './depthMapGenerator';

export interface SceneScrollState {
  /** Continuous timeline value: 0 .. (activeRooms.length - 0.35) */
  sectionFloat: number;
  /** Index inside activeRooms of primary room A */
  roomIndexA: number;
  /** Index inside activeRooms of transition target room B */
  roomIndexB: number;
  /** Forward camera push-in progress within room A (0..1) */
  roomProgressA: number;
  /** Portal transition blend factor between room A and room B (0..1) */
  transition: number;
  /** Dominant room index (0..activeRooms.length - 1) */
  activeIndex: number;
  /** Normalized scroll progress (0..1) across the entire tour */
  globalProgress: number;
}

export interface SceneMotionFrame {
  pointerX: number;
  pointerY: number;
  zoom: number;
  vanishingX: number;
  vanishingY: number;
  parallaxStrength: number;
}

interface ThreeSceneProps {
  rooms: TourRoom[];
  activeRoomIndex: number;
  customMediaMap: Record<string, string>;
  scrollStateRef: React.MutableRefObject<SceneScrollState>;
  motionFrameRef: React.MutableRefObject<SceneMotionFrame>;
  reducedMotion: boolean;
  onInitialReady: () => void;
  onLoadProgress: (ratio: number) => void;
  onWebGLStatusChange?: (available: boolean) => void;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexA;
  uniform sampler2D uDepthA;
  uniform float uAspectA;
  uniform vec2 uVanishingA;
  uniform float uParallaxA;
  uniform float uZoomA;

  uniform sampler2D uTexB;
  uniform sampler2D uDepthB;
  uniform float uAspectB;
  uniform vec2 uVanishingB;
  uniform float uParallaxB;
  uniform float uZoomB;

  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform float uRoomProgressA;
  uniform float uTransition;

  vec2 coverUv(vec2 uv, float texAspect, float viewAspect) {
    vec2 centered = uv - 0.5;
    if (viewAspect > texAspect) {
      centered.y *= texAspect / viewAspect;
    } else {
      centered.x *= viewAspect / texAspect;
    }
    return centered + 0.5;
  }

  vec3 sampleRoom25D(
    sampler2D colorMap,
    sampler2D depthMap,
    vec2 uv,
    float texAspect,
    float viewAspect,
    vec2 vanishing,
    float parallaxStrength,
    float zoomAmount,
    vec2 pointer
  ) {
    vec2 baseUv = coverUv(uv, texAspect, viewAspect);

    // Push camera smoothly toward room vanishing point
    vec2 zoomedUv = vanishing + (baseUv - vanishing) / (1.0 + zoomAmount);

    // 2-step iterative parallax refinement for cleaner silhouettes
    float depth1 = texture2D(depthMap, clamp(zoomedUv, 0.002, 0.998)).r;
    vec2 offset1 = pointer * (depth1 - 0.38) * parallaxStrength;
    vec2 uvStep1 = clamp(zoomedUv - offset1, 0.002, 0.998);

    float depth2 = texture2D(depthMap, uvStep1).r;
    float depthMix = mix(depth1, depth2, 0.55);

    // Radial perspective expansion on foreground elements as camera moves forward
    vec2 radialDir = zoomedUv - vanishing;
    vec2 pushWarp = radialDir * (depthMix * zoomAmount * 0.28);
    vec2 finalUv = clamp(zoomedUv - pointer * (depthMix - 0.38) * parallaxStrength - pushWarp, 0.002, 0.998);

    return texture2D(colorMap, finalUv).rgb;
  }

  void main() {
    float viewAspect = max(0.01, uResolution.x / max(1.0, uResolution.y));

    // Smoothly shape doorway transition curve
    float t = smoothstep(0.0, 1.0, uTransition);

    // Outgoing room accelerates into doorway during transition
    float effectiveZoomA = uRoomProgressA * uZoomA + t * 0.28;
    // Incoming room glides smoothly from slightly recessed framing into crisp arrival
    float effectiveZoomB = (1.0 - t) * -0.05;

    vec3 colA = sampleRoom25D(
      uTexA,
      uDepthA,
      vUv,
      uAspectA,
      viewAspect,
      uVanishingA,
      uParallaxA,
      effectiveZoomA,
      uPointer
    );

    vec3 color = colA;

    if (t > 0.001) {
      vec3 colB = sampleRoom25D(
        uTexB,
        uDepthB,
        vUv,
        uAspectB,
        viewAspect,
        uVanishingB,
        uParallaxB,
        effectiveZoomB,
        uPointer
      );

      color = mix(colA, colB, t);

      // Architectural doorway violet veil (#2E158B -> #5C23FC -> #7233F3)
      float veilPeak = sin(t * 3.14159265);
      float veilStrength = pow(veilPeak, 1.25);

      vec2 portalCoord = (vUv - 0.5) * vec2(1.0, 1.15);
      float portalDist = length(portalCoord);
      float portalFrame = smoothstep(0.18, 0.92, portalDist);

      vec3 violetDeep = vec3(0.180, 0.082, 0.545);   // #2E158B
      vec3 violetMid = vec3(0.361, 0.137, 0.988);    // #5C23FC
      vec3 violetBright = vec3(0.447, 0.200, 0.953); // #7233F3

      vec3 veilGrad = mix(violetBright, violetMid, smoothstep(0.0, 0.55, portalDist));
      veilGrad = mix(veilGrad, violetDeep, smoothstep(0.45, 1.05, portalDist));

      // Blend deep violet envelope + subtle doorway light core
      float veilAlpha = veilStrength * (0.48 + 0.34 * portalFrame);
      color = mix(color, veilGrad * 0.62, veilAlpha);
      color += violetMid * veilStrength * (1.0 - portalFrame) * 0.14;
    }

    // Subtle cinema vignette & bottom-left readability scrim
    vec2 vigUv = vUv - 0.5;
    float vignette = 1.0 - smoothstep(0.46, 0.96, length(vigUv * vec2(1.08, 1.15)));
    color *= mix(0.68, 1.0, vignette);

    // Gentle bottom gradient for crisp HUD contrast
    float bottomScrim = smoothstep(0.0, 0.34, vUv.y);
    color *= mix(0.62, 1.0, bottomScrim);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      return { supported: false, isSoftwareGl: false };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

export function ThreeScene({
  rooms,
  activeRoomIndex,
  customMediaMap,
  scrollStateRef,
  motionFrameRef,
  reducedMotion,
  onInitialReady,
  onLoadProgress,
  onWebGLStatusChange,
}: ThreeSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglAvailable, setWebglAvailable] = useState<boolean>(true);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [fallbackState, setFallbackState] = useState<{
    indexA: number;
    indexB: number;
    transition: number;
  }>({ indexA: 0, indexB: 0, transition: 0 });

  const bundlesRef = useRef<Map<string, RoomTextureBundle>>(new Map());
  const loadedSourceKeyRef = useRef<Map<string, string>>(new Map());
  const initialReadyFiredRef = useRef<boolean>(false);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const maxAnisotropyRef = useRef<number>(1);
  const roomsRef = useRef<TourRoom[]>(rooms);
  roomsRef.current = rooms;

  const customMediaRef = useRef<Record<string, string>>(customMediaMap);
  customMediaRef.current = customMediaMap;

  const onInitialReadyRef = useRef(onInitialReady);
  onInitialReadyRef.current = onInitialReady;
  const onLoadProgressRef = useRef(onLoadProgress);
  onLoadProgressRef.current = onLoadProgress;
  const onWebGLStatusRef = useRef(onWebGLStatusChange);
  onWebGLStatusRef.current = onWebGLStatusChange;

  const useFallbackMode = reducedMotion || !webglAvailable || contextLost;

  // Keep fallback opacity layers synchronized with scroll when reduced motion or no WebGL is active
  useEffect(() => {
    if (!useFallbackMode) return;
    let rafId = 0;
    const syncFallback = () => {
      const s = scrollStateRef.current;
      setFallbackState((prev) => {
        if (
          prev.indexA === s.roomIndexA &&
          prev.indexB === s.roomIndexB &&
          Math.abs(prev.transition - s.transition) < 0.015
        ) {
          return prev;
        }
        return {
          indexA: s.roomIndexA,
          indexB: s.roomIndexB,
          transition: s.transition,
        };
      });
      rafId = requestAnimationFrame(syncFallback);
    };
    rafId = requestAnimationFrame(syncFallback);
    onLoadProgressRef.current(1);
    onInitialReadyRef.current();
    return () => cancelAnimationFrame(rafId);
  }, [useFallbackMode, scrollStateRef]);

  // On-demand priority loading: active room + immediate neighbors first, then gentle background prefetch
  useEffect(() => {
    if (useFallbackMode) return;
    let cancelled = false;

    async function loadPriorityQueue() {
      const activeRooms = roomsRef.current;
      const total = activeRooms.length;
      if (total === 0) return;

      const clampedCenter = Math.max(0, Math.min(total - 1, activeRoomIndex));

      // Build distance-sorted index order: [center, center+1, center-1, center+2, ...]
      const orderedIndices: number[] = [clampedCenter];
      for (let offset = 1; offset < total; offset++) {
        if (clampedCenter + offset < total) orderedIndices.push(clampedCenter + offset);
        if (clampedCenter - offset >= 0) orderedIndices.push(clampedCenter - offset);
      }

      for (let step = 0; step < orderedIndices.length; step++) {
        if (cancelled) return;
        const idx = orderedIndices[step];
        const room = activeRooms[idx];
        const customUrl = customMediaMap[room.id] ?? '';
        const sourceSig = `${customUrl}|${room.expectedFilename}|${room.previewImage}`;

        // Skip rooms whose current source is already decoded and uploaded to GPU
        if (
          loadedSourceKeyRef.current.get(room.id) === sourceSig &&
          bundlesRef.current.has(room.id)
        ) {
          if (step === 0 && !initialReadyFiredRef.current) {
            initialReadyFiredRef.current = true;
            onLoadProgressRef.current(1);
            onInitialReadyRef.current();
          }
          continue;
        }

        // Yield briefly before non-adjacent background prefetches so active scrolling stays at 60fps
        if (step >= 3) {
          await new Promise<void>((resolve) => window.setTimeout(resolve, 70));
          if (cancelled) return;
        }

        const sources = [
          customUrl,
          `/media/${room.expectedFilename}`,
          room.previewImage,
        ].filter(Boolean);

        const bundle = await resolveAndLoadRoomBundle(
          sources,
          room.depthProfile,
          maxAnisotropyRef.current,
        );

        if (cancelled) {
          bundle.dispose();
          return;
        }

        const existing = bundlesRef.current.get(room.id);
        if (existing) {
          existing.dispose();
        }
        bundlesRef.current.set(room.id, bundle);
        loadedSourceKeyRef.current.set(room.id, sourceSig);

        const readyRatio = Math.min(1, bundlesRef.current.size / Math.min(2, total));
        onLoadProgressRef.current(readyRatio);

        if (step === 0 && !initialReadyFiredRef.current) {
          initialReadyFiredRef.current = true;
          onLoadProgressRef.current(1);
          onInitialReadyRef.current();
        }
        requestRenderRef.current?.();
      }
    }

    loadPriorityQueue();
    return () => {
      cancelled = true;
    };
  }, [activeRoomIndex, customMediaMap, useFallbackMode]);

  // Mount Three.js renderer once and manage GPU/Software-WebGL render lifecycle
  useEffect(() => {
    if (reducedMotion) {
      onWebGLStatusRef.current?.(false);
      return;
    }

    const probe = detectSoftwareWebGL();
    if (!probe.supported) {
      setWebglAvailable(false);
      onWebGLStatusRef.current?.(false);
      return;
    }
    setWebglAvailable(true);
    onWebGLStatusRef.current?.(true);

    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = probe.isSoftwareGl;
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
      depth: false,
      stencil: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearColor(0x000000, 1);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    maxAnisotropyRef.current = renderer.capabilities.getMaxAnisotropy();

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // 1x1 dark placeholder texture before images finish decoding
    const placeholderPixel = new Uint8Array([16, 16, 20, 255]);
    const placeholderTex = new THREE.DataTexture(placeholderPixel, 1, 1, THREE.RGBAFormat);
    placeholderTex.colorSpace = THREE.SRGBColorSpace;
    placeholderTex.needsUpdate = true;

    const placeholderDepth = new THREE.DataTexture(
      new Uint8Array([128, 128, 128, 255]),
      1,
      1,
      THREE.RGBAFormat,
    );
    placeholderDepth.colorSpace = THREE.NoColorSpace;
    placeholderDepth.needsUpdate = true;

    const uniforms = {
      uTexA: { value: placeholderTex as THREE.Texture },
      uDepthA: { value: placeholderDepth as THREE.Texture },
      uAspectA: { value: 16 / 9 },
      uVanishingA: { value: new THREE.Vector2(0.5, 0.5) },
      uParallaxA: { value: 0.028 },
      uZoomA: { value: 0.16 },

      uTexB: { value: placeholderTex as THREE.Texture },
      uDepthB: { value: placeholderDepth as THREE.Texture },
      uAspectB: { value: 16 / 9 },
      uVanishingB: { value: new THREE.Vector2(0.5, 0.5) },
      uParallaxB: { value: 0.028 },
      uZoomB: { value: 0.16 },

      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uRoomProgressA: { value: 0 },
      uTransition: { value: 0 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Input state (mouse + gyroscope) pre-allocated with zero GC in render loop
    const targetPointer = new THREE.Vector2(0, 0);
    const dampedPointer = new THREE.Vector2(0, 0);
    let lastSectionFloat = -1;
    let lastTime = performance.now();
    let frameId = 0;
    let isDisposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let isLost = false;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      isLost = true;
      setContextLost(true);
    };

    const handleContextRestored = () => {
      isLost = false;
      setContextLost(false);
      requestRender();
    };

    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (isDisposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function drawFrame() {
      if (isDisposed || isLost) return;

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Smooth exponential damping for mouse/gyro parallax
      const lambda = isSoftwareGl ? 10 : 6.5;
      dampedPointer.x = THREE.MathUtils.damp(dampedPointer.x, targetPointer.x, lambda, dt);
      dampedPointer.y = THREE.MathUtils.damp(dampedPointer.y, targetPointer.y, lambda, dt);

      const s = scrollStateRef.current;
      const activeRooms = roomsRef.current;
      const roomA = activeRooms[s.roomIndexA] ?? activeRooms[0];
      const roomB = activeRooms[s.roomIndexB] ?? roomA;

      const bundleA = roomA ? bundlesRef.current.get(roomA.id) : undefined;
      const bundleB = roomB ? bundlesRef.current.get(roomB.id) : undefined;

      if (bundleA && roomA) {
        uniforms.uTexA.value = bundleA.colorTexture;
        uniforms.uDepthA.value = bundleA.depthTexture;
        uniforms.uAspectA.value = bundleA.aspect;
        uniforms.uVanishingA.value.set(
          roomA.depthProfile.vanishingPoint[0],
          roomA.depthProfile.vanishingPoint[1],
        );
        uniforms.uParallaxA.value = roomA.depthProfile.parallaxStrength;
        uniforms.uZoomA.value = roomA.depthProfile.zoomIntensity;
      }

      if (bundleB && roomB) {
        uniforms.uTexB.value = bundleB.colorTexture;
        uniforms.uDepthB.value = bundleB.depthTexture;
        uniforms.uAspectB.value = bundleB.aspect;
        uniforms.uVanishingB.value.set(
          roomB.depthProfile.vanishingPoint[0],
          roomB.depthProfile.vanishingPoint[1],
        );
        uniforms.uParallaxB.value = roomB.depthProfile.parallaxStrength;
        uniforms.uZoomB.value = roomB.depthProfile.zoomIntensity;
      }

      uniforms.uPointer.value.copy(dampedPointer);
      uniforms.uRoomProgressA.value = s.roomProgressA;
      uniforms.uTransition.value = s.transition;

      // Publish damped motion values for hotspot synchronization (zero React state churn)
      if (roomA) {
        motionFrameRef.current.pointerX = dampedPointer.x;
        motionFrameRef.current.pointerY = dampedPointer.y;
        motionFrameRef.current.zoom = s.roomProgressA * roomA.depthProfile.zoomIntensity;
        motionFrameRef.current.vanishingX = roomA.depthProfile.vanishingPoint[0];
        motionFrameRef.current.vanishingY = roomA.depthProfile.vanishingPoint[1];
        motionFrameRef.current.parallaxStrength = roomA.depthProfile.parallaxStrength;
      }

      renderer.render(scene, camera);

      const pointerDelta =
        Math.abs(targetPointer.x - dampedPointer.x) +
        Math.abs(targetPointer.y - dampedPointer.y);
      const scrollMoved = Math.abs(s.sectionFloat - lastSectionFloat) > 0.0002;
      lastSectionFloat = s.sectionFloat;

      const stillSettling = pointerDelta > 0.0015 || scrollMoved;

      const finishCycle = () => {
        renderBusy = false;
        if (isDisposed) return;
        if (renderDirty || stillSettling) {
          requestRender();
        }
      };

      if (isSoftwareGl) {
        afterDraw(finishCycle);
      } else {
        finishCycle();
      }
    }

    function requestRender() {
      if (isDisposed || isLost) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        drawFrame();
      });
    }

    requestRenderRef.current = requestRender;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      targetPointer.set(
        THREE.MathUtils.clamp(nx, -1, 1),
        THREE.MathUtils.clamp(ny, -1, 1),
      );
      requestRender();
    };

    const handlePointerLeave = () => {
      targetPointer.set(0, 0);
      requestRender();
    };

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      // Gentle tilt mapping for mobile gyroscope
      const gx = THREE.MathUtils.clamp(e.gamma / 32, -1, 1);
      const gy = THREE.MathUtils.clamp((e.beta - 45) / 32, -1, 1);
      targetPointer.set(gx * 0.85, -gy * 0.85);
      requestRender();
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
      requestRender();
    };

    // Listen for scroll events from Lenis/window to wake on-demand rendering
    const handleScrollWake = () => {
      requestRender();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave, { passive: true });
    window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('scroll', handleScrollWake, { passive: true });
    window.addEventListener('atalaya:scroll-update', handleScrollWake);

    requestRender();

    return () => {
      isDisposed = true;
      requestRenderRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScrollWake);
      window.removeEventListener('atalaya:scroll-update', handleScrollWake);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      bundlesRef.current.forEach((b) => b.dispose());
      bundlesRef.current.clear();
      placeholderTex.dispose();
      placeholderDepth.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [reducedMotion, scrollStateRef, motionFrameRef]);

  if (useFallbackMode) {
    const roomA = rooms[fallbackState.indexA] ?? rooms[0];
    const roomB = rooms[fallbackState.indexB] ?? roomA;
    const srcA = (roomA && (customMediaMap[roomA.id] || roomA.previewImage)) || '';
    const srcB = (roomB && (customMediaMap[roomB.id] || roomB.previewImage)) || '';

    return (
      <div
        className="fixed inset-0 z-0 overflow-hidden bg-black pointer-events-none"
        aria-hidden="true"
      >
        {roomA && (
          <img
            src={srcA}
            alt={roomA.imageAlt}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ opacity: 1 - fallbackState.transition }}
          />
        )}
        {roomB && roomB.id !== roomA?.id && fallbackState.transition > 0.01 && (
          <img
            src={srcB}
            alt={roomB.imageAlt}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ opacity: fallbackState.transition }}
          />
        )}
        {/* Measured readability scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/35" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 overflow-hidden bg-black pointer-events-none"
      aria-hidden="true"
    />
  );
}

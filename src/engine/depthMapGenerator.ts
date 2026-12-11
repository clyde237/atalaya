import * as THREE from 'three';
import type { DepthProfile } from '../data/tourData';

export interface RoomTextureBundle {
  colorTexture: THREE.Texture;
  depthTexture: THREE.CanvasTexture;
  aspect: number;
  dispose: () => void;
}

/**
 * Generates a smooth, edge-friendly 2.5D depth map directly from any studio photograph.
 * Combines:
 *  1. Architectural perspective depth centered on the room's vanishing point
 *  2. Foreground floor/console proximity ramp
 *  3. Local luminance/structure cue so consoles & architectural framing read closer
 *  4. Multi-pass separable box blur to eliminate harsh displacement tearing in GLSL
 */
export function buildProceduralDepthCanvas(
  image: HTMLImageElement,
  profile: DepthProfile,
): HTMLCanvasElement {
  const width = 384;
  const height = 216;

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = width;
  sampleCanvas.height = height;
  const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

  const outCanvas = document.createElement('canvas');
  outCanvas.width = width;
  outCanvas.height = height;
  const outCtx = outCanvas.getContext('2d');

  if (!sampleCtx || !outCtx) {
    return outCanvas;
  }

  sampleCtx.drawImage(image, 0, 0, width, height);
  const srcData = sampleCtx.getImageData(0, 0, width, height).data;

  const field = new Float32Array(width * height);
  const [vpX, vpY] = profile.vanishingPoint;
  // Convert UV y (0 bottom, 1 top) to canvas y (0 top, 1 bottom)
  const vpCanvasY = 1 - vpY;

  for (let y = 0; y < height; y++) {
    const ny = y / (height - 1);
    const dy = (ny - vpCanvasY) * 1.15;

    for (let x = 0; x < width; x++) {
      const nx = x / (width - 1);
      const dx = (nx - vpX) * 1.55;

      // Radial corridor distance from vanishing point: 0 = deep center, 1 = close walls/floor
      const radial = Math.min(1, Math.sqrt(dx * dx + dy * dy) / 1.08);
      const corridorDepth = Math.pow(radial, 1.25) * profile.corridorStrength;

      // Ground/foreground desk proximity ramp (bottom of frame is closer to camera)
      const floorRamp = Math.max(0, (ny - vpCanvasY) / Math.max(0.15, 1 - vpCanvasY));
      const foregroundBoost = Math.pow(floorRamp, 1.55) * 0.34;

      // Subtle side-wall proximity boost for immersive 2.5D parallax
      const sideBoost = Math.pow(Math.abs(nx - vpX) * 2, 1.8) * 0.16;

      // Luminance cue (illuminated foreground desks/equipment pop forward subtly)
      const idx = (y * width + x) * 4;
      const lum =
        (srcData[idx] * 0.299 + srcData[idx + 1] * 0.587 + srcData[idx + 2] * 0.114) / 255;
      const lumRelief = lum * 0.14 * (0.35 + radial * 0.65);

      const depthVal = Math.max(0, Math.min(1, corridorDepth + foregroundBoost + sideBoost + lumRelief));
      field[y * width + x] = depthVal;
    }
  }

  // 3-pass separable blur for silky-smooth GLSL UV displacement with zero jagged seams
  const temp = new Float32Array(width * height);
  const blurRadius = 7;

  for (let pass = 0; pass < 3; pass++) {
    // Horizontal pass
    for (let y = 0; y < height; y++) {
      const rowOffset = y * width;
      for (let x = 0; x < width; x++) {
        let sum = 0;
        let count = 0;
        const x0 = Math.max(0, x - blurRadius);
        const x1 = Math.min(width - 1, x + blurRadius);
        for (let k = x0; k <= x1; k++) {
          sum += field[rowOffset + k];
          count++;
        }
        temp[rowOffset + x] = sum / count;
      }
    }
    // Vertical pass
    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        let sum = 0;
        let count = 0;
        const y0 = Math.max(0, y - blurRadius);
        const y1 = Math.min(height - 1, y + blurRadius);
        for (let k = y0; k <= y1; k++) {
          sum += temp[k * width + x];
          count++;
        }
        field[y * width + x] = sum / count;
      }
    }
  }

  const outImage = outCtx.createImageData(width, height);
  const dst = outImage.data;
  for (let i = 0; i < field.length; i++) {
    const v = Math.round(Math.max(0, Math.min(1, field[i])) * 255);
    const p = i * 4;
    dst[p] = v;
    dst[p + 1] = v;
    dst[p + 2] = v;
    dst[p + 3] = 255;
  }
  outCtx.putImageData(outImage, 0, 0);

  return outCanvas;
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Impossible de charger l'image : ${src}`));
    img.src = src;
  });
}

/**
 * Tries to load a room's custom image (user-provided local URL or /media/<filename>)
 * and falls back gracefully to the bundled preview visual so the canvas never renders blank.
 */
export async function resolveAndLoadRoomBundle(
  preferredSources: string[],
  profile: DepthProfile,
  maxAnisotropy: number,
): Promise<RoomTextureBundle> {
  let loadedImg: HTMLImageElement | null = null;

  for (const src of preferredSources) {
    if (!src) continue;
    try {
      loadedImg = await loadImageElement(src);
      break;
    } catch {
      // Try next source cleanly
    }
  }

  if (!loadedImg) {
    // Generate a clean anthracite procedural fallback canvas so WebGL always binds valid textures
    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = 640;
    fallbackCanvas.height = 360;
    const ctx = fallbackCanvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(320, 180, 20, 320, 180, 360);
      grad.addColorStop(0, '#201838');
      grad.addColorStop(1, '#101014');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 640, 360);
    }
    const colorTexture = new THREE.CanvasTexture(fallbackCanvas);
    colorTexture.colorSpace = THREE.SRGBColorSpace;
    const depthTexture = new THREE.CanvasTexture(fallbackCanvas);
    depthTexture.colorSpace = THREE.NoColorSpace;
    return {
      colorTexture,
      depthTexture,
      aspect: 16 / 9,
      dispose: () => {
        colorTexture.dispose();
        depthTexture.dispose();
      },
    };
  }

  const colorTexture = new THREE.Texture(loadedImg);
  colorTexture.colorSpace = THREE.SRGBColorSpace;
  colorTexture.minFilter = THREE.LinearFilter;
  colorTexture.magFilter = THREE.LinearFilter;
  colorTexture.wrapS = THREE.ClampToEdgeWrapping;
  colorTexture.wrapT = THREE.ClampToEdgeWrapping;
  colorTexture.anisotropy = Math.min(4, maxAnisotropy);
  colorTexture.needsUpdate = true;

  const depthCanvas = buildProceduralDepthCanvas(loadedImg, profile);
  const depthTexture = new THREE.CanvasTexture(depthCanvas);
  depthTexture.colorSpace = THREE.NoColorSpace;
  depthTexture.minFilter = THREE.LinearFilter;
  depthTexture.magFilter = THREE.LinearFilter;
  depthTexture.wrapS = THREE.ClampToEdgeWrapping;
  depthTexture.wrapT = THREE.ClampToEdgeWrapping;
  depthTexture.needsUpdate = true;

  const aspect =
    loadedImg.naturalWidth && loadedImg.naturalHeight
      ? loadedImg.naturalWidth / loadedImg.naturalHeight
      : 16 / 9;

  return {
    colorTexture,
    depthTexture,
    aspect,
    dispose: () => {
      colorTexture.dispose();
      depthTexture.dispose();
    },
  };
}

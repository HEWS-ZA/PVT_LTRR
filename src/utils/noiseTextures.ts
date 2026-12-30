/**
 * Deterministic, zero-cost visual textures & deckled-edge clip-path generator.
 * Replaces expensive live SVG feTurbulence / feDisplacementMap filters so
 * 3D book flips, letter reveals, and scrolling stay silky smooth on mobile.
 */

export type NoiseKind = 'film' | 'leather' | 'parchmentFiber' | 'parchmentTooth';

const tileCache = new Map<NoiseKind, string>();

/** Simple deterministic pseudo-random generator (Mulberry32) */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a subtle organic deckled/torn paper CSS clip-path polygon.
 * Uses deterministic seeded jitter so SSR/hydration and renders always match.
 */
export function buildDeckleClipPath(
  pointsPerSide = 22,
  maxDepthPct = 0.85
): string {
  const rand = mulberry32(4219);
  const coords: string[] = [];

  const jitter = () => (rand() * maxDepthPct).toFixed(2);

  // Top edge (left -> right)
  for (let i = 0; i <= pointsPerSide; i++) {
    const x = ((i / pointsPerSide) * 100).toFixed(2);
    const y = i === 0 || i === pointsPerSide ? '0.35' : jitter();
    coords.push(`${x}% ${y}%`);
  }

  // Right edge (top -> bottom)
  for (let i = 1; i <= pointsPerSide; i++) {
    const y = ((i / pointsPerSide) * 100).toFixed(2);
    const x = i === pointsPerSide ? '99.65' : (100 - rand() * maxDepthPct).toFixed(2);
    coords.push(`${x}% ${y}%`);
  }

  // Bottom edge (right -> left)
  for (let i = pointsPerSide - 1; i >= 0; i--) {
    const x = ((i / pointsPerSide) * 100).toFixed(2);
    const y = i === 0 ? '99.65' : (100 - rand() * maxDepthPct).toFixed(2);
    coords.push(`${x}% ${y}%`);
  }

  // Left edge (bottom -> top)
  for (let i = pointsPerSide - 1; i >= 1; i--) {
    const y = ((i / pointsPerSide) * 100).toFixed(2);
    const x = jitter();
    coords.push(`${x}% ${y}%`);
  }

  return `polygon(${coords.join(', ')})`;
}

export const PARCHMENT_DECKLE_CLIP = buildDeckleClipPath(40, 0.28);

/**
 * Lazily bakes a seamless offscreen canvas PNG noise tile once per kind.
 * Returns a CSS `url("data:image/png;base64,...")` string, or empty string in SSR/tests.
 */
export function getNoiseBackgroundImage(kind: NoiseKind): string {
  if (typeof document === 'undefined') return '';
  const cached = tileCache.get(kind);
  if (cached !== undefined) return cached;

  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    tileCache.set(kind, '');
    return '';
  }

  const image = ctx.createImageData(size, size);
  const data = image.data;

  const seedMap: Record<NoiseKind, number> = {
    film: 101,
    leather: 207,
    parchmentFiber: 319,
    parchmentTooth: 431,
  };
  const rand = mulberry32(seedMap[kind]);

  if (kind === 'parchmentFiber') {
    // Soft warm mottling + fine aged paper fibers
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const wave =
          Math.sin((x / size) * Math.PI * 4) * 0.3 +
          Math.cos((y / size) * Math.PI * 6) * 0.25 +
          Math.sin(((x + y) / size) * Math.PI * 2) * 0.25;
        const n = (rand() - 0.5) * 0.7 + wave * 0.35;
        const alpha = Math.max(0, Math.min(28, Math.round(14 + n * 18)));
        data[idx] = 104;
        data[idx + 1] = 62;
        data[idx + 2] = 28;
        data[idx + 3] = alpha;
      }
    }
  } else if (kind === 'parchmentTooth') {
    for (let i = 0; i < data.length; i += 4) {
      const v = rand();
      data[i] = 92;
      data[i + 1] = 56;
      data[i + 2] = 26;
      data[i + 3] = v > 0.55 ? Math.round((v - 0.55) * 48) : 0;
    }
  } else if (kind === 'leather') {
    for (let i = 0; i < data.length; i += 4) {
      const light = rand() > 0.5;
      data[i] = light ? 228 : 16;
      data[i + 1] = light ? 185 : 2;
      data[i + 2] = light ? 175 : 9;
      data[i + 3] = Math.round(rand() * (light ? 16 : 28));
    }
  } else {
    // Film grain
    for (let i = 0; i < data.length; i += 4) {
      const g = Math.round(rand() * 255);
      data[i] = g;
      data[i + 1] = g;
      data[i + 2] = g;
      data[i + 3] = Math.round(rand() * 22);
    }
  }

  ctx.putImageData(image, 0, 0);
  const url = `url("${canvas.toDataURL('image/png')}")`;
  tileCache.set(kind, url);
  return url;
}

/** Pre-warms all cached grain tiles while idle on the gate screen so opening the book never stalls. */
export function prewarmNoiseTextures(): void {
  if (typeof document === 'undefined') return;
  getNoiseBackgroundImage('film');
  getNoiseBackgroundImage('leather');
  getNoiseBackgroundImage('parchmentFiber');
  getNoiseBackgroundImage('parchmentTooth');
}
